import { test } from "node:test";
import assert from "node:assert/strict";
import { sniff, uploadKey, isValidKey } from "./images.js";

test("sniff tells image types from their bytes", () => {
  assert.equal(sniff(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), "png");
  assert.equal(sniff(Buffer.from([0xff, 0xd8, 0xff, 0xe0])), "jpg");
  assert.equal(sniff(Buffer.from("GIF89a")), "gif");
  assert.equal(sniff(Buffer.from("RIFF\0\0\0\0WEBPVP8 ")), "webp");
  assert.equal(sniff(Buffer.from("<svg xmlns=")), null);
  assert.equal(sniff(Buffer.from("<html>")), null);
});

test("the upload key comes from SESSION_SECRET and is checked exactly", () => {
  process.env.SESSION_SECRET = "a";
  const a = uploadKey();
  assert.equal(a.length, 32);
  assert.equal(isValidKey(a), true);
  assert.equal(isValidKey(a.slice(0, -1) + (a.endsWith("x") ? "y" : "x")), false);
  assert.equal(isValidKey(""), false);
  assert.equal(isValidKey(undefined), false);
  process.env.SESSION_SECRET = "b";
  assert.notEqual(uploadKey(), a);
  delete process.env.SESSION_SECRET;
});
