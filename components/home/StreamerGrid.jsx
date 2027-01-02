"use client";

import { useLive } from "./LiveProvider";
import { formatFollowers } from "@/lib/streamerCard";

const loginOf = (entry) => String(entry.twitch || "").toLowerCase();

// A slight, fixed tilt per card so the polaroids look scattered but the
// server and browser agree.
const TILTS = [-3, 2, -1.5, 3, -2.5, 1.5, -1, 2.5];

// Channels I mod for, as polaroids: live channels first, with the follower
// count written underneath. Past channels get one line below.
export default function StreamerGrid({ communities = [] }) {
  const channels = useLive();
  const info = (entry) => (channels && channels[loginOf(entry)]) || null;

  const current = communities
    .filter((e) => !e.past)
    .map((entry, i) => ({ entry, i, live: Boolean(info(entry)?.live) }))
    .sort((a, b) => Number(b.live) - Number(a.live) || a.i - b.i);
  const past = communities.filter((e) => e.past);

  return (
    <>
      <ul className="polaroids">
        {current.map(({ entry, live }, n) => {
          const data = info(entry);
          const avatar = data?.avatar || entry.avatar;
          const Tag = entry.url ? "a" : "div";
          const note = live ? "live now" : formatFollowers(entry.followers) || entry.role;
          return (
            <li key={entry.name} style={{ "--tilt": `${TILTS[n % TILTS.length]}deg` }}>
              <Tag
                className={`polaroid${live ? " is-live" : ""}`}
                {...(entry.url ? { href: entry.url, target: "_blank", rel: "noopener noreferrer" } : {})}
                title={(live && data.title) || `${entry.name} · ${entry.role}`}
              >
                <span className="polaroid__img">
                  {avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element -- remote avatar URL
                    <img src={avatar} alt="" loading="lazy" width="120" height="120" />
                  ) : (
                    <span className="polaroid__initial">{entry.name.slice(0, 1)}</span>
                  )}
                  {live && <span className="polaroid__live">Live</span>}
                </span>
                <span className="polaroid__name">{entry.name}</span>
                <span className="polaroid__note">{note}</span>
              </Tag>
            </li>
          );
        })}
      </ul>
      {past.length > 0 && (
        <p className="polaroids__past">
          before:{" "}
          {past.map((e, i) => (
            <span key={e.name}>
              {i > 0 && ", "}
              {e.url ? <a href={e.url} target="_blank" rel="noopener noreferrer">{e.name}</a> : e.name}
            </span>
          ))}
        </p>
      )}
    </>
  );
}
