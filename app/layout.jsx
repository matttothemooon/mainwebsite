import "./globals.css";
import "./seasons.css";
import SeasonalDecor from "@/components/site/SeasonalDecor";
import { getProfile } from "@/lib/storage";
import { pickSeason } from "@/lib/seasons";

// The browser bar colour follows the background colour set in the admin panel.
export async function generateViewport() {
  const profile = await getProfile().catch(() => null);
  return { themeColor: profile?.site?.colors?.bg || "#0e1320" };
}

export const metadata = {
  metadataBase: new URL("https://mattothemoon.xyz"),
  title: {
    default: "mattothemoon | Community mod & streamer",
    template: "%s",
  },
  description:
    "Matt (mattothemoon): Twitch and Discord mod, streamer. Free mod tools, my setup and how to work with me.",
  openGraph: {
    type: "website",
    siteName: "mattothemoon",
    title: "mattothemoon | Community mod & streamer",
    description:
      "Matt (mattothemoon): Twitch and Discord mod, streamer. Free mod tools, my setup and how to work with me.",
    url: "https://mattothemoon.xyz",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default async function RootLayout({ children }) {
  // Same request as the page's own profile read, so Next serves both from one fetch.
  const profile = await getProfile({ fresh: true }).catch(() => null);
  const { season, years } = pickSeason(new Date(), profile?.themes);
  const c = profile?.site?.colors;
  const colors = c ? { "--c-bg": c.bg, "--c-surface": c.surface, "--c-text": c.text, "--c-accent": c.accent } : undefined;

  return (
    <html lang="en" data-season={season || undefined} style={colors}>
      <body>
        {children}
        <SeasonalDecor season={season} years={years} />
      </body>
    </html>
  );
}
