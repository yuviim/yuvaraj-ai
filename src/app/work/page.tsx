import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { enterpriseProjects } from "@/lib/work-data";

export const metadata: Metadata = {
  title: "Work: Enterprise AI and Data Systems",
  description:
    "Independent reference platforms (NexusIQ, FirstPass, NexusRetail, Convoy) and six enterprise AI and data systems delivered across financial services, healthcare and fintech.",
  openGraph: {
    title: "Work | Yuvaraj, Enterprise AI Architect",
    description: "Reference platforms built end to end, and enterprise AI and data platforms delivered for clients.",
    images: ["/og-image.png"],
  },
};

const LAYERS = [
  { name: "Interface", detail: "Chat · Knowledge · Data" },
  { name: "Agents", detail: "Text-to-SQL · RAG", accent: true },
  { name: "Governance", detail: "Role-based access · Sovereign routing" },
  { name: "Federated query", detail: "Exasol Virtual Schema" },
];
const ENGINES = ["Databricks", "Snowflake", "MySQL", "Exasol"];

const BUILDS = [
  {
    href: "/firstpass",
    label: "Independent builds · Healthcare AI",
    title: "FirstPass",
    text: "A claim denial prevention engine that scores, explains and fixes healthcare claims before submission, on one Exasol database. Built on synthetic data.",
    facts: [
      ["Database", "Exasol Personal"], ["Models", "XGBoost, LightGBM"], ["Explainability", "TreeSHAP"],
      ["Federation", "PostgreSQL, FHIR"], ["Streaming", "Kafka"], ["AI agent", "Claude over MCP"],
    ],
  },
  {
    href: "/nexusretail",
    label: "Independent builds · On AWS",
    title: "NexusRetail",
    text: "A full AWS system, not just a diagram. Every layer designed, deployed and operated in a real account.",
    facts: [
      ["Network", "VPC"], ["Compute", "ECS Fargate"], ["Identity", "Cognito"],
      ["Edge", "WAF"], ["Documents", "Textract"], ["Delivery", "CI/CD"],
    ],
  },
  {
    href: "/convoy",
    label: "Independent builds · Local-first",
    title: "Convoy",
    text: "A fleet re-optimisation demo running entirely on local Exasol Personal, with live MongoDB federation and no cloud.",
    facts: [
      ["Database", "Exasol Personal"], ["Federation", "MongoDB"], ["Access", "Virtual Schema"],
      ["Optimiser", "In-database UDF"], ["Demand model", "XGBoost"], ["Runs on", "One machine"],
    ],
  },
];

export default function WorkPage() {
  return (
    <div>
      <SiteHeader active="work" />

      <main>
        <section className="wrap" style={{ paddingTop: "88px", paddingBottom: "88px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 4fr) minmax(0, 8fr)", gap: "24px 72px", alignItems: "end" }}>
            <div className="lab">Work</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
              <h1 className="d-page">Systems I&rsquo;ve designed and delivered.</h1>
              <p className="intro" style={{ maxWidth: "640px" }}>
                Six enterprise AI and data platforms in financial services, healthcare and fintech, and four platforms I built
                on my own, from architecture to a running deployment.
              </p>
            </div>
          </div>
        </section>

        <section className="navy" id="independent">
          <div className="wrap" style={{ paddingTop: "104px", paddingBottom: "104px" }}>
            <div className="lab" style={{ marginBottom: "40px" }}>Independent builds &middot; Flagship</div>
            <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 5fr) minmax(0, 7fr)", gap: "48px 72px", alignItems: "start" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                <h2 className="d-page">NexusIQ</h2>
                <p style={{ fontSize: "18px", lineHeight: 1.65, color: "var(--navy-muted)" }}>
                  A multi-agent AI control plane. Text-to-SQL, RAG and federated query across four data platforms,
                  with role-based governance and sovereign AI request classification.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 28px", paddingTop: "8px" }}>
                  <Link href="/nexusiq" className="alink">Architecture walkthrough &rarr;</Link>
                  <Link href="/videos#es" className="alink">Watch the demo</Link>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {LAYERS.map((l) => (
                  <div key={l.name} style={{ border: "1px solid " + (l.accent ? "var(--teal-bright)" : "#3A4757"), padding: "18px 24px", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "4px 16px" }}>
                    <span style={{ fontWeight: 600 }}>{l.name}</span>
                    <span className={l.accent ? "lab lab-teal" : "lab"}>{l.detail}</span>
                  </div>
                ))}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "8px" }}>
                  {ENGINES.map((e) => (
                    <div key={e} style={{ border: "1px dashed #3A4757", padding: "16px", textAlign: "center", fontSize: "14px" }}>{e}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="wrap" style={{ paddingTop: "88px", paddingBottom: "104px", display: "flex", flexDirection: "column", gap: "88px" }}>
          {BUILDS.map((b) => (
            <div key={b.href} className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 5fr) minmax(0, 7fr)", gap: "40px 72px", alignItems: "start", borderTop: "1px solid var(--ink)", paddingTop: "40px" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "18px" }}>
                <span className="lab">{b.label}</span>
                <h2 className="d-section" style={{ lineHeight: 1.05 }}>{b.title}</h2>
                <p className="body" style={{ fontSize: "17px" }}>{b.text}</p>
                <Link href={b.href} className="alink">See the build &rarr;</Link>
              </div>
              <dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", borderTop: "1px solid var(--line)" }}>
                {b.facts.map(([k, v]) => (
                  <div key={k} style={{ padding: "22px 20px 22px 0", borderBottom: "1px solid var(--line)" }}>
                    <dt className="lab">{k}</dt>
                    <dd style={{ marginTop: "8px", fontSize: "17px", fontWeight: 600 }}>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </section>

        <section className="wrap" id="enterprise" style={{ paddingBottom: "104px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 4fr) minmax(0, 8fr)", gap: "24px 72px", marginBottom: "32px" }}>
            <div className="lab">Enterprise case studies</div>
            <h2 className="d-section">Six enterprise platforms, contributing to $4.5M+ in annual savings.</h2>
          </div>
          <div style={{ borderTop: "1px solid var(--ink)" }}>
            {enterpriseProjects.map((p, i) => (
              <article key={p.name} className="row stack" style={{ gridTemplateColumns: "72px minmax(0, 5fr) minmax(0, 4fr) minmax(0, 3fr)", gap: "32px", alignItems: "start", padding: "40px 0" }}>
                <span className="lab" style={{ paddingTop: "8px" }}>{String(i + 1).padStart(2, "0")}</span>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <h3 style={{ fontSize: "32px", lineHeight: 1.15 }}>{p.name}</h3>
                  <span className="lab">{p.sector}</span>
                </div>
                <div className="body" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <p>{p.summary}</p>
                  <span className="mono muted" style={{ fontSize: "13px" }}>{p.tools}</span>
                  <details className="case-more">
                    <summary>How it was built</summary>
                    <p style={{ fontSize: "15px", margin: "12px 0" }}>{p.description}</p>
                    <a href={p.diagram} target="_blank" rel="noopener noreferrer" className="alink" style={{ fontSize: "14px" }} aria-label={"Architecture diagram: " + p.name}>
                      Architecture diagram &rarr;
                    </a>
                  </details>
                </div>
                <span style={{ fontSize: "17px", fontWeight: 600, lineHeight: 1.5, color: "var(--teal)" }}>{p.outcome}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="band" style={{ borderTop: "1px solid var(--line)" }}>
          <div className="wrap" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "24px", paddingTop: "80px", paddingBottom: "80px" }}>
            <h2 className="d-cta" style={{ maxWidth: "760px" }}>Want the architecture behind one of these?</h2>
            <Link href="/contact" className="alink" style={{ fontSize: "18px" }}>Get in touch &rarr;</Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
