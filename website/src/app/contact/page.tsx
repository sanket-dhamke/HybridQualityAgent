import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { DarkIcon } from "@/components/ui";

export const metadata: Metadata = {
  title: "Contact GaussIQ",
  description: "Start a conversation with GaussIQ about Execution Intelligence, investment opportunities, or careers.",
};

export default function ContactPage() {
  return (
    <main id="main">
      <section className="page-hero hero-wash">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Contact GaussIQ</p>
            <h1>
              Let’s talk about <span className="accent">better execution.</span>
            </h1>
            <p className="lead">
              Whether you’re exploring Execution Intelligence for your organization, discussing investment opportunities, or interested in joining our team, we’d love to start the conversation.
            </p>
          </div>
          <figure className="hero-visual">
            <img src="/media/contact-connections.jpg" alt="" />
          </figure>
        </div>
      </section>

      <section className="section">
        <div className="shell panel conversation">
          <div className="conversation-art">
            <img src="/media/blue-conversation-icon.png" alt="Two people in conversation" />
          </div>
          <div>
            <h2>Conversations, not sales pitches.</h2>
            <p>
              Whether you’re exploring Execution Intelligence for your organization, evaluating the platform, or discussing strategic opportunities, every conversation starts with understanding your goals.
            </p>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell form-grid">
          <ContactForm />

          <aside className="panel">
            <p className="eyebrow">Talk with us</p>
            <div className="info-row">
              <span className="info-ico" aria-hidden="true">
                <svg viewBox="0 0 48 48">
                  <rect x="12" y="15" width="24" height="18" rx="2" />
                  <path d="m13 17 11 9 11-9" />
                </svg>
              </span>
              <div>
                <h3>Product & General Inquiries</h3>
                <a href="mailto:hello@gaussiq.com">hello@gaussiq.com</a>
              </div>
            </div>
            <div className="info-row">
              <span className="info-ico" aria-hidden="true">
                <svg viewBox="0 0 48 48">
                  <path d="M13 33V23h5v10M22 33V16h5v17M31 33V10h5v23" />
                </svg>
              </span>
              <div>
                <h3>Investor Relations</h3>
                <a href="mailto:investors@gaussiq.com">investors@gaussiq.com</a>
              </div>
            </div>
            <div className="info-row">
              <span className="info-ico" aria-hidden="true">
                <svg viewBox="0 0 48 48">
                  <circle cx="18" cy="19" r="5" />
                  <circle cx="31" cy="21" r="4" />
                  <path d="M9 35c0-6 4-10 9-10s9 4 9 10M26 35c0-4 3-7 7-7s7 3 7 7" />
                </svg>
              </span>
              <div>
                <h3>Careers</h3>
                <a href="mailto:careers@gaussiq.com">careers@gaussiq.com</a>
                <p>or use the form</p>
              </div>
            </div>
            <div className="info-row">
              <span className="info-ico" aria-hidden="true">
                <svg viewBox="0 0 48 48">
                  <path d="M24 36s10-9 10-17a10 10 0 1 0-20 0c0 8 10 17 10 17Z" />
                  <circle cx="24" cy="19" r="3" />
                </svg>
              </span>
              <div>
                <h3>Headquarters</h3>
                <p>
                  Scottsdale, Arizona
                  <br />
                  Serving enterprise organizations globally.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell card-grid two">
          <article className="panel with-icon">
            <DarkIcon src="/media/glowing-neon-idea-collaboration-icon.png" alt="Conversation and strategy" />
            <div>
              <h2>Why organizations contact us</h2>
              <ul className="checks">
                <li>Learn how Execution Intelligence applies to your environment.</li>
                <li>Understand expected business outcomes.</li>
                <li>Discuss your support operation with our leadership team.</li>
              </ul>
            </div>
          </article>
          <article className="panel with-icon">
            <DarkIcon src="/media/blue-neon-padlock-icon.png" alt="Security and trust" />
            <div>
              <h2>
                Built on trust.
                <br />
                Designed for partnership.
              </h2>
              <p>
                Whether you’re sharing operational challenges, product feedback, or investment questions, your conversations with GaussIQ remain confidential.
              </p>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
