// The blue banner at the top of a page: a title, one line of explanation and optional extra content.
import "../styles/hero.css";

export default function PageHero({ title, subtitle, children }) {
  return (
    <header className="page-hero">
      <span className="hero-blob hero-blob-one" aria-hidden="true" />
      <span className="hero-blob hero-blob-two" aria-hidden="true" />
      <div className="page-hero-body">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
        {children}
      </div>
    </header>
  );
}
