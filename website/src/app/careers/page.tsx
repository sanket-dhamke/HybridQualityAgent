import type { Metadata } from "next";
import Link from "next/link";
import { Arrow, DarkIcon } from "@/components/ui";

export const metadata: Metadata = {
  title: "Careers at GaussIQ",
  description: "Help build the execution intelligence layer the enterprise world is missing.",
};

export default function CareersPage() {
  return (
    <main id="main">
      <section className="page-hero hero-wash">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <h1>
              Help build the <span className="accent">execution intelligence</span> layer the enterprise world is missing.
            </h1>
            <p className="lead">
              We’re building the reasoning layer that helps enterprise organizations determine the best way to execute work—across people, AI agents, knowledge, and automation.
            </p>
            <div className="hero-actions">
              <Link className="btn" href="/careers/open-positions">
                See Open Roles <Arrow />
              </Link>
              <Link className="text-link" href="/about">
                Learn more about us <Arrow />
              </Link>
            </div>
          </div>
          <figure className="hero-visual">
            <img
              src="/media/careers-globe.png"
              alt="GaussIQ Execution Intelligence Layer connecting ticketing systems, knowledge, conversations, people and skills, and outcomes"
            />
          </figure>
        </div>
      </section>

      <section className="section">
        <div className="shell panel split top">
          <div>
            <p className="eyebrow">Why now</p>
            <p>Enterprise software has become incredibly good at recording work, automating tasks, and generating insights.</p>
            <p>Yet one critical question still isn’t answered:</p>
            <h2>What is the best way to execute this work?</h2>
            <p>That’s the problem we’re solving.</p>
          </div>
          <div className="cap-grid">
            {[
              ["/media/document-icon.png", "Ticketing Systems", "Systems of record for all work"],
              ["/media/book-icon.png", "Knowledge", "Deep organizational knowledge"],
              ["/media/speech-bubbles-icon.png", "Conversations", "Customer and team interactions"],
              ["/media/group-icon.png", "People & Skills", "Expertise, proficiency, and capacity"],
              ["/media/ring-checkmark-icon.png", "Outcomes", "Resolutions, escalations, and results"],
            ].map(([src, title, body]) => (
              <div className="cap" key={title}>
                <DarkIcon src={src} size="sm" alt="" />
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
            <div className="cap-note">
              <strong>Rich individually. Disconnected across the enterprise.</strong>
              <span>GaussIQ turns fragmented context into execution intelligence.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section band-white">
        <div className="shell split top">
          <div>
            <p className="eyebrow">The problem we’re solving</p>
            <h2>
              Enterprise support has changed. <span className="accent">Execution hasn’t.</span>
            </h2>
            <p>
              Execution is the new bottleneck. Work is assigned before the best strategy is understood. The result is slower resolution, unnecessary escalations, higher costs, and frustrated customers.
            </p>
            <p>
              <strong>GaussIQ closes the execution gap.</strong>
            </p>
          </div>
          <div className="panel">
            <p className="eyebrow">What we’re building</p>
            <p>
              GaussIQ is the execution intelligence layer that reasons across everything you already own to recommend the best way to execute every piece of work before it begins.
            </p>
            <div className="mini-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
              {[
                ["/media/hub-and-spoke-icon.png", "Understand", "Unify context from ticketing systems, knowledge, conversations, people and skills, and outcomes."],
                ["/media/neural-profile-icon.png", "Reason", "Determine the optimal execution path for every unique situation."],
                ["/media/path-selection-icon.png", "Recommend", "Deliver an explained, actionable response plan with the right knowledge and resources."],
                ["/media/curved-arrows-icon.png", "Learn", "Continuously improve through outcomes, feedback, and enterprise identity."],
              ].map(([src, title, body]) => (
                <article key={title}>
                  <DarkIcon src={src} size="sm" alt="" />
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="roles">
        <div className="shell">
          <div className="center-head">
            <p className="eyebrow">Who we’re looking for</p>
            <h2>We’re looking for exceptional builders, thought partners, and problem solvers.</h2>
            <p>People who thrive on complex problems, move fast, and care deeply about creating real impact for enterprise customers.</p>
          </div>
          <div className="card-grid roles">
            <article className="role">
              <DarkIcon src="/media/ai-ml-engineers-code-icon.png" alt="" />
              <h3>AI/ML Engineers</h3>
              <p>Build the intelligence and reasoning that power execution decisions.</p>
              <a href="mailto:careers@gaussiq.com?subject=AI%2FML%20Engineer">
                View open roles <Arrow />
              </a>
            </article>
            <article className="role">
              <DarkIcon src="/media/platform-cloud-icon.png" alt="" />
              <h3>Platform Engineers</h3>
              <p>Design scalable, reliable systems that process enterprise-scale data.</p>
              <a href="mailto:careers@gaussiq.com?subject=Platform%20Engineer">
                View open roles <Arrow />
              </a>
            </article>
            <article className="role">
              <DarkIcon src="/media/product-data-dashboard-icon.png" alt="" />
              <h3>Product & Data</h3>
              <p>Turn data and customer insights into products that drive outcomes.</p>
              <a href="mailto:careers@gaussiq.com?subject=Product%20and%20Data">
                View open roles <Arrow />
              </a>
            </article>
          </div>
        </div>
      </section>

      <section className="section band-white">
        <div className="shell">
          <p className="eyebrow">How we work</p>
          <div className="values">
            {[
              ["/media/impact-arrow-icon.png", "Impact over activity", "We focus on outcomes that matter to customers and the business."],
              ["/media/shield-checkmark-icon.png", "High trust, high standards", "We give you the autonomy to do your best work and hold ourselves accountable for results."],
              ["/media/customer-support-compass-icon.png", "Customer truth above all", "We work side-by-side with enterprise customers. Their challenges guide what we build."],
              ["/media/rocket-icon.png", "Build. Learn. Iterate.", "We ship early, learn fast, and continuously raise the bar."],
              ["/media/remote-first.png", "Remote-first by design", "We’re distributed and collaborative across locations and time zones."],
            ].map(([src, title, body]) => (
              <article key={title}>
                <DarkIcon src={src} alt="" />
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell panel quote-grid">
          <div className="quote">
            <span className="mark" aria-hidden="true">
              “
            </span>
            <p>We believe one of the biggest unsolved problems in enterprise software isn’t automation. It’s execution.</p>
            <p>We’re building the company we wish had existed when we were leading enterprise support organizations.</p>
            <strong>— The GaussIQ Founding Team</strong>
          </div>
          <div>
            <p className="eyebrow">Interested in building with us?</p>
            <h2>Help define a new category in enterprise software.</h2>
            <p>We’re assembling a small team of exceptional builders who want to shape the future of Execution Intelligence.</p>
            <Link className="btn" href="/careers/open-positions">
              View Open Roles <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
