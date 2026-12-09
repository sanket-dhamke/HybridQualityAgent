import Link from "next/link";

export default function NotFound() {
  return (
    <section className="not-found">
      <div className="shell">
        <p className="eyebrow">404</p>
        <h1>That page is not on this site.</h1>
        <p className="intro">The primary pages are home, about, product, careers, contact, early adoption, and investors.</p>
        <div className="hero-actions">
          <Link className="btn btn-primary" href="/">Back home</Link>
        </div>
      </div>
    </section>
  );
}
