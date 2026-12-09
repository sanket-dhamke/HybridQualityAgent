"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type LinkItem = { href: string; title: string; text: string };
type NavItem = { label: string; href: string; blurb: string; links: LinkItem[] };

const NAV: NavItem[] = [
  {
    label: "About",
    href: "/about",
    blurb: "We have lived the problem. GaussIQ closes the execution gap.",
    links: [
      { href: "/about", title: "Why we exist", text: "Tools improved. Execution still breaks." },
      { href: "/about#mission", title: "Mission", text: "The intelligence layer enterprise support is missing." },
      { href: "/about#story", title: "Founding story", text: "Put what support has learned to work before the next decision." },
      { href: "/about#team", title: "Team", text: "Operators, builders, and problem solvers." },
    ],
  },
  {
    label: "Product",
    href: "/product",
    blurb: "Turn every support case into a better execution decision.",
    links: [
      { href: "/product", title: "Overview", text: "Cases, knowledge, skills, people, and outcomes." },
      { href: "/product#response-plans", title: "Response plans", text: "An evidence-backed path before work begins." },
      { href: "/product#insights", title: "Execution insights", text: "What leaders can change, and why." },
      { href: "/product#skills", title: "Skills intelligence", text: "A living map of demonstrated capability." },
      { href: "/launch", title: "Release 1.0", text: "Now generally available." },
    ],
  },
  {
    label: "Careers",
    href: "/careers",
    blurb: "Help build the execution intelligence layer enterprise support is missing.",
    links: [
      { href: "/careers", title: "Why GaussIQ", text: "Execution is the bottleneck. We are closing it." },
      { href: "/careers#roles", title: "Who we look for", text: "AI/ML, platform, and product and data." },
      { href: "/careers/open-positions", title: "Open positions", text: "No roles are listed right now." },
    ],
  },
  {
    label: "Contact",
    href: "/contact",
    blurb: "You will hear directly from a member of the leadership team.",
    links: [
      { href: "/contact?topic=demo", title: "Product and general", text: "hello@gaussiq.com" },
      { href: "/contact?topic=investor", title: "Investor relations", text: "investors@gaussiq.com" },
      { href: "/contact?topic=careers", title: "Careers", text: "careers@gaussiq.com" },
      { href: "/contact#hq", title: "Headquarters", text: "Scottsdale, Arizona." },
    ],
  },
  {
    label: "Early Adoption",
    href: "/early-adoption",
    blurb: "A focused production engagement measured on your own data.",
    links: [
      { href: "/early-adoption", title: "Program overview", text: "Start with one operational priority." },
      { href: "/early-adoption#program", title: "How it runs", text: "Align, deploy, prove, expand." },
      { href: "/early-adoption#fit", title: "Is it a fit", text: "Scale, a clear priority, and an executive sponsor." },
    ],
  },
  {
    label: "Investors",
    href: "/investors",
    blurb: "The missing intelligence layer for enterprise support.",
    links: [
      { href: "/investors", title: "Highlights", text: "Category, validation, and early traction." },
      { href: "/investors#traction", title: "Early traction", text: "Design partner, prospects, and pipeline." },
      { href: "/investors#impact", title: "Illustrative ranges", text: "Published ranges. Results vary." },
      { href: "mailto:investors@gaussiq.com?subject=Request%20Investor%20Brief", title: "Request a brief", text: "investors@gaussiq.com" },
    ],
  },
];

function active(path: string, href: string) {
  if (href === "/product" && path === "/launch") return true;
  return path === href || path.startsWith(`${href}/`);
}

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const current = NAV.find((item) => item.label === open);

  useEffect(() => {
    setOpen(null);
    setMobile(false);
  }, [path]);

  return (
    <header className="site-header" onMouseLeave={() => setOpen(null)}>
      <div className="shell header-bar">
        <Link href="/" className="logo-plate" aria-label="GaussIQ home">
          <img src="/brand/GaussIQ-Logo-Sep-2026.png" alt="GaussIQ" />
        </Link>
        <nav className="desktop-nav" aria-label="Primary">
          {NAV.map((item) => (
            <div
              key={item.label}
              className={`nav-item${open === item.label ? " open" : ""}`}
              onMouseEnter={() => {
                if (window.matchMedia("(min-width: 981px)").matches) setOpen(item.label);
              }}
            >
              <Link href={item.href} aria-current={active(path, item.href) ? "page" : undefined}>
                {item.label}
              </Link>
              <button
                className="chevron"
                aria-expanded={open === item.label}
                aria-label={`${item.label} menu`}
                onClick={() => setOpen(open === item.label ? null : item.label)}
              >
                <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true">
                  <path d="M1 1.5 L6 6.5 L11 1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </button>
            </div>
          ))}
        </nav>
        <Link className="btn btn-primary header-cta" href="/contact?topic=demo">Request a demo</Link>
        <button className="menu-toggle" aria-expanded={mobile} onClick={() => setMobile((value) => !value)}>
          {mobile ? "Close" : "Menu"}
        </button>
      </div>
      {current ? (
        <div className="mega">
          <div className="shell mega-grid">
            <div className="mega-feature">
              <p className="eyebrow">{current.label}</p>
              <p>{current.blurb}</p>
              <Link className="btn btn-primary" href={current.href} style={{ marginTop: 16 }}>
                Open {current.label}
              </Link>
            </div>
            <div className="mega-links">
              {current.links.map((link) =>
                link.href.startsWith("mailto:") ? (
                  <a key={link.href} href={link.href}>
                    <strong>{link.title}</strong>
                    <span>{link.text}</span>
                  </a>
                ) : (
                  <Link key={link.href} href={link.href}>
                    <strong>{link.title}</strong>
                    <span>{link.text}</span>
                  </Link>
                ),
              )}
            </div>
          </div>
        </div>
      ) : null}
      <div className={`mobile-panel${mobile ? " open" : ""}`}>
        <div className="shell">
          {NAV.map((item) => (
            <div key={item.label}>
              <Link href={item.href}>{item.label}</Link>
              <div className="sub">
                {item.links.map((link) =>
                  link.href.startsWith("mailto:") ? (
                    <a key={link.href} href={link.href}>{link.title}</a>
                  ) : (
                    <Link key={link.href} href={link.href}>{link.title}</Link>
                  ),
                )}
              </div>
            </div>
          ))}
          <Link className="btn btn-primary" href="/contact?topic=demo">Request a demo</Link>
        </div>
      </div>
    </header>
  );
}
