const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");

const ALLOWED_PUBLIC_ROLES = new Set(["CLIENT", "PROVIDER"]);
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
const PHONE_REGEX = /^[+\d\s\-()]{8,20}$/;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET must be set in production.");
    }
    return "dev_secret_change_me";
  }
  return secret;
}

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    getJwtSecret(),
    { expiresIn: JWT_EXPIRES_IN }
  );
}

async function register(req, res) {
  const client = await pool.connect();
  try {
    const fullName = String(req.body.full_name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const requestedRole = String(req.body.role || "CLIENT").toUpperCase();
    const role = ALLOWED_PUBLIC_ROLES.has(requestedRole) ? requestedRole : "CLIENT";

    if (!fullName || !email || password.length < 8) {
      return res.status(400).json({
        error: "Nom complet, email valide et mot de passe (8 caractères minimum) requis.",
      });
    }

    let businessName = null;
    let city = null;
    let phone = null;
    let description = null;

    if (role === "PROVIDER") {
      businessName = String(req.body.business_name || `${fullName} Events`).trim();
      city = String(req.body.city || "Goma").trim();
      phone = req.body.phone ? String(req.body.phone).trim() : "";
      description = req.body.description ? String(req.body.description).trim() : null;

      if (!phone) {
        return res.status(400).json({
          error: "Le numéro de téléphone est obligatoire pour un prestataire.",
        });
      }

      if (!PHONE_REGEX.test(phone)) {
        return res.status(400).json({
          error: "Format de numéro de téléphone invalide.",
        });
      }
    }

    const existing = await client.query("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: "Cet email est déjà utilisé." });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await client.query("BEGIN");

    const userRes = await client.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, email, role, created_at`,
      [fullName, email, passwordHash, role]
    );
    const user = userRes.rows[0];

    if (role === "PROVIDER") {
      await client.query(
        `INSERT INTO provider_profiles (user_id, business_name, city, phone, description, is_verified)
         VALUES ($1, $2, $3, $4, $5, FALSE)`,
        [user.id, businessName, city, phone, description]
      );
    }

    await client.query("COMMIT");

    const token = signToken(user);
    return res.status(201).json({
      message: "Compte créé avec succès.",
      token,
      user,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Erreur register :", err);
    return res.status(500).json({ error: "Erreur serveur lors de l'inscription." });
  } finally {
    client.release();
  }
}

async function login(req, res) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({ error: "Email et mot de passe requis." });
    }

    const result = await pool.query(
      `SELECT id, full_name, email, password_hash, role
       FROM users
       WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Identifiants invalides." });
    }

    const user = result.rows[0];
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: "Identifiants invalides." });
    }

    const token = signToken(user);
    return res.status(200).json({
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Erreur login :", err);
    return res.status(500).json({ error: "Erreur serveur lors de la connexion." });
  }
}

async function me(req, res) {
  try {
    const result = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.role, u.created_at,
              p.id AS provider_profile_id, p.business_name, p.city, p.phone, p.is_verified
       FROM users u
       LEFT JOIN provider_profiles p ON p.user_id = u.id
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Utilisateur introuvable." });
    }

    return res.status(200).json({ user: result.rows[0] });
  } catch (err) {
    console.error("Erreur me :", err);
    return res.status(500).json({ error: "Erreur serveur." });
  }
}

module.exports = { register, login, me };