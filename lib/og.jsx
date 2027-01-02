// Shared look for the link-preview images (Discord, X, iMessage...): the
// site's colours from the admin panel, a big serif title like the homepage
// heading, and the site name along the bottom.
import { ImageResponse } from "next/og";
import { getProfile } from "./storage.js";

export const OG_SIZE = { width: 1200, height: 630 };

// Fraunces (the site's serif) and Inter, fetched once per server. If Google
// Fonts can't be reached the previews still render with the built-in font.
let fontsPromise;
async function ttf(family) {
  const css = await fetch(`https://fonts.googleapis.com/css2?family=${family}`, {
    // An old browser name makes Google send plain TTF files, which next/og reads.
    headers: { "User-Agent": "Mozilla/4.0" },
  }).then((r) => r.text());
  // One @font-face per style: read its style and weight along with the file.
  const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => ({
    style: /font-style:\s*italic/.test(m[1]) ? "italic" : "normal",
    weight: Number(m[1].match(/font-weight:\s*(\d+)/)?.[1] || 400),
    url: m[1].match(/src: url\((https:[^)]+\.ttf)\)/)?.[1],
  })).filter((f) => f.url);
  if (!faces.length) throw new Error(`no fonts for ${family}`);
  return Promise.all(faces.map(async (f) => ({ ...f, data: await fetch(f.url).then((r) => r.arrayBuffer()) })));
}
function loadFonts() {
  fontsPromise ||= (async () => {
    const [inter, serif] = await Promise.all([ttf("Inter:wght@400"), ttf("Fraunces:ital,wght@0,800;1,600")]);
    return [
      ...inter.map((f) => ({ name: "Inter", data: f.data, weight: f.weight, style: f.style })),
      ...serif.map((f) => ({ name: "Fraunces", data: f.data, weight: f.weight, style: f.style })),
    ];
  })().catch((err) => {
    console.error("OG fonts unavailable:", err.message);
    fontsPromise = null;
    return [];
  });
  return fontsPromise;
}

const clip = (s, n) => (s && s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s || "");
// a mixed with b, like CSS color-mix: pct of a.
function mix(a, b, pct) {
  const n = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [n(a), n(b)];
  return `#${x.map((v, i) => Math.round(v * pct + y[i] * (1 - pct)).toString(16).padStart(2, "0")).join("")}`;
}
const FALLBACK = { bg: "#0e1320", surface: "#151b2b", text: "#edf1f8", accent: "#9db8ff" };

// title: the big text; italic: an optional last part in italics (the name on
// the homepage); eyebrow: a small line above; subtitle: one line below.
export async function ogImage({ eyebrow = "", title = "", italic = "", subtitle = "" } = {}) {
  const [profile, fonts] = await Promise.all([getProfile().catch(() => null), loadFonts()]);
  const c = profile?.site?.colors || FALLBACK;
  const brand = profile?.site?.brand || "mattothemoon";
  const t = clip(title, 60);
  const length = t.length + italic.length;
  const titleSize = length > 40 ? 68 : length > 22 ? 88 : 108;
  const muted = mix(c.text, c.bg, 0.65);

  return new ImageResponse(
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 90px",
        background: c.bg,
        color: c.text,
        fontFamily: "Inter, sans-serif",
      }}
    >
      <div style={{ position: "absolute", top: 48, left: 90, display: "flex", fontSize: 24, fontWeight: 400, letterSpacing: 1, color: muted }}>
        ©{brand.toUpperCase()}
      </div>
      {eyebrow && <div style={{ display: "flex", color: muted, fontSize: 28, marginBottom: 14 }}>{clip(eyebrow, 40)}</div>}
      <div style={{ display: "flex", flexWrap: "wrap", maxWidth: 1020, fontFamily: "Fraunces, serif", fontSize: titleSize, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05 }}>
        {t}
        {italic && <span style={{ marginLeft: t ? 24 : 0, fontStyle: "italic", fontWeight: 600 }}>{italic}</span>}
      </div>
      {subtitle && (
        <div style={{ display: "flex", marginTop: 24, maxWidth: 980, color: muted, fontSize: 32, lineHeight: 1.35 }}>{clip(subtitle, 110)}</div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex", background: c.text }} />
    </div>,
    { ...OG_SIZE, fonts }
  );
}
