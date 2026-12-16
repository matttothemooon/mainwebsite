import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "FAQ · mattothemoon";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ title: "FAQ", subtitle: "Questions people ask me about modding, bots and my setup." });
}
