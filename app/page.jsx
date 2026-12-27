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
import { topMusic } from "@/lib/statsfm";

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
  const [liveChannels, music] = await Promise.all([
    getLiveStatus(profileLogins(profile)),
    topMusic(profile.statsfm, { limit: 3 }),
  ]);
  const work = profile.work || { services: [] };
  const active = profile.experience?.active || [];
  const communities = [
    ...active.map((e) => ({ ...e, past: false })),
    ...(profile.experience?.past || []).map((e) => ({ ...e, past: true })),
  ];
  const downloads = (profile.downloads || []).filter((d) => d.file);
  const apps = groupApps(profile.recommendations);
  const posts = publishedPosts(profile.pages);
  const tools = [
    { href: "/raffle", title: "Chat raffle", text: "People type a keyword in Twitch chat to enter, then you draw a winner." },
    { href: "/blocked-terms", title: "Blocked-terms generator", text: "Every spelling people use to dodge a filter, ready for AutoMod." },
    { href: "/commands", title: "Mod command cheat sheet", text: "Twitch, Fossabot and Nightbot commands to search and copy." },
    { href: "/setup", title: "My setup", text: "My PC, peripherals and desk gear." },
    ...(profile.modServer ? [{ href: profile.modServer, title: "Mod help Discord", text: "Ask modding questions in my Discord server." }] : []),
  ];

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

          <StatsStrip stats={profileStats(profile)} />

          <div className="now">
            <NowPlaying />
          </div>

          <LiveBanner login={myLogin} />

          {work.services?.length > 0 && (
            <section id="work" className="sec" aria-labelledby="work-title">
              <div className="sec-head">
                <h2 id="work-title" className="sec-title">What I do</h2>
                {work.available && <span className="sec-note"><span className="chip__dot" aria-hidden="true" /> Open to new communities</span>}
              </div>
              {work.intro && <p className="sec-lede">{work.intro}</p>}
              <ServiceCards services={work.services} />
            </section>
          )}

          {communities.length > 0 && (
            <section id="streamers" className="sec" aria-labelledby="st-title">
              <StreamerGrid communities={communities} activeCount={active.length} />
            </section>
          )}

          <section id="tools" className="sec" aria-labelledby="tools-title">
            <h2 id="tools-title" className="sec-title">Tools</h2>
            <ul className="rows">
              {tools.map((t) => (
                <li key={t.href}>
                  <a className="row" href={t.href} {...external(t.href)}>
                    <span className="row__title">
                      {t.title}
                      <span className="row__sub">{t.text}</span>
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

          {apps.length > 0 && (
            <section id="apps" className="sec" aria-labelledby="apps-title">
              <h2 id="apps-title" className="sec-title">Bots &amp; apps I use</h2>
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
          )}

          {music && (
            <section id="music" className="sec" aria-labelledby="music-title">
              <div className="sec-head">
                <h2 id="music-title" className="sec-title">Music</h2>
                <a className="sec-link" href={music.profileUrl} target="_blank" rel="noopener noreferrer">stats.fm</a>
              </div>
              <ol className="rows music">
                {music.tracks.map((t, i) => {
                  const Tag = t.url ? "a" : "div";
                  return (
                    <li key={`${t.title}-${i}`}>
                      <Tag className="row" {...(t.url ? { href: t.url, target: "_blank", rel: "noopener noreferrer" } : {})}>
                        {t.art ? (
                          // eslint-disable-next-line @next/next/no-img-element -- stats.fm album art
                          <img className="music__art" src={t.art} alt="" width="40" height="40" loading="lazy" />
                        ) : (
                          <span className="music__art" aria-hidden="true" />
                        )}
                        <span className="row__title">
                          {t.title}
                          <span className="row__sub">{t.artist}</span>
                        </span>
                        {t.streams !== null && <span className="row__meta">{t.streams} plays</span>}
                      </Tag>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          {posts.length > 0 && (
            <section id="posts" className="sec" aria-labelledby="posts-title">
              <div className="sec-head">
                <h2 id="posts-title" className="sec-title">Posts</h2>
                {posts.length > 5 && <a className="sec-link" href="/posts">All posts</a>}
              </div>
              <PostList posts={profile.pages} limit={5} />
            </section>
          )}

          <section id="contact" className="sec" aria-labelledby="contact-title">
            <h2 id="contact-title" className="sec-title">Say hi</h2>
            <p className="contact-line">
              The easiest way to reach me is a{" "}
              <a href={discordProfile(links)} target="_blank" rel="noopener noreferrer">DM on Discord</a>.
            </p>
          </section>
        </main>

        <SiteFooter />
      </PresenceProvider>
      </LiveProvider>
    </div>
  );
}
