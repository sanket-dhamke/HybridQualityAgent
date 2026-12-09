import type { Metadata } from "next";
import Link from "next/link";
import { FillPair } from "@/components/fill-pair";
import { RolesVisual } from "@/components/visuals";

export const metadata: Metadata = { title: "Open positions" };

export default function OpenPositionsPage() {
  return (
    <section className="hero">
      <div className="shell">
        <FillPair
          copy={
            <>
              <p className="eyebrow">Open roles</p>
              <h1>We’re not hiring right now. We’re always interested in exceptional people.</h1>
              <p className="lede">Future opportunities will appear on this page.</p>
              <p className="hero-body">
                We’re building the execution intelligence layer the enterprise world is missing. When a role opens, you’ll find the team, location, responsibilities, and application details here.
              </p>
              <div className="hero-actions">
                <Link className="btn btn-primary" href="/careers">Back to careers</Link>
                <a className="btn btn-secondary" href="https://www.linkedin.com/company/gaussiq/">GaussIQ on LinkedIn</a>
              </div>
            </>
          }
          visual={<RolesVisual />}
        />
      </div>
    </section>
  );
}
