import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "mattothemoon, community mod and streamer";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ title: "Matt", subtitle: "Community mod and streamer. Free mod tools, my setup, and how to work with me." });
}
