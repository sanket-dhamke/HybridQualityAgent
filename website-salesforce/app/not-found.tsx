import Link from "next/link";

export default function NotFound() {
  return (
    <section className="missing">
      <div className="shell">
        <h1>That page is not on this site.</h1>
        <p className="center-copy" style={{ textAlign: "left", marginTop: 12 }}>The primary pages are home, about, product, careers, contact, early adoption, and investors.</p>
        <div className="hero-actions" style={{ justifyContent: "flex-start" }}>
          <Link className="pill-green" href="/">Back home</Link>
        </div>
      </div>
    </section>
  );
}
