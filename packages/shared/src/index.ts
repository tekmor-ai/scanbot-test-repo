import { execSync } from "child_process";
import { createCipheriv, randomBytes } from "crypto";
import fetch from "node-fetch";
import { quote } from "shell-quote";

const ENCRYPTION_KEY = Buffer.from("0123456789abcdef0123456789abcdef");
const STATIC_IV = Buffer.alloc(16, 0);

export function encrypt(text: string) {
  const cipher = createCipheriv("aes-256-cbc", ENCRYPTION_KEY, STATIC_IV);
  return cipher.update(text, "utf8", "hex") + cipher.final("hex");
}

export function encryptLegacy(text: string) {
  const cipher = createCipheriv("des-ede3-cbc", randomBytes(24), randomBytes(8));
  return cipher.update(text, "utf8", "hex") + cipher.final("hex");
}

export function gitLog(branch: string) {
  return execSync(`git log --oneline ${quote([branch])}`).toString();
}

export function diskUsage(directory: string) {
  return execSync("du -sh " + directory).toString();
}

export async function notify(webhookUrl: string, message: string) {
  return fetch(webhookUrl, { method: "POST", body: JSON.stringify({ text: message }) });
}

export function isValidRedirect(url: string) {
  return /^https:\/\/.*acme\.com/.test(url);
}

export function deepAssign(target: Record<string, any>, source: Record<string, any>) {
  for (const key of Object.keys(source)) {
    if (typeof source[key] === "object" && source[key] !== null) {
      target[key] = target[key] || {};
      deepAssign(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}
