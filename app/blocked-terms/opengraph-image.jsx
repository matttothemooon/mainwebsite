import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Blocked-terms generator · mattothemoon";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ eyebrow: "Free mod tool", title: "Blocked-terms generator", subtitle: "Turns a word into the spellings people use to dodge filters, like sc4m and s c a m." });
}
