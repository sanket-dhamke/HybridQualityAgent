import type { Metadata } from "next";
import Link from "next/link";
import { HeroSplit } from "@/components/hero-split";
import { EarlyScene } from "@/components/scenes";

export const metadata: Metadata = { title: "Early Adoption" };

export default function EarlyAdoptionPage() {
  return (
    <>
      <section className="hero">
        <div className="shell">
          <HeroSplit
            copy={
              <>
                <p className="kicker">Early customer program</p>
                <h1>Lead the next era of support execution.</h1>
                <p className="deck">A select group of enterprise support organizations. Execution intelligence in production.</p>
                <p className="body">
                  Begin with a focused operational priority, validate results using your own data, and establish a measurable path to broader adoption.
                </p>
                <div className="actions">
                  <a className="pill" href="mailto:hello@gaussiq.com?subject=Explore%20GaussIQ%20Early%20Adoption">Explore early adoption</a>
                  <Link className="pill-ghost" href="#program">See how it works</Link>
                </div>
              </>
            }
            scene={<EarlyScene />}
          />
        </div>
      </section>

      <section className="band">
        <div className="shell">
          <h2>Move from operational history to measurable improvement.</h2>
          <div className="grid4">
            <article className="tile"><h3>Improve a priority now</h3><p>Address a meaningful support-execution problem without waiting for a broader rollout.</p></article>
            <article className="tile"><h3>Prove value with your data</h3><p>Use your own case history, knowledge, workflows, and operating context.</p></article>
            <article className="tile"><h3>Work directly with our team</h3><p>Implementation, product, and executive support through the engagement.</p></article>
            <article className="tile"><h3>Build confidence before scaling</h3><p>Measure improvement against an agreed baseline, then expand.</p></article>
          </div>
        </div>
      </section>

      <section className="band band-gray" id="program">
        <div className="shell">
          <p className="kicker">The program</p>
          <h2>From one operational priority to measurable improvement.</h2>
          <p className="intro">A production engagement that establishes a baseline, deploys GaussIQ in a focused support workflow, measures outcomes, and builds the evidence for broader adoption.</p>
          <div className="steps">
            <article className="step"><div className="n">1</div><h3>Align</h3><p>Define the priority, success measures, baseline, data scope, and operating constraints.</p></article>
            <article className="step"><div className="n">2</div><h3>Deploy</h3><p>Connect support data, configure GaussIQ, onboard users, and set governance and approval boundaries.</p></article>
            <article className="step"><div className="n">3</div><h3>Prove</h3><p>Measure execution improvements against the baseline with operational and executive stakeholders.</p></article>
            <article className="step"><div className="n">4</div><h3>Expand</h3><p>Extend demonstrated value across additional workflows, teams, and business units.</p></article>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="shell">
          <h2>Built for enterprise trust.</h2>
          <p className="intro">Explainable recommendations, human oversight, governed data use, and clearly defined operating boundaries. Enterprise teams keep control of how AI is adopted.</p>
        </div>
      </section>

      <section className="band band-gray" id="fit">
        <div className="shell">
          <h2>Who it fits</h2>
          <p className="intro">Meaningful case volume, a clearly defined operational priority, executive sponsorship, and a commitment to measure improvement on your own data.</p>
          <div className="grid3">
            <article className="tile"><h3>Enterprise support scale</h3><p>Meaningful case volume across support, service delivery, or customer success.</p></article>
            <article className="tile"><h3>A high-value priority</h3><p>A defined execution challenge with impact on efficiency, capacity, quality, or customer outcomes.</p></article>
            <article className="tile"><h3>Executive commitment</h3><p>A sponsor who will measure improvement on real operational data.</p></article>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="shell">
          <h2>Start with one high-value priority.</h2>
          <p>Measure improvement using your own data, then build the evidence for broader adoption.</p>
          <div className="actions">
            <a className="pill pill-white" href="mailto:hello@gaussiq.com?subject=Explore%20GaussIQ%20Early%20Adoption">Explore early adoption</a>
          </div>
        </div>
      </section>
    </>
  );
}
