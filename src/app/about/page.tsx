import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Yuvaraj",
  description:
    "18+ years building enterprise data and AI systems. Enterprise AI & Platform Architect at Exasol, builder of NexusIQ, open to senior AI architecture roles across India.",
  openGraph: {
    title: "About Yuvaraj | Enterprise AI Architect",
    description: "18+ years building enterprise data and AI systems. Based in Chennai.",
    images: ["/og-image.png"],
  },
};

const CAREER = [
  {
    period: "Apr 2026 \u2013 Present",
    role: "Enterprise AI & Platform Architect",
    org: "Exasol",
    detail: "Founding India team member. Product evangelism, technical content across the Know Exasol series, internal demo platforms including Exasol Studio, and the Virtual Schema federated query demo published to LinkedIn and YouTube.",
  },
  {
    period: "May 2025 \u2013 Mar 2026",
    role: "AI Architect",
    org: "Maveric Systems \u2014 Financial Services",
    detail: "Architected RAG-based platforms with LangChain, LangGraph, and Azure OpenAI. Built a vendor intelligence platform (SharePoint \u2192 vector embedding \u2192 conversational AI) delivering 85% productivity improvement. Designed multi-cloud invoice extraction (SharePoint \u2192 GCP Document AI \u2192 BigQuery) saving $1.5M annually. Built multi-tenant document intelligence with LlamaIndex and Azure Cognitive Services.",
  },
  {
    period: "Oct 2023 \u2013 May 2025",
    role: "Senior Manager, AI/ML Product Delivery",
    org: "EXL Services \u2014 Healthcare Analytics",
    detail: "Led Gen AI\u2013powered claims automation: LLM-based rule creation, anomaly detection, and analytics pipelines. Delivered 25% improvement in detection accuracy and 25% increase in claims processing accuracy. Drove $11M revenue through cloud migration and vendor consolidation.",
  },
  {
    period: "Apr 2021 \u2013 Oct 2023",
    role: "Senior Program Manager",
    org: "Crayon Data \u2014 Fintech SaaS",
    detail: "Delivered 7+ banking client implementations of an enterprise recommendation engine. Managed API design, data governance, model orchestration, and deployment patterns. Generated AED 2.3M incremental revenue and improved client satisfaction by 30%.",
  },
  {
    period: "Aug 2016 \u2013 Apr 2021",
    role: "Senior Manager, Product Delivery",
    org: "Applied Data Finance \u2014 B2C Fintech",
    detail: "Led delivery of ML-powered underwriting platform across 60+ person teams. Reduced loan default rates by 20% through decision trees and gradient boosting. Managed release pipelines reducing post-launch issues by 35%.",
  },
  {
    period: "Apr 2007 \u2013 Jan 2016",
    role: "Delivery Lead / Project Manager",
    org: "Accenture",
    detail: "Enterprise transformation programs for US-based clients. Large-scale data warehouses, ETL systems, and the analytical foundations that led to AI architecture work.",
  },
];

const CERTS = [
  { cert: "Generative AI with Large Language Models", org: "Deeplearning.ai" },
  { cert: "Google Cloud Practitioner Fundamentals", org: "Google Cloud" },
  { cert: "SAFe 6.0 Certified", org: "Scaled Agile Inc." },
  { cert: "Project Management Professional (PMP)", org: "PMI" },
  { cert: "MBA, Operations Management", org: "NIBM" },
];

const STACK = [
  { area: "AI / ML", tools: "LangChain, LangGraph, CrewAI, LlamaIndex, LangSmith, RAG, Agentic AI" },
  { area: "Cloud", tools: "AWS, Azure, GCP, multi-cloud patterns" },
  { area: "Data", tools: "Exasol, Databricks, Snowflake, BigQuery, PostgreSQL, Neo4j" },
  { area: "Engineering", tools: "FastAPI, React, Next.js, TypeScript, Python, MCP" },
];

const DOMAINS = [
  { code: "dp", label: "Data Platforms", line: "The layer everything else depends on." },
  { code: "es", label: "Enterprise AI", line: "Production AI with policy and governance." },
  { code: "aa", label: "Agentic AI", line: "Agents that plan, act and operate under policy." },
  { code: "sv", label: "Sovereign AI", line: "When data can\u2019t cross a boundary." },
  { code: "kx", label: "Know Exasol", line: "MPP internals, architecture to execution." },
];

export default function AboutPage() {
  return (
    <div>
      <SiteHeader active="about" />

      <main>
        {/* ===== INTRO ===== */}
        <section className="wrap hero-grid" style={{ paddingTop: "96px", paddingBottom: "96px", alignItems: "start" }}>
          <div>
            <span className="eyebrow">About</span>
            <h1 style={{ marginBottom: "36px" }}>
              Data is the foundation of <em>every</em> technology.
            </h1>
            <p className="lede" style={{ marginBottom: "20px", maxWidth: "600px" }}>
              AI, analytics, governance: none of it works without the right data layer beneath it.
              That conviction has shaped everything I&rsquo;ve built over 18 years of enterprise
              architecture.
            </p>
            <p className="body" style={{ fontSize: "16.5px", marginBottom: "18px", maxWidth: "600px" }}>
              I&rsquo;m Yuvaraj, Enterprise AI &amp; Platform Architect at Exasol and a founding member
              of its India team. I design end-to-end AI systems, cloud-native deployments and
              enterprise integrations across AWS, Azure and GCP, with deep experience in financial
              services, healthcare analytics and fintech.
            </p>
            <p className="body" style={{ fontSize: "16.5px", maxWidth: "600px" }}>
              This site is my architecture library: reference designs, deep-dives, experiment logs and
              videos across the five areas I work in every day.
            </p>
          </div>

          <figure style={{ margin: 0 }}>
            <div style={{ aspectRatio: "4/5", overflow: "hidden", border: "1px solid var(--line)", background: "var(--band)" }}>
              <img
                src="/images/yuvaraj-profile.png"
                alt="Yuvaraj"
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center", display: "block" }}
              />
            </div>
            <figcaption style={{ marginTop: "18px", borderTop: "1px solid var(--ink)", paddingTop: "14px" }}>
              <div style={{ fontFamily: "var(--serif)", fontSize: "22px" }}>Yuvaraj</div>
              <div className="lab" style={{ marginTop: "4px" }}>Exasol &middot; Chennai, India</div>
              <div style={{ display: "flex", gap: "24px", marginTop: "16px", flexWrap: "wrap" }}>
                <a href="/cv/Yuvaraj-CV.pdf" download className="ulink" style={{ fontWeight: 600, fontSize: "15px" }}>Download CV</a>
                <Link href="/contact" className="ulink" style={{ fontWeight: 600, fontSize: "15px" }}>Contact</Link>
              </div>
            </figcaption>
          </figure>
        </section>

        {/* ===== CAREER ===== */}
        <section className="band">
          <div className="wrap section grid-aside">
            <div>
              <span className="eyebrow">Career</span>
              <h2 style={{ fontSize: "34px" }}>18 years of building what enterprises run on.</h2>
            </div>
            <div style={{ borderTop: "1px solid var(--ink)" }}>
              {CAREER.map((item) => (
                <div key={item.period} className="career-row">
                  <div>
                    <div className="lab" style={{ color: "var(--ink)" }}>{item.period}</div>
                    <div className="lab" style={{ marginTop: "6px", textTransform: "none", letterSpacing: 0, fontFamily: "var(--sans)", fontSize: "14px" }}>{item.org}</div>
                  </div>
                  <div>
                    <h4 style={{ fontSize: "22px", marginBottom: "8px" }}>{item.role}</h4>
                    <p className="body" style={{ fontSize: "15.5px" }}>{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== CREDENTIALS & STACK ===== */}
        <section className="wrap section grid-2">
          <div>
            <span className="eyebrow">Credentials</span>
            <div style={{ borderTop: "1px solid var(--ink)" }}>
              {CERTS.map((c) => (
                <div key={c.cert} style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "16px 0", borderBottom: "1px solid var(--line)", alignItems: "baseline" }}>
                  <span style={{ fontFamily: "var(--serif)", fontSize: "19px" }}>{c.cert}</span>
                  <span className="lab" style={{ flexShrink: 0 }}>{c.org}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <span className="eyebrow">Core stack</span>
            <div style={{ borderTop: "1px solid var(--ink)" }}>
              {STACK.map((s) => (
                <div key={s.area} style={{ padding: "16px 0", borderBottom: "1px solid var(--line)" }}>
                  <div className="lab" style={{ marginBottom: "6px" }}>{s.area}</div>
                  <div className="body" style={{ fontSize: "15.5px" }}>{s.tools}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== DOMAINS ===== */}
        <section className="wrap" style={{ paddingBottom: "96px" }}>
          <span className="eyebrow">Five domains</span>
          <div className="pillar-grid">
            {DOMAINS.map((d, i) => (
              <Link key={d.code} href={"/hub/" + d.code} className="pillar-cell">
                <div className="lab" style={{ marginBottom: "24px" }}>{String(i + 1).padStart(2, "0")}</div>
                <h4 className="pillar-title" style={{ fontSize: "22px", marginBottom: "8px" }}>{d.label}</h4>
                <p className="body" style={{ fontSize: "14.5px" }}>{d.line}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* ===== WHERE I'M HEADED (INDIA) ===== */}
        <section className="navy">
          <div className="wrap section grid-2" style={{ alignItems: "end" }}>
            <div>
              <span className="eyebrow">Where I&rsquo;m headed</span>
              <h2 style={{ fontSize: "44px" }}>Senior AI architecture roles, here in India.</h2>
            </div>
            <div>
              <p style={{ color: "var(--navy-muted)", fontSize: "17px", lineHeight: 1.65, marginBottom: "16px" }}>
                I want to lead enterprise AI and data platform architecture at scale, with a product
                company, a global capability centre or an enterprise team that is putting AI into
                production. What I build, governed, auditable and policy-aware AI, is what BFSI and
                healthcare teams in India need as they move from pilots to real systems.
              </p>
              <p style={{ color: "var(--navy-faint)", fontSize: "15.5px", marginBottom: "32px" }}>
                Open to conversations about architecture roles, data platform strategy and AI governance.
              </p>
              <div style={{ display: "flex", gap: "28px", alignItems: "center", flexWrap: "wrap" }}>
                <Link href="/contact" className="btn" style={{ background: "#fff", color: "var(--ink)", borderColor: "#fff" }}>
                  Get in touch
                </Link>
                <a href="/cv/Yuvaraj-CV.pdf" download className="ulink" style={{ fontWeight: 600 }}>Download CV</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
