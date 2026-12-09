import Link from "next/link";

export default function NotFound() {
  return (
    <section className="missing">
      <div className="shell">
        <p className="kicker">404</p>
        <h1>That page is not on this site.</h1>
        <p className="intro">The primary pages are home, about, product, careers, contact, early adoption, and investors.</p>
        <div className="actions">
          <Link className="pill" href="/">Back home</Link>
        </div>
      </div>
    </section>
  );
}
