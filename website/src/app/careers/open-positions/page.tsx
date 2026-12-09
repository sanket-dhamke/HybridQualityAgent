import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/ui";

export const metadata: Metadata = {
  title: "Open Positions at GaussIQ",
  description: "Explore current and future career opportunities at GaussIQ.",
};

export default function OpenPositionsPage() {
  return (
    <main id="main">
      <section className="page-hero hero-wash">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Open roles</p>
            <h1>
              We’re not hiring right now. <span className="accent">But we’re always interested in exceptional people.</span>
            </h1>
            <p className="lead">
              We’re building the execution intelligence layer the enterprise world is missing. Check back here for future opportunities to help shape a new category in enterprise software.
            </p>
          </div>
          <figure className="hero-visual">
            <img
              src="/media/open-positions.jpg"
              alt=""
            />
          </figure>
        </div>
      </section>

      <section className="section">
        <div className="shell panel split">
          <span className="circle-icon" aria-hidden="true">
            <svg viewBox="0 0 48 48">
              <rect x="6" y="14" width="36" height="26" rx="3" />
              <path d="M17 14v-3c0-3 2-5 5-5h4c3 0 5 2 5 5v3M6 24h36M20 27h8" />
            </svg>
          </span>
          <div>
            <h2>Future opportunities will appear here.</h2>
            <p>When a role opens, you’ll find the team, location, responsibilities, and application details on this page.</p>
          </div>
        </div>
        <div className="shell hero-actions">
          <Link className="btn" href="/careers">
            Back to Careers <Arrow />
          </Link>
          <a className="text-link" href="https://www.linkedin.com/company/gaussiq/">
            Follow GaussIQ on LinkedIn <Arrow />
          </a>
        </div>
      </section>
    </main>
  );
}
