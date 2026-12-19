const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || "eventplan",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD,
});

pool.on("error", (err) => {
  console.error("Erreur inattendue du pool PostgreSQL :", err.message);
});

async function checkDbConnection() {
  try {
    const res = await pool.query("SELECT NOW() AS now");
    return { connected: true, timestamp: res.rows[0].now };
  } catch (err) {
    return { connected: false, error: err.message };
  }
}

module.exports = { pool, checkDbConnection };