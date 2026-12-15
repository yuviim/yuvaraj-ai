import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RelatedContent, PROJECTS } from "@/components/RelatedContent";
import { prisma } from "@/lib/db";

export const revalidate = 60;

const DIAGRAM = "/images/firstpass-architecture.png";
const REPO = "https://github.com/yuviim/claim-denial-prevention-engine";

export const metadata: Metadata = {
  title: "FirstPass: Claim Denial Prevention on Exasol | Yuvaraj",
  description:
    "Predicts and prevents healthcare claim denials before submission: in-database machine learning, live EHR federation, explainable risk scores and a read-only AI agent, all on one Exasol database.",
  openGraph: {
    title: "FirstPass: Claim Denial Prevention on Exasol",
    description: "In-database ML, live federation and a governed AI agent for healthcare claims. Built on synthetic data.",
    images: [DIAGRAM],
  },
};

const capabilities = [
  { t: "Pre-submit scoring", d: "Every pending claim gets a denial-risk score, its top risk factors and a route: auto-submit, human review or block." },
  { t: "In-database ML", d: "XGBoost, LightGBM and scikit-learn models run as Python UDFs inside Exasol, next to the data." },
  { t: "Explain and fix", d: "TreeSHAP shows why a claim is risky. Each fix re-scores the claim in the database and is audited." },
  { t: "Live federation", d: "Hospital EHR data in PostgreSQL is queried live, not copied. FHIR R4 and Kafka feeds come in alongside it." },
  { t: "Governed AI agent", d: "Plain-English questions become SQL through the Exasol MCP server, as a read-only user with no access to patient tables." },
  { t: "Appeals and monitoring", d: "Claude drafts appeal letters without receiving patient data. Accuracy and drift are tracked in SQL." },
];

const results = [
  ["10M", "claims on a 2-vCPU laptop VM, with most dashboard queries under 250 ms"],
  ["~16,000", "claims scored per second by the denial-risk model, in-database"],
  ["0.46 GB", "to hold 10 million claims, compressed in Exasol"],
];

const decisions = [
  { t: "Bring the models to the data", d: "Scoring runs as UDFs where the claims already live, so there is no separate ML serving platform and no claims export to keep in sync." },
  { t: "The AI agent gets its own narrow login", d: "Ask FirstPass uses a least-privilege, read-only database user. Patient tables are never granted to it, so the limit is enforced by the database and not by a prompt." },
  { t: "Payer rules can override the model", d: "When a payer rule settles the prior-authorisation question, the rule wins. The model is there for the cases that rules don't cover." },
  { t: "Federate the EHR, don't copy it", d: "Authorisations, notes and coverage stay in the source system and are read live when a claim needs them." },
];

export default async function FirstPassPage() {
  // Link the case study only once it is published.
  const article = await prisma.contentItem.findFirst({
    where: { status: "PUBLISHED", title: { startsWith: "FirstPass" } },
    orderBy: { publishedAt: "desc" },
    select: { slug: true },
  });

  return (
    <div>
      <SiteHeader active="work" />
      <main className="wrap" style={{ paddingTop: "48px", paddingBottom: "72px", display: "flex", flexDirection: "column", gap: "88px" }}>
        <section style={{ maxWidth: "860px", display: "flex", flexDirection: "column", gap: "24px" }}>
          <div className="lab">Independent build &middot; Healthcare AI</div>
          <h1 className="d-page">FirstPass: stop claim denials before they happen.</h1>
          <p className="intro">
            A claim denial prevention engine that runs on one Exasol database: the data, the machine learning
            models, the business rules and the AI agent&rsquo;s access. It checks every claim before it goes out,
            explains the risk and lets the billing team fix it first.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 28px" }}>
            <a href="#demo" className="alink">Watch the walkthrough &darr;</a>
            {article && <Link href={"/" + article.slug} className="alink">Read the case study &rarr;</Link>}
            <a href={REPO} target="_blank" rel="noopener noreferrer" className="alink">View the code &rarr;</a>
          </div>
          <p className="muted" style={{ fontSize: "14px" }}>Built entirely on synthetic data. No real patients, providers or payers.</p>
        </section>

        <section>
          <div className="lab" style={{ marginBottom: "20px" }}>What it does</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "0 40px", borderTop: "1px solid var(--ink)" }}>
            {capabilities.map((c) => (
              <div key={c.t} style={{ padding: "26px 0", borderBottom: "1px solid var(--line)" }}>
                <h2 style={{ fontFamily: "var(--sans)", fontSize: "17px", fontWeight: 600, letterSpacing: 0, marginBottom: "8px" }}>{c.t}</h2>
                <p className="body" style={{ fontSize: "15px" }}>{c.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="lab" style={{ marginBottom: "16px" }}>Reference architecture</div>
          <h2 className="d-section" style={{ marginBottom: "32px" }}>One database, from raw claim to decision.</h2>
          <a href={DIAGRAM} target="_blank" rel="noopener noreferrer" style={{ display: "block", cursor: "zoom-in" }}>
            <img
              src={DIAGRAM}
              alt="FirstPass architecture: EHR, payer portal, FHIR and Kafka sources feed Exasol, which holds the claims, runs the models and serves the app, AI agent, alerts and model registry."
              width={2000}
              height={1250}
              style={{ width: "100%", height: "auto", display: "block", border: "1px solid var(--line)" }}
            />
          </a>
          <p className="muted" style={{ fontSize: "13px", marginTop: "12px" }}>Click to view full size</p>
        </section>

        <section>
          <div className="lab" style={{ marginBottom: "20px" }}>Measured on a laptop</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: "32px 40px", borderTop: "1px solid var(--ink)", paddingTop: "32px" }}>
            {results.map(([n, d]) => (
              <div key={n}>
                <div className="d-page" style={{ fontFamily: "var(--serif)", marginBottom: "12px" }}>{n}</div>
                <p className="body" style={{ fontSize: "15px", maxWidth: "300px" }}>{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="demo" style={{ scrollMarginTop: "32px" }}>
          <div className="lab" style={{ marginBottom: "16px" }}>Full walkthrough</div>
          <h2 className="d-section" style={{ marginBottom: "32px" }}>Every screen, then how Exasol runs it.</h2>
          <div style={{ aspectRatio: "16/9", border: "1px solid var(--line)" }}>
            <iframe
              src="https://www.youtube.com/embed/2fyCaVASJs4"
              title="FirstPass walkthrough"
              loading="lazy"
              style={{ width: "100%", height: "100%", border: 0, display: "block" }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </section>

        <section>
          <div className="lab" style={{ marginBottom: "20px" }}>Design decisions</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 400px), 1fr))", gap: "0 56px", borderTop: "1px solid var(--ink)" }}>
            {decisions.map((d) => (
              <div key={d.t} style={{ padding: "28px 0", borderBottom: "1px solid var(--line)" }}>
                <h3 style={{ fontSize: "25px", lineHeight: 1.25, marginBottom: "10px" }}>{d.t}</h3>
                <p className="body" style={{ fontSize: "16px" }}>{d.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section style={{ borderTop: "1px solid var(--ink)", paddingTop: "40px", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "24px" }}>
          <h2 className="d-cta" style={{ maxWidth: "700px" }}>Want to see a claim fixed before it leaves?</h2>
          <Link href="/contact" className="alink" style={{ fontSize: "18px" }}>Get in touch &rarr;</Link>
        </section>
      </main>
      <RelatedContent
        heading="Related"
        keywords={["FirstPass"]}
        pillars={PROJECTS.find((p) => p.name === "FirstPass")!.pillars}
        projects={PROJECTS.filter((p) => p.name !== "FirstPass")}
      />
      <SiteFooter />
    </div>
  );
}
