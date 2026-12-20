// Published posts, newest first: date and title on one line.
export function publishedPosts(pages = []) {
  return pages
    .filter((p) => p.published)
    .map((p, i) => ({ ...p, i }))
    .sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.i - b.i);
}

export const formatDate = (iso) =>
  iso ? new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "";

export default function PostList({ posts = [], limit, empty = "" }) {
  const list = publishedPosts(posts).slice(0, limit || undefined);
  if (!list.length) return empty ? <p className="sec-lede">{empty}</p> : null;
  return (
    <ul className="rows">
      {list.map((p) => (
        <li key={p.slug}>
          <a className="row" href={`/posts/${p.slug}`}>
            <span className="row__title">{p.title}</span>
            {p.date && <time className="row__meta" dateTime={p.date}>{formatDate(p.date)}</time>}
          </a>
        </li>
      ))}
    </ul>
  );
}
