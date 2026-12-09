import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div className="footer-brand">
          <img src="/brand/GaussIQ-Logo.png" alt="GaussIQ logo" />
          <p>
            <strong>Execution intelligence for enterprise support teams.</strong>
          </p>
        </div>
        <nav aria-label="Company">
          <h4>Company</h4>
          <Link href="/about">About</Link>
          <Link href="/careers">Careers</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <nav aria-label="Early Adoption">
          <h4>Early Adoption</h4>
          <Link href="/early-adoption#program">Program Overview</Link>
        </nav>
        <div>
          <h4>For Investors</h4>
          <a href="mailto:investors@gaussiq.com">Investor Inquiries</a>
          <div className="socials">
            <a href="https://www.linkedin.com/company/gaussiq/" aria-label="GaussIQ on LinkedIn">
              <img src="/icons/linkedin.svg" alt="" />
            </a>
            <a href="mailto:hello@gaussiq.com" aria-label="Email GaussIQ">
              <img src="/icons/mail.svg" alt="" />
            </a>
          </div>
        </div>
      </div>
      <div className="shell legal">
        <span>© 2026 GaussIQ. All rights reserved.</span>
        <nav aria-label="Legal">
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Use</Link>
        </nav>
      </div>
    </footer>
  );
}
