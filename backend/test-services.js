
const { pool } = require("./src/config/db");

async function testServices() {
  try {
    const result = await pool.query(`
      SELECT id, name, is_outdoor_suitable, reference_price
      FROM services
      WHERE approval_status = 'APPROVED'
      AND is_active = TRUE
      ORDER BY id
    `);

    console.table(result.rows);
  } catch (error) {
    console.error(error);
  } finally {
    await pool.end();
  }
}

testServices();
