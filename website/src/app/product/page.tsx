import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Arrow } from "@/components/ui";

export const metadata: Metadata = {
  title: "Product | GaussIQ Execution Intelligence",
  description: "GaussIQ turns support evidence into better execution decisions for support engineers and leaders.",
};

function Glyph({ children }: { children: ReactNode }) {
  return (
    <span className="circle-icon" aria-hidden="true">
      <svg viewBox="0 0 48 48">{children}</svg>
    </span>
  );
}

export default function ProductPage() {
  return (
    <main id="main">
      <section className="page-hero hero-wash">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Product</p>
            <h1>
              Turn every support case <span className="accent">into a better execution decision.</span>
            </h1>
            <p className="lead">
              GaussIQ connects cases, knowledge, skills, people, and outcomes to recommend the best way to execute each case before work begins.
            </p>
            <div className="hero-actions">
              <a className="btn" href="#product">
                See the Product <Arrow />
              </a>
            </div>
          </div>
          <figure>
            <div className="visual">
              <a href="/media/product-dashboard.jpg">
                <img
                  src="/media/product-dashboard.jpg"
                  width={1754}
                  height={896}
                  alt="Actual GaussIQ Execution Intelligence Overview showing customer outcome performance and four intelligence cards: AI Execution Intelligence, Skill Intelligence Layer, Complexity Intelligence, and Customer Intelligence."
                />
              </a>
            </div>
            <figcaption>
              <a href="/media/product-dashboard.jpg">
                View full dashboard <span aria-hidden="true">↗</span>
              </a>
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="how-it-works" className="section band-white">
        <div className="shell">
          <p className="eyebrow">How It Works</p>
          <h2>One intelligence layer. Two beneficiaries.</h2>
          <p className="lead">
            GaussIQ puts the collective experience of the organization behind every support decision. Engineers receive evidence-backed guidance for the case in front of them, while leaders see where execution is breaking down and what to change. The intelligence improves as outcomes are validated
          </p>
          <figure className="visual" style={{ marginTop: 28 }}>
            <img
              src="/media/how-it-works.jpg"
              alt="Enterprise evidence flows into the GaussIQ Execution Intelligence Layer, helping support engineers resolve cases and support leaders see what matters and know what to change."
            />
          </figure>
        </div>
      </section>

      <section id="product" className="section">
        <div className="shell">
          <p className="eyebrow">The Product</p>
          <h2>Resolve the case in front of you. Improve every case that follows.</h2>

          <article className="feature">
            <div className="feature-copy">
              <Glyph>
                <path d="M12 5h19l7 7v31H12zM31 5v9h7M18 26l5 5 9-12M18 37h14" />
              </Glyph>
              <p className="eyebrow">01&nbsp;&nbsp;Response Plans</p>
              <h3>Start every case with an evidence-backed path forward.</h3>
              <p>
                GaussIQ brings together prior cases, knowledge, documents, and conversations to identify the likely root cause, recommend the next actions, and explain the evidence behind the plan.
              </p>
              <h4>Resolve more work without unnecessary escalation</h4>
              <ul className="checks">
                <li>Give every engineer immediate access to proven resolution experience</li>
                <li>Avoid repeated troubleshooting and unnecessary Tier 3 or engineering transfers</li>
                <li>When escalation is required, collect the evidence specialists need</li>
              </ul>
            </div>
            <figure className="visual">
              <img
                src="/media/response-plan.jpg"
                alt="GaussIQ response plan with likely root cause, action plan, verification and evidence."
              />
              <figcaption className="caption">Likely root cause • Action plan • Verification • Evidence</figcaption>
            </figure>
          </article>

          <article className="feature">
            <div className="feature-copy">
              <Glyph>
                <path d="M7 41V27h8v14M20 41V18h8v23M33 41V9h8v32M4 41h40" />
              </Glyph>
              <p className="eyebrow">02&nbsp;&nbsp;Execution Insights</p>
              <h3>Turn operational evidence into prioritized action.</h3>
              <p>
                GaussIQ continuously analyzes execution across work, skills, resolution paths, and customers to identify the opportunities that matter most. Each insight provides the evidence, rationale, recommended actions, projected benefit, implementation sequence, and confidence leaders need to decide what to change and where to act first.
              </p>
            </div>
            <figure className="visual">
              <img
                src="/media/execution-insight.jpg"
                alt="GaussIQ AI Execution Intelligence insight detail showing ranked opportunities, confidence, evidence strength, recommended execution model, and projected benefits."
              />
            </figure>
          </article>
          <div className="panel" style={{ marginTop: 20 }}>
            <h4>Leaders can act on</h4>
            <p className="feature-meta">
              AI and human work allocation • skill and capacity priorities • complexity and resolution paths • customer friction and support burden • proactive improvement opportunities
            </p>
          </div>

          <article className="feature">
            <div className="feature-copy">
              <Glyph>
                <path d="M12 42v-8c-4-4-6-9-6-15C6 10 13 4 22 4c10 0 18 7 18 17v5l4 6h-6v10H27v-6H17" />
                <path d="M19 15c3-4 9-4 12 0M17 22c5-4 12-4 17 0M22 11v18M13 18l-5-3M35 18l5-3" />
              </Glyph>
              <p className="eyebrow">03&nbsp;&nbsp;Skills Intelligence</p>
              <h3>Turn real work into a living map of workforce capability.</h3>
              <p>
                GaussIQ infers demonstrated skills, proficiency, and recency from the work people actually perform, revealing expertise, gaps, and transferable capability across teams.
              </p>
              <h4>Make better workforce decisions</h4>
              <p className="feature-meta">
                Role alignment • targeted development • expert mentoring • cross-team coverage • capacity and hiring priorities
              </p>
              <p className="governance">Human approval keeps inferred skills and automation decisions governed.</p>
            </div>
            <figure className="visual">
              <img
                src="/media/skills-intelligence.jpg"
                alt="GaussIQ skills intelligence profile showing inferred skills, categories and proficiency."
              />
            </figure>
          </article>
        </div>
      </section>

      <section className="cta-band">
        <div className="shell cta-inner simple">
          <div>
            <p className="eyebrow" style={{ color: "#b9d4ff" }}>
              See execution intelligence in action
            </p>
            <h2>Start with your support data. Find where GaussIQ can create the greatest value.</h2>
          </div>
          <a className="btn" href="mailto:hello@gaussiq.com?subject=Request%20a%20GaussIQ%20Demo">
            Request a Demo <Arrow />
          </a>
        </div>
      </section>
    </main>
  );
}
