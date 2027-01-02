"use client";

import { useEffect, useState } from "react";
import { usePresence } from "../PresenceProvider";

const SPOTIFY = "M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z";
const POLL_MS = 15000;

const ago = (iso) => {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  return hours < 24 ? `${hours}h ago` : `${Math.round(hours / 24)}d ago`;
};

// The site's own Spotify feed (/api/spotify): what's playing, or the last song.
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
          if (!t) return setNow(null);
          const recent = d.recent || [];
          setNow(
            d.playing
              ? { ...t, playing: true, recent, start: Date.now() - d.progressMs, end: Date.now() - d.progressMs + t.durationMs }
              : { ...t, playing: false, recent, playedAt: d.playedAt }
          );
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

// The song playing now, else the last one played (site's Spotify feed first,
// then Discord's), for the homepage music tile.
function useSong() {
  const presence = usePresence();
  const api = useSpotify();
  const lanyard = presence?.listening_to_spotify && presence.spotify;
  if (api?.playing) return api;
  if (lanyard) {
    return {
      playing: true,
      title: lanyard.song,
      artist: lanyard.artist?.replace(/;/g, ","),
      art: lanyard.album_art_url || "",
      cover: lanyard.album_art_url || "",
      recent: api?.recent || [],
      url: lanyard.track_id ? `https://open.spotify.com/track/${lanyard.track_id}` : "",
    };
  }
  return api || null;
}

// Music tile: the album cover on a record, with "playing now" or "played last".
export function MusicTile() {
  const song = useSong();
  if (!song) return <p className="vinyl__empty">Nothing played yet.</p>;
  const Tag = song.url ? "a" : "div";
  const art = song.cover || song.art;
  return (
    <>
      <Tag className={`vinyl${song.playing ? " is-playing" : ""}`} {...(song.url ? { href: song.url, target: "_blank", rel: "noopener noreferrer" } : {})}>
        <span className="vinyl__stack" aria-hidden="true">
          <span className="vinyl__disc" />
          <span className="vinyl__cover">
            {art ? (
              // eslint-disable-next-line @next/next/no-img-element -- album art URL
              <img src={art} alt="" width="160" height="160" />
            ) : (
              <svg viewBox="0 0 24 24"><path d={SPOTIFY} /></svg>
            )}
          </span>
        </span>
        <span className="vinyl__label">{song.playing ? "playing now" : `played last${song.playedAt ? ` · ${ago(song.playedAt)}` : ""}`}</span>
        <strong className="vinyl__title">{song.title}</strong>
        {song.artist && <span className="vinyl__artist">{song.artist}</span>}
      </Tag>
      {song.recent?.length > 0 && (
        <ul className="recent-songs" aria-label="Played before">
          {song.recent.map((t) => (
            <li key={t.url || t.title}>
              <a href={t.url} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element -- album art URL */}
                {t.art ? <img src={t.art} alt="" width="40" height="40" loading="lazy" /> : <span className="recent-songs__blank" />}
                <span className="recent-songs__text">
                  <b>{t.title}</b>
                  <span>{t.artist}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// The game Matt is playing on Discord, if any, as one line.
export function GameLine() {
  const presence = usePresence();
  const a = (presence?.activities || []).find((x) => x.type === 0 || x.type === 1 || x.type === 3);
  if (!a) return null;
  return (
    <p className="game-line">
      <span className="chip__dot" aria-hidden="true" /> {a.type === 1 ? "Streaming" : "Playing"} <b>{a.name}</b>
      {a.details ? ` · ${a.details}` : ""}
    </p>
  );
}
