import { ogImage, OG_SIZE } from "@/lib/og";
import { getProfile } from "@/lib/storage";

export const alt = "mattothemoon, community mod and streamer";
export const size = OG_SIZE;
export const contentType = "image/png";
// Follows the heading, name, bio and colours from the admin panel.
export const revalidate = 3600;

export default async function Image() {
  const profile = await getProfile().catch(() => null);
  const name = (profile?.name || "Matt").toLowerCase();
  return ogImage({ title: profile?.site?.heroPrefix ?? "my name is", italic: name, subtitle: profile?.bio || "" });
}
