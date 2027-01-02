import { getProfile } from "@/lib/storage";
import Clock from "./Clock";

// Short names for the homepage sections in the top bar.
const NAV = { work: "Work", streamers: "Channels", music: "Music", tools: "Setup", apps: "Apps", posts: "Posts" };

// The top bar on every page: ©name, links to the homepage sections, and the
// date and time on the right.
export default async function TopNav() {
  const { timezone, site, pages = [] } = await getProfile().catch(() => ({}));
  const hasPosts = pages.some((p) => p.published);
  const links = (site?.sections || [])
    .filter((x) => x.show && NAV[x.id] && (x.id !== "posts" || hasPosts))
    .map((x) => ({ href: `/#${x.id}`, label: NAV[x.id] }));
  return (
    <header className="topnav">
      <nav className="topnav__links" aria-label="Sections">
        <a className="topnav__brand" href="/">©{(site?.brand || "mattothemoon").toUpperCase()}</a>
        <a href="/">Home</a>
        {links.map((l) => (
          <a key={l.href} href={l.href}>{l.label}</a>
        ))}
      </nav>
      {site?.showClock !== false && <Clock timeZone={timezone || ""} />}
    </header>
  );
}
