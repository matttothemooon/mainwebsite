import "@/app/home.css";
import "@/app/site.css";
import "@/app/bento.css";
import TopNav from "./TopNav";
import SiteFooter from "./SiteFooter";

// The frame every inner page shares with the home page: nav, centred column
// and footer.
export default function SiteShell({ children }) {
  return (
    <div className="pf pf--bento">
      <div className="sheet">
        <TopNav />
        <main className="pf-col pf-page">{children}</main>
      </div>
      <SiteFooter />
    </div>
  );
}

// Title and intro at the top of a page.
export function PageHeader({ title, children, back }) {
  return (
    <header className="page-head">
      {back && (
        <a className="page-head__back" href={back.href}>
          <span aria-hidden="true">←</span> {back.label}
        </a>
      )}
      <h1>{title}</h1>
      {children}
    </header>
  );
}
