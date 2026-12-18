import React from "react";
import Link from "next/link";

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
  | "contact"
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
  { href: "/work", label: "Case Studies", key: "work" },
  { href: "/articles", label: "Technical Notes", key: "library" },
  { href: "/videos", label: "Showcase", key: "videos" },
  { href: "/research", label: "Perspectives", key: "research" },
  { href: "/radar", label: "Tech Radar", key: "signals" },
  { href: "/about", label: "About", key: "about" },
];

export function SiteHeader({ active = "none" }: SiteHeaderProps) {
  const current = KEY_MAP[active] || active;

  return (
    <header style={{ borderBottom: "1px solid var(--line)" }}>
      <div
        className="wrap"
        style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "20px", paddingTop: "26px", paddingBottom: "26px" }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "baseline", gap: "14px" }}>
          <span style={{ fontFamily: "var(--serif)", fontSize: "26px", fontWeight: 500, letterSpacing: "-0.01em", lineHeight: 1.2 }}>Yuvaraj</span>
          <span className="lab hide-m">Enterprise AI Architecture</span>
        </Link>
        <nav className="site-links" aria-label="Main">
          {NAV.map((item) => (
            <Link key={item.key} href={item.href} aria-current={current === item.key ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
        <a
          href="https://www.linkedin.com/in/yuvim/"
          target="_blank"
          rel="noopener noreferrer"
          className="alink"
          style={{ fontSize: "15px" }}
          title="Follow on LinkedIn for new articles"
        >
          Follow
        </a>
        <Link
          href="/contact"
          className="alink"
          aria-current={current === "contact" ? "page" : undefined}
          style={{ fontSize: "15px", ...(current === "contact" ? { textDecorationColor: "var(--ink)" } : {}) }}
        >
          Contact
        </Link>
        </div>
      </div>
    </header>
  );
}
