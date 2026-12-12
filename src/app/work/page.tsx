import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { enterpriseProjects, independentProjects } from "@/lib/work-data";

export const metadata: Metadata = {
  title: "Work: Enterprise AI and Data Systems",
  description:
    "Independent reference platforms (NexusIQ, NexusRetail, Convoy) and six enterprise AI and data systems delivered across financial services, healthcare and fintech.",
  openGraph: {
    title: "Work | Yuvaraj, Enterprise AI Architect",
    description: "Reference platforms built end to end, and enterprise AI systems delivered in production.",
    images: ["/og-image.png"],
  },
};

export default function WorkPage() {
  return (
    <div>
      <SiteHeader active="work" />

      <main>
        {/* Intro */}
        <section className="wrap" style={{ paddingTop: "88px", paddingBottom: "64px" }}>
          <span className="eyebrow">Work</span>
          <h1 style={{ maxWidth: "880px", marginBottom: "28px" }}>
            Systems I&rsquo;ve designed, built and <em>delivered</em>.
          </h1>
          <p className="lede" style={{ maxWidth: "640px" }}>
            Two kinds of work. Reference platforms I build end to end on my own, and production systems
            I&rsquo;ve architected and delivered for enterprise teams in financial services, healthcare
            and fintech.
          </p>
        </section>

        {/* Independent builds */}
        <section className="wrap" id="independent" style={{ paddingBottom: "96px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "24px", borderBottom: "1px solid var(--ink)", paddingBottom: "14px", marginBottom: "0" }}>
            <h2 style={{ fontSize: "32px" }}>Independent builds</h2>
            <span className="lab">Built solo, end to end</span>
          </div>
          {independentProjects.map((p, i) => (
            <Link key={p.slug} href={p.slug} className="index-row index-row-wide" style={{ padding: "36px 0" }}>
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <div className="lab lab-teal" style={{ marginBottom: "10px" }}>{p.eyebrow}</div>
                <div className="title" style={{ fontSize: "34px" }}>{p.title}</div>
              </div>
              <div>
                <p className="body" style={{ fontSize: "15.5px", marginBottom: "14px" }}>{p.description}</p>
                <div className="lab" style={{ fontSize: "11px", lineHeight: 1.8 }}>{p.chips.join(" · ")}</div>
              </div>
            </Link>
          ))}
        </section>

        {/* Enterprise delivery */}
        <section className="band" id="enterprise">
          <div className="wrap section">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "24px", borderBottom: "1px solid var(--ink)", paddingBottom: "14px" }}>
              <h2 style={{ fontSize: "32px" }}>Enterprise delivery</h2>
              <span className="lab">Six production systems &middot; $16M+ impact</span>
            </div>

            {enterpriseProjects.map((p, i) => (
              <article
                key={p.title}
                className="grid-2"
                style={{ padding: "56px 0", borderBottom: "1px solid var(--line)", alignItems: "start", gap: "56px" }}
              >
                <a
                  href={p.diagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: "block", background: "#fff", border: "1px solid var(--line)", aspectRatio: "4/3", cursor: "zoom-in" }}
                >
                  <img src={p.diagram} alt={p.diagramAlt} style={{ width: "100%", height: "100%", objectFit: "contain", padding: "20px", display: "block" }} />
                </a>
                <div>
                  <div className="lab" style={{ marginBottom: "14px" }}>
                    {String(i + 1).padStart(2, "0")} &middot; {p.category}
                  </div>
                  <h3 style={{ fontSize: "30px", marginBottom: "16px" }}>{p.title}</h3>
                  <p className="body" style={{ fontSize: "15.5px", marginBottom: "14px" }}>{p.description}</p>
                  <p style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "18px", lineHeight: 1.45, marginBottom: "24px" }}>
                    {p.impact}
                  </p>
                  <dl style={{ borderTop: "1px solid var(--line)", marginBottom: "20px" }}>
                    {p.metrics.map((m) => (
                      <div key={m.label} style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                        <dt className="body" style={{ fontSize: "14.5px" }}>{m.label}</dt>
                        <dd style={{ fontFamily: "var(--serif)", fontSize: "20px" }}>{m.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="lab" style={{ fontSize: "11px", lineHeight: 1.8 }}>{p.stack.join(" · ")}</div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="wrap section" style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: "32px", flexWrap: "wrap" }}>
          <div style={{ maxWidth: "640px" }}>
            <span className="eyebrow">Hiring in India?</span>
            <h2>Need someone who has shipped this kind of system before?</h2>
          </div>
          <div style={{ display: "flex", gap: "28px", alignItems: "center", flexWrap: "wrap" }}>
            <Link href="/contact" className="btn btn-pri">Start a conversation</Link>
            <a href="/cv/Yuvaraj-CV.pdf" download className="ulink" style={{ fontWeight: 600 }}>Download CV</a>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
