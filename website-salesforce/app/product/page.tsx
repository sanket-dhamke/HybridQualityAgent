import type { Metadata } from "next";
import Link from "next/link";
import { HeroSplit } from "@/components/hero-split";
import { ProductScene } from "@/components/scenes";

export const metadata: Metadata = { title: "Product" };

export default function ProductPage() {
  return (
    <>
      <section className="hero">
        <div className="shell">
          <HeroSplit
            copy={
              <>
                <p className="kicker">Product</p>
                <h1>Turn every support case into a better execution decision.</h1>
                <p className="deck">Cases, knowledge, skills, people, and outcomes, connected before work begins.</p>
                <p className="body">
                  GaussIQ puts the collective experience of the organization behind every support decision. Engineers get evidence for the case in front of them. Leaders see where execution is breaking down. The intelligence improves as outcomes are validated.
                </p>
                <div className="actions">
                  <Link className="pill" href="/contact?topic=demo">Request a demo</Link>
                  <Link className="pill-ghost" href="/launch">Release 1.0</Link>
                </div>
              </>
            }
            scene={<ProductScene />}
          />
        </div>
      </section>

      <section className="band" id="response-plans">
        <div className="shell">
          <p className="kicker">01 · Response plans</p>
          <h2>Start every case with an evidence-backed path.</h2>
          <p className="intro">GaussIQ brings together prior cases, knowledge, documents, and conversations to identify the likely root cause, recommend the next actions, and explain the evidence.</p>
          <div className="grid4">
            {["Likely root cause", "Action plan", "Verification", "Evidence"].map((item) => (
              <article className="tile" key={item}><h3>{item}</h3></article>
            ))}
          </div>
          <div className="grid3">
            <article className="tile"><h3>Proven experience, immediately</h3><p>Give every engineer access to resolution experience that already worked.</p></article>
            <article className="tile"><h3>Fewer unnecessary transfers</h3><p>Avoid repeated troubleshooting and unnecessary Tier 3 or engineering transfers.</p></article>
            <article className="tile"><h3>Escalation with evidence</h3><p>When escalation is required, collect what specialists need.</p></article>
          </div>
        </div>
      </section>

      <section className="band band-gray" id="insights">
        <div className="shell">
          <p className="kicker">02 · Execution insights</p>
          <h2>Turn operational evidence into prioritized action.</h2>
          <p className="intro">Each insight carries the evidence, rationale, recommended actions, projected benefit, implementation sequence, and confidence leaders need to decide what to change first.</p>
          <div className="grid3">
            {["AI and human work allocation", "Skill and capacity priorities", "Complexity and resolution paths", "Customer friction and support burden", "Proactive improvement opportunities"].map((item) => (
              <article className="tile" key={item}><h3>{item}</h3></article>
            ))}
          </div>
        </div>
      </section>

      <section className="band" id="skills">
        <div className="shell">
          <p className="kicker">03 · Skills intelligence</p>
          <h2>A living map of workforce capability.</h2>
          <p className="intro">GaussIQ infers demonstrated skills, proficiency, and recency from the work people actually perform. Human approval governs inferred skills and automation decisions.</p>
          <div className="grid3">
            {["Role alignment", "Targeted development", "Expert mentoring", "Cross-team coverage", "Capacity and hiring priorities"].map((item) => (
              <article className="tile" key={item}><h3>{item}</h3></article>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="shell">
          <h2>Start with your support data.</h2>
          <p>Find where GaussIQ can create the greatest value.</p>
          <div className="actions">
            <Link className="pill pill-white" href="/contact?topic=demo">Request a demo</Link>
          </div>
        </div>
      </section>
    </>
  );
}
