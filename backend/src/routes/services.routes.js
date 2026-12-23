const express = require("express");
const router = express.Router();
const { pool } = require("../config/db");
const { requireAuth, requireRole } = require("../middleware/auth");

function parseStrictBoolean(value, defaultValue = false) {
  if (value === undefined || value === null || value === "") return defaultValue;
  if (typeof value === "boolean") return value;
  if (value === "true" || value === 1 || value === "1") return true;
  if (value === "false" || value === 0 || value === "0") return false;
  return null;
}

// 1. Catalogue public : uniquement APPROVED et actifs
router.get("/", async (req, res) => {
  try {
    const { category_id, tier_id, outdoor_only, external_catering } = req.query;
    const params = [];
    let sql = `
      SELECT
        s.id,
        s.provider_id,
        s.category_id,
        s.tier_id,
        s.name,
        s.description,
        s.min_capacity,
        s.max_capacity,
        s.is_outdoor_suitable,
        s.allows_external_catering,
        s.pricing_model,
        s.reference_price,
        s.approval_status,
        s.is_active,
        pp.business_name AS provider_name,
        pp.city AS provider_city,
        pp.is_verified AS provider_verified
      FROM services s
      JOIN provider_profiles pp ON pp.id = s.provider_id
      WHERE s.approval_status = 'APPROVED'::approval_status_type
        AND s.is_active = TRUE
    `;

    if (category_id !== undefined) {
      const catId = Number(category_id);
      if (!Number.isInteger(catId) || catId <= 0) {
        return res.status(400).json({ error: "category_id invalide." });
      }
      params.push(catId);
      sql += ` AND s.category_id = $${params.length}`;
    }

    if (tier_id !== undefined) {
      const tierId = Number(tier_id);
      if (!Number.isInteger(tierId) || tierId <= 0) {
        return res.status(400).json({ error: "tier_id invalide." });
      }
      params.push(tierId);
      sql += ` AND s.tier_id = $${params.length}`;
    }

    if (outdoor_only === "true") {
      sql += " AND s.is_outdoor_suitable = TRUE";
    }

    if (external_catering === "true") {
      sql += " AND s.allows_external_catering = TRUE";
    }

    sql += " ORDER BY s.id DESC";
    const { rows } = await pool.query(sql, params);
    return res.status(200).json({ count: rows.length, services: rows });
  } catch (err) {
    console.error("GET /api/services error:", err);
    return res.status(500).json({ error: "Erreur lors du chargement du catalogue." });
  }
});

// 2. File de modération (ADMIN uniquement)
router.get(
  "/pending",
  requireAuth,
  requireRole("ADMIN"),
  async (req, res) => {
    try {
      const { rows } = await pool.query(
        `SELECT
           s.*,
           pp.business_name AS provider_name,
           pp.city AS provider_city
         FROM services s
         JOIN provider_profiles pp ON pp.id = s.provider_id
         WHERE s.approval_status = 'PENDING'::approval_status_type
         ORDER BY s.id ASC`
      );
      return res.status(200).json({ count: rows.length, services: rows });
    } catch (err) {
      console.error("GET /api/services/pending error:", err);
      return res.status(500).json({ error: "Erreur lors du chargement de la file de modération." });
    }
  }
);

// 3. Soumission d'un service par un PROVIDER (ou ADMIN avec provider_id) -> PENDING
router.post(
  "/",
  requireAuth,
  requireRole("PROVIDER", "ADMIN"),
  async (req, res) => {
    const client = await pool.connect();
    try {
      const {
        provider_id,
        category_id,
        tier_id,
        name,
        description,
        min_capacity,
        max_capacity,
        is_outdoor_suitable,
        allows_external_catering,
        pricing_model,
        reference_price,
      } = req.body;

      const catId = Number(category_id);
      const tierId = Number(tier_id);
      const minCap = Number(min_capacity);
      const maxCap = Number(max_capacity);
      const refPrice = Number(reference_price);
      const outdoorSuitable = parseStrictBoolean(is_outdoor_suitable, false);
      const externalCateringAllowed = parseStrictBoolean(allows_external_catering, false);

      if (
        !name ||
        !String(name).trim() ||
        !description ||
        !String(description).trim() ||
        !pricing_model ||
        !Number.isInteger(catId) ||
        catId <= 0 ||
        !Number.isInteger(tierId) ||
        tierId <= 0 ||
        !Number.isInteger(minCap) ||
        minCap < 0 ||
        !Number.isInteger(maxCap) ||
        maxCap < minCap ||
        Number.isNaN(refPrice) ||
        refPrice < 0 ||
        outdoorSuitable === null ||
        externalCateringAllowed === null
      ) {
        return res.status(400).json({
          error:
            "Champs requis invalides : name, description, category_id, tier_id, min_capacity, max_capacity (>= min_capacity), pricing_model, reference_price (>= 0), et booléens valides pour is_outdoor_suitable / allows_external_catering.",
        });
      }

      await client.query("BEGIN");

      let providerId;
      if (req.user.role === "ADMIN" && provider_id !== undefined) {
        providerId = Number(provider_id);
        const checkProv = await client.query(
          "SELECT id FROM provider_profiles WHERE id = $1",
          [providerId]
        );
        if (checkProv.rows.length === 0) {
          await client.query("ROLLBACK");
          return res.status(404).json({ error: "Profil prestataire cible introuvable." });
        }
      } else {
        const providerRes = await client.query(
          "SELECT id FROM provider_profiles WHERE user_id = $1",
          [req.user.id]
        );
        if (providerRes.rows.length === 0) {
          await client.query("ROLLBACK");
          return res.status(403).json({
            error: "Profil prestataire introuvable pour ce compte.",
          });
        }
        providerId = providerRes.rows[0].id;
      }

      const insertRes = await client.query(
        `INSERT INTO services (
           provider_id,
           category_id,
           tier_id,
           name,
           description,
           min_capacity,
           max_capacity,
           is_outdoor_suitable,
           allows_external_catering,
           pricing_model,
           reference_price,
           approval_status,
           is_active
         )
         VALUES (
           $1, $2, $3, $4, $5, $6, $7, $8, $9,
           $10::pricing_model_type,
           $11,
           'PENDING'::approval_status_type,
           TRUE
         )
         RETURNING *`,
        [
          providerId,
          catId,
          tierId,
          String(name).trim(),
          String(description).trim(),
          minCap,
          maxCap,
          outdoorSuitable,
          externalCateringAllowed,
          String(pricing_model).trim(),
          refPrice,
        ]
      );

      await client.query("COMMIT");
      return res.status(201).json({
        message: "Service soumis pour modération.",
        service: insertRes.rows[0],
      });
    } catch (err) {
      await client.query("ROLLBACK");
      if (err.code === "23503") {
        return res.status(400).json({ error: "category_id, tier_id ou provider_id inexistant." });
      }
      if (err.code === "22P02") {
        return res.status(400).json({ error: "Valeur invalide pour pricing_model ou type SQL." });
      }
      console.error("POST /api/services error:", err);
      return res.status(500).json({ error: "Erreur lors de la création du service." });
    } finally {
      client.release();
    }
  }
);

// 4. Modération ADMIN : APPROVED ou REJECTED
router.patch(
  "/:id/moderate",
  requireAuth,
  requireRole("ADMIN"),
  async (req, res) => {
    try {
      const serviceId = Number(req.params.id);
      const { status } = req.body;

      if (!Number.isInteger(serviceId) || serviceId <= 0) {
        return res.status(400).json({ error: "Identifiant de service invalide." });
      }

      if (!["APPROVED", "REJECTED"].includes(status)) {
        return res.status(400).json({
          error: "Le statut doit être 'APPROVED' ou 'REJECTED'.",
        });
      }

      const updated = await pool.query(
        `UPDATE services
         SET approval_status = $1::approval_status_type
         WHERE id = $2
         RETURNING *`,
        [status, serviceId]
      );

      if (updated.rows.length === 0) {
        return res.status(404).json({ error: "Service introuvable." });
      }

      return res.status(200).json({
        message: `Service marqué ${status}.`,
        service: updated.rows[0],
      });
    } catch (err) {
      console.error("PATCH /api/services/:id/moderate error:", err);
      return res.status(500).json({ error: "Erreur lors de la modération." });
    }
  }
);

// 5. Soft-delete / activation (propriétaire PROVIDER ou ADMIN)
router.patch(
  "/:id/status",
  requireAuth,
  requireRole("PROVIDER", "ADMIN"),
  async (req, res) => {
    try {
      const serviceId = Number(req.params.id);
      const { is_active } = req.body;

      if (!Number.isInteger(serviceId) || serviceId <= 0 || typeof is_active !== "boolean") {
        return res.status(400).json({
          error: "Paramètres invalides ('id' entier positif, 'is_active' booléen).",
        });
      }

      let sql = "UPDATE services SET is_active = $1 WHERE id = $2 RETURNING *";
      const params = [is_active, serviceId];

      if (req.user.role !== "ADMIN") {
        sql = `
          UPDATE services s
          SET is_active = $1
          FROM provider_profiles pp
          WHERE s.id = $2
            AND s.provider_id = pp.id
            AND pp.user_id = $3
          RETURNING s.*
        `;
        params.push(req.user.id);
      }

      const updated = await pool.query(sql, params);

      if (updated.rows.length === 0) {
        return res.status(404).json({ error: "Service introuvable ou accès refusé." });
      }

      return res.status(200).json({ service: updated.rows[0] });
    } catch (err) {
      console.error("PATCH /api/services/:id/status error:", err);
      return res.status(500).json({ error: "Erreur lors de la mise à jour du statut." });
    }
  }
);

module.exports = router;