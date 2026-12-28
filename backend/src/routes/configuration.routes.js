
const express = require("express");
const router = express.Router();
const { pool } = require("../config/db");
const { requireAuth } = require("../middleware/auth");

// ======================================================
// 1. PLAN LOGISTIQUE
// ======================================================

function computeLogisticsPlan(guestCount, environment) {
  const guests = Number(guestCount);

  const tablesRequired = Math.max(1, Math.ceil(guests / 8));
  const chairsRequired = guests;
  const recommendedStaff = Math.max(2, Math.ceil(guests / 25));

  const equipmentSummary = {
    tables: tablesRequired,
    chairs: chairsRequired,
    staff: recommendedStaff,
    environment,
    weather_contingency:
      environment === "OUTDOOR"
        ? "Tents & wind-safe lighting"
        : "Standard HVAC & audio",
  };

  const ddaySchedule = [
    { time: "T-4h", task: "Site access, layout marking & safety check" },
    { time: "T-2h", task: "Tables, chairs, staging & AV setup" },
    { time: "T-1h", task: "Catering prep, signage & staff briefing" },
    { time: "T-0", task: "Guest arrival & live coordination" },
  ];

  return {
    tablesRequired,
    chairsRequired,
    recommendedStaff,
    equipmentSummary,
    ddaySchedule,
  };
}

// ======================================================
// 2. ESTIMATION DU PRIX
// ======================================================

function estimateServicePrice(service, guestCount) {
  const basePrice = Number(service.reference_price);

  if (!Number.isFinite(basePrice) || basePrice <= 0) {
    return null;
  }

  if (service.pricing_model === "PER_GUEST") {
    return Number((basePrice * guestCount).toFixed(2));
  }

  if (service.pricing_model === "FLAT_FEE") {
    return Number(basePrice.toFixed(2));
  }

  return null;
}

// ======================================================
// 3. SÉLECTION DES SERVICES SELON LE BUDGET
// ======================================================

function selectServicesForPackage(
  services,
  limit,
  packageKey,
  budgetMax,
  guestCount
) {
  if (!Array.isArray(services) || services.length === 0 || limit <= 0) {
    return [];
  }

  const ordered = [...services].sort((a, b) => {
    const rankDiff =
      Number(a.rank_order ?? 0) - Number(b.rank_order ?? 0);

    if (rankDiff !== 0) {
      return packageKey === "COMFORT" ? -rankDiff : rankDiff;
    }

    const priceA = Number(a.reference_price ?? 0);
    const priceB = Number(b.reference_price ?? 0);

    return packageKey === "COMFORT"
      ? priceB - priceA
      : priceA - priceB;
  });

  const chosen = [];
  const usedCategories = new Set();
  const usedIds = new Set();

  let totalCost = 0;

  function tryAddService(service) {
    if (chosen.length >= limit) return false;
    if (usedIds.has(service.id)) return false;

    const price = estimateServicePrice(service, guestCount);

    // Un tarif absent, nul ou invalide ne représente pas un service gratuit.
    if (price === null || !Number.isFinite(price) || price <= 0) {
      return false;
    }

    const newTotal = Number((totalCost + price).toFixed(2));

    // Ne jamais dépasser le budget maximal.
    if (newTotal > budgetMax) return false;

    chosen.push(service);
    usedIds.add(service.id);
    usedCategories.add(service.category_id);
    totalCost = newTotal;

    return true;
  }

  // Passe 1 : diversifier les catégories.
  for (const service of ordered) {
    if (chosen.length >= limit) break;
    if (usedCategories.has(service.category_id)) continue;

    tryAddService(service);
  }

  // Passe 2 : compléter le package si le budget le permet.
  for (const service of ordered) {
    if (chosen.length >= limit) break;
    if (usedIds.has(service.id)) continue;

    tryAddService(service);
  }

  return chosen;
}

// ======================================================
// 4. EXPLICATION DU BUDGET
// ======================================================

function buildBudgetExplanation(
  pkgLabel,
  count,
  totalCost,
  budgetMax,
  env,
  guestCount,
  eligibleCount,
  unpricedCount
) {
  if (eligibleCount === 0 && unpricedCount > 0) {
    return `Des services correspondent à votre événement (${guestCount} invités, ${env}), mais leurs tarifs restent à confirmer. Aucun forfait avec estimation financière ne peut être généré pour le moment. Consultez le catalogue ou contactez les prestataires.`;
  }

  if (eligibleCount === 0) {
    return `Aucun service approuvé avec un tarif confirmé ne correspond à ${guestCount} invités (${env}). Plan logistique généré.`;
  }

  if (count === 0) {
    return `Aucun service éligible ne peut être ajouté au package ${pkgLabel} sans dépasser le budget de ${budgetMax.toFixed(2)}.`;
  }

  const remaining = Number((budgetMax - totalCost).toFixed(2));

  return `Package ${pkgLabel} (${count} service(s)) dans le budget maximal de ${budgetMax.toFixed(2)}. Coût estimé : ${totalCost.toFixed(2)}. Budget restant : ${remaining.toFixed(2)}.`;
}

// ======================================================
// 5. POST /api/configurations
// Créer une demande et générer ESSENTIAL et COMFORT
// ======================================================

router.post("/", requireAuth, async (req, res) => {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const {
      event_type,
      budget_max,
      guest_count,
      environment,
      service_ids,
    } = req.body;

    const budgetMax = Number(budget_max);
    const guestCount = Number(guest_count);
    const env = String(environment || "").toUpperCase();

    if (
      !event_type ||
      !String(event_type).trim() ||
      !Number.isFinite(budgetMax) ||
      budgetMax <= 0 ||
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      !["INDOOR", "OUTDOOR"].includes(env)
    ) {
      return res.status(400).json({
        error:
          "Champs requis invalides : event_type, budget_max (> 0), guest_count (>= 1), environment (INDOOR ou OUTDOOR).",
      });
    }

    await client.query("BEGIN");
    transactionStarted = true;

    // Création de la demande.
    const reqRes = await client.query(
      `INSERT INTO configuration_requests (
         user_id, event_type, budget_max, guest_count, environment
       )
       VALUES ($1, $2, $3, $4, $5::event_environment)
       RETURNING *`,
      [
        req.user.id,
        String(event_type).trim(),
        budgetMax,
        guestCount,
        env,
      ]
    );

    const configRequest = reqRes.rows[0];

    // Recherche des services compatibles.
    let servicesQuery = `
      SELECT s.*, t.rank_order
      FROM services s
      JOIN tiers t ON t.id = s.tier_id
      WHERE s.approval_status = 'APPROVED'::approval_status_type
        AND s.is_active = TRUE
        AND s.min_capacity <= $1
        AND s.max_capacity >= $1
    `;

    const serviceParams = [guestCount];

    if (env === "OUTDOOR") {
      servicesQuery += " AND s.is_outdoor_suitable = TRUE";
    } else {
      servicesQuery += " AND s.is_indoor_suitable = TRUE";
    }

    if (Array.isArray(service_ids) && service_ids.length > 0) {
      const cleanIds = service_ids
        .map((id) => Number(id))
        .filter((id) => Number.isInteger(id) && id > 0);

      if (cleanIds.length > 0) {
        serviceParams.push(cleanIds);
        servicesQuery += ` AND s.id = ANY($${serviceParams.length}::int[])`;
      }
    }

    servicesQuery += " ORDER BY t.rank_order ASC, s.reference_price ASC";

    const servicesRes = await client.query(
      servicesQuery,
      serviceParams
    );

    // Tous les services compatibles.
    const eligibleServices = servicesRes.rows;

    // Services ayant un tarif confirmé et un modèle de tarification valide.
    const pricedEligibleServices = eligibleServices.filter((service) => {
      const price = Number(service.reference_price);

      return (
        Number.isFinite(price) &&
        price > 0 &&
        ["PER_GUEST", "FLAT_FEE"].includes(service.pricing_model)
      );
    });

    // Services compatibles, mais sans tarif confirmé.
    const unpricedCount =
      eligibleServices.length - pricedEligibleServices.length;

    // Définition des packages.
    const packageDefs = [
      { key: "ESSENTIAL", label: "Essentiel", limit: 3 },
      { key: "COMFORT", label: "Confort", limit: 6 },
    ];

    const logistics = computeLogisticsPlan(guestCount, env);
    const generatedReports = [];

    for (const pkg of packageDefs) {
      const chosen = selectServicesForPackage(
        pricedEligibleServices,
        pkg.limit,
        pkg.key,
        budgetMax,
        guestCount
      );

      let totalCost = 0;

      const pricedItems = chosen.map((srv) => {
        const snapshotPrice = estimateServicePrice(srv, guestCount);

        totalCost = Number(
          (totalCost + snapshotPrice).toFixed(2)
        );

        return {
          service_id: srv.id,
          snapshot_price: snapshotPrice,
        };
      });

      const explanation = buildBudgetExplanation(
        pkg.label,
        chosen.length,
        totalCost,
        budgetMax,
        env,
        guestCount,
        pricedEligibleServices.length,
        unpricedCount
      );

      // Création du rapport.
      const reportRes = await client.query(
        `INSERT INTO recommendation_reports (
           request_id, package_type, total_estimated_cost, explanation
         )
         VALUES ($1, $2::package_tier_type, $3, $4)
         RETURNING *`,
        [
          configRequest.id,
          pkg.key,
          totalCost,
          explanation,
        ]
      );

      const report = reportRes.rows[0];

      // Enregistrement des services sélectionnés.
      for (const item of pricedItems) {
        await client.query(
          `INSERT INTO report_items (
             report_id, service_id, snapshot_price
           )
           VALUES ($1, $2, $3)`,
          [
            report.id,
            item.service_id,
            item.snapshot_price,
          ]
        );
      }

      // Création du plan organisationnel.
      const planRes = await client.query(
        `INSERT INTO organizational_plans (
           report_id,
           tables_required,
           chairs_required,
           recommended_staff,
           equipment_summary,
           dday_schedule
         )
         VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb)
         RETURNING *`,
        [
          report.id,
          logistics.tablesRequired,
          logistics.chairsRequired,
          logistics.recommendedStaff,
          JSON.stringify(logistics.equipmentSummary),
          JSON.stringify(logistics.ddaySchedule),
        ]
      );

      // Relecture des services avec catégorie et fournisseur.
      const itemsRes = await client.query(
        `SELECT
           ri.*,
           s.name AS service_name,
           s.pricing_model,
           c.name AS category_name,
           pp.business_name AS provider_name
         FROM report_items ri
         JOIN services s ON s.id = ri.service_id
         LEFT JOIN categories c ON c.id = s.category_id
         LEFT JOIN provider_profiles pp ON pp.id = s.provider_id
         WHERE ri.report_id = $1
         ORDER BY ri.id ASC`,
        [report.id]
      );

      generatedReports.push({
        ...report,
        items: itemsRes.rows,
        organizational_plan: planRes.rows[0],
      });
    }

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      request: configRequest,
      reports: generatedReports,
    });

  } catch (err) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    if (err.code === "22P02") {
      return res.status(400).json({
        error: "Type SQL invalide (enum ou entier).",
      });
    }

    console.error("POST /api/configurations error:", err);

    return res.status(500).json({
      error: "Erreur lors de la génération de la configuration.",
    });

  } finally {
    client.release();
  }
});

// ======================================================
// 6. GET /api/configurations
// Historique de l'utilisateur connecté
// ======================================================

router.get("/", requireAuth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT *
       FROM configuration_requests
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    return res.status(200).json({
      count: rows.length,
      configurations: rows,
    });

  } catch (err) {
    console.error("GET /api/configurations error:", err);

    return res.status(500).json({
      error: "Erreur lors du chargement de l'historique.",
    });
  }
});

// ======================================================
// 7. GET /api/configurations/:id
// Détail : demande + rapports + services + plan
// ======================================================

router.get("/:id", requireAuth, async (req, res) => {
  try {
    const requestId = Number(req.params.id);

    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(400).json({
        error: "Identifiant de configuration invalide.",
      });
    }

    const reqRes = await pool.query(
      `SELECT *
       FROM configuration_requests
       WHERE id = $1 AND user_id = $2`,
      [requestId, req.user.id]
    );

    if (reqRes.rows.length === 0) {
      return res.status(404).json({
        error: "Configuration introuvable.",
      });
    }

    const reportsRes = await pool.query(
      `SELECT *
       FROM recommendation_reports
       WHERE request_id = $1
       ORDER BY id ASC`,
      [requestId]
    );

    const reports = [];

    for (const report of reportsRes.rows) {
      const [itemsRes, planRes] = await Promise.all([
        pool.query(
          `SELECT
             ri.*,
             s.name AS service_name,
             s.pricing_model,
             c.name AS category_name,
             pp.business_name AS provider_name
           FROM report_items ri
           JOIN services s ON s.id = ri.service_id
           LEFT JOIN categories c ON c.id = s.category_id
           LEFT JOIN provider_profiles pp ON pp.id = s.provider_id
           WHERE ri.report_id = $1
           ORDER BY ri.id ASC`,
          [report.id]
        ),

        pool.query(
          `SELECT *
           FROM organizational_plans
           WHERE report_id = $1`,
          [report.id]
        ),
      ]);

      reports.push({
        ...report,
        items: itemsRes.rows,
        organizational_plan: planRes.rows[0] || null,
      });
    }

    return res.status(200).json({
      request: reqRes.rows[0],
      reports,
    });

  } catch (err) {
    console.error("GET /api/configurations/:id error:", err);

    return res.status(500).json({
      error: "Erreur lors de la lecture de la configuration.",
    });
  }
});

// ======================================================
// 8. GET /api/configurations/:id/plan
// Récupération du plan organisationnel
// ======================================================

router.get("/:id/plan", requireAuth, async (req, res) => {
  try {
    const requestId = Number(req.params.id);

    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(400).json({
        error: "Identifiant de configuration invalide.",
      });
    }

    // Vérifier que la configuration appartient à l'utilisateur connecté.
    const requestRes = await pool.query(
      `SELECT *
       FROM configuration_requests
       WHERE id = $1 AND user_id = $2`,
      [requestId, req.user.id]
    );

    if (requestRes.rows.length === 0) {
      return res.status(404).json({
        error: "Configuration introuvable.",
      });
    }

    // Récupérer le dernier rapport de cette configuration.
    const reportRes = await pool.query(
      `SELECT *
       FROM recommendation_reports
       WHERE request_id = $1
       ORDER BY id DESC
       LIMIT 1`,
      [requestId]
    );

    if (reportRes.rows.length === 0) {
      return res.status(404).json({
        error: "Aucun rapport trouvé pour cette configuration.",
      });
    }

    const reportId = reportRes.rows[0].id;

    // Récupérer le plan organisationnel lié au rapport.
    const planRes = await pool.query(
      `SELECT *
       FROM organizational_plans
       WHERE report_id = $1`,
      [reportId]
    );

    if (planRes.rows.length === 0) {
      return res.status(404).json({
        error: "Plan organisationnel introuvable.",
      });
    }

    return res.status(200).json({
      configuration: {
        id: requestRes.rows[0].id,
        title:
          requestRes.rows[0].event_type ||
          `Configuration #${requestId}`,
      },
      plan: planRes.rows[0],
    });

  } catch (err) {
    console.error(
      "GET /api/configurations/:id/plan error:",
      err
    );

    return res.status(500).json({
      error: "Erreur lors de la récupération du plan organisationnel.",
    });
  }
});

module.exports = router;
