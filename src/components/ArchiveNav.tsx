"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/Icon";

const links = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Experiments", href: "/#experiments" },
  { label: "Devlog", href: "/devlog" },
  { label: "Contact", href: "/#contact" },
];

export function ArchiveNav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <nav className="nav-frame page-gutter" aria-label="Main navigation">
        <Link href="/" className="wordmark" aria-label="Your product, home">
          <span className="wordmark-mark" aria-hidden="true"><Icon name="fish" /></span>
          <span>Your product<span className="wordmark-period">.</span></span>
        </Link>
        <button
          className="nav-toggle"
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="primary-links"
          onClick={() => setOpen((value) => !value)}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
        <ul id="primary-links" className={`nav-links${open ? " is-open" : ""}`}>
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>
            </li>
          ))}
        </ul>
        <span className="nav-index mono" aria-label="Portfolio archive">Archive <span>·</span> 2026</span>
      </nav>
    </header>
  );
}
