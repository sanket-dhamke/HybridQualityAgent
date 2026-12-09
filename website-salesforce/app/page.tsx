import Link from "next/link";
import { CardArt, LayerDiagram, Mark, StageDiagram } from "@/components/diagrams";

const SYSTEMS = ["Ticketing", "Knowledge", "CRM", "Telemetry", "Work history"];

const CARDS = [
  {
    id: "plans",
    name: "Response plans",
    title: "Start every case with an evidence-backed path.",
    text: "GaussIQ brings together prior cases, knowledge, documents, and conversations to name the likely root cause, the next actions, and the evidence.",
    href: "/product#response-plans",
    cta: "See response plans",
    kind: "diamond" as const,
    word: "Plans",
    tiles: ["Likely cause", "Next actions", "Evidence", "Who"],
  },
  {
    id: "insights",
    name: "Execution insights",
    title: "See what to change first.",
    text: "Each insight carries the evidence, the rationale, the recommended actions, the projected benefit, and the confidence leaders need to decide.",
    href: "/product#insights",
    cta: "See insights",
    kind: "rings" as const,
    word: "Insights",
    tiles: ["Risks", "Actions", "Sequence", "Confidence"],
  },
  {
    id: "skills",
    name: "Skills intelligence",
    title: "A living map of demonstrated skill.",
    text: "GaussIQ infers proficiency and recency from the work people actually perform. Human approval governs inferred skills and automation decisions.",
    href: "/product#skills",
    cta: "See skills",
    kind: "nodes" as const,
    word: "Skills",
    tiles: ["Demonstrated", "Proficiency", "Recency", "Approval"],
  },
  {
    id: "adopt",
    name: "Early adoption",
    title: "One priority, measured on your data.",
    text: "Begin with a focused operational priority, validate results using your own data, and build a measurable path to broader adoption.",
    href: "/early-adoption",
    cta: "Explore early adoption",
    kind: "path" as const,
    word: "Adopt",
    tiles: ["Align", "Deploy", "Prove", "Expand"],
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <svg className="spark" style={{ left: 28, bottom: 180 }} width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
          <path d="M36 4 L42 30 L68 36 L42 42 L36 68 L30 42 L4 36 L30 30 Z" fill="#ffe56a" />
        </svg>
        <svg className="spark" style={{ right: 36, top: 120 }} width="36" height="36" viewBox="0 0 72 72" aria-hidden="true">
          <path d="M36 8 L40 30 L64 36 L40 42 L36 64 L32 42 L8 36 L32 30 Z" fill="#6ef0d4" />
        </svg>
        <div className="hero-center">
          <h1>
            Execution intelligence
            <span className="mint">for enterprise support</span>
          </h1>
          <p className="hero-sub">
            Better decisions before work begins. Better outcomes for every customer.
          </p>
          <div className="hero-actions">
            <Link className="pill-white" href="/contact?topic=demo">Request a demo</Link>
            <Link className="pill-glass" href="/product">See the product</Link>
          </div>
          <p className="hero-line">See what changes when the decision comes before the work.</p>
        </div>
        <div className="stage-wrap">
          <div className="stage">
            <div className="stage-tabs" aria-label="Systems GaussIQ connects">
              {SYSTEMS.map((name, i) => (
                <span className={i === 0 ? "tab on" : "tab"} key={name}>{name}</span>
              ))}
              <span className="tab-note">Systems you already use</span>
            </div>
            <StageDiagram />
          </div>
        </div>
      </section>

      <section className="platform">
        <div className="shell">
          <div className="center-copy">
            <h2>Better decisions <span className="accent">before the work begins.</span></h2>
            <p>
              GaussIQ is the execution intelligence layer that determines the best way to resolve any issue across people, AI agents, knowledge, and automation.
            </p>
          </div>
          <article className="blue-card">
            <div>
              <h3>It runs on the systems you already have.</h3>
              <p>
                Ticketing, knowledge, CRM, telemetry, and work history stay where they are. GaussIQ recommends the path, the person, and the evidence before work begins.
              </p>
              <Link className="pill-white" href="/product">See the product</Link>
            </div>
            <div>
              <div className="card-brand">
                <div>
                  <strong>GaussIQ</strong>
                  <span>Execution layer</span>
                </div>
                <Mark kind="diamond" />
              </div>
              <LayerDiagram />
            </div>
          </article>
        </div>
      </section>

      <section className="deck-section" aria-label="Product areas">
        <div className="deck-wrap">
          <nav className="rail" aria-label="Product areas">
            {CARDS.map((card) => (
              <a key={card.id} href={`#${card.id}`} aria-label={card.name}>
                <Mark kind={card.kind} />
              </a>
            ))}
          </nav>
          <div>
            {CARDS.map((card) => (
              <article className="deck-card" id={card.id} key={card.id}>
                <div>
                  <h2>{card.title}</h2>
                  <p>{card.text}</p>
                  <Link className="pill-white" href={card.href}>{card.cta}</Link>
                </div>
                <div>
                  <div className="card-brand">
                    <div>
                      <strong>GaussIQ</strong>
                      <span>{card.name}</span>
                    </div>
                    <Mark kind={card.kind} />
                  </div>
                  <CardArt word={card.word} tiles={card.tiles} label={card.name} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="stats">
        <div className="shell">
          <h2>Published ranges. Results vary.</h2>
          <div className="statrow">
            <article><strong>10–20%</strong><span>Lower support costs</span><em>from better execution decisions</em></article>
            <article><strong>10–15%</strong><span>Recovered engineer capacity</span><em>more time for critical work</em></article>
            <article><strong>5–10%</strong><span>Faster resolution</span><em>through optimal execution</em></article>
            <article><strong>10–20%</strong><span>Fewer unnecessary escalations</span><em>less friction and a better customer experience</em></article>
          </div>
          <p className="note">Results vary based on organization, complexity, and adoption.</p>
        </div>
      </section>

      <section className="steps-band">
        <div className="shell">
          <h2 className="band-title" style={{ fontSize: "clamp(2rem, 3vw, 2.8rem)" }}>From signals to a better decision</h2>
          <div className="grid4">
            <article className="tile"><div className="n">1</div><h3>Connect</h3><p>Ticketing, knowledge, CRM, telemetry, and work history.</p></article>
            <article className="tile"><div className="n">2</div><h3>Understand</h3><p>Issue patterns, required skills, successful paths, and historical results.</p></article>
            <article className="tile"><div className="n">3</div><h3>Recommend</h3><p>The response plan, the engineer or AI agent, the knowledge, and the expected impact.</p></article>
            <article className="tile"><div className="n">4</div><h3>Improve</h3><p>Every completed execution becomes the next recommendation.</p></article>
          </div>
        </div>
      </section>

      <section className="media-band">
        <div className="shell media-grid">
          <div>
            <p className="eyebrow">Release 1.0</p>
            <h2>Now generally available.</h2>
            <p>
              GaussIQ connects cases, knowledge, skills, people, and outcomes to recommend the best way to execute every case before work begins.
            </p>
            <Link className="pill-white" href="/launch">Watch the film</Link>
          </div>
          <div className="media-panel">
            <video controls preload="metadata">
              <source src="https://gaussiq.com/launch/GaussIQ-in-Motion.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
        <div className="shell system-row">
          <p>Connects the systems you already use</p>
          <div className="system-pills">
            {SYSTEMS.map((name) => <span key={name}>{name}</span>)}
          </div>
        </div>
      </section>
    </>
  );
}
