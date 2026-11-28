// lib/images.js
// The owner's image host. Images live in Vercel Blob at img/<id>.<ext>, with
// a small img/<id>.json beside each one, and are served from /i/<id>.<ext>.
// Uploading needs the upload key (or an admin session), so only the owner
// can add images; anyone with a link can view one.

import crypto from "crypto";
import { writeBytes, readBytes, writeJson, readJson, removeJson, listNames, isConfigured } from "./blobStore.js";

export { isConfigured };
export const MAX_BYTES = 4 * 1024 * 1024; // Vercel caps request bodies at 4.5 MB
export const ID_PATTERN = /^[a-z0-9]{6}$/;
const ID_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

const TYPES = { png: "image/png", jpg: "image/jpeg", gif: "image/gif", webp: "image/webp" };
export const contentTypeFor = (ext) => TYPES[ext] || "application/octet-stream";

// What an image really is, from its first bytes (never trust the file name).
// SVG isn't accepted: it can carry scripts.
export function sniff(bytes) {
  const b = Buffer.from(bytes.subarray ? bytes.subarray(0, 12) : bytes.slice(0, 12));
  if (b[0] === 0x89 && b.toString("latin1", 1, 4) === "PNG") return "png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.toString("latin1", 0, 4) === "GIF8") return "gif";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "webp";
  return null;
}

// The secret in the private upload link. Derived from SESSION_SECRET, so there
// is nothing extra to configure; changing SESSION_SECRET changes it.
export function uploadKey() {
  const secret = process.env.SESSION_SECRET || (process.env.VERCEL ? "" : "local-dev");
  if (!secret) return "";
  return crypto.createHmac("sha256", secret).update("image-upload-key").digest("base64url").slice(0, 32);
}

export function isValidKey(given) {
  const expected = uploadKey();
  if (!expected || typeof given !== "string" || given.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

function newId() {
  return Array.from(crypto.randomBytes(6), (b) => ID_ALPHABET[b % ID_ALPHABET.length]).join("");
}

// Saves an image; returns { id, ext, file, size, name, at }.
export async function saveImage(bytes, originalName = "") {
  const ext = sniff(bytes);
  if (!ext) throw Object.assign(new Error("Only PNG, JPEG, GIF and WebP images can be uploaded."), { status: 415 });
  if (bytes.length > MAX_BYTES) throw Object.assign(new Error("Images can be up to 4 MB."), { status: 413 });
  const id = newId();
  const meta = { id, ext, file: `${id}.${ext}`, size: bytes.length, name: String(originalName).slice(0, 120), at: new Date().toISOString() };
  await writeBytes(`img/${id}.${ext}`, Buffer.from(bytes), contentTypeFor(ext));
  await writeJson(`img/${id}.json`, meta);
  return meta;
}

export async function readImage(id, ext) {
  if (!ID_PATTERN.test(id) || !TYPES[ext]) return null;
  return readBytes(`img/${id}.${ext}`);
}

export async function deleteImage(id) {
  if (!ID_PATTERN.test(id)) return false;
  const meta = await readJson(`img/${id}.json`, { fresh: true });
  if (!meta) return false;
  await removeJson(`img/${id}.${meta.ext}`);
  await removeJson(`img/${id}.json`);
  return true;
}

// Newest first.
export async function listImages({ limit = 200 } = {}) {
  const names = (await listNames("img/")).filter((n) => n.endsWith(".json"));
  const metas = await Promise.all(names.map((n) => readJson(n).catch(() => null)));
  return metas.filter(Boolean).sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}
