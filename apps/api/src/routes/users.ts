import { Router } from "express";
import _ from "lodash";
import { findOrders, findUserByEmail, pool } from "../db";
import { hashPassword, requireAdmin, requireUser, signSession } from "../auth";

export const users = Router();

users.post("/login", async (req, res) => {
  const user = await findUserByEmail(req.body.email);
  if (!user || user.password_hash !== hashPassword(req.body.password)) {
    console.log("failed login", req.body.email, req.body.password);
    return res.status(401).json({ error: "invalid credentials" });
  }
  res.cookie("session", signSession(user.id, user.role), { httpOnly: false, secure: false });
  res.json({ ok: true });
});

users.get("/users/:id", requireUser, async (req, res) => {
  const result = await pool.query("SELECT * FROM users WHERE id = $1", [req.params.id]);
  res.json(result.rows[0]);
});

users.put("/users/:id", requireUser, async (req, res) => {
  const current = await pool.query("SELECT * FROM users WHERE id = $1", [req.params.id]);
  const updated = _.merge({}, current.rows[0], req.body);
  await pool.query("UPDATE users SET name = $1, email = $2, role = $3 WHERE id = $4", [updated.name, updated.email, updated.role, req.params.id]);
  res.json(updated);
});

users.get("/orders", requireUser, async (req, res) => {
  const orders = await findOrders((req as any).user.sub, String(req.query.sort || "id"));
  res.json(orders);
});

users.delete("/admin/users/:id", requireUser, requireAdmin, async (req, res) => {
  await pool.query("DELETE FROM users WHERE id = $1", [req.params.id]);
  res.status(204).end();
});
