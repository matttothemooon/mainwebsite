import { getProfile } from "@/lib/storage";
import Clock from "./Clock";

const LINKS = [
  { href: "/", label: "Home", key: "home" },
  { href: "/posts", label: "Posts", key: "posts" },
  { href: "/what-i-use", label: "Tools", key: "tools" },
  { href: "/work", label: <>Work<span className="nav-long"> with me</span></>, key: "work" },
];

// The top bar used on every page: name and sections on the left, the date
// and time on the right.
export default async function TopNav({ current }) {
  const { timezone } = await getProfile().catch(() => ({}));
  return (
    <header className="topnav">
      <nav className="topnav__links" aria-label="Main navigation">
        <a className="topnav__brand" href="/">mattothemoon</a>
        {LINKS.slice(1).map((link) => (
          <a key={link.key} href={link.href} aria-current={link.key === current ? "page" : undefined}>
            {link.label}
          </a>
        ))}
      </nav>
      <Clock timeZone={timezone || ""} />
    </header>
  );
}
