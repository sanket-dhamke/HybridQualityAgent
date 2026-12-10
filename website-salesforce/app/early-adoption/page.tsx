import type { Metadata } from "next";

export const metadata: Metadata = { title: "Early Adoption" };

export default function EarlyAdoptionPage() {
  return (
    <>
      <section className="page-hero">
        <p className="eyebrow">Early customer program</p>
        <h1>Lead the next era of support execution.</h1>
        <p>Begin with a focused operational priority, validate results using your own data, and establish a measurable path to broader adoption.</p>
        <div className="hero-actions">
          <a className="pill-white" href="mailto:hello@gaussiq.com?subject=Explore%20GaussIQ%20Early%20Adoption">Explore early adoption</a>
        </div>
      </section>
      <section className="band" id="program">
        <div className="shell">
          <h2 className="band-title" style={{ fontSize: "clamp(2rem, 3vw, 2.8rem)" }}>How it runs</h2>
          <p className="center-copy" style={{ textAlign: "left", margin: "12px 0 0" }}>
            A production engagement that establishes a baseline, deploys GaussIQ in a focused support workflow, measures outcomes, and builds the evidence for broader adoption.
          </p>
          <div className="grid4">
            <article className="tile"><div className="n">1</div><h3>Align</h3><p>Define the priority, success measures, baseline, data scope, and operating constraints.</p></article>
            <article className="tile"><div className="n">2</div><h3>Deploy</h3><p>Connect support data, configure GaussIQ, onboard users, and set governance and approval boundaries.</p></article>
            <article className="tile"><div className="n">3</div><h3>Prove</h3><p>Measure execution improvements against the baseline with operational and executive stakeholders.</p></article>
            <article className="tile"><div className="n">4</div><h3>Expand</h3><p>Extend demonstrated value across additional workflows, teams, and business units.</p></article>
          </div>
        </div>
      </section>
      <section className="band band-pale" id="fit">
        <div className="shell">
          <h2 className="band-title" style={{ fontSize: "clamp(2rem, 3vw, 2.8rem)" }}>Who it fits</h2>
          <div className="grid3">
            <article className="tile"><h3>Enterprise support scale</h3><p>Meaningful case volume across support, service delivery, or customer success.</p></article>
            <article className="tile"><h3>A high-value priority</h3><p>A defined execution challenge with impact on efficiency, capacity, quality, or customer outcomes.</p></article>
            <article className="tile"><h3>Executive commitment</h3><p>A sponsor who will measure improvement on real operational data. Explainable recommendations, human oversight, and governed data use stay in the customer’s control.</p></article>
          </div>
        </div>
      </section>
    </>
  );
}
