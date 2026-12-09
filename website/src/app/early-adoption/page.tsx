import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Arrow, DarkIcon } from "@/components/ui";

export const metadata: Metadata = {
  title: "Early Adoption Program | GaussIQ",
  description:
    "Put GaussIQ Execution Intelligence to work on a focused enterprise support priority and validate measurable outcomes with your own data.",
};

function LineIcon({ children }: { children: ReactNode }) {
  return (
    <span className="circle-icon" aria-hidden="true">
      <svg viewBox="0 0 48 48">{children}</svg>
    </span>
  );
}

export default function EarlyAdoptionPage() {
  return (
    <main id="main">
      <section className="page-hero hero-wash">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Early Customer Program</p>
            <h1>
              Lead the next era of <span className="accent">support execution.</span>
            </h1>
            <p className="lead">
              GaussIQ is working with a select group of enterprise support organizations to put Execution Intelligence into production. Begin with a focused operational priority, validate results using your own data, and establish a measurable path to broader adoption.
            </p>
            <div className="hero-actions">
              <a className="btn" href="mailto:hello@gaussiq.com?subject=Explore%20GaussIQ%20Early%20Adoption">
                Explore Early Adoption <Arrow />
              </a>
              <a className="btn btn-ghost" href="#program">
                See How It Works <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
          <figure className="hero-visual">
            <img
              src="/media/insight-to-outcome.jpg"
              alt="Insights, knowledge, history, people and context flow through GaussIQ to improve resolution, escalations, execution consistency and expert capacity."
            />
          </figure>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="center-head">
            <p className="eyebrow">Why Adopt Early</p>
            <h2>Move from operational history to measurable improvement.</h2>
            <p>
              Start with a focused enterprise support priority, measure improvement using your own data, and build the evidence for broader adoption across your organization.
            </p>
          </div>
          <div className="mini-grid">
            <article className="mini">
              <LineIcon>
                <circle cx="22" cy="26" r="15" />
                <circle cx="22" cy="26" r="8" />
                <circle cx="22" cy="26" r="2" />
                <path d="M24 24 41 7M32 7h9v9" />
              </LineIcon>
              <h3>Improve a Priority Now</h3>
              <p>Address a meaningful support-execution problem without waiting for a broader enterprise rollout.</p>
            </article>
            <article className="mini">
              <LineIcon>
                <ellipse cx="24" cy="12" rx="14" ry="6" />
                <path d="M10 12v8c0 3 6 6 14 6s14-3 14-6v-8M10 20v8c0 3 6 6 14 6s14-3 14-6v-8" />
              </LineIcon>
              <h3>Prove Value With Your Data</h3>
              <p>Use your own case history, knowledge, workflows, and operating context to establish credible results.</p>
            </article>
            <article className="mini">
              <LineIcon>
                <circle cx="24" cy="14" r="6" />
                <circle cx="10" cy="18" r="4" />
                <circle cx="38" cy="18" r="4" />
                <path d="M13 39c0-8 4-13 11-13s11 5 11 13" />
              </LineIcon>
              <h3>Work Directly With Our Team</h3>
              <p>Receive focused implementation, product, and executive support throughout the engagement.</p>
            </article>
            <article className="mini">
              <LineIcon>
                <path d="M7 41V26h7v15M20 41V18h7v23M33 41V9h7v32M4 41h40" />
              </LineIcon>
              <h3>Build Confidence Before Scaling</h3>
              <p>Measure improvement against an agreed baseline and build the evidence for broader adoption.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="program" className="section band-white">
        <div className="shell">
          <div className="center-head">
            <p className="eyebrow">The Program</p>
            <h2>A focused path from operational priority to measurable improvement.</h2>
            <p>
              A structured production engagement that establishes a baseline, deploys GaussIQ within a focused support workflow, measures operational outcomes, and builds the evidence for broader adoption.
            </p>
          </div>
          <div className="steps">
            <article className="step">
              <DarkIcon src="/media/clipboard-checklist-icon.png" alt="" />
              <h3>1. Align</h3>
              <p>Define the priority, success measures, baseline, data scope, and operating constraints.</p>
            </article>
            <span className="step-arrow" aria-hidden="true">
              →
            </span>
            <article className="step">
              <DarkIcon src="/media/circular-outline-icon.png" alt="" />
              <h3>2. Deploy</h3>
              <p>Connect support data, configure GaussIQ, onboard users, and establish governance and approval boundaries.</p>
            </article>
            <span className="step-arrow" aria-hidden="true">
              →
            </span>
            <article className="step">
              <DarkIcon src="/media/growth-chart-icon.png" alt="" />
              <h3>3. Prove</h3>
              <p>Measure execution improvements against the baseline and review results with operational and executive stakeholders.</p>
            </article>
            <span className="step-arrow" aria-hidden="true">
              →
            </span>
            <article className="step">
              <DarkIcon src="/media/upward-trend-arrow.png" alt="" />
              <h3>4. Expand</h3>
              <p>Extend demonstrated value across additional workflows, teams, and business units.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell panel split">
          <div>
            <LineIcon>
              <path d="M24 4c7 5 13 7 18 8v12c0 10-7 16-18 21C13 40 6 34 6 24V12c5-1 11-3 18-8z" />
              <path d="m15 24 6 6 12-13" />
            </LineIcon>
            <h2>Built for enterprise trust. Designed for responsible adoption.</h2>
            <p>
              GaussIQ combines explainable recommendations, human oversight, governed data use, and clearly defined operating boundaries—giving enterprise teams the control and confidence to adopt AI responsibly.
            </p>
          </div>
          <figure className="visual">
            <img src="/media/trust-wave.jpg" alt="" />
          </figure>
        </div>
      </section>

      <section className="section band-white">
        <div className="shell">
          <div className="center-head">
            <p className="eyebrow">Is early adoption right for you?</p>
            <h2>Built for enterprise support teams ready to improve how work gets executed.</h2>
            <p>
              The Early Adoption Program is best suited to organizations with meaningful case volume, a clearly defined operational priority, executive sponsorship, and a commitment to measuring improvement using their own data.
            </p>
          </div>
          <div className="mini-grid three">
            <article className="mini">
              <DarkIcon src="/media/support-tickets-bars-icon.png" alt="" />
              <h3>Enterprise Support Scale</h3>
              <p>Organizations managing meaningful case volume across support operations, service delivery, or customer success.</p>
            </article>
            <article className="mini">
              <DarkIcon src="/media/target-arrow-icon.png" alt="" />
              <h3>High-Value Operational Priority</h3>
              <p>A clearly defined execution challenge with measurable impact on efficiency, capacity, quality, or customer outcomes.</p>
            </article>
            <article className="mini">
              <DarkIcon src="/media/executive-commitment.png" alt="" />
              <h3>Executive Commitment</h3>
              <p>An executive sponsor committed to measuring improvement using real operational data and building the case for broader adoption.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="shell cta-inner simple">
          <div>
            <h2>Ready to improve how support work gets executed?</h2>
            <p>
              Start with one high-value operational priority, measure improvement using your own data, and build the evidence for broader adoption.
            </p>
          </div>
          <a className="btn" href="mailto:hello@gaussiq.com?subject=Explore%20GaussIQ%20Early%20Adoption">
            Explore Early Adoption <Arrow />
          </a>
        </div>
      </section>
    </main>
  );
}
