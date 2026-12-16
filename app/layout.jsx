import "./globals.css";
import "./seasons.css";
import SeasonalDecor from "@/components/site/SeasonalDecor";
import { getProfile } from "@/lib/storage";
import { pickSeason } from "@/lib/seasons";
import { Space_Grotesk } from "next/font/google";

// Only the chrome banner wordmark uses a web font; everything else uses the
// visitor's own system font.
const banner = Space_Grotesk({ subsets: ["latin"], weight: ["700"], style: ["normal"], variable: "--font-banner", display: "swap" });

export const viewport = {
  themeColor: "#0a0a0c",
};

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

  return (
    <html lang="en" className={banner.variable} data-season={season || undefined}>
      <body>
        {children}
        <SeasonalDecor season={season} years={years} />
      </body>
    </html>
  );
}
