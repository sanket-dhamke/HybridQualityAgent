import Link from "next/link";
import { HeroSplit } from "@/components/hero-split";
import { EngineersScene, HomeScene, LeadersScene } from "@/components/scenes";

const SYSTEMS = ["Ticketing", "Knowledge", "CRM", "Telemetry", "Work history"];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="shell">
          <HeroSplit
            copy={
              <>
                <p className="kicker"><Link href="/launch">Release 1.0 is generally available</Link></p>
                <h1>Execution intelligence for enterprise support</h1>
                <p className="deck">Better decisions before work begins. Better outcomes for every customer.</p>
                <p className="body">
                  GaussIQ is the execution intelligence layer that determines the best way to resolve any issue across people, AI agents, knowledge, and automation. Support leaders use it to reduce cost, improve efficiency, and make support a business advantage.
                </p>
                <div className="actions">
                  <Link className="pill" href="/contact?topic=demo">Request a demo</Link>
                  <Link className="pill-ghost" href="/product">See the product</Link>
                </div>
              </>
            }
            scene={<HomeScene />}
          />
        </div>
      </section>

      <section className="wordstrip" aria-label="Systems GaussIQ connects">
        <div className="shell">
          <p>Connects the systems you already use</p>
          <ul>
            {SYSTEMS.map((name) => <li key={name}>{name}</li>)}
          </ul>
        </div>
      </section>

      <section className="band">
        <div className="shell pair">
          <div>
            <p className="kicker">For support leaders</p>
            <h2>See what matters. Lead with confidence.</h2>
            <p>Surface risks, prioritize what matters, and drive measurable business outcomes.</p>
            <ul>
              <li>Identify the highest-priority execution risks</li>
              <li>Receive evidence-backed execution recommendations</li>
              <li>Measure the business impact of your execution decisions</li>
            </ul>
            <div className="actions">
              <Link className="pill" href="/product#insights">Explore leadership</Link>
            </div>
          </div>
          <div className="shot"><LeadersScene /></div>
        </div>
      </section>

      <section className="band band-gray">
        <div className="shell pair reverse">
          <div className="shot"><EngineersScene /></div>
          <div>
            <p className="kicker">For support engineers</p>
            <h2>Stay in the workflow. Resolve with confidence.</h2>
            <p>The right context, knowledge, and recommendations, delivered inside the support platforms engineers already use.</p>
            <ul>
              <li>Clear next-best-action guidance</li>
              <li>Relevant knowledge and expertise</li>
              <li>Resolve faster with confidence</li>
            </ul>
            <div className="actions">
              <Link className="pill" href="/product#response-plans">See the engineer experience</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="shell">
          <h2>From signals to a better decision</h2>
          <p className="intro">Every completed execution becomes new evidence. Recommendations get sharper with every decision.</p>
          <div className="steps">
            <article className="step"><div className="n">1</div><h3>Connect</h3><p>Ticketing, knowledge, CRM, telemetry, and work history.</p></article>
            <article className="step"><div className="n">2</div><h3>Understand</h3><p>Issue patterns, required skills, successful paths, and historical results.</p></article>
            <article className="step"><div className="n">3</div><h3>Recommend</h3><p>The response plan, the engineer or AI agent, the knowledge, and the expected impact.</p></article>
            <article className="step"><div className="n">4</div><h3>Improve</h3><p>The work that just finished becomes the next recommendation.</p></article>
          </div>
        </div>
      </section>

      <section className="statbar">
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

      <section className="band band-gray">
        <div className="shell">
          <h2>Built with enterprise support organizations</h2>
          <p className="intro">The relationships are about execution, not pilots.</p>
          <div className="grid3">
            <article className="tile"><p className="idx">01</p><h3>Active engagement</h3><p>Aligned to strategic business priorities.</p></article>
            <article className="tile"><p className="idx">02</p><h3>More organizations</h3><p>Progressing toward deployment.</p></article>
            <article className="tile"><p className="idx">03</p><h3>Outcomes in real environments</h3><p>Measurable results being validated, with expansion identified across divisions.</p></article>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="shell">
          <h2>The future of support is better execution.</h2>
          <p>GaussIQ connects signals across your systems and recommends the best way to resolve an issue before work begins.</p>
          <div className="actions">
            <Link className="pill pill-white" href="/contact?topic=demo">Request a demo</Link>
            <Link className="pill-line" href="/early-adoption">Early adoption</Link>
          </div>
        </div>
      </section>
    </>
  );
}
