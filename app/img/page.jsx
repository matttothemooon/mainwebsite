import "./img.css";
import SiteShell, { PageHeader } from "@/components/site/SiteShell";
import ImageUploader from "@/components/ImageUploader";

export const metadata = { title: "Images · mattothemoon", robots: { index: false, follow: false } };

export default function ImagesPage() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Images" title="Upload an image">
        <p className="page-head__lede">Upload a screenshot and get a short link to share.</p>
      </PageHeader>
      <div className="sec sec--tight">
        <ImageUploader />
      </div>
    </SiteShell>
  );
}
