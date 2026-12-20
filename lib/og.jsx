// Shared look for the link-preview images (Discord, X, iMessage...): plain
// dark background, big white title, small grey labels.
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

// Inter for the previews (the built-in font spaces words oddly and has no
// bold). Fetched once per server; if Google Fonts can't be reached the
// previews still render with the built-in font.
let fontsPromise;
function loadFonts() {
  fontsPromise ||= (async () => {
    const css = await fetch("https://fonts.googleapis.com/css2?family=Inter:wght@400;700", {
      // An old browser name makes Google send plain TTF files, which next/og reads.
      headers: { "User-Agent": "Mozilla/4.0" },
    }).then((r) => r.text());
    const urls = [...css.matchAll(/src: url\((https:[^)]+\.ttf)\)/g)].map((m) => m[1]);
    if (urls.length < 2) throw new Error("font list changed");
    const [regular, bold] = await Promise.all(urls.slice(0, 2).map((u) => fetch(u).then((r) => r.arrayBuffer())));
    return [
      { name: "Inter", data: regular, weight: 400, style: "normal" },
      { name: "Inter", data: bold, weight: 700, style: "normal" },
    ];
  })().catch((err) => {
    console.error("OG fonts unavailable:", err.message);
    fontsPromise = null;
    return [];
  });
  return fontsPromise;
}

const clip = (s, n) => (s && s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s || "");

// eyebrow: small grey line above the title; title: the big text; subtitle: one muted line;
// code: optional lines shown in a code box (pastes).
export async function ogImage({ eyebrow = "", title = "mattothemoon", subtitle = "", code = null } = {}) {
  const t = clip(title, 70);
  const titleSize = t.length > 40 ? 64 : t.length > 22 ? 80 : 104;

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
        background: "#0e1320",
        color: "#edf1f8",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {eyebrow && (
        <div style={{ display: "flex", color: "#9ba6bf", fontSize: 28, marginBottom: 16 }}>{clip(eyebrow, 40)}</div>
      )}
      <div
        style={{
          display: "flex",
          maxWidth: 1000,
          fontSize: titleSize,
          fontWeight: 700,
          letterSpacing: -1,
          lineHeight: 1.1,
          color: "#edf1f8",
        }}
      >
        {t}
      </div>
      {subtitle && (
        <div style={{ display: "flex", marginTop: 22, maxWidth: 980, color: "#d2d9e8", fontSize: 32, lineHeight: 1.35 }}>
          {clip(subtitle, 110)}
        </div>
      )}
      {code && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: 26,
            padding: "22px 26px",
            border: "1px solid rgba(255,255,255,0.18)",
            borderRadius: 18,
            background: "#151b2b",
            fontFamily: "monospace",
            fontSize: 24,
            lineHeight: 1.5,
            color: "#d2d9e8",
          }}
        >
          {code.map((line, i) => (
            <div key={i} style={{ display: "flex" }}>
              <span style={{ width: 44, color: "#6b7690" }}>{i + 1}</span>
              <span style={{ whiteSpace: "pre" }}>{clip(line, 62) || " "}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ position: "absolute", left: 90, right: 90, bottom: 44, display: "flex", justifyContent: "space-between", borderTop: "1px solid rgba(255,255,255,0.2)", paddingTop: 22 }}>
        <span style={{ color: "#edf1f8", fontSize: 28, fontWeight: 700 }}>mattothemoon</span>
        <span style={{ color: "#9ba6bf", fontSize: 24 }}>mattothemoon.xyz</span>
      </div>
    </div>,
    { ...OG_SIZE, fonts: await loadFonts() }
  );
}
