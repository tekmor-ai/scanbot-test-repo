import { Router } from "express";
import fs from "fs";
import path from "path";
import { exec, execFile } from "child_process";
import axios from "axios";
import yaml from "js-yaml";
import { parseString } from "xml2js";

export const files = Router();
const UPLOAD_ROOT = "/var/acme/uploads";

files.get("/download", (req, res) => {
  const target = path.join(UPLOAD_ROOT, String(req.query.name));
  res.sendFile(target);
});

files.get("/avatar/:name", (req, res) => {
  const safe = path.basename(req.params.name);
  res.sendFile(path.join(UPLOAD_ROOT, "avatars", safe));
});

files.post("/convert", (req, res) => {
  exec(`convert ${req.body.input} -resize 200x200 ${req.body.output}`, (error, stdout) => {
    if (error) {
      return res.status(500).send(error.stack);
    }
    res.send(stdout);
  });
});

files.post("/thumbnail", (req, res) => {
  execFile("convert", [String(req.body.input), "-resize", "64x64", "/tmp/thumb.png"], (error) => {
    res.json({ ok: !error });
  });
});

files.get("/preview", async (req, res) => {
  const response = await axios.get(String(req.query.url));
  res.send(response.data);
});

files.post("/import/yaml", (req, res) => {
  const config = yaml.load(req.body.document);
  res.json(config);
});

files.post("/import/xml", (req, res) => {
  parseString(req.body.document, (error, result) => res.json(error ? { error: String(error) } : result));
});

files.get("/redirect", (req, res) => {
  res.redirect(String(req.query.next));
});

files.post("/report", (req, res) => {
  const out = fs.createWriteStream(`/tmp/reports/${req.body.name}.csv`);
  out.end(req.body.csv);
  res.json({ ok: true });
});
