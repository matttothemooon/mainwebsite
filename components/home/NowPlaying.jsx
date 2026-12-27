"use client";

import { useEffect, useState } from "react";
import { usePresence } from "../PresenceProvider";

const SPOTIFY = "M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z";
const POLL_MS = 15000;

const clock = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// The site's own Spotify feed (/api/spotify): the song playing right now.
function useSpotify() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    let cancelled = false;
    const poll = () =>
      fetch("/api/spotify")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (cancelled || !d || d.connected === false) return;
          const t = d.track;
          if (!t || !d.playing) return setNow(null);
          setNow({ ...t, playing: true, start: Date.now() - d.progressMs, end: Date.now() - d.progressMs + t.durationMs });
        })
        .catch(() => {});
    poll();
    const id = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);
  return now;
}

// Ticks once a second while a song with known timings is playing.
function useClock(active) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

// The song Matt is playing on Spotify right now (from the site's own Spotify
// connection, else from Discord). Nothing shows when nothing is playing.
export default function NowPlaying() {
  const presence = usePresence();
  const api = useSpotify();

  const lanyard = presence?.listening_to_spotify && presence.spotify;

  let song = null;
  if (api?.playing) song = api;
  else if (lanyard) {
    song = {
      playing: true,
      title: lanyard.song,
      artist: lanyard.artist?.replace(/;/g, ","),
      art: lanyard.album_art_url || "",
      url: lanyard.track_id ? `https://open.spotify.com/track/${lanyard.track_id}` : "",
      start: lanyard.timestamps?.start,
      end: lanyard.timestamps?.end,
    };
  }

  const timed = Boolean(song?.playing && song.start && song.end);
  const now = useClock(timed);

  if (!song) return null;

  const total = timed ? song.end - song.start : 0;
  const elapsed = timed ? Math.min(total, Math.max(0, now - song.start)) : 0;

  return (
    <a className="np is-playing" href={song.url || "https://open.spotify.com"} target="_blank" rel="noopener noreferrer">
      <span className="np__icon np__icon--spotify">
        {song.art ? (
          // eslint-disable-next-line @next/next/no-img-element -- Spotify album art URL.
          <img src={song.art} alt="" width="40" height="40" />
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={SPOTIFY} /></svg>
        )}
        {song.art && (
          <span className="np__badge" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d={SPOTIFY} /></svg>
          </span>
        )}
      </span>
      <span className="np__text">
        <span className="np__label">Listening on Spotify</span>
        <strong>{song.title}</strong>
        {song.artist && <span>{song.artist}</span>}
        {timed && (
          <span className="np__progress" aria-label={`${clock(elapsed)} of ${clock(total)}`}>
            <span className="np__bar"><span style={{ width: `${(elapsed / total) * 100}%` }} /></span>
            <span className="np__time">{clock(elapsed)} / {clock(total)}</span>
          </span>
        )}
      </span>
    </a>
  );
}
