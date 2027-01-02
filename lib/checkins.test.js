import { test } from "node:test";
import assert from "node:assert/strict";
import { leaderboard, rankOf, withCount, parseRequest } from "./checkins.js";

test("parseRequest reads the customapi link and rejects odd values", () => {
  const q = (s) => new URLSearchParams(s);
  assert.deepEqual(parseRequest(q("id=123&login=Matt_&name=Matt_&count=7")), { id: "123", login: "matt_", name: "Matt_", count: 7 });
  assert.deepEqual(parseRequest(q("id=123&login=matt&count=0")), { id: "123", login: "matt", name: "matt", count: 0 });
  assert.equal(parseRequest(q("id=$(user.provider_id)&login=matt&count=1")), null);
  assert.equal(parseRequest(q("id=123&login=matt&count=[Error: x]")), null);
  assert.equal(parseRequest(q("id=123&login=matt&count=-1")), null);
  assert.equal(parseRequest(q("id=123&login=bad name&count=1")), null);
});

test("withCount keeps the latest count and when it was reached", () => {
  let d = withCount({ users: {} }, { id: "1", login: "a", name: "A", count: 3, at: "2027-01-01" });
  d = withCount(d, { id: "1", login: "a", name: "A", count: 3, at: "2027-01-05" });
  assert.equal(d.users["1"].at, "2027-01-01");
  d = withCount(d, { id: "1", login: "a", name: "A", count: 4, at: "2027-01-06" });
  assert.deepEqual(d.users["1"], { login: "a", name: "A", count: 4, at: "2027-01-06" });
});

test("leaderboard sorts by count, ties to whoever got there first", () => {
  const d = {
    users: {
      1: { login: "a", name: "A", count: 5, at: "2027-01-03" },
      2: { login: "b", name: "B", count: 9, at: "2027-01-02" },
      3: { login: "c", name: "C", count: 5, at: "2027-01-01" },
      4: { login: "d", name: "D", count: 0, at: "2027-01-01" },
    },
  };
  assert.deepEqual(leaderboard(d).map((u) => [u.rank, u.login]), [[1, "b"], [2, "c"], [2, "a"]]);
  assert.equal(leaderboard(d, 1).length, 1);
  assert.equal(rankOf(d, "1"), 2);
  assert.equal(rankOf(d, "2"), 1);
  assert.equal(rankOf(d, "9"), 0);
});
