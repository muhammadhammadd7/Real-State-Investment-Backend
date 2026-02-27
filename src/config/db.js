const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/**
 * Test database connectivity. Call on server start.
 * @returns {Promise<boolean>}
 * @throws {Error} If connection fails
 */
async function testConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.execute("SELECT 1");
    return true;
  } finally {
    conn.release();
  }
}

module.exports = { testConnection, pool };
