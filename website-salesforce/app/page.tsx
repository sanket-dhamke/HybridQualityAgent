import Link from "next/link";
import { FillPair } from "@/components/fill-pair";
import { RangeChart } from "@/components/range-chart";
import { HomeVisual } from "@/components/visuals";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="shell">
          <FillPair
            copy={
              <>
                <p className="eyebrow">GaussIQ</p>
                <h1>Execution intelligence for enterprise support</h1>
                <p className="lede">Better execution decisions before work begins. Better outcomes for every customer.</p>
                <p className="hero-body">
                  GaussIQ is the execution intelligence layer that determines the best way to resolve any issue across people, AI agents, knowledge, and automation. Support leaders use it to reduce cost, improve efficiency, and make support a business advantage.
                </p>
                <div className="hero-actions">
                  <Link className="btn btn-primary" href="/product">How it works</Link>
                  <Link className="btn btn-secondary" href="/contact?topic=demo">Request a demo</Link>
                </div>
              </>
            }
            visual={<HomeVisual />}
          />
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <p className="eyebrow">Enterprise momentum</p>
          <h2>Built through active collaboration with enterprise support organizations.</h2>
          <p className="intro">
            Enterprise organizations are using GaussIQ to address strategic support priorities, validate measurable outcomes, and shape broader adoption. The relationships are about execution, not pilots.
          </p>
          <div className="cards five">
            {[
              "Active enterprise engagement aligned to strategic business priorities",
              "Additional enterprise organizations progressing toward deployment",
              "Measurable business outcomes being validated in real environments",
              "Commercial expansion opportunities identified across multiple divisions",
              "Built in partnership with enterprise support leaders",
            ].map((item) => (
              <article className="card" key={item}><p>{item}</p></article>
            ))}
          </div>
        </div>
      </section>

      <section className="stat-band">
        <div className="shell">
          <h2>Measurable impact across the business</h2>
          <div className="stats">
            <div className="stat"><strong>10–20%</strong><span>Lower support costs</span><em>from better execution decisions</em></div>
            <div className="stat"><strong>10–15%</strong><span>Recovered engineer capacity</span><em>more time for critical work</em></div>
            <div className="stat"><strong>5–10%</strong><span>Faster resolution</span><em>through optimal execution</em></div>
            <div className="stat"><strong>10–20%</strong><span>Fewer unnecessary escalations</span><em>less friction, lower operational cost, better customer experience</em></div>
          </div>
          <p className="footnote">Results vary based on organization, complexity, and adoption.</p>
        </div>
      </section>

      <section className="section section-mist">
        <div className="shell">
          <h2>Where those ranges sit</h2>
          <p className="intro">The bars show the published ranges. They are not a single result for every organization.</p>
          <RangeChart note="Illustrative ranges published by GaussIQ. Results vary based on organization, complexity, and adoption." />
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <h2>Execution intelligence for everyone who drives support</h2>
          <div className="cards two" style={{ marginTop: 28 }}>
            <article className="card">
              <p className="index">FOR SUPPORT LEADERSHIP</p>
              <h3>See what matters. Lead with confidence.</h3>
              <p>Surface risks, prioritize what matters, and drive measurable business outcomes.</p>
              <ul>
                <li>Identify the highest-priority execution risks</li>
                <li>Receive evidence-backed execution recommendations</li>
                <li>Measure the business impact of your execution decisions</li>
              </ul>
              <p style={{ marginTop: 16 }}><Link href="/product#insights">Explore leadership capabilities</Link></p>
            </article>
            <article className="card">
              <p className="index">FOR SUPPORT ENGINEERS</p>
              <h3>Stay in your workflow. Resolve with confidence.</h3>
              <p>The right context, knowledge, and recommendations, delivered inside the support platforms engineers already use.</p>
              <ul>
                <li>Clear next-best-action guidance</li>
                <li>Relevant knowledge and expertise</li>
                <li>Resolve faster with confidence</li>
              </ul>
              <p style={{ marginTop: 16 }}><Link href="/product#response-plans">See the engineer experience</Link></p>
            </article>
          </div>
        </div>
      </section>

      <section className="section section-navy">
        <div className="shell">
          <p className="eyebrow">How execution intelligence works</p>
          <h2>From signals to better execution decisions</h2>
          <div className="cards four">
            <article className="card"><p className="index">1 · CONNECT</p><h3>Signals</h3><p>We securely connect the systems you already use: ticketing, knowledge, CRM, telemetry, and work history.</p></article>
            <article className="card"><p className="index">2 · UNDERSTAND</p><h3>The work</h3><p>We analyze patterns, skills, and outcomes: issue patterns, required skills, successful paths, and historical results.</p></article>
            <article className="card"><p className="index">3 · RECOMMEND</p><h3>The best execution</h3><p>We recommend the path, people, and automation: the response plan, the engineer or AI agent, the knowledge, and the expected impact.</p></article>
            <article className="card"><p className="index">4 · IMPROVE</p><h3>Over time</h3><p>Every completed execution becomes new evidence. Recommendations get sharper with every decision.</p></article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <h2>The future of support isn’t more tools. It’s better execution.</h2>
          <p className="intro">GaussIQ connects signals across your systems to recommend the best way to resolve any issue — before work begins.</p>
          <div className="hero-actions">
            <Link className="btn btn-primary" href="/contact?topic=demo">Request a demo</Link>
            <Link className="btn btn-secondary" href="/early-adoption">Early adoption</Link>
          </div>
        </div>
      </section>
    </>
  );
}
