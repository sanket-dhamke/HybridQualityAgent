import type { Metadata } from "next";
import Link from "next/link";
import { MediaDiagram } from "@/components/diagrams";

export const metadata: Metadata = { title: "Product" };

const SYSTEMS = ["Ticketing", "Knowledge", "CRM", "Telemetry", "Work history"];

export default function ProductPage() {
  return (
    <>
      <section className="media-band">
        <div className="shell media-grid">
          <div>
            <p className="eyebrow">Product</p>
            <h2>Turn every support case into a better execution decision.</h2>
            <p>
              Engineers get evidence for the case in front of them. Leaders see where execution is breaking down. The intelligence improves as outcomes are validated.
            </p>
            <Link className="pill-white" href="/contact?topic=demo">Request a demo</Link>
          </div>
          <div className="media-panel">
            <MediaDiagram />
          </div>
        </div>
        <div className="shell system-row">
          <p>Connects the systems you already use</p>
          <div className="system-pills">
            {SYSTEMS.map((name) => <span key={name}>{name}</span>)}
          </div>
        </div>
      </section>

      <section className="band" id="response-plans">
        <div className="shell">
          <h2 className="band-title" style={{ fontSize: "clamp(2rem, 3vw, 2.8rem)" }}>Response plans</h2>
          <p className="center-copy" style={{ textAlign: "left", margin: "12px 0 0" }}>
            Start every case with an evidence-backed path. Proven experience immediately, fewer unnecessary transfers, and escalation that already has the evidence.
          </p>
          <div className="grid4">
            {["Likely root cause", "Action plan", "Verification", "Evidence"].map((item) => (
              <article className="tile" key={item}><h3>{item}</h3></article>
            ))}
          </div>
        </div>
      </section>

      <section className="band band-pale" id="insights">
        <div className="shell">
          <h2 className="band-title" style={{ fontSize: "clamp(2rem, 3vw, 2.8rem)" }}>Execution insights</h2>
          <p className="center-copy" style={{ textAlign: "left", margin: "12px 0 0" }}>
            Turn operational evidence into prioritized action. Each insight carries the evidence, rationale, recommended actions, projected benefit, implementation sequence, and confidence.
          </p>
          <div className="grid3">
            {["AI and human work allocation", "Skill and capacity priorities", "Complexity and resolution paths", "Customer friction and support burden", "Proactive improvement opportunities"].map((item) => (
              <article className="tile" key={item}><h3>{item}</h3></article>
            ))}
          </div>
        </div>
      </section>

      <section className="band" id="skills">
        <div className="shell">
          <h2 className="band-title" style={{ fontSize: "clamp(2rem, 3vw, 2.8rem)" }}>Skills intelligence</h2>
          <p className="center-copy" style={{ textAlign: "left", margin: "12px 0 0" }}>
            A living map of demonstrated skills, proficiency, and recency. Human approval governs inferred skills and automation decisions.
          </p>
          <div className="grid3">
            {["Role alignment", "Targeted development", "Expert mentoring", "Cross-team coverage", "Capacity and hiring priorities"].map((item) => (
              <article className="tile" key={item}><h3>{item}</h3></article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
