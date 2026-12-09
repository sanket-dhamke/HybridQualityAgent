import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/contact-form";
import { HeroSplit } from "@/components/hero-split";
import { ContactScene } from "@/components/scenes";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <section className="hero">
        <div className="shell">
          <HeroSplit
            copy={
              <>
                <p className="kicker">Contact</p>
                <h1>Let’s talk about better execution.</h1>
                <p className="deck">Conversations, not sales pitches.</p>
                <p className="body">
                  Whether you’re exploring execution intelligence, discussing investment, or interested in joining the team, every conversation starts with your goals. You’ll hear directly from a member of the GaussIQ leadership team.
                </p>
              </>
            }
            scene={<ContactScene />}
          />
        </div>
      </section>

      <section className="band">
        <div className="shell form-layout">
          <div>
            <h2>How can we help?</h2>
            <Suspense fallback={<p>Loading the form…</p>}>
              <ContactForm />
            </Suspense>
          </div>
          <div>
            <article className="side-card">
              <h3>Product and general</h3>
              <a href="mailto:hello@gaussiq.com">hello@gaussiq.com</a>
            </article>
            <article className="side-card">
              <h3>Investor relations</h3>
              <a href="mailto:investors@gaussiq.com">investors@gaussiq.com</a>
            </article>
            <article className="side-card">
              <h3>Careers</h3>
              <a href="mailto:careers@gaussiq.com">careers@gaussiq.com</a>
            </article>
            <article className="side-card">
              <h3>Headquarters</h3>
              <p>Scottsdale, Arizona. Serving enterprise organizations globally.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="band band-gray">
        <div className="shell">
          <h2>Why organizations contact us</h2>
          <div className="grid3">
            <article className="tile"><p>Learn how execution intelligence applies to your environment.</p></article>
            <article className="tile"><p>Understand expected business outcomes.</p></article>
            <article className="tile"><p>Discuss your support operation with our leadership team.</p></article>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="shell">
          <h2>Built on trust. Designed for partnership.</h2>
          <p>Whether you’re sharing operational challenges, product feedback, or investment questions, your conversations with GaussIQ remain confidential.</p>
        </div>
      </section>
    </>
  );
}
