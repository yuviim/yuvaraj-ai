import React from "react";
import Link from "next/link";

const COLUMNS: { title: string; links: { href: string; label: string; external?: boolean }[] }[] = [
  {
    title: "Read",
    links: [
      { href: "/articles", label: "Library" },
      { href: "/research", label: "Research" },
      { href: "/videos", label: "Videos" },
      { href: "/radar", label: "Signals" },
    ],
  },
  {
    title: "Work",
    links: [
      { href: "/work", label: "All work" },
      { href: "/nexusiq", label: "NexusIQ" },
      { href: "/nexusretail", label: "NexusRetail" },
      { href: "/convoy", label: "Convoy" },
    ],
  },
  {
    title: "Elsewhere",
    links: [
      { href: "https://www.linkedin.com/in/yuvim/", label: "LinkedIn", external: true },
      { href: "https://www.youtube.com/@yuvarajplatforms", label: "YouTube", external: true },
      { href: "https://github.com/yuviim", label: "GitHub", external: true },
      { href: "https://medium.com/@yuvii336_72159", label: "Medium", external: true },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer style={{ borderTop: "1px solid var(--ink)", marginTop: "0" }}>
      <div className="wrap" style={{ paddingTop: "56px", paddingBottom: "40px" }}>
        <div
          className="footer-grid"
          style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: "48px" }}
        >
          <div>
            <div style={{ fontFamily: "var(--serif)", fontSize: "28px", lineHeight: 1.2, marginBottom: "12px" }}>
              Yuvaraj
            </div>
            <p className="body" style={{ fontSize: "15px", maxWidth: "340px", marginBottom: "20px" }}>
              Enterprise AI and data platform architect, based in Chennai. Open to senior AI
              architecture roles across India.
            </p>
            <Link href="/contact" className="ulink" style={{ fontSize: "15px", fontWeight: 600 }}>
              Start a conversation
            </Link>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <div className="lab" style={{ marginBottom: "16px" }}>{col.title}</div>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                {col.links.map((l) => (
                  <li key={l.href}>
                    {l.external ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="body" style={{ fontSize: "15px" }}>
                        {l.label}
                      </a>
                    ) : (
                      <Link href={l.href} className="body" style={{ fontSize: "15px" }}>
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div
          style={{
            marginTop: "56px",
            paddingTop: "20px",
            borderTop: "1px solid var(--line)",
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <span className="lab">&copy; {new Date().getFullYear()} Yuvaraj &middot; yuvarajai.com</span>
          <span className="lab">Chennai, India</span>
        </div>
      </div>
    </footer>
  );
}
