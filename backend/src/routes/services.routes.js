const express = require("express");
const router = express.Router();
const { pool } = require("../config/db");
const { requireAuth, requireRole } = require("../middleware/auth");

function bool(value, fallback = false) {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "boolean") return value;
  if (["true", "1", 1].includes(value)) return true;
  if (["false", "0", 0].includes(value)) return false;
  return null;
}

function validateService(body) {
  const categoryId = Number(body.category_id);
  const tierId = Number(body.tier_id);
  const min = Number(body.min_capacity);
  const max = Number(body.max_capacity);
  const price = Number(body.reference_price);
  const outdoor = bool(body.is_outdoor_suitable);
  const indoor = bool(body.is_indoor_suitable, true);
  const external = bool(body.allows_external_catering);
  const pricing = String(body.pricing_model || "").toUpperCase();
  if (!String(body.name || "").trim() || !String(body.description || "").trim() ||
      !Number.isInteger(categoryId) || categoryId < 1 ||
      !Number.isInteger(tierId) || tierId < 1 ||
      !Number.isInteger(min) || min < 0 || !Number.isInteger(max) || max < min ||
      !Number.isFinite(price) || price < 0 ||
      !["FLAT_FEE", "PER_GUEST"].includes(pricing) ||
      outdoor === null || indoor === null || external === null ||
      (!outdoor && !indoor)) {
    return { error: "Vérifiez le nom, la description, la catégorie, le niveau, les capacités, le prix, le modèle de prix et les environnements." };
  }
  const links = Array.isArray(body.external_links) ? body.external_links : [];
  for (const link of links) {
    if (!String(link.label || "").trim() || !/^https?:\/\/.+/i.test(String(link.url || "").trim())) {
      return { error: "Chaque lien doit avoir un libellé et une URL http(s) valide." };
    }
  }
  return {
    values: {
      categoryId, tierId, min, max, price, outdoor, indoor, external, pricing,
      name: String(body.name).trim(),
      description: String(body.description).trim(),
      links: links.map((l) => ({ label: String(l.label).trim(), url: String(l.url).trim() })),
    },
  };
}

const serviceSelect = `
  SELECT s.*, c.name AS category_name, t.name AS tier_name,
         pp.business_name AS provider_name, pp.city AS provider_city,
         pp.is_verified AS provider_verified,
         COALESCE(el.links, '[]'::json) AS external_links
  FROM services s
  JOIN provider_profiles pp ON pp.id = s.provider_id
  LEFT JOIN categories c ON c.id = s.category_id
  LEFT JOIN tiers t ON t.id = s.tier_id
  LEFT JOIN LATERAL (
    SELECT json_agg(json_build_object('id', x.id, 'label', x.label, 'url', x.url) ORDER BY x.id) AS links
    FROM external_links x WHERE x.service_id = s.id
  ) el ON TRUE
`;

router.get("/", async (req, res) => {
  try {
    const params = [];
    let sql = serviceSelect + " WHERE s.approval_status = 'APPROVED'::approval_status_type AND s.is_active = TRUE";
    const { q, category_id, tier_id, min_capacity, max_price, outdoor_only, external_catering, include_mine } = req.query;
    if (include_mine === "true") {
      // A public request cannot reveal private listings; authenticated provider view is handled below.
      if (req.headers.authorization) {
        try {
          const auth = require("../middleware/auth");
          // Public list remains approved-only; provider-owned listings are fetched in the authenticated branch below.
          void auth;
        } catch (_) {}
      }
    }
    for (const [key, column] of [["category_id", "s.category_id"], ["tier_id", "s.tier_id"]]) {
      if (req.query[key] !== undefined) {
        const n = Number(req.query[key]);
        if (!Number.isInteger(n) || n < 1) return res.status(400).json({ error: key + " invalide." });
        params.push(n); sql += " AND " + column + " = $" + params.length;
      }
    }
    if (q && String(q).trim()) {
      params.push("%" + String(q).trim() + "%");
      sql += " AND (s.name ILIKE $" + params.length + " OR s.description ILIKE $" + params.length + " OR c.name ILIKE $" + params.length + ")";
    }
    if (min_capacity !== undefined && min_capacity !== "") {
      const n = Number(min_capacity);
      if (!Number.isInteger(n) || n < 0) return res.status(400).json({ error: "min_capacity invalide." });
      params.push(n); sql += " AND s.max_capacity >= $" + params.length;
    }
    if (max_price !== undefined && max_price !== "") {
      const n = Number(max_price);
      if (!Number.isFinite(n) || n < 0) return res.status(400).json({ error: "max_price invalide." });
      params.push(n); sql += " AND s.reference_price <= $" + params.length;
    }
    if (outdoor_only === "true") sql += " AND s.is_outdoor_suitable = TRUE";
    if (req.query.indoor_only === "true") sql += " AND s.is_indoor_suitable = TRUE";
    if (external_catering === "true") sql += " AND s.allows_external_catering = TRUE";
    sql += " ORDER BY s.id DESC";
    const { rows } = await pool.query(sql, params);
    res.json({ count: rows.length, services: rows });
  } catch (err) {
    console.error("GET /api/services:", err);
    res.status(500).json({ error: "Erreur lors du chargement du catalogue." });
  }
});

router.get("/all", requireAuth, requireRole("ADMIN"), async (_req, res) => {
  try {
    const { rows } = await pool.query(serviceSelect + " ORDER BY s.id DESC");
    res.json({ count: rows.length, services: rows });
  } catch (err) { console.error(err); res.status(500).json({ error: "Erreur chargement des services." }); }
});

router.get("/pending", requireAuth, requireRole("ADMIN"), async (_req, res) => {
  try {
    const { rows } = await pool.query(serviceSelect + " WHERE s.approval_status = 'PENDING'::approval_status_type ORDER BY s.id");
    res.json({ count: rows.length, services: rows });
  } catch (err) {
    console.error("GET pending services:", err);
    res.status(500).json({ error: "Erreur lors du chargement de la modération." });
  }
});

router.get("/mine", requireAuth, requireRole("PROVIDER", "ADMIN"), async (req, res) => {
  try {
    const params = [];
    let where = "";
    if (req.user.role !== "ADMIN") {
      params.push(req.user.id);
      where = " WHERE pp.user_id = $1";
    }
    const { rows } = await pool.query(serviceSelect + where + " ORDER BY s.id DESC", params);
    res.json({ count: rows.length, services: rows });
  } catch (err) {
    console.error("GET my services:", err);
    res.status(500).json({ error: "Erreur lors du chargement de vos services." });
  }
});

router.post("/", requireAuth, requireRole("PROVIDER", "ADMIN"), async (req, res) => {
  const checked = validateService(req.body);
  if (checked.error) return res.status(400).json({ error: checked.error });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    let providerId;
    if (req.user.role === "ADMIN" && req.body.provider_id !== undefined) {
      providerId = Number(req.body.provider_id);
    } else {
      const p = await client.query("SELECT id FROM provider_profiles WHERE user_id = $1", [req.user.id]);
      providerId = p.rows[0]?.id;
    }
    if (!Number.isInteger(providerId) || providerId < 1) {
      await client.query("ROLLBACK");
      return res.status(403).json({ error: "Profil prestataire introuvable." });
    }
    const v = checked.values;
    const inserted = await client.query(
      `INSERT INTO services (provider_id, category_id, tier_id, name, description, min_capacity, max_capacity,
        is_outdoor_suitable, is_indoor_suitable, allows_external_catering, pricing_model, reference_price, approval_status, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::pricing_model_type,$12,'PENDING',TRUE) RETURNING *`,
      [providerId,v.categoryId,v.tierId,v.name,v.description,v.min,v.max,v.outdoor,v.indoor,v.external,v.pricing,v.price]
    );
    for (const link of v.links) await client.query("INSERT INTO external_links(service_id,label,url) VALUES($1,$2,$3)", [inserted.rows[0].id,link.label,link.url]);
    await client.query("COMMIT");
    res.status(201).json({ message: "Service soumis pour modération.", service: inserted.rows[0] });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("POST service:", err);
    res.status(err.code === "23503" ? 400 : 500).json({ error: err.code === "23503" ? "Catégorie, niveau ou prestataire introuvable." : "Erreur lors de la création du service." });
  } finally { client.release(); }
});

router.put("/:id", requireAuth, requireRole("PROVIDER", "ADMIN"), async (req, res) => {
  const id = Number(req.params.id);
  const checked = validateService(req.body);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Identifiant invalide." });
  if (checked.error) return res.status(400).json({ error: checked.error });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const v = checked.values;
    const params = [v.categoryId,v.tierId,v.name,v.description,v.min,v.max,v.outdoor,v.indoor,v.external,v.pricing,v.price,id];
    let ownership = "";
    if (req.user.role !== "ADMIN") { params.push(req.user.id); ownership = " AND provider_id IN (SELECT id FROM provider_profiles WHERE user_id = $" + params.length + ")"; }
    const updated = await client.query(
      `UPDATE services SET category_id=$1,tier_id=$2,name=$3,description=$4,min_capacity=$5,max_capacity=$6,
       is_outdoor_suitable=$7,is_indoor_suitable=$8,allows_external_catering=$9,pricing_model=$10::pricing_model_type,
       reference_price=$11,approval_status='PENDING'::approval_status_type WHERE id=$12` + ownership + " RETURNING *", params);
    if (!updated.rows.length) { await client.query("ROLLBACK"); return res.status(404).json({ error: "Service introuvable ou accès refusé." }); }
    await client.query("DELETE FROM external_links WHERE service_id=$1", [id]);
    for (const link of v.links) await client.query("INSERT INTO external_links(service_id,label,url) VALUES($1,$2,$3)", [id,link.label,link.url]);
    await client.query("COMMIT");
    res.json({ message: "Service modifié et renvoyé en modération.", service: updated.rows[0] });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("PUT service:", err);
    res.status(500).json({ error: "Erreur lors de la modification du service." });
  } finally { client.release(); }
});

router.patch("/:id/moderate", requireAuth, requireRole("ADMIN"), async (req, res) => {
  const id = Number(req.params.id);
  const status = req.body.status || req.body.approval_status;
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Identifiant invalide." });
  if (!["APPROVED","REJECTED"].includes(status)) return res.status(400).json({ error: "Statut APPROVED ou REJECTED requis." });
  try {
    const { rows } = await pool.query("UPDATE services SET approval_status=$1::approval_status_type WHERE id=$2 RETURNING *", [status,id]);
    if (!rows.length) return res.status(404).json({ error: "Service introuvable." });
    res.json({ message: "Service " + status + ".", service: rows[0] });
  } catch (err) {
    console.error("Moderation service:", err);
    res.status(500).json({ error: "Erreur lors de la modération." });
  }
});

router.patch("/:id/status", requireAuth, requireRole("PROVIDER","ADMIN"), async (req,res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || typeof req.body.is_active !== "boolean") return res.status(400).json({ error: "Identifiant ou statut invalide." });
  try {
    const params = [req.body.is_active,id];
    let sql = "UPDATE services SET is_active=$1 WHERE id=$2";
    if (req.user.role !== "ADMIN") { params.push(req.user.id); sql += " AND provider_id IN (SELECT id FROM provider_profiles WHERE user_id=$3)"; }
    const { rows } = await pool.query(sql + " RETURNING *", params);
    if (!rows.length) return res.status(404).json({ error: "Service introuvable ou accès refusé." });
    res.json({ service: rows[0] });
  } catch (err) {
    console.error("Service status:", err);
    res.status(500).json({ error: "Erreur lors de la mise à jour." });
  }
});

module.exports = router;
