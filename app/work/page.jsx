import "../home.css";
import "../site.css";
import "./work.css";
import TopNav from "@/components/site/TopNav";
import SiteFooter from "@/components/site/SiteFooter";
import { getProfile } from "@/lib/storage";
import { withLiveFollowers } from "@/lib/twitchAuth";
import { profileStats } from "@/lib/profileStats";
import StatsStrip from "@/components/home/StatsStrip";
import { getLiveStatus, profileLogins } from "@/lib/twitch";
import LiveProvider from "@/components/home/LiveProvider";
import StreamerGrid from "@/components/home/StreamerGrid";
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

const discordProfile = (links = []) =>
  links.find((l) => /discord\.com\/users\/\d+/.test(l.url))?.url || "https://discord.com/users/436300903927119873";

export default async function WorkPage() {
  // Follower counts come from Twitch when it is connected in the admin panel.
  const profile = await withLiveFollowers(await getProfile({ fresh: true }));
  const work = profile.work || { services: [] };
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
          <StatsStrip stats={profileStats(profile)} />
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

        <section id="contact" className="sec" aria-labelledby="contact-title">
          <h2 id="contact-title" className="sec-title">Get in touch</h2>
          <p className="contact-line">
            DM me on Discord and tell me about your community:{" "}
            <a href={discordProfile(profile.links)} target="_blank" rel="noopener noreferrer">open Discord</a>.
          </p>
        </section>
      </main>

      <SiteFooter />
      </LiveProvider>
    </div>
  );
}
