import type { Metadata } from "next";
import Link from "next/link";
import { FillPair } from "@/components/fill-pair";
import { RangeChart } from "@/components/range-chart";
import { InvestorsVisual } from "@/components/visuals";

export const metadata: Metadata = { title: "Investors" };

export default function InvestorsPage() {
  return (
    <>
      <section className="hero">
        <div className="shell">
          <FillPair
            copy={
              <>
                <p className="eyebrow">For investors</p>
                <h1>The missing intelligence layer for enterprise support.</h1>
                <p className="lede">Enterprise validation. Early commercial traction.</p>
                <p className="hero-body">
                  GaussIQ turns fragmented resolution history and current operational context into evidence-backed response plans and execution decisions before meaningful work begins. Support organizations resolve issues faster, reduce costly friction, and use specialist capacity more effectively.
                </p>
                <div className="hero-actions">
                  <a className="btn btn-primary" href="mailto:investors@gaussiq.com?subject=Request%20Investor%20Brief">Request investor brief</a>
                  <Link className="btn btn-secondary" href="/contact?topic=demo">Request a demo</Link>
                </div>
              </>
            }
            visual={<InvestorsVisual />}
          />
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <h2>Investment highlights</h2>
          <div className="cards">
            <article className="card"><h3>Large enterprise opportunity</h3><p>AI is increasing the complexity of enterprise support while raising expectations for faster, more consistent outcomes.</p></article>
            <article className="card"><h3>Category-defining platform</h3><p>The missing learning and decision layer that turns fragmented resolution history into reusable execution intelligence.</p></article>
            <article className="card"><h3>Enterprise-validated product</h3><p>Core capabilities have been demonstrated on real enterprise support data, producing actionable intelligence before meaningful work begins.</p></article>
            <article className="card"><h3>Pre-GA commercial traction</h3><p>Enterprise buyers are moving from initial interest into evaluations, business cases, proposals, and license discussions before general availability.</p></article>
            <article className="card"><h3>Experienced team</h3><p>More than 100 years of experience building, operating, scaling, and transforming enterprise support organizations and AI platforms.</p></article>
          </div>
        </div>
      </section>

      <section className="section section-mist">
        <div className="shell">
          <h2>Execution is the bottleneck.</h2>
          <p className="intro">Enterprise support has invested heavily in systems, automation, and AI. Execution decisions are still largely manual, inconsistent, and disconnected. That gap leads to slower resolution, unnecessary escalations, higher costs, and poor customer outcomes.</p>
          <h2 style={{ marginTop: 36 }}>A large market.</h2>
          <p className="intro">The global customer service market already exceeds $50 billion and continues to expand as AI and intelligent automation reshape service delivery. Execution intelligence is the missing layer that turns those investments into better decisions.</p>
          <p className="footnote">
            Source: <a href="https://www.mordorintelligence.com/industry-reports/customer-service-market">Mordor Intelligence, Customer Service Market Size and Share Outlook to 2031</a>.
          </p>
        </div>
      </section>

      <section className="section" id="traction">
        <div className="shell">
          <h2>Early traction</h2>
          <div className="cards">
            <article className="card"><p className="index">1</p><h3>Active design partner</h3><p>Enterprise validation in a real operating environment.</p></article>
            <article className="card"><p className="index">5+</p><h3>Enterprise prospects</h3><p>Engaged in advanced evaluations.</p></article>
            <article className="card"><p className="index">Weekly</p><h3>Customer collaboration</h3><p>Product shaped through ongoing customer feedback.</p></article>
            <article className="card"><p className="index">MVP</p><h3>In development</h3><p>Built on real enterprise data and outcomes.</p></article>
            <article className="card"><p className="index">Expanding</p><h3>Commercial pipeline</h3><p>Across multiple industries and use cases.</p></article>
          </div>
        </div>
      </section>

      <section className="section section-mist" id="impact">
        <div className="shell">
          <h2>Execution intelligence delivers measurable value</h2>
          <RangeChart note="Illustrative improvement ranges depend on baseline performance, case volume, support complexity, adoption, and execution." />
          <article className="card" style={{ marginTop: 18 }}>
            <h3>Stronger customer loyalty</h3>
            <p>Better experiences, higher retention.</p>
          </article>
        </div>
      </section>
    </>
  );
}
