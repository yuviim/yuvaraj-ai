import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Yuvaraj",
  description:
    "18+ years across solution architecture, technology delivery and enterprise transformation. Enterprise AI and data platform architect, Product Evangelist at Exasol, builder of NexusIQ, open to senior AI architecture roles in India and abroad.",
  openGraph: {
    title: "About Yuvaraj | Enterprise AI Architect",
    description: "18+ years across solution architecture, technology delivery and enterprise transformation. Based in Chennai.",
    images: ["/og-image.png"],
  },
};

const CAREER = [
  { period: "2026 \u2013 now", org: "Exasol", role: "Product Evangelist \u00B7 Solution architecture and technical pre-sales", detail: "Founding member of the India team. Use-case-driven solution architectures, proofs of concept and client demos, plus the Know Exasol technical series." },
  { period: "2025 \u2013 2026", org: "Maveric Systems", role: "AI Architect \u00B7 Financial services", detail: "Led architecture and delivery across three enterprise AI platforms with a 30-member team, contributing to $4.5M+ in annual savings." },
  { period: "2023 \u2013 2025", org: "EXL Services", role: "Senior Manager, AI/ML Product Delivery \u00B7 Healthcare", detail: "Led delivery of a GenAI platform that turns medical policy into claims rules. Cloud migration and vendor consolidation contributing to $11M in revenue." },
  { period: "2021 \u2013 2023", org: "Crayon Data", role: "Senior Program Manager \u00B7 Fintech SaaS", detail: "Seven-plus banking implementations of an ML recommendation engine on AWS, contributing to AED 4M in revenue." },
  { period: "2016 \u2013 2021", org: "Applied Data Finance", role: "Senior Manager, Product Delivery \u00B7 B2C fintech", detail: "Led a 60-person program for an ML underwriting platform that helped reduce loan defaults by 20%." },
  { period: "2007 \u2013 2016", org: "Accenture", role: "Delivery Lead / Project Manager", detail: "Enterprise transformation programs for US clients across analytics, data platforms and application modernization." },
];

const CERTS = [
  ["Post Graduate Program in AI", "Texas McCombs"],
  ["Generative AI with LLMs", "DeepLearning.AI"],
  ["SAFe 6.0", "Scaled Agile, 2023\u20132024"],
  ["PMP", "PMI, 2021\u20132024"],
  ["MBA, Operations Management", "NIBM"],
  ["BSc", "Bharathidasan University"],
  ["AWS Solutions Architect \u2013 Associate", "In progress"],
];

const STACK = [
  ["AI / ML", "RAG, multi-agent systems, MCP, LangChain, LangGraph, LangSmith"],
  ["Cloud", "AWS, Azure, GCP, multi-cloud patterns"],
  ["Data", "Exasol, Databricks, Snowflake, BigQuery, PostgreSQL, Neo4j"],
  ["Engineering", "FastAPI, React, Next.js, TypeScript, Python, MCP"],
];

export default function AboutPage() {
  return (
    <div>
      <SiteHeader active="about" />
      <main>
        <section className="wrap" style={{ paddingTop: "88px", paddingBottom: "104px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 5fr) minmax(0, 7fr)", gap: "48px 80px", alignItems: "start" }}>
            <figure style={{ margin: 0, display: "flex", flexDirection: "column", gap: "14px" }}>
              <img
                src="/images/yuvaraj-portrait.jpg"
                alt="Portrait of Yuvaraj"
                style={{ width: "100%", aspectRatio: "4 / 5", objectFit: "cover", display: "block", background: "#E6E1D6" }}
              />
              <figcaption className="lab">Yuvaraj &middot; Chennai, India</figcaption>
            </figure>
            <div style={{ display: "flex", flexDirection: "column", gap: "32px", paddingTop: "24px" }}>
              <div className="lab">About</div>
              <h1 className="d-page">Data is the foundation of every technology.</h1>
              <p className="intro">
                I have 18+ years across solution architecture, technology delivery and enterprise transformation. Today I&rsquo;m Product Evangelist
                at Exasol and a founding member of its India team. I design end-to-end AI systems,
                cloud-native deployments and enterprise integrations across AWS, Azure and GCP.
              </p>
              <p className="intro">
                This site is my architecture library: reference designs, deep-dives, experiment logs and videos
                across five domains.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 32px" }}>
                <a href="/cv/Yuvaraj-CV.pdf" download className="alink">Download CV &darr;</a>
                <Link href="/contact" className="alink">Get in touch &rarr;</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="navy">
          <div className="wrap stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 4fr) minmax(0, 8fr)", gap: "24px 72px", paddingTop: "104px", paddingBottom: "104px" }}>
            <h2 className="lab">Where I&rsquo;m headed</h2>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "28px" }}>
              <p style={{ fontFamily: "var(--serif)", fontSize: "clamp(27px, 3.2vw, 40px)", lineHeight: 1.3, letterSpacing: "-0.015em" }}>
                Senior AI platform architecture, in India or abroad. Banks, healthcare companies and global capability
                centres are moving from pilots to real systems, and that is exactly what I design for: governed,
                auditable, policy-aware AI.
              </p>
              <Link href="/contact" className="alink">Talk to me about a role &rarr;</Link>
            </div>
          </div>
        </section>

        <section className="wrap" style={{ paddingTop: "104px", paddingBottom: "104px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 4fr) minmax(0, 8fr)", gap: "24px 72px", marginBottom: "32px" }}>
            <div className="lab">Career</div>
            <h2 className="d-section">From enterprise delivery to agentic AI.</h2>
          </div>
          <div style={{ borderTop: "1px solid var(--ink)" }}>
            {CAREER.map((c) => (
              <div key={c.org} className="row stack" style={{ gridTemplateColumns: "180px minmax(0, 5fr) minmax(0, 6fr)", gap: "32px", padding: "32px 0" }}>
                <span className="lab">{c.period}</span>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <h3 style={{ fontSize: "30px", lineHeight: 1.15 }}>{c.org}</h3>
                  <span className="body" style={{ fontSize: "15px" }}>{c.role}</span>
                </div>
                <p className="body">{c.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="wrap" style={{ paddingBottom: "104px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "56px 72px" }}>
            <div style={{ borderTop: "1px solid var(--ink)", paddingTop: "24px" }}>
              <h2 className="lab" style={{ marginBottom: "20px" }}>Credentials</h2>
              <dl>
                {CERTS.map(([name, org]) => (
                  <div key={name} style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "14px 0", borderBottom: "1px solid var(--line)" }}>
                    <dt style={{ fontWeight: 600 }}>{name}</dt>
                    <dd className="muted ta-r" style={{ fontSize: "15px" }}>{org}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div style={{ borderTop: "1px solid var(--ink)", paddingTop: "24px" }}>
              <h2 className="lab" style={{ marginBottom: "20px" }}>Core stack</h2>
              <dl>
                {STACK.map(([area, tools]) => (
                  <div key={area} style={{ display: "grid", gridTemplateColumns: "130px minmax(0, 1fr)", gap: "16px", padding: "14px 0", borderBottom: "1px solid var(--line)" }}>
                    <dt className="lab" style={{ paddingTop: "3px" }}>{area}</dt>
                    <dd style={{ fontSize: "15px", lineHeight: 1.6 }}>{tools}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
