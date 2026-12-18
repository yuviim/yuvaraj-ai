import React from "react";
import Link from "next/link";

const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Explore",
    links: [
      { href: "/work", label: "Case Studies" },
      { href: "/articles", label: "Technical Notes" },
      { href: "/videos", label: "Showcase" },
    ],
  },
  {
    title: "Notes",
    links: [
      { href: "/research", label: "Perspectives" },
      { href: "/radar", label: "Tech Radar" },
      { href: "/about", label: "About" },
    ],
  },
  {
    title: "Elsewhere",
    links: [
      { href: "https://www.linkedin.com/in/yuvim/", label: "LinkedIn" },
      { href: "https://www.youtube.com/@yuvarajplatforms", label: "YouTube" },
      { href: "https://github.com/yuviim", label: "GitHub" },
      { href: "https://medium.com/@yuvii336_72159", label: "Medium" },
      { href: "https://www.yuvarajai.com/feed.xml", label: "RSS feed" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer style={{ borderTop: "1px solid var(--line)" }}>
      <div
        className="wrap stack"
        style={{ display: "grid", gridTemplateColumns: "minmax(0, 5fr) repeat(3, minmax(0, 2fr))", gap: "40px", paddingTop: "64px", paddingBottom: "64px", fontSize: "15px" }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <span style={{ fontFamily: "var(--serif)", fontSize: "24px", lineHeight: 1.2 }}>Yuvaraj</span>
          <span className="muted">Enterprise AI Architecture Library</span>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "10px" }}>
            <span className="lab">{col.title}</span>
            {col.links.map((l) =>
              l.href.startsWith("/") ? (
                <Link key={l.href} href={l.href} className="ulink">{l.label}</Link>
              ) : (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="ulink">{l.label}</a>
              )
            )}
          </div>
        ))}
      </div>
      <div className="wrap lab" style={{ paddingBottom: "40px" }}>
        &copy; {new Date().getFullYear()} Yuvaraj &middot; Chennai
      </div>
    </footer>
  );
}
