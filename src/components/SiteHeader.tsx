import React from "react";
import Link from "next/link";
import { SearchBar } from "./SearchBar";

type ActiveKey =
  | "work"
  | "library"
  | "signals"
  | "architecture"
  | "articles"
  | "research"
  | "projects"
  | "videos"
  | "about"
  | "independent-projects"
  | "radar"
  | "none";

interface SiteHeaderProps {
  active?: ActiveKey;
}

// Older pages still pass the old keys; fold them into the new sections.
const KEY_MAP: Record<string, string> = {
  projects: "work",
  "independent-projects": "work",
  architecture: "library",
  articles: "library",
  radar: "signals",
};

const NAV: { href: string; label: string; key: string }[] = [
  { href: "/work", label: "Work", key: "work" },
  { href: "/articles", label: "Library", key: "library" },
  { href: "/videos", label: "Videos", key: "videos" },
  { href: "/research", label: "Research", key: "research" },
  { href: "/radar", label: "Signals", key: "signals" },
  { href: "/about", label: "About", key: "about" },
];

export function SiteHeader({ active = "none" }: SiteHeaderProps) {
  const current = KEY_MAP[active] || active;

  return (
    <header
      style={{
        background: "rgba(247,245,240,.94)",
        backdropFilter: "saturate(140%) blur(8px)",
        WebkitBackdropFilter: "saturate(140%) blur(8px)",
        position: "sticky",
        top: 0,
        zIndex: 50,
        borderBottom: "1px solid var(--line)",
      }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .ed-nav-link {
          font-size: 14px;
          font-weight: 500;
          color: var(--body);
          padding: 4px 0;
          text-decoration: underline;
          text-decoration-color: transparent;
          text-decoration-thickness: 1px;
          text-underline-offset: 6px;
          transition: color .15s, text-decoration-color .15s;
          white-space: nowrap;
        }
        .ed-nav-link:hover { color: var(--ink); text-decoration-color: var(--link-line); }
        .ed-nav-link[aria-current="page"] { color: var(--ink); text-decoration-color: var(--ink); }
        .header-search input { color: var(--ink) !important; font-size: 13px !important; }
        .header-search input::placeholder { color: var(--muted) !important; }
      `,
        }}
      />
      <div
        className="wrap site-header-inner"
        style={{ display: "flex", alignItems: "center", gap: "32px", height: "76px" }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "baseline", gap: "14px", flexShrink: 0 }}>
          <span style={{ fontFamily: "var(--serif)", fontSize: "24px", letterSpacing: "-0.01em", color: "var(--ink)" }}>
            Yuvaraj
          </span>
          <span className="lab header-tagline" style={{ fontSize: "11px" }}>
            Enterprise AI Architect
          </span>
        </Link>

        <nav
          className="site-nav"
          aria-label="Main"
          style={{ display: "flex", gap: "30px", alignItems: "center", flex: 1, justifyContent: "flex-end" }}
        >
          {NAV.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="ed-nav-link"
              aria-current={current === item.key ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: "24px", flexShrink: 0 }}>
          <div className="header-search">
            <SearchBar />
          </div>
          <Link href="/contact" className="ulink header-contact" style={{ fontSize: "14px", fontWeight: 600 }}>
            Contact
          </Link>
        </div>
      </div>
    </header>
  );
}
