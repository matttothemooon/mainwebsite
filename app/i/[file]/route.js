// Serves an uploaded image: /i/<id>.<ext>
import { readImage, contentTypeFor } from "@/lib/images";

export async function GET(request, { params }) {
  const { file } = await params;
  const m = String(file).match(/^([a-z0-9]{6})\.(png|jpg|gif|webp)$/);
  const image = m ? await readImage(m[1], m[2]).catch(() => null) : null;
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(image.bytes, {
    headers: {
      "Content-Type": contentTypeFor(m[2]),
      "Content-Length": String(image.bytes.length),
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      // An id is never reused, so the image never changes.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
