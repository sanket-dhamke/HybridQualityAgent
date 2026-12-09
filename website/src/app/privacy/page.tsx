import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | GaussIQ",
  description: "GaussIQ Privacy Policy",
};

const TOC = [
  ["#scope", "1. Scope"],
  ["#collect", "2. Information we collect"],
  ["#use", "3. How we use information"],
  ["#cookies", "4. Cookies and analytics"],
  ["#customer-data", "5. Customer and design partner data"],
  ["#share", "6. How we disclose information"],
  ["#security", "7. Security and retention"],
  ["#rights", "8. Privacy choices and rights"],
  ["#international", "9. International transfers"],
  ["#children", "10. Children"],
  ["#changes", "11. Changes"],
  ["#contact", "12. Contact us"],
];

export default function PrivacyPage() {
  return (
    <main id="main">
      <section className="page-hero hero-wash">
        <div className="shell hero-grid">
          <div>
            <p className="eyebrow">Privacy Policy</p>
            <h1>How GaussIQ handles privacy and personal information.</h1>
            <p className="lead">
              This Privacy Policy explains how GaussIQ collects, uses, discloses, and protects personal information when you visit our website, contact us, apply for roles, engage with us as a design partner, or otherwise interact with GaussIQ.
            </p>
            <p className="updated">Last updated: May 6, 2026</p>
          </div>
          <figure className="hero-visual">
            <img src="/media/privacy-wave.png" alt="" />
          </figure>
        </div>
      </section>
      <div className="shell legal-layout">
        <aside className="toc" aria-label="Privacy policy sections">
          {TOC.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </aside>
        <article className="policy panel">
          <section id="scope">
            <h2>1. Scope of this Privacy Policy</h2>
            <p>
              This Privacy Policy applies to personal information that GaussIQ Inc. and its affiliates (&quot;GaussIQ,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) collect through our website, forms, communications, recruiting activities, investor or design partner outreach, events, and other interactions that link to this Privacy Policy.
            </p>
            <p>
              This Privacy Policy does not replace the terms of any customer, design partner, nondisclosure, data processing, or similar agreement. Where GaussIQ processes enterprise customer data on behalf of a customer or design partner, that data is governed by the applicable agreement with that organization.
            </p>
          </section>
          <section id="collect">
            <h2>2. Personal information we collect</h2>
            <h3>Information you provide to us</h3>
            <p>
              We may collect personal information you choose to provide, such as your name, business email address, phone number, company, role, message content, investor or partner inquiry details, meeting preferences, resume or recruiting information, and any other information you submit through our website or communications with us.
            </p>
            <h3>Information collected automatically</h3>
            <p>
              When you visit our website, we may collect limited technical and usage information such as IP address, browser type, device information, referring pages, pages visited, approximate location derived from IP address, and interaction data. We use this information to operate, secure, improve, and understand use of our website.
            </p>
            <h3>Information from third parties</h3>
            <p>
              We may receive information from business contacts, investors, advisors, service providers, event organizers, recruiting platforms, public sources, or partners when they introduce you to us, help us evaluate opportunities, support recruiting, or otherwise assist our business operations.
            </p>
          </section>
          <section id="use">
            <h2>3. How we use personal information</h2>
            <p>We use personal information for business and operational purposes, including to:</p>
            <ul>
              <li>respond to inquiries and communicate with you;</li>
              <li>evaluate design partner, customer, investor, and strategic opportunities;</li>
              <li>schedule meetings, provide information, and manage business relationships;</li>
              <li>operate, secure, troubleshoot, and improve our website and services;</li>
              <li>evaluate candidates and manage recruiting processes;</li>
              <li>send updates or marketing communications where permitted by law;</li>
              <li>protect GaussIQ, our users, customers, partners, and others;</li>
              <li>comply with legal obligations and enforce agreements.</li>
            </ul>
          </section>
          <section id="cookies">
            <h2>4. Cookies, analytics, and similar technologies</h2>
            <p>
              We may use cookies, pixels, log files, and similar technologies to operate our website, remember preferences, understand website performance, improve user experience, and measure engagement. You can control cookies through your browser settings. If you disable cookies, some parts of the website may not function properly.
            </p>
            <p>
              If we implement third-party analytics, advertising, or session measurement tools, those tools may collect information subject to their own terms and privacy practices. We will update this Privacy Policy as our use of such technologies evolves.
            </p>
          </section>
          <section id="customer-data">
            <h2>5. Customer and design partner data</h2>
            <p>
              GaussIQ is developing an execution intelligence layer for enterprise support. In design partner or customer engagements, we may receive access to support workflows, case metadata, knowledge signals, role or skill information, operational metrics, or related enterprise data as authorized by the customer or design partner.
            </p>
            <p>
              Unless otherwise agreed in writing, GaussIQ uses customer or design partner data only for the purpose of providing, validating, improving, securing, or supporting the relevant engagement. We do not sell customer data. We do not use customer content to train public foundation models unless expressly authorized by the customer in writing.
            </p>
            <p>
              Specific access controls, retention periods, data export rules, sandbox constraints, production boundaries, audit requirements, and deletion obligations should be defined in the applicable customer or design partner agreement.
            </p>
          </section>
          <section id="share">
            <h2>6. How we disclose personal information</h2>
            <p>We may disclose personal information to:</p>
            <ul>
              <li>service providers that support hosting, security, analytics, email, CRM, collaboration, recruiting, payment, legal, accounting, and business operations;</li>
              <li>professional advisors, including lawyers, accountants, auditors, bankers, and insurers;</li>
              <li>business partners or referral sources where appropriate for a requested introduction, evaluation, or engagement;</li>
              <li>law enforcement, regulators, courts, or other parties when required by law or to protect rights, safety, or security;</li>
              <li>successors or participants in a merger, acquisition, financing, reorganization, sale of assets, or similar corporate transaction.</li>
            </ul>
          </section>
          <section id="security">
            <h2>7. Security and retention</h2>
            <p>
              We use reasonable administrative, technical, and organizational safeguards designed to protect personal information. No method of transmission or storage is completely secure, and we cannot guarantee absolute security.
            </p>
            <p>
              We retain personal information for as long as reasonably necessary for the purposes described in this Privacy Policy, including to provide services, maintain business records, comply with legal obligations, resolve disputes, enforce agreements, and support legitimate business operations.
            </p>
          </section>
          <section id="rights">
            <h2>8. Your privacy choices and rights</h2>
            <p>
              You may request access to, correction of, or deletion of personal information you have provided to us by contacting us using the information below. We may need to verify your identity before processing your request.
            </p>
          </section>
          <section id="international">
            <h2>9. International transfers</h2>
            <p>
              GaussIQ is based in the United States and may process information in the United States and other countries where we or our service providers operate. These countries may have data protection laws that differ from those in your location. Where required, we use appropriate safeguards for cross-border transfers.
            </p>
          </section>
          <section id="children">
            <h2>10. Children&apos;s privacy</h2>
            <p>
              Our website and services are intended for business users and are not directed to children. We do not knowingly collect personal information from children under 13, or under a higher age where required by applicable law.
            </p>
          </section>
          <section id="changes">
            <h2>11. Changes to this Privacy Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. If we make material changes, we will update the &quot;Last updated&quot; date and may provide additional notice where required by law.
            </p>
          </section>
          <section id="contact">
            <h2>12. Contact us</h2>
            <p>If you have questions about this Privacy Policy or want to exercise a privacy right, contact us at:</p>
            <div className="contact-card">
              <strong>GaussIQ Inc.</strong>
              <br />
              Scottsdale, Arizona, USA
              <br />
              <a href="mailto:hello@gaussiq.com">hello@gaussiq.com</a>
            </div>
          </section>
        </article>
      </div>
    </main>
  );
}
