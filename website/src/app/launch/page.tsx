import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Arrow, DarkIcon } from "@/components/ui";

export const metadata: Metadata = {
  title: "GaussIQ Release 1.0 | Execution Intelligence",
  description:
    "GaussIQ Release 1.0 is now generally available. Connect case intelligence, skills intelligence, and management insights to improve enterprise support execution.",
};

function LineIcon({ children }: { children: ReactNode }) {
  return (
    <span className="circle-icon" aria-hidden="true">
      <svg viewBox="0 0 32 32">{children}</svg>
    </span>
  );
}

export default function LaunchPage() {
  return (
    <main id="main">
      <section className="page-hero hero-wash" aria-labelledby="launch-heading">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Product Launch</p>
            <h1 id="launch-heading">
              GaussIQ Release 1.0 is <span className="accent">now generally available.</span>
            </h1>
            <h2>Execution Intelligence for enterprise support teams.</h2>
            <p>
              GaussIQ connects cases, knowledge, skills, people, and outcomes to recommend the best way to execute every case before work begins—helping support organizations resolve issues faster, reduce costs, and improve customer outcomes.
            </p>
            <div className="hero-actions">
              <Link className="btn" href="/product">
                See the Product <Arrow />
              </Link>
            </div>
          </div>
          <figure className="hero-visual">
            <img
              src="/media/launch-dashboard.png"
              width={1586}
              height={928}
              alt="GaussIQ Execution Intelligence dashboard displayed on a laptop, showing customer outcomes and AI, skill, complexity, and customer intelligence"
            />
          </figure>
        </div>
      </section>

      <section className="section" id="product-video" aria-labelledby="video-heading">
        <div className="shell">
          <div className="center-head narrow">
            <p className="eyebrow">Introducing GaussIQ Release 1.0</p>
            <h2 id="video-heading">Meet GaussIQ: Execution Intelligence for Enterprise Support</h2>
            <p>
              Discover how GaussIQ connects cases, knowledge, skills, and experience to help support teams make better decisions and resolve complex issues faster.
            </p>
          </div>
          <div className="video-frame">
            <video
              controls
              preload="metadata"
              poster="/media/video-poster.jpg"
              playsInline
              aria-label="GaussIQ Release 1.0 product overview video"
            >
              <source src="/video/GaussIQ-in-Motion.mp4" type="video/mp4" />
              Your browser does not support HTML5 video. <a href="/video/GaussIQ-in-Motion.mp4">View the GaussIQ product video</a>.
            </video>
          </div>
        </div>
      </section>

      <section className="section band-white" aria-labelledby="capabilities-heading">
        <div className="shell">
          <div className="center-head narrow">
            <p className="eyebrow">What&apos;s New in Release 1.0</p>
            <h2 id="capabilities-heading">Three connected capabilities. A smarter way to execute support.</h2>
            <p>
              GaussIQ brings together case intelligence, skills intelligence, and management insights in a single platform—designed to complement your existing systems and workflows.
            </p>
          </div>
          <div className="card-grid roles">
            <article className="info-card">
              <LineIcon>
                <path d="M9 3h11l5 5v21H9zM20 3v6h5M13 17l3 3 5-6M13 24h9" />
              </LineIcon>
              <p className="eyebrow">01 &nbsp; Case Intelligence</p>
              <h3>Turn every case into an evidence-backed path forward.</h3>
              <ul className="checks">
                <li>Analyze similar cases and root causes</li>
                <li>Recommend the next best actions</li>
                <li>Reduce unnecessary escalations</li>
                <li>Explain the reasoning behind each recommendation</li>
              </ul>
            </article>
            <article className="info-card">
              <LineIcon>
                <circle cx="11" cy="11" r="4" />
                <circle cx="22" cy="12" r="3" />
                <path d="M3 26v-3c0-5 4-8 8-8s8 3 8 8v3zM20 18c5-1 9 2 9 7v1h-7" />
              </LineIcon>
              <p className="eyebrow">02 &nbsp; Skills Intelligence</p>
              <h3>Make better workforce decisions.</h3>
              <ul className="checks">
                <li>Identify demonstrated skills and expertise</li>
                <li>Understand coverage gaps and risks</li>
                <li>Recommend optimal team assignments</li>
                <li>Support targeted development and hiring</li>
              </ul>
            </article>
            <article className="info-card">
              <LineIcon>
                <path d="M4 28h24M7 25V17h5v8M15 25V11h5v14M23 25V5h5v20" />
              </LineIcon>
              <p className="eyebrow">03 &nbsp; Management Insights</p>
              <h3>Turn operational evidence into prioritized action.</h3>
              <ul className="checks">
                <li>Surface the highest-value opportunities</li>
                <li>Quantify expected impact</li>
                <li>Support workforce and operational planning</li>
                <li>Track outcomes over time</li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="impact-heading">
        <div className="shell">
          <div className="center-head narrow">
            <p className="eyebrow">Delivering Measurable Impact</p>
            <h2 id="impact-heading">Proven value across enterprise support organizations.</h2>
          </div>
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

      <section className="section band-white" aria-labelledby="proof-heading">
        <div className="shell split">
          <a href="/media/case-response-plan.png">
            <figure className="visual">
              <img
                src="/media/case-response-plan.png"
                alt="GaussIQ case response plan with diagnostic chain, evidence-backed troubleshooting steps, and ownership timeline, using fictional demonstration data"
              />
            </figure>
          </a>
          <div>
            <p className="eyebrow">Built for Enterprise Support</p>
            <h2 id="proof-heading">From insight to measurable improvement.</h2>
            <p>
              GaussIQ analyzes your support data to surface what matters, recommend the next best actions, and help your teams execute with greater speed, consistency, and confidence.
            </p>
            <ul className="checks">
              <li>Works with your existing systems and data</li>
              <li>Designed for secure, responsible adoption</li>
              <li>Provides explainable recommendations</li>
              <li>Built for enterprise support organizations</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="shell cta-inner">
          <div className="cta-mark">
            <img src="/media/sphere.png" alt="Blue Sphere" />
          </div>
          <div>
            <h2>Ready to see GaussIQ in action?</h2>
            <p>Explore how Execution Intelligence can create value for your organization.</p>
          </div>
          <a className="btn" href="mailto:hello@gaussiq.com?subject=Request%20a%20GaussIQ%20Demo">
            Request a Demo <Arrow />
          </a>
        </div>
      </section>
    </main>
  );
}
