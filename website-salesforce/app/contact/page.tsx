import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <section className="page-hero">
        <h1>Let’s talk about better execution.</h1>
        <p>Conversations, not sales pitches. You’ll hear directly from a member of the GaussIQ leadership team.</p>
      </section>
      <section className="band">
        <div className="shell form-layout">
          <div>
            <h2 className="band-title" style={{ fontSize: "2rem" }}>How can we help?</h2>
            <Suspense fallback={<p>Loading the form…</p>}>
              <ContactForm />
            </Suspense>
          </div>
          <div>
            <article className="side-card"><h3>Product and general</h3><a href="mailto:hello@gaussiq.com">hello@gaussiq.com</a></article>
            <article className="side-card"><h3>Investor relations</h3><a href="mailto:investors@gaussiq.com">investors@gaussiq.com</a></article>
            <article className="side-card"><h3>Careers</h3><a href="mailto:careers@gaussiq.com">careers@gaussiq.com</a></article>
            <article className="side-card"><h3>Headquarters</h3><p>Scottsdale, Arizona. Serving enterprise organizations globally.</p></article>
          </div>
        </div>
      </section>
    </>
  );
}
