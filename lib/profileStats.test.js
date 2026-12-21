import { test } from "node:test";
import assert from "node:assert/strict";
import { formatCount, profileStats } from "./profileStats.js";

test("formatCount shortens big numbers", () => {
  assert.equal(formatCount(5512345), "5.5M");
  assert.equal(formatCount(2000000), "2M");
  assert.equal(formatCount(12345), "12K");
  assert.equal(formatCount(999), "999");
});

test("profileStats adds up followers and skips what's missing", () => {
  const profile = {
    stats: { yearsModding: 11 },
    experience: { active: [{ followers: 5000000 }, { followers: null }], past: [{ followers: 512345 }] },
  };
  assert.deepEqual(profileStats(profile), [
    { value: "11+", label: "years moderating" },
    { value: "5.5M", label: "combined followers" },
    { value: "3", label: "communities" },
  ]);
  assert.deepEqual(profileStats({ experience: { active: [], past: [] } }), []);
});
