import { getProfile } from "@/lib/storage";
import Clock from "./Clock";

// The top bar on every page: the site name (home) on the left, the date and
// time on the right. The site is one page, so there is no menu.
export default async function TopNav() {
  const { timezone, site } = await getProfile().catch(() => ({}));
  return (
    <header className="topnav">
      <a className="topnav__brand" href="/">{site?.brand || "mattothemoon"}</a>
      {site?.showClock !== false && <Clock timeZone={timezone || ""} />}
    </header>
  );
}
