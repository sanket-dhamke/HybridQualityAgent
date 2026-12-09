import type { Metadata } from "next";
import Link from "next/link";
import { FillPair } from "@/components/fill-pair";
import { EarlyVisual } from "@/components/visuals";

export const metadata: Metadata = { title: "Early Adoption" };

export default function EarlyAdoptionPage() {
  return (
    <>
      <section className="hero">
        <div className="shell">
          <FillPair
            copy={
              <>
                <p className="eyebrow">Early customer program</p>
                <h1>Lead the next era of support execution.</h1>
                <p className="lede">A select group of enterprise support organizations. Execution intelligence in production.</p>
                <p className="hero-body">
                  Begin with a focused operational priority, validate results using your own data, and establish a measurable path to broader adoption.
                </p>
                <div className="hero-actions">
                  <a className="btn btn-primary" href="mailto:hello@gaussiq.com?subject=Explore%20GaussIQ%20Early%20Adoption">Explore early adoption</a>
                  <Link className="btn btn-secondary" href="#program">See how it works</Link>
                </div>
              </>
            }
            visual={<EarlyVisual />}
          />
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <h2>Move from operational history to measurable improvement.</h2>
          <div className="cards four">
            <article className="card"><h3>Improve a priority now</h3><p>Address a meaningful support-execution problem without waiting for a broader rollout.</p></article>
            <article className="card"><h3>Prove value with your data</h3><p>Use your own case history, knowledge, workflows, and operating context.</p></article>
            <article className="card"><h3>Work directly with our team</h3><p>Implementation, product, and executive support through the engagement.</p></article>
            <article className="card"><h3>Build confidence before scaling</h3><p>Measure improvement against an agreed baseline, then expand.</p></article>
          </div>
        </div>
      </section>

      <section className="section section-mist" id="program">
        <div className="shell">
          <p className="eyebrow">The program</p>
          <h2>A focused path from operational priority to measurable improvement.</h2>
          <p className="intro">A structured production engagement that establishes a baseline, deploys GaussIQ in a focused support workflow, measures outcomes, and builds the evidence for broader adoption.</p>
          <div className="cards four">
            <article className="card"><p className="index">1</p><h3>Align</h3><p>Define the priority, success measures, baseline, data scope, and operating constraints.</p></article>
            <article className="card"><p className="index">2</p><h3>Deploy</h3><p>Connect support data, configure GaussIQ, onboard users, and set governance and approval boundaries.</p></article>
            <article className="card"><p className="index">3</p><h3>Prove</h3><p>Measure execution improvements against the baseline with operational and executive stakeholders.</p></article>
            <article className="card"><p className="index">4</p><h3>Expand</h3><p>Extend demonstrated value across additional workflows, teams, and business units.</p></article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <h2>Built for enterprise trust. Designed for responsible adoption.</h2>
          <p className="intro">Explainable recommendations, human oversight, governed data use, and clearly defined operating boundaries. Enterprise teams keep control of how AI is adopted.</p>
        </div>
      </section>

      <section className="section section-mist" id="fit">
        <div className="shell">
          <h2>Built for teams ready to improve how work gets executed.</h2>
          <p className="intro">The program fits organizations with meaningful case volume, a clearly defined operational priority, executive sponsorship, and a commitment to measure improvement on their own data.</p>
          <div className="cards">
            <article className="card"><h3>Enterprise support scale</h3><p>Meaningful case volume across support, service delivery, or customer success.</p></article>
            <article className="card"><h3>High-value operational priority</h3><p>A defined execution challenge with impact on efficiency, capacity, quality, or customer outcomes.</p></article>
            <article className="card"><h3>Executive commitment</h3><p>A sponsor who will measure improvement on real operational data and build the case for broader adoption.</p></article>
          </div>
        </div>
      </section>

      <section className="section section-navy">
        <div className="shell">
          <h2>Ready to improve how support work gets executed?</h2>
          <p className="intro">Start with one high-value operational priority, measure improvement using your own data, and build the evidence for broader adoption.</p>
          <div className="hero-actions">
            <a className="btn btn-light" href="mailto:hello@gaussiq.com?subject=Explore%20GaussIQ%20Early%20Adoption">Explore early adoption</a>
          </div>
        </div>
      </section>
    </>
  );
}
