import "../home.css";
import "../site.css";
import "./work.css";
import "../faq.css";
import TopNav from "@/components/site/TopNav";
import SiteFooter from "@/components/site/SiteFooter";
import { getProfile } from "@/lib/storage";
import { getLiveStatus, profileLogins } from "@/lib/twitch";
import LiveProvider from "@/components/home/LiveProvider";
import StreamerGrid from "@/components/home/StreamerGrid";
import { profileStats } from "@/lib/profileStats";
import { withLiveFollowers } from "@/lib/twitchAuth";
import { shownServers } from "@/lib/discordConnect";
import DiscordServers from "@/components/home/DiscordServers";
import DiscordDm from "@/components/site/DiscordDm";
import PageContent from "@/components/PageContent";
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
  const servers = await shownServers(profile);
  const active = profile.experience?.active || [];
  const communities = [
    ...active.map((e) => ({ ...e, past: false })),
    ...(profile.experience?.past || []).map((e) => ({ ...e, past: true })),
  ];
  const channels = await getLiveStatus(profileLogins(profile));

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

        {communities.length > 0 && (

          <section id="streamers" className="sec" aria-labelledby="st-title">

            <StreamerGrid communities={communities} activeCount={active.length} />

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

        {profile.faq?.length > 0 && (
          <section id="faq" className="sec" aria-labelledby="faq-title">
            <h2 id="faq-title" className="sec-title">Questions people ask</h2>
            <div className="faq">
              {profile.faq.map((f, i) => (
                <details className="faq__item" key={i}>
                  <summary>{f.q}</summary>
                  <div className="faq__a">
                    <PageContent content={f.a} />
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
      </LiveProvider>
    </div>
  );
}
