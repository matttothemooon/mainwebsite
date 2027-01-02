import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "My setup · mattothemoon";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;

export default function Image() {
  return ogImage({ title: "My setup", subtitle: "My PC, peripherals and desk gear." });
}
