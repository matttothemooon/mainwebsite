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
import PostList, { publishedPosts } from "@/components/PostList";
import { getLiveStatus, ownLogin } from "@/lib/twitch";
import { topMusic } from "@/lib/statsfm";

// Content comes from the profile, so the admin panel keeps controlling it.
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
const discordProfile = (links) =>
  links.find((l) => /discord\.com\/users\/\d+/.test(l.url))?.url || "https://discord.com/users/436300903927119873";

export default async function Home() {
  const profile = await getProfile({ fresh: true });
  const links = profile.links || [];
  // The Discord profile link is used for "DM me"; the row shows the server.
  const socials = links.filter((l) => !/discord\.com\/users\//i.test(l.url));
  const myLogin = ownLogin(profile);
  const [liveChannels, music] = await Promise.all([
    getLiveStatus(myLogin ? [myLogin] : []),
    topMusic(profile.statsfm),
  ]);
  const projects = profile.projects || [];
  const posts = publishedPosts(profile.pages);
  const modded = (profile.experience?.active || []).map((e) => e.name).filter(Boolean);

  return (
    <div className="pf">
      <LiveProvider initialChannels={liveChannels}>
      <PresenceProvider>
        <TopNav current="home" />

        <main className="pf-col">
          <div className="banner">
            <span className="banner__logo" role="img" aria-label={profile.name}>
              <span className="banner__word">mattothemoon</span>
              <span className="banner__sheen" aria-hidden="true" />
            </span>
          </div>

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
                <a
                  key={`${link.url}-${i}`}
                  href={link.url}
                  {...(!link.url.startsWith("/") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {titleCase(link.label)}
                </a>
              ))}
            </p>
          )}

          <div className="now">
            <NowPlaying />
          </div>

          <LiveBanner login={myLogin} />

          {music && (
            <section className="sec" aria-labelledby="music-title">
              <div className="sec-head">
                <h2 id="music-title" className="sec-title">Music</h2>
                <a className="sec-link" href={music.profileUrl} target="_blank" rel="noopener noreferrer">stats.fm</a>
              </div>
              <p className="sec-lede">What I&apos;ve played most the last 4 weeks.</p>
              {music.tracks.length > 0 && (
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
              )}
              {music.artists.length > 0 && (
                <p className="music__artists">
                  Top artists: {music.artists.map((a) => a.name).join(", ")}
                </p>
              )}
            </section>
          )}

          {projects.length > 0 && (
            <section className="sec" aria-labelledby="projects-title">
              <h2 id="projects-title" className="sec-title">Projects</h2>
              <ul className="rows">
                {projects.map((pr, i) => {
                  const Tag = pr.url ? "a" : "div";
                  return (
                    <li key={`${pr.title}-${i}`}>
                      <Tag className="row" {...(pr.url ? { href: pr.url, ...(pr.url.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" }) } : {})}>
                        <span className="row__title">
                          {pr.title}
                          {pr.description && <span className="row__sub">{pr.description}</span>}
                        </span>
                        {pr.year && <span className="row__meta">{pr.year}</span>}
                      </Tag>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {posts.length > 0 && (
            <section className="sec" aria-labelledby="posts-title">
              <div className="sec-head">
                <h2 id="posts-title" className="sec-title">Posts</h2>
                {posts.length > 5 && <a className="sec-link" href="/posts">All posts</a>}
              </div>
              <PostList posts={profile.pages} limit={5} />
            </section>
          )}

          <section className="sec" aria-labelledby="mod-title">
            <h2 id="mod-title" className="sec-title">Modding</h2>
            <p className="prose">
              I&apos;ve modded Twitch chats and run Discord servers for over {profile.stats?.yearsModding || 10} years
              {modded.length > 0 && <>, and right now I mod for {modded.slice(0, 3).join(", ")}{modded.length > 3 ? ` and ${modded.length - 3} more` : ""}</>}.
              {" "}See <a href="/work">work with me</a> for what I do, or grab my free <a href="/what-i-use">mod tools</a>.
            </p>
          </section>

          <section className="sec" aria-labelledby="contact-title">
            <h2 id="contact-title" className="sec-title">Say hi</h2>
            <p className="prose">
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
