import { getProfile } from "@/lib/storage";
import SiteShell, { PageHeader } from "@/components/site/SiteShell";
import PostList from "@/components/PostList";

export const revalidate = 60;

export const metadata = {
  title: "Posts · mattothemoon",
  description: "Things I've written.",
  openGraph: { title: "Posts · mattothemoon", description: "Things I've written.", url: "/posts" },
};

export default async function PostsPage() {
  const { pages = [] } = await getProfile({ fresh: true });
  return (
    <SiteShell current="posts">
      <PageHeader title="Posts" />
      <div className="sec sec--tight">
        <PostList posts={pages} empty="Nothing here yet." />
      </div>
    </SiteShell>
  );
}
