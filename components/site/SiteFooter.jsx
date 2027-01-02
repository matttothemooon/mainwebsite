import { getProfile } from "@/lib/storage";

const NAV = { work: "Work", streamers: "Channels", music: "Music", tools: "Setup", apps: "Apps", posts: "Posts" };
const titleCase = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase());
const discordProfile = (links) =>
  links.find((l) => /discord\.com\/users\/\d+/.test(l.url))?.url || "https://discord.com/users/436300903927119873";

// The contact sentence, with "Discord" (or "DM on Discord") linked.
function linkDiscord(text, href) {
  const m = text.match(/DM on Discord|Discord/i);
  const a = (label) => <a href={href} target="_blank" rel="noopener noreferrer">{label}</a>;
  if (!m) return <>{text} {a("Message me on Discord")}</>;
  return <>{text.slice(0, m.index)}{a(m[0])}{text.slice(m.index + m[0].length)}</>;
}

// The dark footer under the page: a handwritten thank-you, the contact line,
// links to the sections and elsewhere, and the footer text.
export default async function SiteFooter() {
  const { site, links = [], pages = [] } = await getProfile().catch(() => ({}));
  const brand = site?.brand || "mattothemoon";
  const hasPosts = pages.some((p) => p.published);
  const sections = (site?.sections || []).filter((x) => x.show && NAV[x.id] && (x.id !== "posts" || hasPosts));
  const contact = site?.sections?.find((x) => x.id === "contact");
  const socials = links.filter((l) => !/discord\.com\/users\//i.test(l.url));
  return (
    <footer className="pf-foot" id="contact">
      <div className="pf-foot__top">
        <div>
          <p className="pf-foot__thanks">thanks for stopping by :)</p>
          {contact?.show !== false && site?.contactText && (
            <p className="pf-foot__contact">{linkDiscord(site.contactText, discordProfile(links))}</p>
          )}
        </div>
        <div className="pf-foot__cols">
          <div>
            <h2>Sections</h2>
            <a href="/">Home</a>
            {sections.map((x) => (
              <a key={x.id} href={`/#${x.id}`}>{NAV[x.id]}</a>
            ))}
          </div>
          {socials.length > 0 && (
            <div>
              <h2>Elsewhere</h2>
              {socials.map((l) => (
                <a key={l.url} href={l.url} {...(l.url.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })}>{titleCase(l.label)}</a>
              ))}
            </div>
          )}
        </div>
      </div>
      <p className="pf-foot__base">
        ©{brand.toUpperCase()} {new Date().getFullYear()}
        {site?.footer ? ` · ${site.footer}` : ""}
      </p>
    </footer>
  );
}
