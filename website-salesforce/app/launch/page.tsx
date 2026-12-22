import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Release 1.0" };

export default function LaunchPage() {
  return (
    <>
      <section className="media-band">
        <div className="shell media-grid">
          <div>
            <p className="eyebrow">Product launch</p>
            <h2>GaussIQ Release 1.0 is now generally available.</h2>
            <p>Execution intelligence for enterprise support teams. The film shows how cases, knowledge, skills, and experience come together.</p>
            <Link className="pill-white" href="/contact?topic=demo">Request a demo</Link>
          </div>
          <div className="media-panel">
            <video controls preload="metadata">
              <source src="https://gaussiq.com/launch/GaussIQ-in-Motion.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
        <div className="shell">
          <p className="footnote" style={{ color: "rgba(255,255,255,0.8)" }}>
            If the player does not start, watch the film on <a href="https://gaussiq.com/launch/index.html">the live GaussIQ launch page</a>.
          </p>
        </div>
      </section>
      <section className="band">
        <div className="shell">
          <h2 className="band-title" style={{ fontSize: "clamp(2rem, 3vw, 2.8rem)" }}>What’s new in Release 1.0</h2>
          <div className="grid3">
            <article className="tile">
              <h3>Case intelligence</h3>
              <ul>
                <li>Analyze similar cases and root causes</li>
                <li>Recommend the next best actions</li>
                <li>Reduce unnecessary escalations</li>
                <li>Explain the reasoning behind each recommendation</li>
              </ul>
            </article>
            <article className="tile">
              <h3>Skills intelligence</h3>
              <ul>
                <li>Identify demonstrated skills and expertise</li>
                <li>Understand coverage gaps and risks</li>
                <li>Recommend team assignments</li>
                <li>Support targeted development and hiring</li>
              </ul>
            </article>
            <article className="tile">
              <h3>Management insights</h3>
              <ul>
                <li>Surface the highest-value opportunities</li>
                <li>Quantify expected impact</li>
                <li>Support workforce and operational planning</li>
                <li>Track outcomes over time</li>
              </ul>
            </article>
          </div>
        </div>
      </section>
      <section className="stats">
        <div className="shell">
          <h2>Delivering measurable impact</h2>
          <div className="statrow">
            <article><strong>10–20%</strong><span>Lower support costs</span><em>from better execution decisions</em></article>
            <article><strong>10–15%</strong><span>Recovered engineer capacity</span><em>more time for critical work</em></article>
            <article><strong>5–10%</strong><span>Faster resolution</span><em>through optimal execution</em></article>
            <article><strong>10–20%</strong><span>Fewer unnecessary escalations</span><em>less friction, lower operational cost, better customer experience</em></article>
          </div>
          <p className="note">Results vary based on organization, complexity, and adoption.</p>
        </div>
      </section>
    </>
  );
}
