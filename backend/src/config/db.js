
const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

pool.on("error", (err) => {
  console.error("Erreur inattendue du pool PostgreSQL :", err.message);
});

async function checkDbConnection() {
  try {
    const res = await pool.query(`
      SELECT
        current_database() AS database,
        current_user AS user,
        current_schema() AS schema,
        inet_server_addr() AS server
    `);

    return { connected: true, details: res.rows[0] };
  } catch (err) {
    return { connected: false, error: err.message };
  }
}

module.exports = { pool, checkDbConnection };
