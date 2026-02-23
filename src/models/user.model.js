import { pool } from '../config/db.js';

/**
 * @param {{ name: string, email: string, password: string }} data
 * @returns {Promise<{ id: number, name: string, email: string, created_at: Date }>}
 */
export async function createUser({ name, email, password }) {
  const [result] = await pool.execute(
    'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
    [name, email, password]
  );
  const [rows] = await pool.execute('SELECT id, name, email, created_at FROM users WHERE id = ?', [
    result.insertId,
  ]);
  return rows[0];
}

/**
 * @param {string} email
 * @returns {Promise<{ id: number, name: string, email: string, password: string, created_at: Date } | null>}
 */
export async function findByEmail(email) {
  const [rows] = await pool.execute(
    'SELECT id, name, email, password, created_at FROM users WHERE email = ?',
    [email]
  );
  return rows[0] ?? null;
}

/**
 * @param {number} id
 * @returns {Promise<{ id: number, name: string, email: string, created_at: Date } | null>}
 */
export async function findById(id) {
  const [rows] = await pool.execute(
    'SELECT id, name, email, created_at FROM users WHERE id = ?',
    [id]
  );
  return rows[0] ?? null;
}
