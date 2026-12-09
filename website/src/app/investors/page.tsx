import type { Metadata } from "next";
import { InvestorDiagram } from "@/components/InvestorDiagram";
import { Arrow } from "@/components/ui";

export const metadata: Metadata = {
  title: "Investors | GaussIQ",
  description: "GaussIQ is building the execution intelligence layer for enterprise support.",
};

const HIGHLIGHTS = [
  ["/media/market-growth-icon.png", "Large Enterprise Opportunity", "AI is increasing the complexity of enterprise support while raising expectations for faster, more consistent outcomes."],
  ["/media/category-leader-icon.png", "Category-Defining Platform", "GaussIQ is building the missing learning and decision layer that turns fragmented resolution history into reusable execution intelligence."],
  ["/media/measurable-impact-icon.png", "Enterprise-Validated Product", "Core capabilities have been demonstrated using real enterprise support data, producing actionable intelligence before meaningful work begins."],
  ["/media/enterprise-validation-icon.png", "Pre-GA Commercial Traction", "Enterprise buyers are progressing from initial interest into evaluations, business cases, proposals, and license discussions before general availability."],
  ["/media/experienced-team-icon.png", "Experienced team", "More than 100 years of experience building, operating, scaling, and transforming enterprise support organizations and AI platforms."],
];

export default function InvestorsPage() {
  return (
    <main id="main">
      <section className="page-hero hero-wash">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">For Investors</p>
            <h1>The missing intelligence layer for enterprise support. Enterprise validation. Early commercial traction.</h1>
            <p className="lead">
              GaussIQ turns fragmented resolution history and current operational context into evidence-backed response plans and execution decisions before meaningful work begins. This helps enterprise support organizations resolve issues faster, reduce costly friction, and use specialist capacity more effectively.
            </p>
            <div className="hero-actions">
              <a className="btn" href="mailto:investors@gaussiq.com?subject=Request%20Investor%20Brief">
                Request Investor Brief <Arrow />
              </a>
            </div>
          </div>
          <figure className="hero-visual">
            <InvestorDiagram />
          </figure>
        </div>
      </section>

      <section className="section">
        <div className="shell panel" aria-labelledby="highlights-title">
          <h2 id="highlights-title">Investment Highlights</h2>
          <div className="highlight">
            {HIGHLIGHTS.map(([src, title, body]) => (
              <article key={title}>
                <img className="light-icon" src={src} alt="" />
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section band-white">
        <div className="shell">
          <h2>The Problem. The Opportunity.</h2>
          <div className="trio" style={{ marginTop: 24 }}>
            <div>
              <p className="eyebrow">Execution Is the Bottleneck</p>
              <p>
                Enterprise support has invested billions in systems, automation, and AI. Yet execution decisions are still largely manual, inconsistent, and disconnected.
              </p>
              <p>That gap leads to slower resolution, unnecessary escalations, higher costs, and poor customer outcomes.</p>
            </div>
            <figure className="visual">
              <img src="/media/execution-gap.png" alt="Execution gap visualization" />
            </figure>
            <div>
              <p className="eyebrow">A Massive Market Opportunity</p>
              <p>
                The global customer service market already exceeds $50 billion and continues to expand as AI and intelligent automation reshape service delivery.
              </p>
              <p>
                Execution Intelligence is the missing layer that turns these investments into better decisions, more consistent execution, and measurable operational outcomes.
              </p>
              <p className="fine">
                Source:{" "}
                <a href="https://www.mordorintelligence.com/industry-reports/customer-service-market" target="_blank" rel="noopener noreferrer">
                  Mordor Intelligence, Customer Service Market Size and Share Outlook to 2031
                </a>
                .
              </p>
            </div>
          </div>

          <div className="traction">
            <p className="eyebrow" id="traction-title">
              Early Traction
            </p>
            <div className="metric-grid five" aria-labelledby="traction-title">
              {[
                ["/media/active-design-partner-icon.png", "1", "Active design partner", "Enterprise validation in real operating environment"],
                ["/media/enterprise-prospects-pipeline-icon.png", "5+", "Enterprise prospects", "Engaged in advanced evaluations"],
                ["/media/customer-collaboration-calendar-icon.png", "Weekly", "Customer collaboration", "Product shaped through ongoing customer feedback"],
                ["/media/mvp-development-icon.png", "MVP", "In development", "Built on real enterprise data and outcomes"],
                ["/media/commercial-pipeline-expanding-icon.png", "Expanding", "Commercial pipeline", "Across multiple industries and use cases"],
              ].map(([src, stat, title, body]) => (
                <article className="metric" key={title}>
                  <img className="light-icon" src={src} alt="" />
                  <strong>{stat}</strong>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="market">
        <div className="shell">
          <h2>Execution Intelligence Delivers Measurable Value</h2>
          <div className="metric-grid five">
            {[
              ["/media/lower-support-costs-icon.png", "10–20%", "Lower support costs", "From better execution decisions"],
              ["/media/recovered-engineering-capacity-icon.png", "10–15%", "Recovered engineering capacity", "More time for high-value work"],
              ["/media/faster-resolution-icon.png", "5–10%", "Faster resolution", "Through optimal execution paths"],
              ["/media/fewer-escalations-icon.png", "10–20%", "Fewer unnecessary escalations", "Less friction, lower cost"],
              ["/media/stronger-customer-loyalty-icon.png", "Stronger", "Customer loyalty", "Better experiences, higher retention"],
            ].map(([src, stat, title, body]) => (
              <article className="metric" key={title}>
                <img className="light-icon" src={src} alt="" />
                <strong>{stat}</strong>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
          <p className="fine">
            Illustrative improvement ranges depend on baseline performance, case volume, support complexity, adoption, and execution.
          </p>
        </div>
      </section>
    </main>
  );
}
