import type { Metadata } from "next";
import Link from "next/link";
import { FillPair } from "@/components/fill-pair";
import { CareersVisual } from "@/components/visuals";

export const metadata: Metadata = { title: "Careers" };

export default function CareersPage() {
  return (
    <>
      <section className="hero">
        <div className="shell">
          <FillPair
            copy={
              <>
                <p className="eyebrow">Careers</p>
                <h1>Help build the execution intelligence layer the enterprise world is missing.</h1>
                <p className="lede">The reasoning layer that decides the best way to execute work — across people, AI agents, knowledge, and automation.</p>
                <p className="hero-body">
                  Enterprise support has changed. Execution hasn’t. Work is assigned before the best strategy is understood. The result is slower resolution, unnecessary escalations, higher costs, and frustrated customers. GaussIQ closes that gap.
                </p>
                <div className="hero-actions">
                  <Link className="btn btn-primary" href="/careers/open-positions">View open roles</Link>
                  <a className="btn btn-secondary" href="mailto:careers@gaussiq.com">careers@gaussiq.com</a>
                </div>
              </>
            }
            visual={<CareersVisual />}
          />
        </div>
      </section>

      <section className="section" id="building">
        <div className="shell">
          <p className="eyebrow">What we’re building</p>
          <h2>Reason across what the enterprise already owns.</h2>
          <div className="cards four">
            <article className="card"><h3>Understand</h3><p>Unify context from ticketing, knowledge, conversations, people and skills, and outcomes.</p></article>
            <article className="card"><h3>Reason</h3><p>Determine the execution path for each situation.</p></article>
            <article className="card"><h3>Recommend</h3><p>Deliver an explained plan with the right knowledge and resources.</p></article>
            <article className="card"><h3>Learn</h3><p>Improve through outcomes, feedback, and enterprise identity.</p></article>
          </div>
        </div>
      </section>

      <section className="section section-mist" id="roles">
        <div className="shell">
          <h2>Exceptional builders, thought partners, and problem solvers.</h2>
          <p className="intro">People who thrive on complex problems, move fast, and care about impact for enterprise customers.</p>
          <div className="cards">
            <article className="card">
              <h3>AI/ML engineers</h3>
              <p>Build the intelligence and reasoning that power execution decisions.</p>
              <p style={{ marginTop: 12 }}><Link href="/careers/open-positions">View open roles</Link></p>
            </article>
            <article className="card">
              <h3>Platform engineers</h3>
              <p>Design scalable, reliable systems that process enterprise-scale data.</p>
              <p style={{ marginTop: 12 }}><Link href="/careers/open-positions">View open roles</Link></p>
            </article>
            <article className="card">
              <h3>Product and data</h3>
              <p>Turn data and customer insights into products that drive outcomes.</p>
              <p style={{ marginTop: 12 }}><Link href="/careers/open-positions">View open roles</Link></p>
            </article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <h2>How we work</h2>
          <div className="cards">
            <article className="card"><h3>Impact over activity</h3><p>We focus on outcomes that matter to customers and the business.</p></article>
            <article className="card"><h3>High trust, high standards</h3><p>Autonomy to do your best work, and accountability for results.</p></article>
            <article className="card"><h3>Customer truth above all</h3><p>We work beside enterprise customers. Their challenges guide what we build.</p></article>
            <article className="card"><h3>Build. Learn. Iterate.</h3><p>We ship early, learn fast, and raise the bar.</p></article>
            <article className="card"><h3>Remote-first by design</h3><p>Distributed and collaborative across locations and time zones.</p></article>
          </div>
          <blockquote className="quote">
            We believe one of the biggest unsolved problems in enterprise software isn’t automation. It’s execution. We’re building the company we wish had existed when we were leading enterprise support organizations.
            <cite>The GaussIQ founding team</cite>
          </blockquote>
        </div>
      </section>

      <section className="section section-navy">
        <div className="shell">
          <h2>Interested in building with us?</h2>
          <p className="intro">A small team of builders shaping execution intelligence. No roles are posted right now. Write anyway if the work fits.</p>
          <div className="hero-actions">
            <Link className="btn btn-light" href="/careers/open-positions">Open roles</Link>
          </div>
        </div>
      </section>
    </>
  );
}
