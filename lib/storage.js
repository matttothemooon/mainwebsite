// lib/storage.js
import fs from "fs/promises";
import path from "path";

const DEFAULT_GEAR = [
  { name: "Gaming PC", items: [{ label: "Example", value: "Add a product in the admin panel", url: "" }] },
  { name: "Streaming PC", items: [] },
  { name: "Peripherals", items: [] },
  { name: "Video Equipment", items: [] },
  { name: "Office Equipment", items: [] },
  { name: "Audio Equipment", items: [] },
];
// "Work with me" page and the home page's "What I do" cards.
const DEFAULT_WORK = {
  available: false,
  intro:
    "I help streamers and communities stay welcoming and run smoothly, from daily streams to major events.",
  services: [
    {
      title: "Twitch moderation",
      text: "Keeping chat welcoming on daily streams and major events: AutoMod, filters, bots and calling the hard cases.",
    },
    {
      title: "Discord setup & management",
      text: "Running servers end to end: roles, channels, staff teams, support and the day-to-day that keeps a community healthy.",
    },
    {
      title: "Bots & filters",
      text: "AutoMod rules, blocked terms and bot commands set up and tuned for your community, so problems are handled before they reach chat.",
    },
  ],
};

const DEFAULT_STATS = { yearsModding: null };

// Settings files to download from the Tools page. Each shows once a file is
// uploaded in the admin panel.
const DEFAULT_DOWNLOADS = [
  {
    id: "chatterino",
    title: "Chatterino settings",
    description: "My Chatterino setup: highlights, filters, mod buttons and layout.",
    steps:
      "Close Chatterino.\nOpen your Chatterino settings folder:\n- Windows: press Win+R and enter %APPDATA%\\Chatterino2\\Settings\n- macOS: ~/Library/Application Support/chatterino/Settings\n- Linux: ~/.local/share/chatterino/Settings\nBack up your own settings.json, then replace it with this one.\nOpen Chatterino again.",
    file: null,
  },
  {
    id: "ffz",
    title: "FrankerFaceZ settings",
    description: "My FFZ setup for modding on Twitch in the browser.",
    steps:
      "Open Twitch with FrankerFaceZ installed.\nOpen the FFZ Control Center (the FFZ icon above chat).\nGo to Data Management > Backup and Restore.\nChoose Restore and pick this file.",
    file: null,
  },
];

// Bots and apps recommended on the Tools page, grouped by category.
const DEFAULT_RECOMMENDATIONS = [
  { category: "Twitch bots", name: "Fossabot", note: "Commands, timers and spam filters.", url: "https://fossabot.com" },
  { category: "Twitch bots", name: "Nightbot", note: "Simple commands and timers.", url: "https://nightbot.tv" },
  { category: "Twitch bots", name: "Sery_Bot", note: "Stops follow-bot and hate raids.", url: "https://sery.bot" },
  { category: "Discord bots", name: "Carl-bot", note: "Reaction roles, logging and automod.", url: "https://carl.gg" },
  { category: "Desktop chat", name: "Chatterino", note: "Chat client built for modding.", url: "https://chatterino.com" },
  { category: "Desktop chat", name: "FrankerFaceZ", note: "Browser extension with mod tools for Twitch.", url: "https://www.frankerfacez.com" },
  { category: "Desktop chat", name: "7TV", note: "Extra emotes and chat features.", url: "https://7tv.app" },
  { category: "Mobile chat", name: "Chatsen", note: "iOS and Android.", url: "https://chatsen.app" },
  { category: "Mobile chat", name: "Frosty", note: "iOS and Android.", url: "https://www.frostyapp.io" },
  { category: "Mobile chat", name: "DankChat", note: "Android.", url: "https://github.com/flxrs/dankchat" },
];

const LOCAL_FILE = path.join(process.cwd(), ".dev-profile.json");
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const GITHUB_API = "https://api.github.com";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_REPOSITORY = process.env.GITHUB_REPOSITORY || "matttothemooon/mainwebsite";
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || "main";
const PROFILE_PATH = process.env.GITHUB_PROFILE_PATH || "data/profile.json";

const hasGitHub = () => Boolean(GITHUB_TOKEN && GITHUB_REPOSITORY);

const useLocalFile = () => !hasGitHub() && !process.env.VERCEL;

function requireGitHub() {
  if (!hasGitHub()) {
    throw new Error(
      "GitHub storage is not configured. Set GITHUB_TOKEN in Vercel, then redeploy."
    );
  }
}

async function githubRequest(endpoint, options = {}) {
  requireGitHub();
  const response = await fetch(`${GITHUB_API}${endpoint}`, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(options.headers || {}),
    },
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`GitHub request failed (${response.status}): ${detail}`);
  }
  return response;
}

// Shipped as the seed value and as the fallback whenever GitHub is missing
// or unreadable — the page always has something real to render.
//
// `label` is no longer displayed: links render as icons only, so it serves as
// the accessible name (aria-label / tooltip) and as the platform hint for
// relative URLs like /discord that have no hostname to detect from.
// Site-wide look and homepage layout, all editable in the admin panel.
export const SECTION_IDS = ["work", "streamers", "music", "checkins", "tools", "apps", "posts", "contact"];
export const DEFAULT_SITE = {
  brand: "mattothemoon",
  // The big heading: "<heroPrefix> <name>".
  heroPrefix: "my name is",
  // The handwritten "right now" note in the about tile; empty hides it.
  rightNow: { text: "", updated: "" },
  colors: { bg: "#0e1320", surface: "#151b2b", text: "#edf1f8", accent: "#9db8ff" },
  sections: [
    { id: "work", title: "What I do", show: true },
    { id: "streamers", title: "Channels I mod for", show: true },
    { id: "music", title: "Music", show: true },
    { id: "checkins", title: "Check-in leaderboard", show: true },
    { id: "tools", title: "Setup & settings", show: true },
    { id: "apps", title: "Bots & apps I use", show: true },
    { id: "posts", title: "Posts", show: true },
    { id: "contact", title: "Say hi", show: true },
  ],
  showStats: true,
  showNowPlaying: true,
  showClock: true,
  // Rows in the "Setup & settings" section, above the settings downloads.
  links: [{ title: "My setup", text: "My PC, peripherals and desk gear.", url: "/setup" }],
  contactText: "The easiest way to reach me is a DM on Discord.",
  footer: "mattothemoon.xyz",
};

const hex = (v, fallback) => (/^#[0-9a-f]{6}$/i.test(String(v || "")) ? String(v).toLowerCase() : fallback);

function cleanSite(raw) {
  const d = DEFAULT_SITE;
  if (!raw || typeof raw !== "object") return structuredClone(d);
  const c = raw.colors || {};
  // Every known section once, in the saved order, then any missing ones.
  const seen = new Set();
  const sections = (Array.isArray(raw.sections) ? raw.sections : [])
    .filter((x) => SECTION_IDS.includes(x?.id) && !seen.has(x.id) && seen.add(x.id))
    .map((x) => ({ id: x.id, title: str(x.title, 60) || d.sections.find((y) => y.id === x.id).title, show: x.show !== false }));
  for (const def of d.sections) if (!seen.has(def.id)) sections.push({ ...def });
  const bool = (v, fallback) => (typeof v === "boolean" ? v : fallback);
  return {
    brand: str(raw.brand, 40) || d.brand,
    heroPrefix: typeof raw.heroPrefix === "string" ? str(raw.heroPrefix, 40) : d.heroPrefix,
    rightNow: {
      text: typeof raw.rightNow?.text === "string" ? raw.rightNow.text.replace(/\r\n?/g, "\n").trim().slice(0, 280) : "",
      updated: /^\d{4}-\d{2}(-\d{2})?$/.test(raw.rightNow?.updated || "") ? raw.rightNow.updated : "",
    },
    colors: { bg: hex(c.bg, d.colors.bg), surface: hex(c.surface, d.colors.surface), text: hex(c.text, d.colors.text), accent: hex(c.accent, d.colors.accent) },
    sections,
    showStats: bool(raw.showStats, d.showStats),
    showNowPlaying: bool(raw.showNowPlaying, d.showNowPlaying),
    showClock: bool(raw.showClock, d.showClock),
    links: Array.isArray(raw.links)
      ? raw.links.slice(0, 12).map((l) => ({ title: str(l?.title, 60), text: str(l?.text, 160), url: safeUrl(l?.url) })).filter((l) => l.title && l.url)
      : structuredClone(d.links),
    contactText: str(raw.contactText, 200) || d.contactText,
    footer: str(raw.footer, 80),
  };
}

const DEFAULT_PROFILE = {
  name: "mattothemoon",
  bio: "community mod & streamer.",
  about:
    "I spend a lot of time around live communities—as a mod, admin, community manager, and streamer. I care about making chat welcoming, helping communities run smoothly, and sharing useful notes from what I learn.",
  pages: [],
  links: [
    { label: "twitter", url: "https://x.com/matttttothemoon", iconUrl: "" },
    { label: "discord", url: "https://discord.gg/vtw6v6KG2v", iconUrl: "" },
    { label: "twitch", url: "https://www.twitch.tv/mattothemoon", iconUrl: "" },
    { label: "youtube", url: "https://www.youtube.com/@MatttToTheMoon", iconUrl: "" },
    { label: "github", url: "https://github.com/matttothemooon", iconUrl: "" },
    { label: "discord profile", url: "https://discord.com/users/436300903927119873", iconUrl: "" },
  ],
  experience: {
    active: [
      { role: "Mod", name: "Jasontheween", description: "Help moderate Twitch chat and support a welcoming community.", url: "https://twitch.tv/jasontheween", date: "present", twitch: "jasontheween", avatar: "", followers: null },
      { role: "Admin", name: "ChubsC", description: "Help with community administration and day-to-day support.", url: "https://twitch.tv/chubsc", date: "present", twitch: "chubsc", avatar: "", followers: null },
      { role: "CM", name: "Sinnski", description: "Support community management and keep things running smoothly.", url: "https://twitch.tv/sinnski", date: "present", twitch: "sinnski", avatar: "", followers: null },
      { role: "Admin", name: "TenacityTV", description: "Help manage and support the Discord community.", url: "https://twitch.tv/tenacitytv", date: "present", twitch: "tenacitytv", avatar: "", followers: null },
      { role: "Mod", name: "Cizzorz", description: "Help moderate the community and keep chat welcoming.", url: "https://twitch.tv/cizzorz", date: "present", twitch: "cizzorz", avatar: "", followers: null },
    ],
    past: [
      { role: "Head Mod", name: "Flynn", description: "Helped guide moderation and support the community.", url: "", date: "Oct 2021 – Jan 2025", twitch: "", avatar: "", followers: null },
      { role: "Community Manager", name: "The Reapers", description: "Supported community management and member engagement.", url: "", date: "Jun 2019 – Jan 2025", twitch: "", avatar: "", followers: null },
    ],
  },
  gear: DEFAULT_GEAR,
  stats: DEFAULT_STATS,
  work: DEFAULT_WORK,
  themes: { mode: "auto", anniversary: "", since: null },
  modServer: "",
  timezone: "",
  site: DEFAULT_SITE,
  downloads: DEFAULT_DOWNLOADS,
  recommendations: DEFAULT_RECOMMENDATIONS,
};

/* ---------- validation ---------- */

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Blocks javascript: and data: URLs — these values are written straight into
// href and src attributes on the public page.
function safeUrl(value) {
  const url = str(value, 500);
  if (!url) return "";
  if (/^(https?:|\/)/i.test(url)) return url;
  return "";
}

function cleanLink(raw) {
  return {
    label: str(raw?.label, 60),
    url: safeUrl(raw?.url),
    // Optional custom icon, used when the URL matches no known platform.
    iconUrl: safeUrl(raw?.iconUrl),
  };
}

// "no follower count" must stay null rather than becoming 0 — Number(null) is
// 0, which would render a bogus "0 followers" on the hover card.
function cleanFollowers(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}

// Twitch logins are alphanumeric + underscore. A full channel URL pasted in
// here is the likely mistake, so pull the login out of it rather than mashing
// the whole thing into one string.
function cleanTwitch(value) {
  let login = str(value, 200);
  const match = login.match(/twitch\.tv\/([^/?#\s]+)/i);
  if (match) login = match[1];
  return login.replace(/[^a-zA-Z0-9_]/g, "").slice(0, 25).toLowerCase();
}

function cleanEntry(raw) {
  return {
    role: str(raw?.role, 60),
    name: str(raw?.name, 60),
    description: str(raw?.description, 280),
    url: safeUrl(raw?.url),
    discordUrl: safeUrl(raw?.discordUrl),
    date: str(raw?.date, 60),
    twitch: cleanTwitch(raw?.twitch),
    avatar: safeUrl(raw?.avatar),
    followers: cleanFollowers(raw?.followers),
  };
}

function cleanGear(raw) {
  return {
    name: str(raw?.name, 80),
    items: Array.isArray(raw?.items)
      ? raw.items.slice(0, 50).map((item) => ({
          label: str(item?.label, 80),
          value: str(item?.value, 200),
          url: safeUrl(item?.url),
          imageUrl: safeUrl(item?.imageUrl),
        })).filter((item) => item.label && item.value)
      : [],
  };
}

// A text block keeping its line breaks.
const text = (v, max) => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim().slice(0, max) : "");

function cleanDownload(raw) {
  const f = raw?.file;
  const file =
    f && /^[a-z0-9]{10}$/.test(f.id) && typeof f.name === "string"
      ? { id: f.id, name: cleanFileName(f.name), size: Number.isFinite(f.size) ? Math.max(0, Math.floor(f.size)) : 0 }
      : null;
  return {
    id: /^[a-z0-9-]{1,40}$/.test(raw?.id || "") ? raw.id : Math.random().toString(36).slice(2, 10),
    title: str(raw?.title, 80),
    description: str(raw?.description, 300),
    steps: text(raw?.steps, 1500),
    file,
  };
}

// Safe for a URL path and a download name.
export function cleanFileName(name) {
  const cleaned = String(name || "")
    .replace(/[^\w.-]+/g, "-")
    .replace(/^[.-]+|-+$/g, "")
    .slice(0, 80);
  return cleaned || "file";
}

function cleanWork(raw) {
  if (!raw || typeof raw !== "object") return structuredClone(DEFAULT_WORK);
  return {
    available: raw.available === true,
    intro: str(raw.intro, 600),
    services: (Array.isArray(raw.services) ? raw.services : [])
      .slice(0, 8)
      .map((s) => ({ title: str(s?.title, 80), text: str(s?.text, 300) }))
      .filter((s) => s.title),
  };
}

function cleanStats(raw) {
  const years = Number(raw?.yearsModding);
  return {
    yearsModding:
      raw?.yearsModding === null || raw?.yearsModding === undefined || raw?.yearsModding === ""
        ? null
        : Number.isFinite(years) && years >= 0 && years <= 80
          ? Math.floor(years)
          : null,
  };
}

// Seasonal theme: automatic, off, or one forced on; plus the Twitch anniversary.
function cleanThemes(raw) {
  const mode = ["auto", "off", "halloween", "holidays", "valentine", "anniversary"].includes(raw?.mode) ? raw.mode : "auto";
  const anniversary = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(String(raw?.anniversary || "")) ? raw.anniversary : "";
  const since = Number(raw?.since);
  return { mode, anniversary, since: Number.isInteger(since) && since >= 2006 && since <= 2100 ? since : null };
}

function makeSlug(value) {
  return str(value, 100)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

function cleanPage(raw) {
  const title = str(raw?.title, 100);
  return {
    title,
    slug: makeSlug(raw?.slug || title),
    // Post date, YYYY-MM-DD; posts are listed newest first.
    date: /^\d{4}-\d{2}-\d{2}$/.test(raw?.date || "") ? raw.date : "",
    description: str(raw?.description, 300),
    content: typeof raw?.content === "string" ? raw.content.slice(0, 20000).trim() : "",
    published: raw?.published === true,
  };
}

// Throws on a payload that isn't shaped like a profile; otherwise returns a
// normalised copy containing only known fields.
export function validateProfile(raw) {
  if (!raw || typeof raw !== "object") throw new Error("Profile must be an object");
  if (!Array.isArray(raw.links)) throw new Error("links must be an array");
  if (!raw.experience || typeof raw.experience !== "object") {
    throw new Error("experience must be an object");
  }
  const { active, past } = raw.experience;
  if (!Array.isArray(active) || !Array.isArray(past)) {
    throw new Error("experience.active and experience.past must be arrays");
  }
  if (raw.pages !== undefined && !Array.isArray(raw.pages)) {
    throw new Error("pages must be an array");
  }

  const pages = (raw.pages || [])
    .slice(0, 50)
    .map(cleanPage)
    .filter((page) => page.title && page.slug);
  const pageSlugs = new Set();
  for (const page of pages) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(page.slug)) {
      throw new Error(`Invalid page URL for "${page.title}"`);
    }
    if (pageSlugs.has(page.slug)) {
      throw new Error(`Each page needs a unique URL. "${page.slug}" is used more than once.`);
    }
    pageSlugs.add(page.slug);
  }

  return {
    name: str(raw.name, 60) || DEFAULT_PROFILE.name,
    bio: str(raw.bio, 280),
    about: str(raw.about, 600),
    pages,
    links: raw.links.slice(0, 20).map(cleanLink).filter((l) => l.label && l.url),
    experience: {
      active: active.slice(0, 50).map(cleanEntry).filter((e) => e.name),
      past: past.slice(0, 50).map(cleanEntry).filter((e) => e.name),
    },
    gear: Array.isArray(raw.gear)
      ? raw.gear.slice(0, 50).map(cleanGear).filter((category) => category.name)
      : DEFAULT_GEAR,
    stats: cleanStats(raw.stats),
    work: cleanWork(raw.work),
    themes: cleanThemes(raw.themes),
    // Discord server for mod help, linked from the Tools page and /mod-kit.
    // IANA time zone for the clock in the top bar; empty uses the visitor's.
    site: cleanSite(raw.site),
    timezone: /^[A-Za-z_]+(\/[A-Za-z0-9_+-]+){0,2}$/.test(str(raw.timezone, 60)) ? str(raw.timezone, 60) : "",
    downloads: Array.isArray(raw.downloads)
      ? raw.downloads.slice(0, 20).map(cleanDownload).filter((d) => d.title)
      : DEFAULT_DOWNLOADS,
    recommendations: Array.isArray(raw.recommendations)
      ? raw.recommendations
          .slice(0, 60)
          .map((r) => ({ category: str(r?.category, 40) || "Other", name: str(r?.name, 60), note: str(r?.note, 160), url: safeUrl(r?.url) }))
          .filter((r) => r.name)
      : DEFAULT_RECOMMENDATIONS,
    modServer: /^https:\/\/(discord\.gg|(www\.)?discord\.com\/invite)\/[\w-]+$/i.test(str(raw.modServer, 200))
      ? str(raw.modServer, 200)
      : "",
  };
}

/* ---------- GitHub access ---------- */

function repositoryPath(pathname) {
  return `/repos/${GITHUB_REPOSITORY}/contents/${pathname}`;
}

async function readGitHubProfile({ fresh = false } = {}) {
  const endpoint = `${repositoryPath(PROFILE_PATH)}?ref=${encodeURIComponent(GITHUB_BRANCH)}`;
  const response = await githubRequest(
    endpoint,
    fresh ? { cache: "no-store" } : { next: { revalidate: 60 } }
  );
  const file = await response.json();
  if (file.encoding !== "base64" || typeof file.content !== "string") {
    throw new Error("GitHub profile response did not contain base64 file content");
  }
  return JSON.parse(Buffer.from(file.content, "base64").toString("utf8"));
}

export async function getProfile({ fresh = false } = {}) {
  if (useLocalFile()) {
    let contents;
    try {
      contents = await fs.readFile(LOCAL_FILE, "utf8");
    } catch (err) {
      if (err.code !== "ENOENT") throw err;
      contents = await fs.readFile(path.join(process.cwd(), "data", "profile.json"), "utf8");
    }
    return validateProfile(JSON.parse(contents));
  }

  try {
    const current = await readGitHubProfile({ fresh });
    return current ? validateProfile(current) : DEFAULT_PROFILE;
  } catch (err) {
    // Let Next see its own control-flow errors (e.g. "this page is dynamic",
    // which carry a string `digest`), otherwise a build can bake the defaults
    // into a page. Same idea as next/navigation's unstable_rethrow, which
    // can't be imported here because route handlers share this module.
    if (typeof err?.digest === "string") throw err;
    console.error("Profile read failed, serving defaults:", err);
    return DEFAULT_PROFILE;
  }
}

export async function saveProfile(profile) {
  if (useLocalFile()) {
    await fs.writeFile(LOCAL_FILE, JSON.stringify(profile, null, 2));
    return;
  }

  const endpoint = repositoryPath(PROFILE_PATH);
  let sha;
  try {
    const existing = await githubRequest(`${endpoint}?ref=${encodeURIComponent(GITHUB_BRANCH)}`);
    sha = (await existing.json()).sha;
  } catch (err) {
    if (!String(err.message).includes("(404)")) throw err;
  }

  await githubRequest(endpoint, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Update site profile",
      content: Buffer.from(`${JSON.stringify(profile, null, 2)}\n`).toString("base64"),
      branch: GITHUB_BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });
}

/* ---------- custom link icons ---------- */

export async function saveIcon(filename, bytes, contentType) {
  if (useLocalFile()) {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, filename), bytes);
    return `/uploads/${filename}`;
  }

  const path = `public/uploads/${filename}`;
  await githubRequest(repositoryPath(path), {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: JSON.stringify({
      message: "Add site icon",
      content: bytes.toString("base64"),
      branch: GITHUB_BRANCH,
    }),
  });
  // Served by the site itself once the commit above redeploys it (a minute or
  // two), so it keeps working when the repo is private.
  return `/uploads/${filename}`;
}

/* ---------- other data files ---------- */

// A small text file under data/ in the repo (locally: .dev-<name>), for data
// that isn't part of the editable profile. Returns null when it doesn't exist.
export async function readDataFile(name) {
  if (useLocalFile()) {
    try {
      return await fs.readFile(path.join(process.cwd(), `.dev-${name}`), "utf8");
    } catch (err) {
      if (err.code === "ENOENT") return null;
      throw err;
    }
  }
  try {
    const res = await githubRequest(
      `${repositoryPath(`data/${name}`)}?ref=${encodeURIComponent(GITHUB_BRANCH)}`,
      { cache: "no-store" }
    );
    const file = await res.json();
    return Buffer.from(file.content || "", "base64").toString("utf8");
  } catch (err) {
    if (String(err.message).includes("(404)")) return null;
    throw err;
  }
}

// Writes it; `content` null deletes it.
export async function writeDataFile(name, content, message) {
  if (useLocalFile()) {
    const file = path.join(process.cwd(), `.dev-${name}`);
    if (content === null) await fs.rm(file, { force: true });
    else await fs.writeFile(file, content);
    return;
  }
  const endpoint = repositoryPath(`data/${name}`);
  let sha;
  try {
    const existing = await githubRequest(`${endpoint}?ref=${encodeURIComponent(GITHUB_BRANCH)}`, { cache: "no-store" });
    sha = (await existing.json()).sha;
  } catch (err) {
    if (!String(err.message).includes("(404)")) throw err;
  }
  if (content === null) {
    if (!sha) return;
    await githubRequest(endpoint, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, sha, branch: GITHUB_BRANCH }),
    });
    return;
  }
  await githubRequest(endpoint, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      content: Buffer.from(content).toString("base64"),
      branch: GITHUB_BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });
}
