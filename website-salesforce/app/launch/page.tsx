import type { Metadata } from "next";
import Link from "next/link";
import { FillPair } from "@/components/fill-pair";
import { LaunchVisual } from "@/components/visuals";

export const metadata: Metadata = { title: "Release 1.0" };

export default function LaunchPage() {
  return (
    <>
      <section className="hero">
        <div className="shell">
          <FillPair
            copy={
              <>
                <p className="eyebrow">Product launch</p>
                <h1>GaussIQ Release 1.0 is now generally available.</h1>
                <p className="lede">Execution intelligence for enterprise support teams.</p>
                <p className="hero-body">
                  GaussIQ connects cases, knowledge, skills, people, and outcomes to recommend the best way to execute every case before work begins — helping support organizations resolve issues faster, reduce costs, and improve customer outcomes.
                </p>
                <div className="hero-actions">
                  <Link className="btn btn-primary" href="/product">See the product</Link>
                  <Link className="btn btn-secondary" href="/contact?topic=demo">Request a demo</Link>
                </div>
              </>
            }
            visual={<LaunchVisual />}
          />
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <h2>Meet GaussIQ</h2>
          <p className="intro">Discover how GaussIQ connects cases, knowledge, skills, and experience to help support teams make better decisions and resolve complex issues faster.</p>
          <div className="video-frame">
            <video controls preload="metadata" poster="">
              <source src="https://gaussiq.com/launch/GaussIQ-in-Motion.mp4" type="video/mp4" />
            </video>
          </div>
          <p className="footnote">
            If the player does not start, watch the film on <a href="https://gaussiq.com/launch/index.html">the live GaussIQ launch page</a>.
          </p>
        </div>
      </section>

      <section className="section section-mist">
        <div className="shell">
          <h2>What’s new in Release 1.0</h2>
          <p className="intro">Three connected capabilities, designed to complement the systems and workflows you already run.</p>
          <div className="cards">
            <article className="card">
              <p className="index">01</p>
              <h3>Case intelligence</h3>
              <ul>
                <li>Analyze similar cases and root causes</li>
                <li>Recommend the next best actions</li>
                <li>Reduce unnecessary escalations</li>
                <li>Explain the reasoning behind each recommendation</li>
              </ul>
            </article>
            <article className="card">
              <p className="index">02</p>
              <h3>Skills intelligence</h3>
              <ul>
                <li>Identify demonstrated skills and expertise</li>
                <li>Understand coverage gaps and risks</li>
                <li>Recommend team assignments</li>
                <li>Support targeted development and hiring</li>
              </ul>
            </article>
            <article className="card">
              <p className="index">03</p>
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

      <section className="stat-band">
        <div className="shell">
          <h2>Delivering measurable impact</h2>
          <div className="stats">
            <div className="stat"><strong>10–20%</strong><span>Lower support costs</span><em>from better execution decisions</em></div>
            <div className="stat"><strong>10–15%</strong><span>Recovered engineer capacity</span><em>more time for critical work</em></div>
            <div className="stat"><strong>5–10%</strong><span>Faster resolution</span><em>through optimal execution</em></div>
            <div className="stat"><strong>10–20%</strong><span>Fewer unnecessary escalations</span><em>less friction, lower operational cost, better customer experience</em></div>
          </div>
          <p className="footnote">Results vary based on organization, complexity, and adoption.</p>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <h2>From insight to measurable improvement.</h2>
          <p className="intro">GaussIQ analyzes your support data to surface what matters, recommend the next best actions, and help teams execute with greater speed, consistency, and confidence.</p>
          <div className="cards four">
            <article className="card"><p>Works with your existing systems and data</p></article>
            <article className="card"><p>Designed for secure, responsible adoption</p></article>
            <article className="card"><p>Provides explainable recommendations</p></article>
            <article className="card"><p>Built for enterprise support organizations</p></article>
          </div>
          <div className="hero-actions">
            <Link className="btn btn-primary" href="/contact?topic=demo">Request a demo</Link>
          </div>
        </div>
      </section>
    </>
  );
}
