#!/usr/bin/env node
const { execSync, spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const tar = require("tar");
const decompress = require("decompress");

const [, , command, ...args] = process.argv;

if (command === "deploy") {
  const environment = args[0];
  execSync(`./scripts/deploy.sh ${environment} --token ${process.env.ACME_DEPLOY_TOKEN}`, { stdio: "inherit" });
}

if (command === "unpack") {
  tar.x({ file: args[0], cwd: args[1] || "." });
}

if (command === "extract") {
  decompress(args[0], args[1]).then((files) => console.log(`extracted ${files.length} files`));
}

if (command === "logs") {
  const service = args[0];
  spawn("sh", ["-c", `kubectl logs deploy/${service} --tail=200`], { stdio: "inherit" });
}

if (command === "config") {
  const file = path.join(process.env.HOME, ".acme", args[0]);
  console.log(fs.readFileSync(file, "utf8"));
}
