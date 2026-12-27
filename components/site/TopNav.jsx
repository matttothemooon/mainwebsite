import { getProfile } from "@/lib/storage";
import Clock from "./Clock";

// The top bar on every page: your name (home) on the left, the date and time
// on the right. The site is one page, so there is no menu.
export default async function TopNav() {
  const { timezone } = await getProfile().catch(() => ({}));
  return (
    <header className="topnav">
      <a className="topnav__brand" href="/">mattothemoon</a>
      <Clock timeZone={timezone || ""} />
    </header>
  );
}
