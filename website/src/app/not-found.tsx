import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="page-hero hero-wash">
      <div className="shell">
        <p className="eyebrow">GaussIQ</p>
        <h1>That page isn’t available.</h1>
        <p className="lead">The address doesn’t match a page on this site.</p>
        <div className="hero-actions">
          <Link className="btn" href="/">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
