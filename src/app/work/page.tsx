import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { enterpriseProjects } from "@/lib/work-data";

export const metadata: Metadata = {
  title: "Case Studies: What I Design and Build",
  description:
    "Independent reference platforms (NexusIQ, FirstPass, NexusRetail, Convoy) and six enterprise AI and data systems delivered across financial services, healthcare and fintech.",
  openGraph: {
    title: "Case Studies | Yuvaraj, Enterprise AI Architect",
    description: "Reference platforms built end to end, and enterprise AI and data platforms delivered for clients.",
    images: ["/og-image.png"],
  },
};

// The flagship: NexusRetail's layers, as deployed in a real AWS account.
const LAYERS: { name: string; detail: string; accent?: boolean }[] = [
  { name: "Edge", detail: "Route 53 · CloudFront · WAF" },
  { name: "Identity", detail: "Cognito tenant isolation", accent: true },
  { name: "Compute", detail: "ALB · ECS Fargate · two availability zones" },
  { name: "Data", detail: "RDS PostgreSQL · S3 · Textract" },
  { name: "Operations", detail: "CloudWatch · SNS alarms · GitHub Actions" },
];
const ENGINES = ["Terraform", "Secrets Manager", "ECR", "ACM"];

const BUILDS = [
  {
    href: "/nexusiq",
    label: "Independent builds · Multi-agent AI",
    title: "NexusIQ",
    text: "A multi-agent AI control plane. Text-to-SQL, RAG and federated query across four data platforms, with role-based governance and sovereign AI request classification.",
    facts: [
      ["Agents", "Text-to-SQL, RAG"], ["Governance", "Role-based access"], ["Routing", "Sovereign AI"],
      ["Federation", "Exasol Virtual Schema"], ["Engines", "Databricks, Snowflake, MySQL"], ["Interface", "Chat"],
    ],
  },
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
        <section className="wrap" style={{ paddingTop: "48px", paddingBottom: "56px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 8fr) minmax(0, 4fr)", gap: "32px 72px", alignItems: "end" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div className="lab page-lab">Case Studies</div>
              <h1 className="d-page">What I design and build.</h1>
              <p className="page-intro" style={{ marginTop: "14px" }}>
                A collection of independent projects, enterprise solutions, architecture designs, real-world use cases,
                architectural decisions and working implementations.
              </p>
            </div>
            <nav aria-label="On this page" style={{ borderTop: "1px solid var(--ink)" }}>
              {[
                ["#independent", "4", "Independent builds", "Designed, built and run on my own"],
                ["#enterprise", "6", "Enterprise case studies", "Architecture and delivery for clients"],
              ].map(([href, n, t, d]) => (
                <a key={href} href={href} className="row" style={{ gridTemplateColumns: "56px minmax(0, 1fr) auto", gap: "16px", padding: "20px 0", alignItems: "center" }}>
                  <span style={{ fontFamily: "var(--serif)", fontSize: "34px", lineHeight: 1 }}>{n}</span>
                  <span style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <span className="t" style={{ fontSize: "21px" }}>{t}</span>
                    <span className="body" style={{ fontSize: "14px" }}>{d}</span>
                  </span>
                  <span aria-hidden="true">&darr;</span>
                </a>
              ))}
            </nav>
          </div>
        </section>

        <section className="navy" id="independent">
          <div className="wrap" style={{ paddingTop: "72px", paddingBottom: "72px" }}>
            <div className="lab" style={{ marginBottom: "40px" }}>Independent builds &middot; Flagship</div>
            <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 5fr) minmax(0, 7fr)", gap: "48px 72px", alignItems: "start" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                <h2 className="d-page">NexusRetail</h2>
                <p style={{ fontSize: "18px", lineHeight: 1.65, color: "var(--navy-muted)" }}>
                  A multi-tenant SaaS platform, designed, deployed and operated on my own in a real AWS account.
                  Every layer is defined in Terraform, with tenant isolation in Cognito, a two-zone network and
                  monitoring wired to alarms.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 28px", paddingTop: "8px" }}>
                  <Link href="/nexusretail" className="alink">Architecture walkthrough &rarr;</Link>
                  <a href="https://www.youtube.com/watch?v=K_kagA2orUU" target="_blank" rel="noopener noreferrer" className="alink">Watch the demo</a>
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

        <section className="wrap" style={{ paddingTop: "48px", paddingBottom: "72px", display: "flex", flexDirection: "column", gap: "88px" }}>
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

        <section className="wrap" id="enterprise" style={{ paddingBottom: "72px" }}>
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
