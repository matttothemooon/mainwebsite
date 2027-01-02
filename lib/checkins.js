// Channel-point check-in counts, for the homepage leaderboard.
//
// Fossabot keeps the real count for each person in a counter
// (checkin<twitch id>) but can't list its counters. So the check-in reward
// and !getcheckins send the count here through $(customapi), and this keeps
// the latest count per person. People show up once they check in or use
// !getcheckins after this is set up.
import { readJson, writeJson } from "./blobStore.js";

const FILE = "checkins.json";
const MAX_PEOPLE = 5000;

// { users: { [twitchId]: { login, name, count, at } } }
export async function getCheckins({ fresh = false } = {}) {
  const data = await readJson(FILE, { fresh }).catch((err) => {
    console.error("Reading check-ins failed:", err.message);
    return null;
  });
  return data && typeof data.users === "object" ? data : { users: {} };
}

// Top people by count (ties listed by whoever reached it first), with their place.
export function leaderboard(data, limit = 10) {
  return Object.entries(data?.users || {})
    .map(([id, u]) => ({ id, ...u }))
    .filter((u) => u.count > 0)
    .sort((a, b) => b.count - a.count || String(a.at).localeCompare(String(b.at)))
    .slice(0, limit)
    // Equal counts share a place, like the chat reply says.
    .map((u, i, list) => ({ ...u, rank: 1 + list.findIndex((x) => x.count === u.count) }));
}

// The person's place among everyone (1 = most check-ins).
export function rankOf(data, id) {
  const me = data?.users?.[id];
  if (!me) return 0;
  return 1 + Object.values(data.users).filter((u) => u.count > me.count).length;
}

// Record a person's current count (from Fossabot, so it is always the real
// total). Returns the updated data.
export function withCount(data, { id, login, name, count, at = new Date().toISOString() }) {
  const users = { ...(data?.users || {}) };
  const prev = users[id];
  users[id] = {
    login: login || prev?.login || "",
    name: name || login || prev?.name || "",
    count,
    // When they reached this count, so ties go to whoever got there first.
    at: prev && prev.count === count ? prev.at : at,
  };
  // Keep the file small: drop the lowest counts if it ever gets huge.
  const ids = Object.keys(users);
  if (ids.length > MAX_PEOPLE) {
    ids.sort((a, b) => users[a].count - users[b].count).slice(0, ids.length - MAX_PEOPLE).forEach((k) => delete users[k]);
  }
  return { users };
}

export async function recordCount(person) {
  const next = withCount(await getCheckins({ fresh: true }), person);
  await writeJson(FILE, next);
  return next;
}

// Parses the numbers and names from the customapi link. Returns null when
// something is missing or odd.
export function parseRequest(params) {
  const id = String(params.get("id") || "").trim();
  const login = String(params.get("login") || "").trim().toLowerCase();
  const name = String(params.get("name") || "").trim().slice(0, 40);
  const count = Number(params.get("count"));
  if (!/^\d{1,20}$/.test(id) || !/^[a-z0-9_]{1,25}$/.test(login)) return null;
  if (!Number.isInteger(count) || count < 0 || count > 1e7) return null;
  return { id, login, name: name || login, count };
}
