import "./home.css";
import "./site.css";
import TopNav from "@/components/site/TopNav";
import SiteFooter from "@/components/site/SiteFooter";
import { getProfile } from "@/lib/storage";
import LinkIcon from "@/components/LinkIcon";
import DiscordDm from "@/components/site/DiscordDm";
import PresenceProvider from "@/components/PresenceProvider";
import DiscordAvatar from "@/components/DiscordAvatar";
import NowPlaying from "@/components/home/NowPlaying";
import DiscordName from "@/components/home/DiscordName";
import StreamerGrid from "@/components/home/StreamerGrid";
import LiveProvider from "@/components/home/LiveProvider";
import { LiveAvatar, LiveBanner } from "@/components/home/SelfLive";
import StatsStrip from "@/components/home/StatsStrip";
import { profileStats } from "@/lib/profileStats";
import { getLiveStatus, ownLogin, profileLogins } from "@/lib/twitch";
import { withLiveFollowers } from "@/lib/twitchAuth";
import { shownServers } from "@/lib/discordConnect";
import DiscordServers from "@/components/home/DiscordServers";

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

export default async function Home() {
  // Follower counts come from Twitch when the owner has connected it.
  const profile = await withLiveFollowers(await getProfile({ fresh: true }));
  const links = profile.links || [];
  // The Discord profile link is for the "DM me" card; the row shows the server.
  const socials = links.filter((l) => !/discord\.com\/users\//i.test(l.url));
  const active = profile.experience?.active || [];
  const past = profile.experience?.past || [];
  const communities = [
    ...active.map((e) => ({ ...e, past: false })),
    ...past.map((e) => ({ ...e, past: true })),
  ];
  const liveChannels = await getLiveStatus(profileLogins(profile));
  const myLogin = ownLogin(profile);
  const work = profile.work || { services: [] };
  const servers = await shownServers(profile);
  const stats = profileStats(profile, { servers });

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

          <header className="hero">
            <div className="hero__main">
              <h1 className="hero-name">{profile.name}</h1>
              {profile.bio && <p className="hero__sub">{profile.bio}</p>}
              {profile.about && (
                <div className="hero-bio">
                  <p>{profile.about.replaceAll("{years}", profile.stats?.yearsModding ?? "")}</p>
                </div>
              )}
              {socials.length > 0 && (
                <ul className="socials">
                  {socials.map((link, i) => {
                    const external = !link.url.startsWith("/");
                    return (
                      <li key={`${link.url}-${i}`}>
                        <a
                          href={link.url}
                          aria-label={link.label}
                          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        >
                          <LinkIcon link={link} />
                          <span className="tip">{titleCase(link.label)}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <aside className="hero-card" aria-label="Profile">
              <LiveAvatar login={myLogin}>
                <DiscordAvatar />
              </LiveAvatar>
              <div className="hero-card__side">
                <DiscordName fallback="Matt" />
                {work.available && (
                  <div className="hero-card__chips">
                    <a className="chip chip--open" href="/work">
                      <span className="chip__dot" aria-hidden="true" />
                      Open to new communities
                    </a>
                  </div>
                )}
              </div>
              <NowPlaying />
            </aside>
          </header>

          <StatsStrip stats={stats} />

          <LiveBanner login={myLogin} />

          {work.services?.length > 0 && (
            <section className="sec" aria-labelledby="do-title">
              <h2 id="do-title" className="sec-title">What I do</h2>
              <p className="do-line">
                {work.services.map((sv, i) => (
                  <span key={sv.title}>
                    {i > 0 && <span className="do-line__sep" aria-hidden="true">/</span>}
                    {sv.title}
                  </span>
                ))}
              </p>
              <a className="more-link" href="/work">Work with me</a>
            </section>
          )}

          {communities.length > 0 && (
            <section id="streamers" className="sec" aria-labelledby="st-title">
              <StreamerGrid
                communities={communities}
                activeCount={active.length}
              />
            </section>
          )}

          {servers.length > 0 && (
            <section id="discord" className="sec" aria-labelledby="dc-title">
              <h2 id="dc-title" className="sec-title">Discord servers I help run</h2>
              <p className="sec-lede">Live member counts from Discord.</p>
              <DiscordServers servers={servers} />
            </section>
          )}


          <section id="contact" className="sec" aria-labelledby="contact-title">
            <h2 id="contact-title" className="sec-title">Get in touch</h2>
            <DiscordDm links={links} />
          </section>
        </main>

        <SiteFooter />
      </PresenceProvider>
      </LiveProvider>
    </div>
  );
}
