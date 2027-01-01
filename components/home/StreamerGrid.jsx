"use client";

import { useLive } from "./LiveProvider";
import { formatFollowers } from "@/lib/streamerCard";

const loginOf = (entry) => String(entry.twitch || "").toLowerCase();

function formatViewers(n) {
  if (!Number.isFinite(n)) return "";
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K watching`;
  return `${n} watching`;
}

// The "Channels I mod for" header pill and grid, with live status from
// LiveProvider.
export default function StreamerGrid({ communities = [], activeCount = 0, title = "Channels I mod for" }) {
  const channels = useLive();

  const info = (entry) => (channels && channels[loginOf(entry)]) || null;

  // Live streamers first, keeping the admin panel's order otherwise.
  const ordered = communities
    .map((entry, i) => ({ entry, i, live: Boolean(info(entry)?.live) }))
    .sort((a, b) => Number(b.live) - Number(a.live) || a.i - b.i);
  const liveCount = ordered.filter((o) => o.live).length;

  return (
    <>
      <div className="sec-head">
        <h2 id="st-title" className="sec-title">{title}</h2>
        {liveCount > 0 ? (
          <span className="sec-live"><span className="dot" aria-hidden="true" />{liveCount} live now</span>
        ) : activeCount > 0 ? (
          <span className="sec-count">{activeCount} active</span>
        ) : null}
      </div>
      <ul className="st-grid">
        {ordered.map(({ entry, i, live }, n) => {
          const data = info(entry);
          const avatar = data?.avatar || entry.avatar;
          const Tag = entry.url ? "a" : "div";
          const sub = live
            ? [data.game, formatViewers(data.viewers)].filter(Boolean).join(" · ") || "Live on Twitch"
            : [entry.role, entry.past && entry.date, !entry.past && formatFollowers(entry.followers)].filter(Boolean).join(" · ");
          const label = `${entry.name}${live ? ", live now on Twitch" : ""}`;

          return (
            <li key={`${entry.name}-${i}`}>
              <Tag
                className={`card st${entry.past ? " is-past" : ""}${live ? " is-live" : ""}`}
                {...(entry.url ? { href: entry.url, target: "_blank", rel: "noopener noreferrer" } : {})}
                aria-label={entry.url ? label : undefined}
                title={(live && data.title) || entry.description || undefined}
              >
                <span className="st__ava">
                  <span className="st__img">
                    {avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element -- remote avatar URL
                      <img src={avatar} alt="" loading="lazy" width="48" height="48" />
                    ) : (
                      <span className="st__initial">{entry.name.slice(0, 1)}</span>
                    )}
                  </span>
                  {live && <span className="st__live">Live</span>}
                </span>
                <span className="st__text">
                  <span className="st__name">{entry.name}</span>
                  <span className="st__sub">{sub}</span>
                </span>
                {entry.past && !live && <span className="st__badge">Past</span>}
              </Tag>
            </li>
          );
        })}
      </ul>
    </>
  );
}
