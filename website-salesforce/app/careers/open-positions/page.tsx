import type { Metadata } from "next";
import Link from "next/link";
import { HeroSplit } from "@/components/hero-split";
import { RolesScene } from "@/components/scenes";

export const metadata: Metadata = { title: "Open positions" };

export default function OpenPositionsPage() {
  return (
    <section className="hero">
      <div className="shell">
        <HeroSplit
          copy={
            <>
              <p className="kicker">Open roles</p>
              <h1>We’re not hiring right now. We’re always interested in exceptional people.</h1>
              <p className="deck">Future opportunities will appear on this page.</p>
              <p className="body">
                When a role opens, you’ll find the team, location, responsibilities, and application details here. Families we expect to hire: AI/ML, platform, and product and data.
              </p>
              <div className="actions">
                <Link className="pill" href="/careers">Back to careers</Link>
                <a className="pill-ghost" href="https://www.linkedin.com/company/gaussiq/">GaussIQ on LinkedIn</a>
              </div>
            </>
          }
          scene={<RolesScene />}
        />
      </div>
    </section>
  );
}
