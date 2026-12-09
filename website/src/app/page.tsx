import Link from "next/link";
import { Arrow, Checks, DarkIcon } from "@/components/ui";

export default function HomePage() {
  return (
    <main id="main">
      <aside className="release" aria-label="Product launch announcement">
        <div className="shell release-inner">
          <span className="badge">NEW</span>
          <strong>GaussIQ Release 1.0 — Now Generally Available</strong>
          <span className="release-copy">Execution Intelligence for enterprise support teams is now available.</span>
          <Link href="/launch">
            Learn More <Arrow />
          </Link>
        </div>
      </aside>

      <section className="page-hero hero-wash">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <h1>
              Execution Intelligence
              <br />
              for <span className="accent">Enterprise Support</span>
            </h1>
            <p className="kicker">
              Better execution decisions before work begins.
              <br />
              Better outcomes for every customer.
            </p>
            <p>
              GaussIQ is the execution intelligence layer that determines the best way to resolve any issue across people, AI agents, knowledge, and automation. We help support leaders make better execution decisions that reduce costs, improve efficiency, improve customer outcomes, and transform support into a strategic business advantage.
            </p>
            <div className="hero-actions">
              <a className="btn" href="#how-it-works">
                How It Works
              </a>
            </div>
          </div>
          <figure className="hero-visual">
            <img
              src="/media/home-overview.jpg"
              width={1280}
              height={720}
              alt="GaussIQ connects enterprise support signals to help teams resolve cases and improve support operations."
            />
          </figure>
        </div>
      </section>

      <section className="section">
        <div className="shell panel split top">
          <div style={{ display: "flex", gap: 18 }}>
            <DarkIcon src="/media/blue-circular-growth-chart-icon.png" alt="Enterprise Momentum" />
            <div>
              <p className="eyebrow">Enterprise Momentum</p>
              <h2>Built through active collaboration with enterprise support organizations.</h2>
              <p>
                Enterprise organizations are using GaussIQ to address strategic support priorities, validate measurable business outcomes, and shape broader enterprise adoption. We’re building long-term customer relationships focused on execution—not pilots.
              </p>
            </div>
          </div>
          <Checks
            items={[
              "Active enterprise engagement aligned to strategic business priorities",
              "Additional enterprise organizations progressing toward deployment",
              "Measurable business outcomes being validated in real environments",
              "Commercial expansion opportunities identified across multiple divisions",
              "Built in partnership with enterprise support leaders",
            ]}
          />
        </div>
      </section>

      <section className="section band-white" id="product">
        <div className="shell">
          <h2 className="center-head">Measurable impact across the business</h2>
          <div className="metric-grid">
            <article className="metric">
              <DarkIcon src="/media/blue-dollar-sign-circle-icon-2.png" alt="" />
              <strong>10–20%</strong>
              <h3>Lower support costs</h3>
              <p>from better execution decisions</p>
            </article>
            <article className="metric">
              <DarkIcon src="/media/group-icon-in-bright-blue.png" alt="" />
              <strong>10–15%</strong>
              <h3>Recovered engineer capacity</h3>
              <p>more time for critical work</p>
            </article>
            <article className="metric">
              <DarkIcon src="/media/blue-speedometer-icon.png" alt="" />
              <strong>5–10%</strong>
              <h3>Faster resolution</h3>
              <p>through optimal execution</p>
            </article>
            <article className="metric">
              <DarkIcon src="/media/glowing-blue-shield-checkmark.png" alt="" />
              <strong>10–20%</strong>
              <h3>Fewer unnecessary escalations</h3>
              <p>Less friction, lower operational cost, better customer experience</p>
            </article>
          </div>
          <p className="fine">Results vary based on organization, complexity, and adoption.</p>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <h2 className="center-head">Execution intelligence for everyone who drives support</h2>
          <div className="card-grid two">
            <article className="panel with-icon">
              <DarkIcon src="/media/analytics-dashboard-icon.png" alt="" />
              <div>
                <p className="eyebrow">For Support Leadership</p>
                <h3>
                  See what matters.
                  <br />
                  Lead with confidence.
                </h3>
                <p>Surface risks, prioritize what matters, and drive measurable business outcomes.</p>
                <Checks
                  items={[
                    "Identify the highest-priority execution risks",
                    "Receive evidence-backed execution recommendations",
                    "Measure the business impact of your execution decisions",
                  ]}
                />
              </div>
            </article>
            <article className="panel with-icon">
              <DarkIcon src="/media/blue-user-profile-icon.png" alt="" />
              <div>
                <p className="eyebrow">For Support Engineers</p>
                <h3>
                  Stay in your workflow.
                  <br />
                  Resolve with confidence.
                </h3>
                <p>
                  The right context, knowledge, and recommendations delivered directly within the support platforms your engineers already use.
                </p>
                <Checks
                  items={[
                    "Clear next-best-action guidance",
                    "Relevant knowledge and expertise",
                    "Resolve faster with confidence",
                  ]}
                />
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="section band-white" id="how-it-works">
        <div className="shell">
          <div className="center-head narrow">
            <h2>How Execution Intelligence Works</h2>
            <p>From signals to better execution decisions</p>
          </div>
          <div className="steps">
            <article className="step">
              <div className="step-head">
                <span className="step-num">1</span>
                <strong>CONNECT SIGNALS</strong>
              </div>
              <p>We securely connect the systems you already use.</p>
              <div className="signals">
                {[
                  ["/media/ticketing-house-icon.png", "Ticketing"],
                  ["/media/knowledge-book-icon.png", "Knowledge"],
                  ["/media/group-crm-icon.png", "CRM"],
                  ["/media/telemetry-slider-icon.png", "Telemetry"],
                  ["/media/white-work-history-icon.png", "Work History"],
                ].map(([src, label]) => (
                  <div className="signal" key={label}>
                    <DarkIcon src={src} size="sm" alt="" />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </article>
            <div className="step-arrow" aria-hidden="true">
              →
            </div>
            <article className="step">
              <div className="step-head">
                <span className="step-num">2</span>
                <strong>UNDERSTAND THE WORK</strong>
              </div>
              <p>We analyze patterns, skills, and outcomes to understand the work.</p>
              <Checks
                items={[
                  "Analyze issue patterns",
                  "Identify required skills",
                  "Recognize successful execution paths",
                  "Learn from historical outcomes",
                ]}
              />
            </article>
            <div className="step-arrow" aria-hidden="true">
              →
            </div>
            <article className="step">
              <div className="step-head">
                <span className="step-num">3</span>
                <strong>RECOMMEND THE BEST EXECUTION</strong>
              </div>
              <p>We recommend the optimal path, people, and automation to execute.</p>
              <Checks
                items={[
                  "Determine response plan",
                  "Recommend best engineer or AI agent",
                  "Identify knowledge to use",
                  "Quantify expected impact",
                ]}
              />
            </article>
            <div className="step-arrow" aria-hidden="true">
              →
            </div>
            <article className="step">
              <div className="step-head">
                <span className="step-num">4</span>
                <strong>IMPROVE OVER TIME</strong>
              </div>
              <p>Every completed execution becomes new evidence.</p>
              <p>The platform continuously learns and improves future recommendations.</p>
              <img src="/media/infinity.png" alt="" style={{ width: "100%", height: "auto", marginTop: 16, borderRadius: 16, objectFit: "contain" }} />
            </article>
          </div>
          <p className="how-tagline">Execution Intelligence becomes smarter with every decision.</p>
        </div>
      </section>

      <section className="cta-band">
        <div className="shell cta-inner">
          <div className="cta-mark">
            <img src="/media/sphere.png" alt="Blue Sphere" />
          </div>
          <div>
            <h2>
              The future of support isn’t more tools.
              <br />
              It’s better execution.
            </h2>
            <p>
              GaussIQ connects signals across your systems to recommend the best way to resolve any issue—before work begins.
            </p>
          </div>
          <Link className="btn" href="/contact">
            Request a Demo <Arrow />
          </Link>
        </div>
      </section>
    </main>
  );
}
