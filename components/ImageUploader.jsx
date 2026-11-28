"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const KEY = "img-upload-key";
const MAX_BYTES = 4 * 1024 * 1024;

const store = {
  get: () => {
    try {
      return localStorage.getItem(KEY) || "";
    } catch {
      return "";
    }
  },
  set: (v) => {
    try {
      if (v) localStorage.setItem(KEY, v);
      else localStorage.removeItem(KEY);
    } catch {}
  },
};

const kb = (n) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

// Big photos are shrunk in the browser to fit the 4 MB limit. GIFs can't be
// re-encoded without losing their animation, so those must already fit.
async function fitToLimit(file) {
  if (file.size <= MAX_BYTES || file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file);
  let scale = Math.min(1, 4096 / Math.max(bitmap.width, bitmap.height));
  for (let i = 0; i < 6; i++) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((r) => canvas.toBlob(r, "image/webp", 0.88));
    if (blob && blob.size <= MAX_BYTES) return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
    scale *= 0.8;
  }
  return file;
}

export default function ImageUploader() {
  const [key, setKey] = useState(null); // null while loading
  const [draft, setDraft] = useState("");
  const [images, setImages] = useState([]);
  const [busy, setBusy] = useState(0);
  const [note, setNote] = useState({ text: "", kind: "" });
  const [over, setOver] = useState(false);
  const [copied, setCopied] = useState("");
  const input = useRef(null);

  const api = useCallback(
    (path = "", init = {}) => fetch(`/api/img${path}`, { ...init, headers: { ...(init.headers || {}), "x-upload-key": key } }),
    [key]
  );

  // The key arrives once in the link's #k=..., then lives in this browser.
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const fromLink = hash.get("k");
    if (fromLink) {
      store.set(fromLink);
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    setKey(fromLink || store.get());
  }, []);

  const load = useCallback(async () => {
    if (!key) return;
    const res = await api();
    if (res.status === 401) {
      store.set("");
      setKey("");
      setNote({ text: "That upload key didn't work.", kind: "err" });
      return;
    }
    const data = await res.json().catch(() => ({}));
    let list = data.images || [];
    // ?delete=<id>, the delete link ShareX keeps for each upload.
    const doomed = new URLSearchParams(window.location.search).get("delete");
    if (doomed) {
      window.history.replaceState(null, "", window.location.pathname);
      if (list.some((m) => m.id === doomed) && window.confirm(`Delete image ${doomed}? Its link will stop working.`)) {
        const del = await api(`?id=${doomed}`, { method: "DELETE" });
        if (del.ok) {
          list = list.filter((m) => m.id !== doomed);
          setNote({ text: "Deleted.", kind: "ok" });
        }
      }
    }
    setImages(list);
  }, [key, api]);

  useEffect(() => {
    load();
  }, [load]);

  const copy = (url) =>
    navigator.clipboard
      ?.writeText(url)
      .then(() => {
        setCopied(url);
        setTimeout(() => setCopied(""), 1500);
        return true;
      })
      .catch(() => false);

  async function upload(files) {
    const list = [...files].filter((f) => f.type.startsWith("image/"));
    if (!list.length) return setNote({ text: "Only images can be uploaded.", kind: "err" });
    setNote({ text: "", kind: "" });
    let last = null;
    for (const original of list) {
      setBusy((n) => n + 1);
      try {
        const file = await fitToLimit(original);
        if (file.size > MAX_BYTES) throw new Error(`${original.name} is over 4 MB.`);
        const body = new FormData();
        body.append("file", file);
        const res = await api("", { method: "POST", body });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);
        setImages((all) => [data, ...all]);
        last = data;
      } catch (err) {
        setNote({ text: err.message, kind: "err" });
      } finally {
        setBusy((n) => n - 1);
      }
    }
    if (last) {
      const ok = await copy(last.url);
      setNote({ text: ok ? "Uploaded. The link is copied." : "Uploaded.", kind: "ok" });
    }
  }

  async function remove(id) {
    const res = await api(`?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setImages((all) => all.filter((m) => m.id !== id));
      setNote({ text: "Deleted.", kind: "ok" });
    } else {
      setNote({ text: "Couldn't delete that image.", kind: "err" });
    }
  }

  // Ctrl+V a screenshot anywhere on the page.
  useEffect(() => {
    if (!key) return undefined;
    const onPaste = (e) => {
      const files = [...(e.clipboardData?.files || [])];
      if (files.length) {
        e.preventDefault();
        upload(files);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  if (key === null) return null;

  if (!key) {
    return (
      <form
        className="card img__locked"
        onSubmit={(e) => {
          e.preventDefault();
          store.set(draft.trim());
          setKey(draft.trim());
        }}
      >
        <h2>This uploader is private</h2>
        <p>Open your private upload link (it&apos;s in the admin panel), or paste your upload key.</p>
        <div className="img__keyrow">
          <input type="password" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Upload key" autoComplete="off" />
          <button className="btn-primary" type="submit" disabled={!draft.trim()}>Unlock</button>
        </div>
        {note.text && <p className={`img__note img__note--${note.kind}`}>{note.text}</p>}
      </form>
    );
  }

  return (
    <div className="img">
      <button
        type="button"
        className={`img__drop${over ? " is-over" : ""}`}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          upload(e.dataTransfer.files);
        }}
      >
        <strong>{busy ? `Uploading${busy > 1 ? ` ${busy}` : ""}…` : "Drop images here, paste, or tap to choose"}</strong>
        <span>PNG, JPEG, GIF or WebP. Big photos are shrunk to fit 4 MB.</span>
      </button>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/gif,image/webp" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
      {note.text && <p className={`img__note img__note--${note.kind}`} role="status">{note.text}</p>}

      {images.length > 0 && (
        <ul className="img__grid">
          {images.map((m) => (
            <li key={m.id} className="card">
              <a href={m.url} target="_blank" rel="noopener noreferrer" className="img__thumb">
                {/* eslint-disable-next-line @next/next/no-img-element -- user uploads. */}
                <img src={`/i/${m.file}`} alt={m.name || m.file} loading="lazy" />
              </a>
              <div className="img__meta">
                <code>/i/{m.file}</code>
                <span>{kb(m.size)} · {new Date(m.at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
              </div>
              <div className="img__actions">
                <button type="button" className="chip" onClick={() => copy(m.url)}>{copied === m.url ? "Copied" : "Copy link"}</button>
                <button type="button" className="chip img__del" onClick={() => window.confirm("Delete this image? Its link will stop working.") && remove(m.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="img__foot">
        <button
          type="button"
          className="img__link"
          onClick={() => {
            store.set("");
            setKey("");
            setImages([]);
          }}
        >
          Forget the key on this device
        </button>
      </p>
    </div>
  );
}
