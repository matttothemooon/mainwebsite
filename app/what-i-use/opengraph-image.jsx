import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "What I use · mattothemoon";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return ogImage({ title: "What I use", subtitle: "Free mod tools, my Chatterino and FFZ settings, and the bots and apps I use." });
}
