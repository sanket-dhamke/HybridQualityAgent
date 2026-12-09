import type { Metadata } from "next";
import Link from "next/link";
import { RangeChart } from "@/components/range-chart";

export const metadata: Metadata = { title: "Investors" };

export default function InvestorsPage() {
  return (
    <>
      <section className="page-hero">
        <p className="eyebrow">For investors</p>
        <h1>The missing intelligence layer for enterprise support.</h1>
        <p>Enterprise validation. Early commercial traction. Evidence-backed response plans before meaningful work begins.</p>
        <div className="hero-actions">
          <a className="pill-white" href="mailto:investors@gaussiq.com?subject=Request%20Investor%20Brief">Request investor brief</a>
          <Link className="pill-glass" href="/contact?topic=demo">Request a demo</Link>
        </div>
      </section>
      <section className="stats" id="traction">
        <div className="shell">
          <h2>Early traction</h2>
          <div className="statrow">
            <article><strong>1</strong><span>Active design partner</span><em>Enterprise validation in a real operating environment</em></article>
            <article><strong>5+</strong><span>Enterprise prospects</span><em>Engaged in advanced evaluations</em></article>
            <article><strong>Weekly</strong><span>Customer collaboration</span><em>Product shaped through ongoing feedback</em></article>
            <article><strong>MVP</strong><span>In development</span><em>Built on real enterprise data. Commercial pipeline is expanding.</em></article>
          </div>
        </div>
      </section>
      <section className="band band-pale">
        <div className="shell">
          <div className="grid3">
            <article className="tile"><h3>Large enterprise opportunity</h3><p>AI is increasing the complexity of enterprise support while raising expectations for faster, more consistent outcomes.</p></article>
            <article className="tile"><h3>Category-defining platform</h3><p>The missing learning and decision layer that turns fragmented resolution history into reusable execution intelligence.</p></article>
            <article className="tile"><h3>Enterprise-validated product</h3><p>Core capabilities have been demonstrated on real enterprise support data, producing actionable intelligence before meaningful work begins.</p></article>
            <article className="tile"><h3>Pre-GA commercial traction</h3><p>Enterprise buyers are moving from initial interest into evaluations, business cases, proposals, and license discussions before general availability.</p></article>
            <article className="tile"><h3>Experienced team</h3><p>More than 100 years of experience building, operating, scaling, and transforming enterprise support organizations and AI platforms.</p></article>
            <article className="tile"><h3>A large market</h3><p>The global customer service market already exceeds $50 billion. <a href="https://www.mordorintelligence.com/industry-reports/customer-service-market">Mordor Intelligence, outlook to 2031</a>.</p></article>
          </div>
        </div>
      </section>
      <section className="band" id="impact">
        <div className="shell">
          <h2 className="band-title" style={{ fontSize: "clamp(2rem, 3vw, 2.6rem)" }}>Illustrative ranges</h2>
          <p className="center-copy" style={{ textAlign: "left", margin: "12px 0 0" }}>
            These are published ranges, not a result promised for every organization. Stronger customer loyalty is described as better experiences and higher retention, without a percentage.
          </p>
          <RangeChart note="Illustrative improvement ranges depend on baseline performance, case volume, support complexity, adoption, and execution." />
        </div>
      </section>
    </>
  );
}
