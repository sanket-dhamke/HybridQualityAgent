"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Item = { href: string; title: string; text: string };
type Group = { label: string; href: string; blurb: string; links: Item[] };

const NAV: Group[] = [
  {
    label: "Product",
    href: "/product",
    blurb: "Turn every support case into a better execution decision.",
    links: [
      { href: "/product", title: "Overview", text: "Cases, knowledge, skills, people, and outcomes." },
      { href: "/product#response-plans", title: "Response plans", text: "An evidence-backed path before work begins." },
      { href: "/product#insights", title: "Execution insights", text: "What leaders can change, and why." },
      { href: "/product#skills", title: "Skills intelligence", text: "Demonstrated skills, proficiency, and recency." },
      { href: "/launch", title: "Release 1.0", text: "Now generally available." },
    ],
  },
  {
    label: "About",
    href: "/about",
    blurb: "We have lived the problem. GaussIQ closes the execution gap.",
    links: [
      { href: "/about", title: "Why we exist", text: "Tools improved. Execution still breaks." },
      { href: "/about#mission", title: "Mission", text: "The intelligence layer enterprise support is missing." },
      { href: "/about#story", title: "Founding story", text: "Unlock the intelligence already inside support." },
      { href: "/about#team", title: "Team", text: "Operators, builders, and problem solvers." },
    ],
  },
  {
    label: "Careers",
    href: "/careers",
    blurb: "Help build the execution intelligence layer enterprise support is missing.",
    links: [
      { href: "/careers", title: "Why GaussIQ", text: "Execution is the bottleneck." },
      { href: "/careers#roles", title: "Who we look for", text: "AI/ML, platform, and product and data." },
      { href: "/careers/open-positions", title: "Open positions", text: "No roles are listed right now." },
    ],
  },
  {
    label: "Early Adoption",
    href: "/early-adoption",
    blurb: "One operational priority, measured on your own data.",
    links: [
      { href: "/early-adoption", title: "Program", text: "Production, not a slide pilot." },
      { href: "/early-adoption#program", title: "How it runs", text: "Align, deploy, prove, expand." },
      { href: "/early-adoption#fit", title: "Who it fits", text: "Scale, a clear priority, and a sponsor." },
    ],
  },
  {
    label: "Investors",
    href: "/investors",
    blurb: "The missing intelligence layer for enterprise support.",
    links: [
      { href: "/investors", title: "Highlights", text: "Category, validation, and traction." },
      { href: "/investors#traction", title: "Early traction", text: "Design partner, prospects, and pipeline." },
      { href: "/investors#impact", title: "Illustrative ranges", text: "Published ranges. Results vary." },
      { href: "mailto:investors@gaussiq.com?subject=Request%20Investor%20Brief", title: "Request a brief", text: "investors@gaussiq.com" },
    ],
  },
];

function current(path: string, href: string) {
  if (href === "/product" && (path === "/launch" || path.startsWith("/product"))) return true;
  if (href === "/careers" && path.startsWith("/careers")) return true;
  return path === href;
}

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const group = NAV.find((item) => item.label === open);

  useEffect(() => {
    setOpen(null);
    setMobile(false);
  }, [path]);

  return (
    <header className="topbar" onMouseLeave={() => setOpen(null)}>
      <div className="shell topbar-row">
        <Link href="/" className="logo-plate" aria-label="GaussIQ home">
          <img src="/brand/GaussIQ-Logo-Sep-2026.png" alt="GaussIQ" />
        </Link>
        <nav className="menu" aria-label="Primary">
          {NAV.map((item) => (
            <div
              key={item.label}
              className={`menu-item${open === item.label ? " open" : ""}`}
              onMouseEnter={() => {
                if (window.matchMedia("(min-width: 981px)").matches) setOpen(item.label);
              }}
            >
              <Link href={item.href} aria-current={current(path, item.href) ? "page" : undefined}>
                {item.label}
              </Link>
              <button
                className="chev"
                aria-expanded={open === item.label}
                aria-label={`${item.label} menu`}
                onClick={() => setOpen(open === item.label ? null : item.label)}
              >
                <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true">
                  <path d="M1 1.5 L6 6.5 L11 1.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
                </svg>
              </button>
            </div>
          ))}
        </nav>
        <div className="top-actions">
          <Link className="text-link" href="/contact">Contact</Link>
          <Link className="pill" href="/contact?topic=demo">Request a demo</Link>
        </div>
        <button className="burger" aria-expanded={mobile} onClick={() => setMobile((v) => !v)}>
          {mobile ? "Close" : "Menu"}
        </button>
      </div>
      {group ? (
        <div className="mega">
          <div className="shell mega-grid">
            <div className="mega-feature">
              <strong>{group.label}</strong>
              <p>{group.blurb}</p>
              <Link className="pill" href={group.href} style={{ marginTop: 16 }}>
                View {group.label}
              </Link>
            </div>
            <div>
              {group.links.slice(0, Math.ceil(group.links.length / 2)).map((link) => (
                <MegaLink key={link.href + link.title} link={link} />
              ))}
            </div>
            <div>
              {group.links.slice(Math.ceil(group.links.length / 2)).map((link) => (
                <MegaLink key={link.href + link.title} link={link} />
              ))}
            </div>
          </div>
        </div>
      ) : null}
      <div className={`drawer${mobile ? " open" : ""}`}>
        <div className="shell">
          {NAV.map((item) => (
            <div key={item.label}>
              <Link href={item.href}>{item.label}</Link>
              <div className="sub">
                {item.links.map((link) =>
                  link.href.startsWith("mailto:") ? (
                    <a key={link.title} href={link.href}>{link.title}</a>
                  ) : (
                    <Link key={link.title} href={link.href}>{link.title}</Link>
                  ),
                )}
              </div>
            </div>
          ))}
          <Link href="/contact">Contact</Link>
          <Link className="pill" href="/contact?topic=demo">Request a demo</Link>
        </div>
      </div>
    </header>
  );
}

function MegaLink({ link }: { link: Item }) {
  const inner = (
    <>
      <strong>{link.title}</strong>
      <span>{link.text}</span>
    </>
  );
  if (link.href.startsWith("mailto:")) {
    return <a className="block" href={link.href}>{inner}</a>;
  }
  return <Link className="block" href={link.href}>{inner}</Link>;
}
