import "./home.css";
import "./site.css";
import "./bento.css";
import TopNav from "@/components/site/TopNav";
import SiteFooter from "@/components/site/SiteFooter";
import { getProfile } from "@/lib/storage";
import PresenceProvider from "@/components/PresenceProvider";
import DiscordAvatar from "@/components/DiscordAvatar";
import { MusicTile, GameLine } from "@/components/home/NowPlaying";
import LiveProvider from "@/components/home/LiveProvider";
import { LiveAvatar, LiveBanner } from "@/components/home/SelfLive";
import StreamerGrid from "@/components/home/StreamerGrid";
import StatsStrip from "@/components/home/StatsStrip";
import { publishedPosts, formatDate } from "@/components/PostList";
import { getLiveStatus, ownLogin, profileLogins } from "@/lib/twitch";
import { withLiveFollowers } from "@/lib/twitchAuth";
import { profileStats } from "@/lib/profileStats";
import { getCheckins, leaderboard } from "@/lib/checkins";

// The whole site on one page, as a grid of tiles. The content comes from the
// profile, and the admin panel sets the tiles' order, titles and which show.
// The admin panel revalidates this path on save.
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
const size = (n) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const external = (url) => (url.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" });
const monthYear = (v) => {
  if (!v) return "";
  const d = new Date(`${v.length === 7 ? `${v}-01` : v}T12:00:00Z`);
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
};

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

function Tile({ id, title, wide, href, children }) {
  return (
    <section id={id} className={`tile tile--${id}${wide ? " tile--wide" : ""}`} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="tile__title">
        {href ? <a href={href}>{title}.</a> : `${title}.`}
      </h2>
      {children}
    </section>
  );
}

export default async function Home() {
  // Follower counts come from Twitch when it is connected in the admin panel.
  const profile = await withLiveFollowers(await getProfile({ fresh: true }));
  const site = profile.site;
  const links = profile.links || [];
  // The Discord profile link is used for "DM me"; the links show the server.
  const socials = links.filter((l) => !/discord\.com\/users\//i.test(l.url));
  const dm = links.find((l) => /discord\.com\/users\/\d+/.test(l.url))?.url || "https://discord.com/users/436300903927119873";
  const myLogin = ownLogin(profile);
  const liveChannels = await getLiveStatus(profileLogins(profile));
  const work = profile.work || { services: [] };
  const communities = [
    ...(profile.experience?.active || []).map((e) => ({ ...e, past: false })),
    ...(profile.experience?.past || []).map((e) => ({ ...e, past: true })),
  ];
  const downloads = (profile.downloads || []).filter((d) => d.file);
  const apps = groupApps(profile.recommendations);
  const posts = publishedPosts(profile.pages);
  const checkins = site.sections.some((x) => x.id === "checkins" && x.show) ? leaderboard(await getCheckins()) : [];
  const tools = [
    ...site.links.map((l) => ({ href: l.url, title: l.title, text: l.text })),
    ...(profile.modServer ? [{ href: profile.modServer, title: "Mod help Discord", text: "Ask modding questions in my Discord server." }] : []),
  ];

  // Each tile, by section id; the admin panel sets order, titles and which show.
  const tiles = {
    work: (title) =>
      work.services?.length > 0 && (
        <Tile key="work" id="work" title={title}>
          {work.available && <p className="tile__note"><span className="chip__dot" aria-hidden="true" /> open to new communities</p>}
          <div className="work-cols">
            {work.services.map((s) => (
              <div key={s.title}>
                <h3>{s.title}</h3>
                {s.text && <p>{s.text}</p>}
              </div>
            ))}
          </div>
          <p className="tile__ask">got a community that could use a hand?</p>
          <a className="tile__cta" href={dm} target="_blank" rel="noopener noreferrer">
            DM me on Discord to work together <span aria-hidden="true">→</span>
          </a>
        </Tile>
      ),
    streamers: (title) =>
      communities.length > 0 && (
        <Tile key="streamers" id="streamers" title={title}>
          <StreamerGrid communities={communities} />
        </Tile>
      ),
    music: (title) =>
      site.showNowPlaying && (
        <Tile key="music" id="music" title={title}>
          <MusicTile />
        </Tile>
      ),
    checkins: (title) =>
      checkins.length > 0 && (
        <Tile key="checkins" id="checkins" title={title}>
          <p className="tile__note">most channel-point check-ins on my stream · type <code>!getcheckins</code> in chat</p>
          <ol className="board">
            {checkins.map((u) => (
              <li key={u.id} className={u.rank <= 3 ? `board--top board--${u.rank}` : undefined}>
                <span className="board__rank">{u.rank}</span>
                <a className="board__name" href={`https://twitch.tv/${u.login}`} target="_blank" rel="noopener noreferrer">{u.name}</a>
                <span className="board__count">{u.count.toLocaleString("en-US")}</span>
              </li>
            ))}
          </ol>
        </Tile>
      ),
    tools: (title) =>
      (tools.length > 0 || downloads.length > 0) && (
        <Tile key="tools" id="tools" title={title}>
          <ul className="tile-rows">
            {tools.map((t) => (
              <li key={t.href + t.title}>
                <a href={t.href} {...external(t.href)}>
                  <b>{t.title}</b>
                  {t.text && <span>{t.text}</span>}
                </a>
              </li>
            ))}
            {downloads.map((d) => (
              <li key={d.id}>
                <a href={`/files/${d.file.id}/${d.file.name}`} download={d.file.name}>
                  <b>{d.title}</b>
                  <span>download · {size(d.file.size)}</span>
                </a>
              </li>
            ))}
          </ul>
        </Tile>
      ),
    apps: (title) =>
      apps.length > 0 && (
        <Tile key="apps" id="apps" title={title}>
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
        </Tile>
      ),
    posts: (title) =>
      posts.length > 0 && (
        <Tile key="posts" id="posts" title={title} href="/posts">
          <ul className="post-cards">
            {posts.slice(0, 4).map((p) => (
              <li key={p.slug}>
                <a href={`/posts/${p.slug}`}>
                  <b>{p.title}</b>
                  {p.date && <time dateTime={p.date}>{formatDate(p.date)}</time>}
                </a>
              </li>
            ))}
          </ul>
        </Tile>
      ),
    contact: () => null, // shown in the footer
  };

  return (
    <div className="pf pf--bento">
      <LiveProvider initialChannels={liveChannels}>
      <PresenceProvider>
        <div className="sheet">
          <TopNav />

          <main className="bento-wrap">
            <h1 className="hero">
              {site.heroPrefix && <>{site.heroPrefix} </>}
              <em>{profile.name.toLowerCase()}</em>
            </h1>

            <LiveBanner login={myLogin} />

            <div className="bento">
              <section className="tile tile--about" aria-label="About me">
                <div className="about__head">
                  <LiveAvatar login={myLogin}>
                    <DiscordAvatar />
                  </LiveAvatar>
                  {profile.bio && <p className="about__bio">{profile.bio}</p>}
                </div>
                {profile.about && (
                  <p className="about__text">{profile.about.replaceAll("{years}", profile.stats?.yearsModding ?? "")}</p>
                )}
                {site.showStats && <StatsStrip stats={profileStats(profile)} />}
                {socials.length > 0 && (
                  <p className="links-line">
                    {socials.map((link, i) => (
                      <a key={`${link.url}-${i}`} href={link.url} {...external(link.url)}>
                        {titleCase(link.label)}
                      </a>
                    ))}
                  </p>
                )}
                {site.showNowPlaying && <GameLine />}
                {site.rightNow?.text && (
                  <div className="note">
                    <span className="note__title">right now</span>
                    <p>{site.rightNow.text}</p>
                    {site.rightNow.updated && <span className="note__date">last updated {monthYear(site.rightNow.updated)}</span>}
                  </div>
                )}
              </section>

              {site.sections.filter((x) => x.show).map((x) => tiles[x.id]?.(x.title))}
            </div>
          </main>
        </div>

        <SiteFooter />
      </PresenceProvider>
      </LiveProvider>
    </div>
  );
}
