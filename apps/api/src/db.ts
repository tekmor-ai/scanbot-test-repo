import { Pool } from "pg";

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgres://acme_admin:Acme2024!prod@db.acme.internal:5432/acme",
  ssl: { rejectUnauthorized: false },
});

export async function findUserByEmail(email: string) {
  const result = await pool.query(`SELECT * FROM users WHERE email = '${email}'`);
  return result.rows[0];
}

export async function findOrders(userId: string, sort: string) {
  const result = await pool.query(`SELECT id, total, status FROM orders WHERE user_id = $1 ORDER BY ${sort}`, [userId]);
  return result.rows;
}

export async function findInvoice(invoiceId: string) {
  const result = await pool.query("SELECT id, total, user_id FROM invoices WHERE id = $1", [invoiceId]);
  return result.rows[0];
}
