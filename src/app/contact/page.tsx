import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Yuvaraj about senior enterprise AI and data platform architecture roles in India, collaborations or architecture conversations.",
};

const LINKS = [
  { label: "Email", url: "mailto:yuvarajarch17@gmail.com", desc: "yuvarajarch17@gmail.com" },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/yuvim/", desc: "Connect and message me" },
  { label: "YouTube", url: "https://www.youtube.com/@yuvarajplatforms", desc: "Architecture deep-dives and walkthroughs" },
  { label: "GitHub", url: "https://github.com/yuviim", desc: "NexusIQ, this site and other projects" },
  { label: "Medium", url: "https://medium.com/@yuvii336_72159", desc: "Technical articles and analysis" },
];

const TOPICS = [
  "Enterprise AI architecture",
  "Data platform strategy",
  "Agentic AI systems",
  "MPP databases",
  "AI governance",
  "Federated query",
  "Sovereign AI",
  "LangGraph and MCP",
];

export default function ContactPage() {
  return (
    <div>
      <SiteHeader active="none" />

      <main className="wrap" style={{ paddingTop: "96px", paddingBottom: "112px" }}>
        <div className="grid-2" style={{ alignItems: "start" }}>
          <div>
            <span className="eyebrow">Contact</span>
            <h1 style={{ marginBottom: "28px" }}>Let&rsquo;s talk <em>architecture</em>.</h1>
            <p className="lede" style={{ marginBottom: "40px", maxWidth: "520px" }}>
              I&rsquo;m open to senior enterprise AI and data platform architecture roles across India.
              Whether you&rsquo;re hiring, want to collaborate or just want to talk through a system
              design, I&rsquo;d be glad to hear from you.
            </p>

            <div style={{ borderTop: "1px solid var(--ink)", paddingTop: "24px", marginBottom: "36px" }}>
              <span className="eyebrow">Looking for</span>
              <p className="body" style={{ fontSize: "16.5px", maxWidth: "520px" }}>
                Enterprise AI architecture and data platform roles with product companies, global
                capability centres and enterprise teams in India. 18+ years of hands-on experience
                building the systems behind enterprise AI, from analytical databases to multi-agent
                orchestration. Based in Chennai.
              </p>
            </div>

            <div>
              <span className="eyebrow">Topics I work on</span>
              <p className="body" style={{ fontSize: "16px", maxWidth: "520px" }}>{TOPICS.join(" · ")}</p>
            </div>
          </div>

          <div style={{ borderTop: "1px solid var(--ink)" }}>
            {LINKS.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                rel={link.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                className="index-row ed-card"
                style={{ gridTemplateColumns: "1fr auto", padding: "26px 0" }}
              >
                <div>
                  <div className="ed-card-title" style={{ fontFamily: "var(--serif)", fontSize: "28px", lineHeight: 1.2 }}>{link.label}</div>
                  <div className="body" style={{ fontSize: "15px", marginTop: "4px" }}>{link.desc}</div>
                </div>
                <span className="lab" aria-hidden>&rarr;</span>
              </a>
            ))}
            <div style={{ marginTop: "28px", display: "flex", gap: "28px", flexWrap: "wrap" }}>
              <a href="/cv/Yuvaraj-CV.pdf" download className="btn btn-pri">Download CV</a>
              <Link href="/work" className="ulink" style={{ fontWeight: 600, alignSelf: "center" }}>See the work</Link>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
