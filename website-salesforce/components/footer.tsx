import Link from "next/link";

export function Footer() {
  return (
    <footer className="foot">
      <div className="shell foot-grid">
        <div>
          <img className="foot-logo" src="/brand/GaussIQ-Logo-Sep-2026.png" alt="GaussIQ" />
          <p className="tagline">Execution intelligence for enterprise support teams.</p>
          <a href="https://www.linkedin.com/company/gaussiq/">LinkedIn</a>
          <a href="mailto:hello@gaussiq.com">hello@gaussiq.com</a>
        </div>
        <div>
          <h2>Product</h2>
          <Link href="/product">Overview</Link>
          <Link href="/product#response-plans">Response plans</Link>
          <Link href="/product#skills">Skills intelligence</Link>
          <Link href="/launch">Release 1.0</Link>
        </div>
        <div>
          <h2>Company</h2>
          <Link href="/about">About</Link>
          <Link href="/careers">Careers</Link>
          <Link href="/careers/open-positions">Open positions</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div>
          <h2>Early adoption</h2>
          <Link href="/early-adoption">Program</Link>
          <Link href="/early-adoption#program">How it runs</Link>
          <Link href="/early-adoption#fit">Who it fits</Link>
        </div>
        <div>
          <h2>Investors</h2>
          <Link href="/investors">Overview</Link>
          <Link href="/investors#traction">Traction</Link>
          <a href="mailto:investors@gaussiq.com">Investor inquiries</a>
        </div>
      </div>
      <div className="shell legalbar">
        <span>© 2026 GaussIQ. All rights reserved.</span>
        <span>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Use</Link>
        </span>
      </div>
    </footer>
  );
}
