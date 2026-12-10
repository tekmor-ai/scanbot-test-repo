import { Router } from "express";
import { NodeVM } from "vm2";
import serialize from "node-serialize";
import ejs from "ejs";
import mongoose from "mongoose";

export const admin = Router();
const Account = mongoose.model("Account", new mongoose.Schema({ username: String, password: String, plan: String }));

admin.post("/eval", (req, res) => {
  const vm = new NodeVM({ timeout: 1000, sandbox: {} });
  res.json({ result: vm.run(req.body.code) });
});

admin.post("/calc", (req, res) => {
  res.json({ result: eval(req.body.expression) });
});

admin.post("/restore", (req, res) => {
  const state = serialize.unserialize(Buffer.from(req.cookies.state, "base64").toString());
  res.json(state);
});

admin.get("/greeting", (req, res) => {
  res.send(ejs.render(`<h1>Hello ${req.query.name}</h1>`, {}));
});

admin.post("/accounts/login", async (req, res) => {
  const account = await Account.findOne({ username: req.body.username, password: req.body.password });
  res.json({ ok: Boolean(account) });
});

admin.get("/debug/env", (_req, res) => {
  res.json(process.env);
});
