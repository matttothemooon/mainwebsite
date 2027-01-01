import "./home.css";
import "./site.css";
import TopNav from "@/components/site/TopNav";
import SiteFooter from "@/components/site/SiteFooter";
import { getProfile } from "@/lib/storage";
import PresenceProvider from "@/components/PresenceProvider";
import DiscordAvatar from "@/components/DiscordAvatar";
import NowPlaying from "@/components/home/NowPlaying";
import LiveProvider from "@/components/home/LiveProvider";
import { LiveAvatar, LiveBanner } from "@/components/home/SelfLive";
import StreamerGrid from "@/components/home/StreamerGrid";
import ServiceCards from "@/components/home/ServiceCards";
import StatsStrip from "@/components/home/StatsStrip";
import PostList, { publishedPosts } from "@/components/PostList";
import { getLiveStatus, ownLogin, profileLogins } from "@/lib/twitch";
import { withLiveFollowers } from "@/lib/twitchAuth";
import { profileStats } from "@/lib/profileStats";

// The whole site on one page; the content comes from the profile, so the
// admin panel keeps controlling it. The admin panel revalidates this path on save.
export const revalidate = 60;

export async function generateMetadata() {
  const { name, bio } = await getProfile({ fresh: true });
  return {
    title: name,
    description: bio,
    openGraph: { title: name, description: bio, url: "https://mattothemoon.xyz" },
    twitter: { card: "summary_large_image" },
  };
}

const titleCase = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase());
const discordProfile = (links) =>
  links.find((l) => /discord\.com\/users\/\d+/.test(l.url))?.url || "https://discord.com/users/436300903927119873";
const size = (n) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const external = (url) => (url.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" });

// The contact sentence, with "Discord" (or "DM on Discord") linked to the DM
// link; if it doesn't mention Discord, the link goes after it.
function linkDiscord(text, href) {
  const m = text.match(/DM on Discord|Discord/i);
  const a = (label) => <a href={href} target="_blank" rel="noopener noreferrer">{label}</a>;
  if (!m) return <>{text} {a("Message me on Discord")}</>;
  return <>{text.slice(0, m.index)}{a(m[0])}{text.slice(m.index + m[0].length)}</>;
}

// Bots and apps grouped by category, in the order they were added.
function groupApps(items = []) {
  const groups = [];
  for (const item of items) {
    let g = groups.find((x) => x.name === item.category);
    if (!g) groups.push((g = { name: item.category, items: [] }));
    g.items.push(item);
  }
  return groups;
}

export default async function Home() {
  // Follower counts come from Twitch when it is connected in the admin panel.
  const profile = await withLiveFollowers(await getProfile({ fresh: true }));
  const links = profile.links || [];
  // The Discord profile link is used for "DM me"; the row shows the server.
  const socials = links.filter((l) => !/discord\.com\/users\//i.test(l.url));
  const myLogin = ownLogin(profile);
  const liveChannels = await getLiveStatus(profileLogins(profile));
  const work = profile.work || { services: [] };
  const active = profile.experience?.active || [];
  const communities = [
    ...active.map((e) => ({ ...e, past: false })),
    ...(profile.experience?.past || []).map((e) => ({ ...e, past: true })),
  ];
  const downloads = (profile.downloads || []).filter((d) => d.file);
  const apps = groupApps(profile.recommendations);
  const posts = publishedPosts(profile.pages);
  const site = profile.site;
  const tools = [
    ...site.links.map((l) => ({ href: l.url, title: l.title, text: l.text })),
    ...(profile.modServer ? [{ href: profile.modServer, title: "Mod help Discord", text: "Ask modding questions in my Discord server." }] : []),
  ];
  const dm = discordProfile(links);

  // Each homepage section, by id; the admin panel sets their order, titles
  // and which ones show.
  const sections = {
    work: (title) =>
      work.services?.length > 0 && (
        <section key="work" id="work" className="sec" aria-labelledby="work-title">
          <div className="sec-head">
            <h2 id="work-title" className="sec-title">{title}</h2>
            {work.available && <span className="sec-note"><span className="chip__dot" aria-hidden="true" /> Open to new communities</span>}
          </div>
          {work.intro && <p className="sec-lede">{work.intro}</p>}
          <ServiceCards services={work.services} />
        </section>
      ),
    streamers: (title) =>
      communities.length > 0 && (
        <section key="streamers" id="streamers" className="sec" aria-labelledby="st-title">
          <StreamerGrid communities={communities} activeCount={active.length} title={title} />
        </section>
      ),
    tools: (title) =>
      (tools.length > 0 || downloads.length > 0) && (
        <section key="tools" id="tools" className="sec" aria-labelledby="tools-title">
          <h2 id="tools-title" className="sec-title">{title}</h2>
          <ul className="rows">
            {tools.map((t) => (
              <li key={t.href + t.title}>
                <a className="row" href={t.href} {...external(t.href)}>
                  <span className="row__title">
                    {t.title}
                    {t.text && <span className="row__sub">{t.text}</span>}
                  </span>
                  <span className="row__meta" aria-hidden="true">→</span>
                </a>
              </li>
            ))}
            {downloads.map((d) => (
              <li key={d.id}>
                <a className="row" href={`/files/${d.file.id}/${d.file.name}`} download={d.file.name}>
                  <span className="row__title">
                    {d.title}
                    <span className="row__sub">{d.description || "My settings file."}</span>
                  </span>
                  <span className="row__meta">Download · {size(d.file.size)}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ),
    apps: (title) =>
      apps.length > 0 && (
        <section key="apps" id="apps" className="sec" aria-labelledby="apps-title">
          <h2 id="apps-title" className="sec-title">{title}</h2>
          <dl className="apps">
            {apps.map((g) => (
              <div key={g.name}>
                <dt>{g.name}</dt>
                <dd>
                  {g.items.map((r, i) => (
                    <span key={r.name}>
                      {i > 0 && ", "}
                      {r.url ? (
                        <a href={r.url} target="_blank" rel="noopener noreferrer" title={r.note || undefined}>{r.name}</a>
                      ) : (
                        r.name
                      )}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ),
    posts: (title) =>
      posts.length > 0 && (
        <section key="posts" id="posts" className="sec" aria-labelledby="posts-title">
          <div className="sec-head">
            <h2 id="posts-title" className="sec-title">{title}</h2>
            {posts.length > 5 && <a className="sec-link" href="/posts">All posts</a>}
          </div>
          <PostList posts={profile.pages} limit={5} />
        </section>
      ),
    contact: (title) => (
      <section key="contact" id="contact" className="sec" aria-labelledby="contact-title">
        <h2 id="contact-title" className="sec-title">{title}</h2>
        <p className="contact-line">{linkDiscord(site.contactText, dm)}</p>
      </section>
    ),
  };

  return (
    <div className="pf">
      <LiveProvider initialChannels={liveChannels}>
      <PresenceProvider>
        <TopNav />

        <main className="pf-col">
          <header className="intro">
            <LiveAvatar login={myLogin}>
              <DiscordAvatar />
            </LiveAvatar>
            <div className="intro__text">
              <h1>{profile.name}</h1>
              {profile.bio && <p className="intro__bio">{profile.bio}</p>}
            </div>
          </header>

          {profile.about && (
            <p className="intro__about">{profile.about.replaceAll("{years}", profile.stats?.yearsModding ?? "")}</p>
          )}

          {socials.length > 0 && (
            <p className="links-line">
              {socials.map((link, i) => (
                <a key={`${link.url}-${i}`} href={link.url} {...external(link.url)}>
                  {titleCase(link.label)}
                </a>
              ))}
            </p>
          )}

          {site.showStats && <StatsStrip stats={profileStats(profile)} />}

          {site.showNowPlaying && (
            <div className="now">
              <NowPlaying />
            </div>
          )}

          <LiveBanner login={myLogin} />

          {site.sections.filter((x) => x.show).map((x) => sections[x.id]?.(x.title))}
        </main>

        <SiteFooter />
      </PresenceProvider>
      </LiveProvider>
    </div>
  );
}
