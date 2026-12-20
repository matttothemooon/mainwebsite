// lib/statsfm.js
// Most-played tracks and artists from a public stats.fm profile, for the
// Music section on the homepage. stats.fm has no official API docs; this uses
// the same public API its website does, so it fails soft: any problem and the
// section just doesn't show.

const API = "https://api.stats.fm/api/v1";

async function get(path) {
  const res = await fetch(`${API}${path}`, {
    headers: { Accept: "application/json" },
    // Cached for an hour by Next, so visitors don't each call stats.fm.
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`stats.fm ${path} ${res.status}`);
  return res.json();
}

const image = (...candidates) => candidates.find((u) => typeof u === "string" && /^https:\/\//.test(u)) || "";

export function toTracks(data) {
  return (data?.items || [])
    .map((it) => {
      const t = it.track || {};
      const spotifyId = t.externalIds?.spotify?.[0];
      const appleId = t.externalIds?.appleMusic?.[0];
      return {
        title: t.name || "",
        artist: (t.artists || []).map((a) => a.name).filter(Boolean).join(", "),
        art: image(t.albums?.[0]?.image),
        streams: Number.isFinite(it.streams) ? it.streams : null,
        url: spotifyId
          ? `https://open.spotify.com/track/${spotifyId}`
          : appleId
            ? `https://music.apple.com/song/${appleId}`
            : "",
      };
    })
    .filter((t) => t.title);
}

export function toArtists(data) {
  return (data?.items || [])
    .map((it) => ({ name: it.artist?.name || "", image: image(it.artist?.image), streams: Number.isFinite(it.streams) ? it.streams : null }))
    .filter((a) => a.name);
}

// { tracks, artists, profileUrl } for the last 4 weeks, or null.
export async function topMusic(username, { limit = 5 } = {}) {
  if (!username) return null;
  const user = encodeURIComponent(username);
  try {
    const [tracks, artists] = await Promise.all([
      get(`/users/${user}/top/tracks?range=weeks&limit=${limit}`).then(toTracks),
      get(`/users/${user}/top/artists?range=weeks&limit=${limit}`).then(toArtists),
    ]);
    if (!tracks.length && !artists.length) return null;
    return { tracks, artists, profileUrl: `https://stats.fm/${user}` };
  } catch (err) {
    if (typeof err?.digest === "string") throw err;
    console.error("stats.fm failed:", err.message);
    return null;
  }
}
