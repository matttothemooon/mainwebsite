import "../home.css";
import "../site.css";
import "./work.css";
import TopNav from "@/components/site/TopNav";
import SiteFooter from "@/components/site/SiteFooter";
import { getProfile } from "@/lib/storage";
import { getLiveStatus, profileLogins } from "@/lib/twitch";
import { profileStats } from "@/lib/profileStats";
import { withLiveFollowers } from "@/lib/twitchAuth";
import { shownServers } from "@/lib/discordConnect";
import DiscordServers from "@/components/home/DiscordServers";
import DiscordDm from "@/components/site/DiscordDm";
import LiveProvider from "@/components/home/LiveProvider";
import StatsStrip from "@/components/home/StatsStrip";
import ServiceCards from "@/components/home/ServiceCards";

export const revalidate = 60;

export const metadata = {
  title: "Work with me · mattothemoon",
  description: "Twitch moderation, Discord setup and community management for streamers.",
  openGraph: {
    title: "Work with me · mattothemoon",
    description: "Twitch moderation, Discord setup and community management for streamers.",
    url: "/work",
  },
};

export default async function WorkPage() {
  const profile = await withLiveFollowers(await getProfile({ fresh: true }));
  const work = profile.work || { services: [] };
  const active = profile.experience?.active || [];
  const channels = await getLiveStatus(profileLogins(profile));
  const servers = await shownServers(profile);

  return (
    <div className="pf">
      <LiveProvider initialChannels={channels}>
        <TopNav current="work" />

        <main className="pf-col work">
          <header className="work-hero">
            <h1>Work with me</h1>
            {work.intro && <p className="work-intro">{work.intro}</p>}
            <div className="work-actions">
              <a className="btn-primary" href="#contact">Get in touch</a>
              {work.available ? (
                <span className="chip chip--open">
                  <span className="chip__dot" aria-hidden="true" />
                  Open to new communities
                </span>
              ) : null}
            </div>
            <StatsStrip stats={profileStats(profile, { servers })} />
          </header>

          {work.services?.length > 0 && (
            <section className="sec" aria-labelledby="offer-title">
              <h2 id="offer-title" className="sec-title">What I can help with</h2>
              <ServiceCards services={work.services} />
            </section>
          )}

          {active.length > 0 && (
            <section className="sec" aria-labelledby="now-title">
              <h2 id="now-title" className="sec-title">Currently helping</h2>
              <ul className="work-current">
                {active.map((entry, i) => {
                  const avatar = (entry.twitch && channels?.[entry.twitch]?.avatar) || entry.avatar;
                  return (
                    <li key={`${entry.name}-${i}`}>
                      <a href={entry.url || undefined} target="_blank" rel="noopener noreferrer">
                        <span className="work-current__ava">
                          {avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element -- remote avatar
                            <img src={avatar} alt="" loading="lazy" width="40" height="40" />
                          ) : (
                            <span>{entry.name.slice(0, 1)}</span>
                          )}
                        </span>
                        <span>
                          <b>{entry.name}</b>
                          <small>{entry.role}</small>
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
              <a className="more-link" href="/#streamers">Everyone I&apos;ve modded for</a>
            </section>
          )}

          {servers.length > 0 && (
            <section className="sec" aria-labelledby="dc-title">
              <h2 id="dc-title" className="sec-title">Discord servers I help run</h2>
              <DiscordServers servers={servers} />
            </section>
          )}


          <section id="contact" className="sec" aria-labelledby="contact-title">
            <h2 id="contact-title" className="sec-title">Get in touch</h2>
            <DiscordDm links={profile.links} />
          </section>
        </main>

        <SiteFooter />
      </LiveProvider>
    </div>
  );
}
