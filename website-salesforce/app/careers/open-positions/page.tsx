import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Open positions" };

export default function OpenPositionsPage() {
  return (
    <section className="story" style={{ paddingBottom: 80 }}>
      <h1>No roles are listed right now.</h1>
      <p className="lede">
        We’re always interested in exceptional people. When a role opens, this page will name the team, location, responsibilities, and how to apply. Families we expect to hire: AI/ML, platform, and product and data.
      </p>
      <div className="hero-actions">
        <Link className="pill-green" href="/careers">Back to careers</Link>
        <a className="pill-line" href="https://www.linkedin.com/company/gaussiq/" style={{ border: "1.5px solid #071a4a" }}>GaussIQ on LinkedIn</a>
      </div>
    </section>
  );
}
