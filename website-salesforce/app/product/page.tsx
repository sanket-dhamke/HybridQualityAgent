import type { Metadata } from "next";
import Link from "next/link";
import { FillPair } from "@/components/fill-pair";
import { ProductVisual } from "@/components/visuals";

export const metadata: Metadata = { title: "Product" };

export default function ProductPage() {
  return (
    <>
      <section className="hero">
        <div className="shell">
          <FillPair
            copy={
              <>
                <p className="eyebrow">Product</p>
                <h1>Turn every support case into a better execution decision.</h1>
                <p className="lede">Cases, knowledge, skills, people, and outcomes, connected before work begins.</p>
                <p className="hero-body">
                  GaussIQ puts the collective experience of the organization behind every support decision. Engineers get evidence for the case in front of them. Leaders see where execution is breaking down. The intelligence improves as outcomes are validated.
                </p>
                <div className="hero-actions">
                  <Link className="btn btn-primary" href="/contact?topic=demo">Request a demo</Link>
                  <Link className="btn btn-secondary" href="/launch">Release 1.0</Link>
                </div>
              </>
            }
            visual={<ProductVisual />}
          />
        </div>
      </section>

      <section className="section" id="how">
        <div className="shell">
          <p className="eyebrow">One intelligence layer</p>
          <h2>Two beneficiaries. The same evidence.</h2>
          <div className="cards two">
            <article className="card">
              <h3>Engineers</h3>
              <p>Evidence-backed guidance for the case in front of them: likely root cause, next actions, and the reason behind the plan.</p>
            </article>
            <article className="card">
              <h3>Leaders</h3>
              <p>Where execution is breaking down, what to change, and the evidence for acting there first.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section section-mist" id="response-plans">
        <div className="shell">
          <p className="eyebrow">01 · Response plans</p>
          <h2>Start every case with an evidence-backed path forward.</h2>
          <p className="intro">GaussIQ brings together prior cases, knowledge, documents, and conversations to identify the likely root cause, recommend the next actions, and explain the evidence.</p>
          <div className="cards four">
            {["Likely root cause", "Action plan", "Verification", "Evidence"].map((item) => (
              <article className="card" key={item}><h3>{item}</h3></article>
            ))}
          </div>
          <div className="cards" style={{ marginTop: 18 }}>
            <article className="card"><h3>Proven experience, immediately</h3><p>Give every engineer access to resolution experience that already worked.</p></article>
            <article className="card"><h3>Fewer unnecessary transfers</h3><p>Avoid repeated troubleshooting and unnecessary Tier 3 or engineering transfers.</p></article>
            <article className="card"><h3>Escalation with evidence</h3><p>When escalation is required, collect what specialists need.</p></article>
          </div>
        </div>
      </section>

      <section className="section" id="insights">
        <div className="shell">
          <p className="eyebrow">02 · Execution insights</p>
          <h2>Turn operational evidence into prioritized action.</h2>
          <p className="intro">GaussIQ analyzes execution across work, skills, resolution paths, and customers. Each insight carries the evidence, rationale, recommended actions, projected benefit, implementation sequence, and confidence leaders need to decide what to change first.</p>
          <div className="cards">
            {[
              "AI and human work allocation",
              "Skill and capacity priorities",
              "Complexity and resolution paths",
              "Customer friction and support burden",
              "Proactive improvement opportunities",
            ].map((item) => (
              <article className="card" key={item}><h3>{item}</h3></article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-mist" id="skills">
        <div className="shell">
          <p className="eyebrow">03 · Skills intelligence</p>
          <h2>Turn real work into a living map of workforce capability.</h2>
          <p className="intro">GaussIQ infers demonstrated skills, proficiency, and recency from the work people actually perform. The map shows expertise, gaps, and capability that can move across teams. Human approval governs inferred skills and automation decisions.</p>
          <div className="cards">
            {["Role alignment", "Targeted development", "Expert mentoring", "Cross-team coverage", "Capacity and hiring priorities"].map((item) => (
              <article className="card" key={item}><h3>{item}</h3></article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-navy">
        <div className="shell">
          <h2>Start with your support data.</h2>
          <p className="intro">Find where GaussIQ can create the greatest value.</p>
          <div className="hero-actions">
            <Link className="btn btn-light" href="/contact?topic=demo">Request a demo</Link>
          </div>
        </div>
      </section>
    </>
  );
}
