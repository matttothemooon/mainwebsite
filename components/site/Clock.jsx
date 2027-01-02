"use client";

import { useEffect, useState } from "react";

// Date and time in the top bar. Shows the owner's time zone when one is set
// in the admin panel, otherwise the visitor's. Filled in after load, so the
// server's time never mismatches the browser's.
export default function Clock({ timeZone = "" }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(new Date());
    // Tick on the minute.
    let id;
    const first = setTimeout(() => {
      setNow(new Date());
      id = setInterval(() => setNow(new Date()), 60000);
    }, 60000 - (Date.now() % 60000));
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  if (!now) return <span className="clock" aria-hidden="true" />;
  const opts = timeZone ? { timeZone } : {};
  let date, time;
  try {
    date = now.toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "short", ...opts });
    time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", ...opts }).toLowerCase();
  } catch {
    date = now.toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "short" });
    time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).toLowerCase();
  }
  return (
    <time className="clock" dateTime={now.toISOString()} title={timeZone ? `My time (${timeZone.replace(/_/g, " ")})` : "Your local time"}>
      <span className="clock__date">{date}</span>
      {time}
    </time>
  );
}
