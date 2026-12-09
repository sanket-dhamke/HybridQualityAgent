import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

const SECTIONS: { id: string; heading: string; blocks: string[] }[] = [
  {
    id: "scope",
    heading: "1. Scope of this Privacy Policy",
    blocks: [
      "This Privacy Policy applies to personal information that GaussIQ Inc. and its affiliates (“GaussIQ,” “we,” “us,” or “our”) collect through our website, forms, communications, recruiting activities, investor or design partner outreach, events, and other interactions that link to this Privacy Policy.",
      "This Privacy Policy does not replace the terms of any customer, design partner, nondisclosure, data processing, or similar agreement. Where GaussIQ processes enterprise customer data on behalf of a customer or design partner, that data is governed by the applicable agreement with that organization.",
    ],
  },
  {
    id: "collect",
    heading: "2. Personal information we collect",
    blocks: [
      "Information you provide. We may collect personal information you choose to provide, such as your name, business email address, phone number, company, role, message content, investor or partner inquiry details, meeting preferences, resume or recruiting information, and any other information you submit through our website or communications with us.",
      "Information collected automatically. When you visit our website, we may collect limited technical and usage information such as IP address, browser type, device information, referring pages, pages visited, approximate location derived from IP address, and interaction data. We use this information to operate, secure, improve, and understand use of our website.",
      "Information from third parties. We may receive information from business contacts, investors, advisors, service providers, event organizers, recruiting platforms, public sources, or partners when they introduce you to us, help us evaluate opportunities, support recruiting, or otherwise assist our business operations.",
    ],
  },
  {
    id: "use",
    heading: "3. How we use personal information",
    blocks: [
      "We use personal information to respond to inquiries; evaluate design partner, customer, investor, and strategic opportunities; schedule meetings and manage relationships; operate, secure, and improve our website and services; evaluate candidates; send updates where permitted by law; protect GaussIQ and others; and comply with legal obligations and enforce agreements.",
    ],
  },
  {
    id: "cookies",
    heading: "4. Cookies, analytics, and similar technologies",
    blocks: [
      "We may use cookies, pixels, log files, and similar technologies to operate our website, remember preferences, understand website performance, improve user experience, and measure engagement. You can control cookies through your browser settings. If you disable cookies, some parts of the website may not function properly.",
      "If we implement third-party analytics, advertising, or session measurement tools, those tools may collect information subject to their own terms and privacy practices. We will update this Privacy Policy as our use of such technologies evolves.",
    ],
  },
  {
    id: "customer",
    heading: "5. Customer and design partner data",
    blocks: [
      "In design partner or customer engagements, we may receive access to support workflows, case metadata, knowledge signals, role or skill information, operational metrics, or related enterprise data as authorized by the customer or design partner.",
      "Unless otherwise agreed in writing, GaussIQ uses customer or design partner data only to provide, validate, improve, secure, or support the relevant engagement. We do not sell customer data. We do not use customer content to train public foundation models unless expressly authorized by the customer in writing.",
      "Access controls, retention, export, sandbox constraints, production boundaries, audit requirements, and deletion obligations should be defined in the applicable agreement.",
    ],
  },
  {
    id: "disclose",
    heading: "6. How we disclose personal information",
    blocks: [
      "We may disclose personal information to service providers that support hosting, security, analytics, email, CRM, collaboration, recruiting, payment, legal, accounting, and business operations; professional advisors; business partners or referral sources where appropriate for a requested introduction or engagement; law enforcement, regulators, or courts when required by law or to protect rights, safety, or security; and successors or participants in a merger, acquisition, financing, reorganization, or sale of assets.",
    ],
  },
  {
    id: "security",
    heading: "7. Security and retention",
    blocks: [
      "We use reasonable administrative, technical, and organizational safeguards designed to protect personal information. No method of transmission or storage is completely secure, and we cannot guarantee absolute security.",
      "We retain personal information for as long as reasonably necessary for the purposes in this policy, including to provide services, maintain business records, comply with legal obligations, resolve disputes, enforce agreements, and support legitimate business operations.",
    ],
  },
  {
    id: "rights",
    heading: "8. Your privacy choices and rights",
    blocks: [
      "You may request access to, correction of, or deletion of personal information you have provided to us by contacting us. We may need to verify your identity before processing your request.",
    ],
  },
  {
    id: "transfers",
    heading: "9. International transfers",
    blocks: [
      "GaussIQ is based in the United States and may process information in the United States and other countries where we or our service providers operate. These countries may have data protection laws that differ from those in your location. Where required, we use appropriate safeguards for cross-border transfers.",
    ],
  },
  {
    id: "children",
    heading: "10. Children’s privacy",
    blocks: [
      "Our website and services are intended for business users and are not directed to children. We do not knowingly collect personal information from children under 13, or under a higher age where required by applicable law.",
    ],
  },
  {
    id: "changes",
    heading: "11. Changes to this Privacy Policy",
    blocks: [
      "We may update this Privacy Policy from time to time. If we make material changes, we will update the “Last updated” date and may provide additional notice where required by law.",
    ],
  },
  {
    id: "contact",
    heading: "12. Contact us",
    blocks: [
      "GaussIQ Inc., Scottsdale, Arizona, USA. privacy@gaussiq.com. You can also reach hello@gaussiq.com.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="legal">
      <div className="shell">
        <h1>Privacy Policy</h1>
        <p className="updated">Last updated: May 6, 2026. How GaussIQ handles privacy and personal information.</p>
        <div className="legal-layout">
          <nav aria-label="Privacy sections">
            {SECTIONS.map((section) => (
              <a key={section.id} href={`#${section.id}`}>{section.heading}</a>
            ))}
          </nav>
          <article>
            {SECTIONS.map((section) => (
              <section key={section.id} id={section.id}>
                <h2>{section.heading}</h2>
                {section.blocks.map((block) => (
                  <p key={block} style={{ marginTop: 8 }}>{block}</p>
                ))}
                {section.id === "contact" ? (
                  <p style={{ marginTop: 8 }}>
                    <a href="mailto:privacy@gaussiq.com">privacy@gaussiq.com</a>
                    {" · "}
                    <a href="mailto:hello@gaussiq.com">hello@gaussiq.com</a>
                  </p>
                ) : null}
              </section>
            ))}
          </article>
        </div>
      </div>
    </div>
  );
}
