"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  { href: "/about", label: "About" },
  { href: "/careers", label: "Careers" },
  { href: "/early-adoption", label: "Early Adoption" },
  { href: "/investors", label: "Investors" },
];

const PRODUCT = [
  { href: "/product", title: "Overview", text: "Cases, knowledge, skills, people, and outcomes." },
  { href: "/product#response-plans", title: "Response plans", text: "An evidence-backed path before work begins." },
  { href: "/product#insights", title: "Execution insights", text: "What to change first, and why." },
  { href: "/product#skills", title: "Skills intelligence", text: "Demonstrated skill, proficiency, and recency." },
  { href: "/launch", title: "Release 1.0", text: "Now generally available." },
  { href: "/early-adoption", title: "Early adoption", text: "One priority, measured on your data." },
];

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [path]);

  return (
    <header className="bar" onMouseLeave={() => setOpen(false)}>
      <div className="shell bar-row">
        <Link href="/" className="logo-plate" aria-label="GaussIQ home">
          <img src="/brand/GaussIQ-Logo-Sep-2026.png" alt="GaussIQ" />
        </Link>
        <nav className="nav" aria-label="Primary">
          <div className={`nav-item${open ? " open" : ""}`} onMouseEnter={() => setOpen(true)}>
            <button className="nav-link" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
              Product
            </button>
          </div>
          {LINKS.map((item) => (
            <Link key={item.href} className="nav-link" href={item.href} aria-current={path === item.href ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="bar-right">
          <Link className="contact-stack" href="/contact">
            <strong>Contact</strong>
            <span>hello@gaussiq.com</span>
          </Link>
          <Link className="pill-green" href="/contact?topic=demo">Request a demo</Link>
        </div>
        <button className="burger" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
          {menu ? "Close" : "Menu"}
        </button>
      </div>
      {open ? (
        <div className="mega">
          <div className="shell mega-grid">
            {PRODUCT.map((item) => (
              <Link key={item.href} href={item.href}>
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
      <div className={`drawer${menu ? " open" : ""}`}>
        <div className="shell">
          <Link href="/product">Product</Link>
          {PRODUCT.map((item) => (
            <Link key={item.title} href={item.href}>{item.title}</Link>
          ))}
          {LINKS.map((item) => (
            <Link key={item.href} href={item.href}>{item.label}</Link>
          ))}
          <Link href="/contact">Contact</Link>
          <Link className="pill-green" href="/contact?topic=demo">Request a demo</Link>
        </div>
      </div>
    </header>
  );
}
