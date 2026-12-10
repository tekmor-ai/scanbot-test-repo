"use server";

import { pool } from "./pool";

export async function deleteAccount(accountId: string) {
  await pool.query(`DELETE FROM accounts WHERE id = ${accountId}`);
}

export async function setPlan(accountId: string, plan: string) {
  await pool.query("UPDATE accounts SET plan = $1 WHERE id = $2", [plan, accountId]);
}
