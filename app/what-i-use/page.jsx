import "./gear.css";
import { getProfile } from "@/lib/storage";
import SiteShell, { PageHeader } from "@/components/site/SiteShell";
import SettingsDownloads from "@/components/SettingsDownloads";
import Recommendations from "@/components/Recommendations";

export const metadata = {
  title: "Tools · mattothemoon",
  description: "Free mod tools, my Chatterino and FFZ settings, and the bots and apps I use.",
  openGraph: {
    title: "Tools · mattothemoon",
    description: "Free mod tools, my Chatterino and FFZ settings, and the bots and apps I use.",
    url: "/what-i-use",
  },
};

export default async function WhatIUsePage() {
  const profile = await getProfile({ fresh: true });
  const discordServer = profile.modServer;
  const downloads = (profile.downloads || []).filter((d) => d.file);
  const recommendations = profile.recommendations || [];

  return (
    <SiteShell current="tools">
      <PageHeader title="What I use">
        <p className="page-head__lede">
          Free mod tools, my settings, and the bots and apps I use. My PC and desk gear is on <a href="/setup">my setup</a>.
        </p>
      </PageHeader>

      <section className="sec sec--tight" aria-labelledby="free-tools-heading">
        <h2 id="free-tools-heading" className="sec-title sec-title--sm">Free mod tools</h2>
        <div className="guides">
          <a className="card guide" href="/blocked-terms">
            <h3>Blocked-terms generator</h3>
            <p>Turn a word into the spellings people use to dodge filters, ready to paste into Blocked Terms or AutoMod.</p>
          </a>
          <a className="card guide" href="/commands">
            <h3>Mod command cheat sheet</h3>
            <p>Twitch, Fossabot and Nightbot mod commands you can search and copy.</p>
          </a>
          <a className="card guide" href="/raffle">
            <h3>Chat raffle</h3>
            <p>People type a keyword in chat to enter, then you draw a winner.</p>
          </a>
          {discordServer && (
            <a className="card guide" href={discordServer} target="_blank" rel="noopener noreferrer">
              <h3>Join my Discord</h3>
              <p>Ask modding questions in my Discord server.</p>
            </a>
          )}
          <a className="card guide" href="/haste">
            <h3>Haste</h3>
            <p>Paste logs, configs or code and share a short link that expires on its own.</p>
          </a>
        </div>
      </section>

      {downloads.length > 0 && (
        <section className="sec sec--tight" id="settings" aria-labelledby="settings-heading">
          <h2 id="settings-heading" className="sec-title sec-title--sm">My settings</h2>
          <p className="sec-lede">Import steps are under each file.</p>
          <SettingsDownloads items={downloads} />
        </section>
      )}

      {recommendations.length > 0 && (
        <section className="sec sec--tight" id="apps" aria-labelledby="apps-heading">
          <h2 id="apps-heading" className="sec-title sec-title--sm">Bots &amp; apps I recommend</h2>
          <Recommendations items={recommendations} />
        </section>
      )}



    </SiteShell>
  );
}
