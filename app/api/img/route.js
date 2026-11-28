// The owner's image uploads. Needs the upload key (x-upload-key header, as
// sent by the /img page and ShareX) or an admin session.
import { getSession } from "@/lib/auth";
import { isConfigured, isValidKey, saveImage, deleteImage, listImages, MAX_BYTES } from "@/lib/images";

const NO_STORE = { "Cache-Control": "no-store" };

function allowed(request) {
  const key = request.headers.get("x-upload-key") || new URL(request.url).searchParams.get("key");
  return isValidKey(key) || Boolean(getSession(request));
}

function origin(request) {
  const host = (request.headers.get("x-forwarded-host") || request.headers.get("host") || "").split(",")[0].trim();
  return `${/^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? "http" : "https"}://${host}`;
}

const withLinks = (request, m) => ({ ...m, url: `${origin(request)}/i/${m.file}`, deleteUrl: `${origin(request)}/img?delete=${m.id}` });

export async function GET(request) {
  if (!allowed(request)) return Response.json({ error: "Wrong or missing upload key" }, { status: 401, headers: NO_STORE });
  try {
    const images = await listImages();
    return Response.json({ images: images.map((m) => withLinks(request, m)) }, { headers: NO_STORE });
  } catch (err) {
    console.error("Listing images failed:", err);
    return Response.json({ error: "Couldn't list images" }, { status: 500, headers: NO_STORE });
  }
}

export async function POST(request) {
  if (!allowed(request)) return Response.json({ error: "Wrong or missing upload key" }, { status: 401 });
  if (!isConfigured()) return Response.json({ error: "Image storage (Vercel Blob) isn't set up." }, { status: 503 });

  let file;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return Response.json({ error: "Expected an image upload" }, { status: 400 });
  }
  if (!file || typeof file === "string") return Response.json({ error: "No image provided" }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "Images can be up to 4 MB." }, { status: 413 });

  try {
    const meta = await saveImage(Buffer.from(await file.arrayBuffer()), file.name);
    return Response.json(withLinks(request, meta), { headers: NO_STORE });
  } catch (err) {
    if (err.status) return Response.json({ error: err.message }, { status: err.status });
    console.error("Image upload failed:", err);
    return Response.json({ error: "Upload failed" }, { status: 500 });
  }
}

export async function DELETE(request) {
  if (!allowed(request)) return Response.json({ error: "Wrong or missing upload key" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id") || "";
  try {
    const removed = await deleteImage(id);
    return Response.json({ ok: removed }, { status: removed ? 200 : 404 });
  } catch (err) {
    console.error("Image delete failed:", err);
    return Response.json({ error: "Delete failed" }, { status: 500 });
  }
}
