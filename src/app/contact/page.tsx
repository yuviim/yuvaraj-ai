import React from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Yuvaraj about senior enterprise AI and data platform architecture roles in India and abroad, collaborations or architecture conversations.",
};

const EMAIL = "yuvarajarch17@gmail.com";

const REASONS = [
  "Enterprise AI architecture roles, in India and abroad",
  "Data platform strategy and federation",
  "AI governance and sovereign AI",
  "Exasol evaluations and demos",
  "Talks and podcasts",
];

const LINKS = [
  { label: "Email", text: EMAIL, href: "mailto:" + EMAIL },
  { label: "Elsewhere", text: "LinkedIn", href: "https://www.linkedin.com/in/yuvim/" },
  { label: "Watch", text: "YouTube", href: "https://www.youtube.com/@yuvarajplatforms" },
  { label: "Résumé", text: "Download CV ↓", href: "/cv/Yuvaraj-CV.pdf" },
];

export default function ContactPage() {
  return (
    <div>
      <SiteHeader active="contact" />
      <main>
        <section className="wrap" style={{ paddingTop: "88px", paddingBottom: "112px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "40px 96px", alignItems: "start" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
              <div className="lab">Contact</div>
              <h1 className="d-page">Let&rsquo;s talk about architecture.</h1>
              <p className="intro" style={{ maxWidth: "520px" }}>
                Hiring for an AI architecture role, weighing a data platform decision, or curious how Exasol fits
                your stack. Write a few lines and I&rsquo;ll come back to you.
              </p>
              <div style={{ borderTop: "1px solid var(--ink)", paddingTop: "20px" }}>
                <span className="lab">Good reasons to write</span>
                <ul style={{ listStyle: "none", marginTop: "8px" }}>
                  {REASONS.map((r) => (
                    <li key={r} style={{ fontSize: "17px", padding: "14px 0", borderBottom: "1px solid var(--line)" }}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>
            <ContactForm email={EMAIL} />
          </div>
        </section>
        <section className="band" style={{ borderTop: "1px solid var(--line)" }}>
          <div className="wrap stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.6fr) repeat(4, minmax(0, 1fr))", gap: "32px", paddingTop: "56px", paddingBottom: "56px", fontSize: "17px" }}>
            {LINKS.map((l) => (
              <div key={l.label} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "8px" }}>
                <span className="lab">{l.label}</span>
                <a
                  href={l.href}
                  className="alink"
                  style={{ overflowWrap: "anywhere" }}
                  download={l.href.endsWith(".pdf") ? true : undefined}
                  {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {l.text}
                </a>
              </div>
            ))}
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <span className="lab">Time zone</span>
              <span>Chennai, UTC+5:30</span>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
