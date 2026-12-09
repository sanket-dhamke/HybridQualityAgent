import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/contact-form";
import { FillPair } from "@/components/fill-pair";
import { ContactVisual } from "@/components/visuals";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <section className="hero">
        <div className="shell">
          <FillPair
            copy={
              <>
                <p className="eyebrow">Contact GaussIQ</p>
                <h1>Let’s talk about better execution.</h1>
                <p className="lede">Conversations, not sales pitches.</p>
                <p className="hero-body">
                  Whether you’re exploring execution intelligence, discussing investment, or interested in joining the team, every conversation starts with your goals. You’ll hear directly from a member of the GaussIQ leadership team.
                </p>
              </>
            }
            visual={<ContactVisual />}
          />
        </div>
      </section>

      <section className="section">
        <div className="shell form-grid">
          <div>
            <h2>How can we help?</h2>
            <div style={{ marginTop: 18 }}>
              <Suspense fallback={<p>Loading the form…</p>}>
                <ContactForm />
              </Suspense>
            </div>
          </div>
          <div id="hq">
            <article className="contact-card">
              <h3>Product and general</h3>
              <a href="mailto:hello@gaussiq.com">hello@gaussiq.com</a>
            </article>
            <article className="contact-card">
              <h3>Investor relations</h3>
              <a href="mailto:investors@gaussiq.com">investors@gaussiq.com</a>
            </article>
            <article className="contact-card">
              <h3>Careers</h3>
              <a href="mailto:careers@gaussiq.com">careers@gaussiq.com</a>
              <p>or use the form</p>
            </article>
            <article className="contact-card">
              <h3>Headquarters</h3>
              <p>Scottsdale, Arizona. Serving enterprise organizations globally.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section section-mist">
        <div className="shell">
          <h2>Why organizations contact us</h2>
          <div className="cards">
            <article className="card"><p>Learn how execution intelligence applies to your environment.</p></article>
            <article className="card"><p>Understand expected business outcomes.</p></article>
            <article className="card"><p>Discuss your support operation with our leadership team.</p></article>
          </div>
        </div>
      </section>

      <section className="section section-navy">
        <div className="shell">
          <h2>Built on trust. Designed for partnership.</h2>
          <p className="intro">Whether you’re sharing operational challenges, product feedback, or investment questions, your conversations with GaussIQ remain confidential.</p>
        </div>
      </section>
    </>
  );
}
