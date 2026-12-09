import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of Use" };

const SECTIONS: { id: string; heading: string; blocks: string[] }[] = [
  {
    id: "acceptance",
    heading: "1. Acceptance of these Terms",
    blocks: [
      "These Terms of Use govern your access to and use of the GaussIQ website, content, forms, pages, communications, and other online resources that link to these Terms (the “Site”). The Site is operated by GaussIQ Inc.",
      "By accessing or using the Site, you agree to these Terms. If you use the Site on behalf of an organization, you represent that you have authority to bind that entity.",
    ],
  },
  {
    id: "scope",
    heading: "2. Scope and related agreements",
    blocks: [
      "These Terms apply to public website use. They do not replace a signed agreement with a customer, design partner, investor, vendor, employee, contractor, or other counterparty.",
      "If a written agreement conflicts with these Terms, that agreement controls.",
    ],
  },
  {
    id: "use",
    heading: "3. Use of the Site",
    blocks: [
      "You may use the Site for lawful business purposes, including learning about GaussIQ, contacting us, exploring design partner or investment opportunities, applying for roles, and reviewing public materials.",
      "You may not use the Site in a way that interferes with its operation, compromises security, violates rights, or causes harm.",
    ],
  },
  {
    id: "accounts",
    heading: "4. Accounts, credentials, and authorized access",
    blocks: [
      "The public Site may not require an account. If GaussIQ provides access to a portal, sandbox, demo, private workspace, or other restricted resource, you must keep credentials confidential, use access only as authorized, and promptly notify us of suspected unauthorized access.",
      "You are responsible for activity through credentials issued to you or your organization, except to the extent caused by GaussIQ’s failure to maintain reasonable security measures.",
    ],
  },
  {
    id: "restrictions",
    heading: "5. Restrictions",
    blocks: [
      "Do not use the Site for unlawful, harmful, deceptive, infringing, or abusive purposes; scrape or harvest content except as permitted for standard search indexing; probe or bypass security; reverse engineer non-public methods; interfere with the Site; misrepresent your identity or affiliation; remove proprietary notices; imply endorsement; upload malware; or violate applicable law.",
    ],
  },
  {
    id: "ai",
    heading: "6. AI-enabled features and outputs",
    blocks: [
      "AI-enabled features, prototypes, demos, recommendations, or analyses may be experimental, probabilistic, and dependent on the data provided. Unless otherwise agreed in writing, outputs are for evaluation, information, and decision support. You are responsible for reviewing them and applying human judgment.",
      "Do not use outputs as the sole basis for legal, financial, medical, employment, safety, or similarly sensitive determinations unless a separate written agreement expressly permits that use and appropriate review controls are in place.",
    ],
  },
  {
    id: "privacy",
    heading: "7. Privacy and data",
    blocks: [
      "Our Privacy Policy explains how we collect, use, disclose, and protect personal information. Customer data, design partner data, confidential information, and enterprise support data are governed by the applicable written agreement, not solely by these public Terms.",
    ],
  },
  {
    id: "ownership",
    heading: "8. Ownership and intellectual property",
    blocks: [
      "The Site and its content are owned by GaussIQ, licensed to GaussIQ, or used with permission, and are protected by intellectual property laws. GaussIQ grants a limited, non-exclusive, non-transferable, revocable right to access the Site for lawful business purposes. All other rights are reserved.",
    ],
  },
  {
    id: "feedback",
    heading: "9. Feedback",
    blocks: [
      "If you provide feedback about GaussIQ, you grant GaussIQ a perpetual, irrevocable, worldwide, royalty-free right to use that feedback without restriction or compensation. Do not provide feedback you consider confidential unless a written confidentiality agreement covers it.",
    ],
  },
  {
    id: "third",
    heading: "10. Third-party services and links",
    blocks: [
      "The Site may link to third-party websites or tools. GaussIQ does not control and is not responsible for third-party content, security, or privacy practices.",
    ],
  },
  {
    id: "beta",
    heading: "11. Evaluations, pilots, proofs of value, and beta offerings",
    blocks: [
      "Demos, prototypes, design partner access, pilots, sandboxes, proofs of value, and alpha or beta features are for evaluation unless otherwise agreed in writing. They may change, be discontinued, contain errors, and may not be suitable for production. Access to non-public environments is subject to a separate written agreement.",
    ],
  },
  {
    id: "payment",
    heading: "12. Paid services, subscriptions, and commercial terms",
    blocks: [
      "Public website access is currently provided without charge. Fees and commercial terms for paid services will be set out in a separate written agreement or order form.",
    ],
  },
  {
    id: "disclaimers",
    heading: "13. Disclaimers",
    blocks: [
      "THE SITE AND ANY PUBLICLY AVAILABLE CONTENT ARE PROVIDED “AS IS” AND “AS AVAILABLE” WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, STATUTORY, OR OTHERWISE. TO THE MAXIMUM EXTENT PERMITTED BY LAW, GAUSSIQ DISCLAIMS ALL WARRANTIES, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, NON-INFRINGEMENT, ACCURACY, AVAILABILITY, SECURITY, AND RELIABILITY.",
      "GaussIQ does not warrant that the Site will be uninterrupted, error-free, secure, or free from harmful components, or that content will be accurate, complete, or current.",
    ],
  },
  {
    id: "liability",
    heading: "14. Limitation of liability",
    blocks: [
      "TO THE MAXIMUM EXTENT PERMITTED BY LAW, GAUSSIQ AND ITS AFFILIATES, OFFICERS, DIRECTORS, EMPLOYEES, AGENTS, SERVICE PROVIDERS, AND LICENSORS WILL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, EXEMPLARY, OR PUNITIVE DAMAGES, OR FOR ANY LOSS OF PROFITS, REVENUE, BUSINESS, GOODWILL, DATA, OR USE, ARISING OUT OF OR RELATED TO THE SITE OR THESE TERMS.",
      "TO THE MAXIMUM EXTENT PERMITTED BY LAW, GAUSSIQ’S TOTAL LIABILITY ARISING OUT OF OR RELATED TO THE SITE OR THESE TERMS WILL NOT EXCEED ONE HUNDRED U.S. DOLLARS (US $100) OR THE AMOUNT YOU PAID GAUSSIQ FOR USE OF THE SITE IN THE TWELVE MONTHS BEFORE THE CLAIM, WHICHEVER IS GREATER.",
    ],
  },
  {
    id: "indemnity",
    heading: "15. Indemnity",
    blocks: [
      "You agree to defend, indemnify, and hold harmless GaussIQ and its affiliates, officers, directors, employees, agents, service providers, and licensors from claims, losses, liabilities, damages, costs, and expenses, including reasonable attorneys’ fees, arising from your use of the Site, violation of these Terms, violation of law, or infringement of third-party rights.",
    ],
  },
  {
    id: "termination",
    heading: "16. Suspension and termination",
    blocks: [
      "GaussIQ may suspend or terminate access to the Site or any non-public resource if we believe your use violates these Terms, creates risk, or may cause harm. You may stop using the Site at any time. Sections that should survive termination will survive, including ownership, restrictions, feedback, disclaimers, liability, indemnity, and governing law.",
    ],
  },
  {
    id: "law",
    heading: "17. Governing law and venue",
    blocks: [
      "Unless a separate written agreement states otherwise, these Terms are governed by the laws of the State of Delaware and applicable U.S. federal law, without regard to conflict-of-law principles. Disputes will be brought exclusively in the state or federal courts located in New Castle County, Delaware, unless applicable law requires otherwise.",
    ],
  },
  {
    id: "changes",
    heading: "18. Changes to these Terms",
    blocks: [
      "We may update these Terms from time to time. If we make material changes, we will update the “Last updated” date and may provide additional notice. Continued use after changes take effect means you accept the updated Terms.",
    ],
  },
  {
    id: "contact",
    heading: "19. Contact us",
    blocks: [
      "GaussIQ Inc., Scottsdale, Arizona, USA.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="legal">
      <div className="shell">
        <h1>Terms of Use</h1>
        <p className="updated">Last updated: May 6, 2026.</p>
        <div className="legal-layout">
          <nav aria-label="Terms sections">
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
                    <a href="mailto:legal@gaussiq.com">legal@gaussiq.com</a>
                    {" · "}
                    <a href="mailto:hello@gaussiq.com">hello@gaussiq.com</a>
                  </p>
                ) : null}
                {section.id === "privacy" ? (
                  <p style={{ marginTop: 8 }}><a href="/privacy">Privacy Policy</a></p>
                ) : null}
              </section>
            ))}
          </article>
        </div>
      </div>
    </div>
  );
}
