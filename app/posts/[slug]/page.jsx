import { notFound } from "next/navigation";
import { getProfile } from "@/lib/storage";
import PageContent from "@/components/PageContent";
import SiteShell, { PageHeader } from "@/components/site/SiteShell";
import { formatDate } from "@/components/PostList";

export const revalidate = 60;

async function getPublishedPage(slug) {
  const { pages } = await getProfile({ fresh: true });
  return pages.find((page) => page.slug === slug && page.published);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = await getPublishedPage(slug);
  if (!page) return { title: "Post not found · mattothemoon" };
  const description = page.description || undefined;
  return {
    title: `${page.title} · mattothemoon`,
    description,
    openGraph: {
      title: `${page.title} · mattothemoon`,
      description,
      url: `/posts/${page.slug}`,
    },
  };
}

export default async function PostPage({ params }) {
  const { slug } = await params;
  const page = await getPublishedPage(slug);
  if (!page) notFound();

  return (
    <SiteShell current="posts">
      <article>
        <PageHeader title={page.title} back={{ href: "/posts", label: "Posts" }}>
          {page.date && (
            <p className="page-head__date">
              <time dateTime={page.date}>{formatDate(page.date)}</time>
            </p>
          )}
          {page.description && <p className="page-head__lede">{page.description}</p>}
        </PageHeader>
        <PageContent content={page.content} />
      </article>
    </SiteShell>
  );
}
