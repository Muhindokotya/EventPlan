const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { pool } = require("../config/db");

const router = express.Router();

function getUserId(req) {
  return req.user?.id ?? req.user?.userId ?? req.user?.sub;
}

router.get("/profile", requireAuth, async (req, res, next) => {
  try {
    if (req.user?.role !== "PROVIDER") {
      return res.status(403).json({ error: "Réservé aux prestataires (PROVIDER)." });
    }

    const userId = getUserId(req);
    const { rows } = await pool.query(
      "SELECT * FROM provider_profiles WHERE user_id = $1",
      [userId]
    );

    return res.json({ profile: rows[0] || null });
  } catch (err) {
    return next(err);
  }
});

router.put("/profile", requireAuth, async (req, res, next) => {
  try {
    if (req.user?.role !== "PROVIDER") {
      return res.status(403).json({ error: "Réservé aux prestataires (PROVIDER)." });
    }

    const userId = getUserId(req);
    const businessName = (req.body.business_name ?? req.body.businessName ?? "").trim();
    const city = (req.body.city ?? "").trim();
    const phone = (req.body.phone ?? "").trim();
    const logoUrl = (req.body.logo_url ?? req.body.logoUrl ?? "").trim() || null;
    const description = (req.body.description ?? "").trim() || null;

    if (!businessName || !city || !phone) {
      return res.status(400).json({
        error: "Nom commercial, ville et téléphone (BR-04) sont obligatoires.",
      });
    }

    const { rows } = await pool.query(
      `UPDATE provider_profiles
       SET business_name = $1,
           city = $2,
           phone = $3,
           logo_url = $4,
           description = $5,
           updated_at = NOW()
       WHERE user_id = $6
       RETURNING *`,
      [businessName, city, phone, logoUrl, description, userId]
    );

    if (!rows.length) {
      return res.status(404).json({ error: "Profil prestataire introuvable." });
    }

    return res.json({ profile: rows[0] });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;