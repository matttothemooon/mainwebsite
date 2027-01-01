import { getProfile } from "@/lib/storage";

// Footer: the site name, and the footer text from the admin panel.
export default async function SiteFooter() {
  const { site } = await getProfile().catch(() => ({}));
  const brand = site?.brand || "mattothemoon";
  return (
    <footer className="pf-foot">
      <a className="pf-foot__mark" href="/" aria-label={`${brand} home`}>{brand}</a>
      {site?.footer && (
        <span className="pf-foot__links">
          <span>{site.footer} &copy; {new Date().getFullYear()}</span>
        </span>
      )}
    </footer>
  );
}
