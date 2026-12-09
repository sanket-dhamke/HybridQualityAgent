import type { Metadata } from "next";
import Link from "next/link";
import { HeroSplit } from "@/components/hero-split";
import { LaunchScene } from "@/components/scenes";

export const metadata: Metadata = { title: "Release 1.0" };

export default function LaunchPage() {
  return (
    <>
      <section className="hero">
        <div className="shell">
          <HeroSplit
            copy={
              <>
                <p className="kicker">Product launch</p>
                <h1>GaussIQ Release 1.0 is now generally available.</h1>
                <p className="deck">Execution intelligence for enterprise support teams.</p>
                <p className="body">
                  GaussIQ connects cases, knowledge, skills, people, and outcomes to recommend the best way to execute every case before work begins — helping support organizations resolve issues faster, reduce costs, and improve customer outcomes.
                </p>
                <div className="actions">
                  <Link className="pill" href="/contact?topic=demo">Request a demo</Link>
                  <Link className="pill-ghost" href="/product">See the product</Link>
                </div>
              </>
            }
            scene={<LaunchScene />}
          />
        </div>
      </section>

      <section className="band">
        <div className="shell">
          <h2>Meet GaussIQ</h2>
          <p className="intro">Discover how GaussIQ connects cases, knowledge, skills, and experience to help support teams make better decisions and resolve complex issues faster.</p>
          <div className="video-wrap">
            <video controls preload="metadata">
              <source src="https://gaussiq.com/launch/GaussIQ-in-Motion.mp4" type="video/mp4" />
            </video>
          </div>
          <p className="footnote">
            If the player does not start, watch the film on <a href="https://gaussiq.com/launch/index.html">the live GaussIQ launch page</a>.
          </p>
        </div>
      </section>

      <section className="band band-gray">
        <div className="shell">
          <h2>What’s new in Release 1.0</h2>
          <div className="grid3">
            <article className="tile">
              <p className="idx">01</p>
              <h3>Case intelligence</h3>
              <ul>
                <li>Analyze similar cases and root causes</li>
                <li>Recommend the next best actions</li>
                <li>Reduce unnecessary escalations</li>
                <li>Explain the reasoning behind each recommendation</li>
              </ul>
            </article>
            <article className="tile">
              <p className="idx">02</p>
              <h3>Skills intelligence</h3>
              <ul>
                <li>Identify demonstrated skills and expertise</li>
                <li>Understand coverage gaps and risks</li>
                <li>Recommend team assignments</li>
                <li>Support targeted development and hiring</li>
              </ul>
            </article>
            <article className="tile">
              <p className="idx">03</p>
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

      <section className="statbar">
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

      <section className="cta-band">
        <div className="shell">
          <h2>From insight to measurable improvement.</h2>
          <p>Works with your existing systems and data. Designed for secure, responsible adoption. Explainable recommendations, built for enterprise support organizations.</p>
          <div className="actions">
            <Link className="pill pill-white" href="/contact?topic=demo">Request a demo</Link>
          </div>
        </div>
      </section>
    </>
  );
}
