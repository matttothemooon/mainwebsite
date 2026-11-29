import "@/app/home.css";
import "@/app/site.css";
import TopNav from "./TopNav";
import SiteFooter from "./SiteFooter";

// The frame every inner page shares with the home page: nav, centred column
// and footer.
export default function SiteShell({ current, children, wide = false }) {
  return (
    <div className="pf">
      <TopNav current={current} />
      <main className={`pf-col pf-page${wide ? " pf-page--wide" : ""}`}>{children}</main>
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
