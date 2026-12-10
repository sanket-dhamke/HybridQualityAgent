import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Careers" };

export default function CareersPage() {
  return (
    <>
      <section className="page-hero">
        <p className="eyebrow">Careers</p>
        <h1>Help build the execution intelligence layer enterprise support is missing.</h1>
        <p>Work is still assigned before the best strategy is understood. GaussIQ closes that gap.</p>
        <div className="hero-actions">
          <Link className="pill-white" href="/careers/open-positions">View open roles</Link>
          <a className="pill-glass" href="mailto:careers@gaussiq.com">careers@gaussiq.com</a>
        </div>
      </section>
      <section className="band" id="roles">
        <div className="shell">
          <h2 className="band-title" style={{ fontSize: "clamp(2rem, 3vw, 2.8rem)" }}>Who we look for</h2>
          <div className="grid3">
            <article className="tile"><h3>AI/ML engineers</h3><p>Build the intelligence and reasoning that power execution decisions.</p></article>
            <article className="tile"><h3>Platform engineers</h3><p>Design scalable, reliable systems that process enterprise-scale data.</p></article>
            <article className="tile"><h3>Product and data</h3><p>Turn data and customer insights into products that drive outcomes.</p></article>
          </div>
        </div>
      </section>
      <section className="band band-pale">
        <div className="shell">
          <h2 className="band-title" style={{ fontSize: "clamp(2rem, 3vw, 2.8rem)" }}>How we work</h2>
          <div className="grid3">
            <article className="tile"><h3>Understand</h3><p>Unify context from ticketing, knowledge, conversations, people and skills, and outcomes.</p></article>
            <article className="tile"><h3>Reason</h3><p>Determine the execution path for each situation.</p></article>
            <article className="tile"><h3>Recommend</h3><p>Deliver an explained plan with the right knowledge and resources.</p></article>
            <article className="tile"><h3>Learn</h3><p>Improve through outcomes, feedback, and enterprise identity.</p></article>
            <article className="tile"><h3>Remote-first</h3><p>Distributed and collaborative across locations and time zones. Impact over activity. High trust, high standards.</p></article>
          </div>
          <blockquote className="quote" style={{ marginTop: 36 }}>
            We believe one of the biggest unsolved problems in enterprise software isn’t automation. It’s execution.
            <cite>The GaussIQ founding team</cite>
          </blockquote>
        </div>
      </section>
    </>
  );
}
