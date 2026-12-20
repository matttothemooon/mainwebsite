// lib/blobStore.js
// Small JSON files in Vercel Blob, used for the settings files shared on the Tools page.
// Without a Blob store (local development) files go in .dev-blob/ instead.

import fs from "fs/promises";
import path from "path";

const hasBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const useLocal = () => !hasBlob() && !process.env.VERCEL;
const LOCAL_DIR = () => path.join(process.cwd(), ".dev-blob");
const localPath = (name) => {
  if (!/^[a-z0-9][a-z0-9/_-]*.json$/.test(name) || name.includes("..")) throw new Error("bad name");
  return path.join(LOCAL_DIR(), name);
};

// Whether files can be saved on this deployment.
export const isConfigured = () => hasBlob() || useLocal();

// A Blob store is either private or public, chosen when it's created. Try
// private first and remember whichever the store accepts.
let access = "private";
async function withAccess(run) {
  try {
    return await run(access);
  } catch (err) {
    if (!/access|public|private/i.test(String(err?.message))) throw err;
    access = access === "private" ? "public" : "private";
    return run(access);
  }
}

const blob = () => import("@vercel/blob");

export async function writeJson(name, value, { overwrite = true } = {}) {
  const body = JSON.stringify(value);
  if (useLocal()) {
    const file = localPath(name);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, body, overwrite ? undefined : { flag: "wx" });
    return;
  }
  const { put } = await blob();
  await withAccess((a) =>
    put(name, body, {
      access: a,
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: overwrite,
      cacheControlMaxAge: 60,
    })
  );
}

// The parsed file, or null when it doesn't exist. `fresh` skips Blob's CDN
// cache, for files that are read, changed and written back.
export async function readJson(name, { fresh = false } = {}) {
  if (useLocal()) {
    try {
      return JSON.parse(await fs.readFile(localPath(name), "utf8"));
    } catch (err) {
      if (err.code === "ENOENT") return null;
      throw err;
    }
  }
  const { get } = await blob();
  const res = await withAccess((a) => get(name, { access: a, ...(fresh ? { useCache: false } : {}) }));
  if (!res || res.statusCode !== 200) return null;
  return JSON.parse(await new Response(res.stream).text());
}

export async function removeJson(name) {
  if (useLocal()) {
    await fs.rm(localPath(name), { force: true });
    return;
  }
  const { del } = await blob();
  await del(name);
}
