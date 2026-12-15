import React from "react";
import Link from "next/link";
import { getLatestContent } from "@/lib/content";
import { PILLARS, PILLAR_META, cleanTitle, entryMeta, formatDate } from "@/lib/library";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const revalidate = 60;

const EMPLOYERS = ["Exasol", "Maveric Systems", "EXL", "Crayon Data", "Applied Data Finance", "Accenture"];

const OUTCOMES = [
  { value: "$1.5M", text: "in annual savings supported by moving a manual invoice cycle onto GCP Document AI and BigQuery." },
  { value: "−90%", text: "cycle time on policy logic and medical reviews, with a GenAI rule platform for US healthcare." },
  { value: "AED 4M", text: "in incremental and affiliate revenue, supported by a recommendation engine delivered to more than seven banks." },
];

const PROJECTS = [
  {
    href: "/nexusretail",
    title: "NexusRetail",
    text: "VPC, ECS Fargate, Cognito, WAF, Textract and CI/CD, designed, deployed and operated in a real AWS account.",
    label: "Flagship · Built solo on AWS",
  },
  {
    href: "/firstpass",
    title: "FirstPass",
    text: "Predicts, explains and fixes healthcare claim denials before submission, with machine learning inside the database.",
    label: "Healthcare AI",
  },
  {
    href: "/nexusiq",
    title: "NexusIQ",
    text: "Multi-agent AI with federated query across Databricks, Snowflake, MySQL and Exasol, with role-based governance.",
    label: "Multi-agent AI",
  },
  {
    href: "/convoy",
    title: "Convoy",
    text: "Fleet re-optimisation with live MongoDB federation and an XGBoost demand model, running on one machine.",
    label: "Local-first",
  },
];

const num = (i: number) => String(i + 1).padStart(2, "0");

export default async function Home() {
  const latest = await getLatestContent(4);

  return (
    <>
      <SiteHeader active="none" />

      <main>
        <section className="wrap" style={{ paddingTop: "48px", paddingBottom: "56px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 8fr) minmax(0, 4fr)", gap: "72px", alignItems: "end" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div className="lab page-lab">Enterprise AI &amp; Data Platform Architecture</div>
              <h1 className="d-hero">Designing enterprise systems where data, intelligence and cloud infrastructure come together.</h1>
              <p className="page-intro" style={{ maxWidth: "820px" }}>
                I&rsquo;m Yuvaraj: 18+ years across solution architecture, technology delivery and enterprise transformation,
                and Product Evangelist at Exasol. I explore complex problems through reference architectures, working
                implementations and independent technical perspectives.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 32px" }}>
                <Link href="/work" className="alink">Explore case studies &rarr;</Link>
                <Link href="/research" className="alink">Read my perspectives &rarr;</Link>
              </div>
              <dl style={{ display: "flex", flexWrap: "wrap", gap: "16px 48px", margin: "8px 0 0", borderTop: "1px solid var(--line)", paddingTop: "20px" }}>
                {[["18+", "Years of experience"], ["4", "Independent platforms"], ["6", "Enterprise case studies"]].map(([n, l]) => (
                  <div key={l} style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    <dt style={{ fontFamily: "var(--serif)", fontSize: "34px", lineHeight: 1.1 }}>{n}</dt>
                    <dd className="lab" style={{ margin: 0 }}>{l}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <figure style={{ margin: 0, display: "flex", flexDirection: "column", gap: "14px" }}>
              <img
                src="/images/yuvaraj-portrait.jpg"
                alt="Portrait of Yuvaraj"
                style={{ width: "100%", aspectRatio: "1 / 1", objectFit: "cover", objectPosition: "center top", display: "block", background: "#E6E1D6" }}
              />
              <figcaption className="lab" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "4px 12px" }}>
                <span>Chennai, India</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section style={{ borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
          <div className="wrap" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 44px", paddingTop: "26px", paddingBottom: "26px" }}>
            <span className="lab">Delivered at</span>
            {EMPLOYERS.map((e) => (
              <span key={e} className="body" style={{ fontFamily: "var(--serif)", fontSize: "21px", lineHeight: 1.3 }}>{e}</span>
            ))}
          </div>
        </section>

        <section id="projects" className="wrap" style={{ paddingTop: "96px", paddingBottom: "80px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 4fr) minmax(0, 8fr)", gap: "24px 72px", marginBottom: "48px" }}>
            <div className="lab">Independent projects</div>
            <h2 className="d-section">Four platforms I designed and built on my own, end to end.</h2>
          </div>
          <div style={{ borderTop: "1px solid var(--ink)" }}>
            {PROJECTS.map((s, i) => (
              <Link key={s.title} href={s.href} className="row stack" style={{ gridTemplateColumns: "72px minmax(0, 5fr) minmax(0, 5fr) 170px", gap: "32px", padding: "34px 0" }}>
                <span className="lab">{num(i)}</span>
                <span className="t" style={{ fontSize: "30px", lineHeight: 1.2 }}>{s.title}</span>
                <span className="body" style={{ lineHeight: 1.6 }}>{s.text}</span>
                <span className="lab ta-r">{s.label}</span>
              </Link>
            ))}
          </div>
          <Link href="/work#enterprise" className="alink" style={{ display: "inline-block", marginTop: "36px" }}>Enterprise systems I&rsquo;ve delivered &rarr;</Link>
        </section>

        <section className="navy">
          <div className="wrap" style={{ paddingTop: "80px", paddingBottom: "80px" }}>
            <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 4fr) minmax(0, 8fr)", gap: "24px 72px", marginBottom: "56px" }}>
              <div className="lab">Five topics</div>
              <h2 className="d-section">The library is organised the way enterprise AI is built: from the data layer up.</h2>
            </div>
            <div style={{ borderTop: "1px solid #F2EFE8" }}>
              {PILLARS.map((p, i) => (
                <Link key={p} href={"/hub/" + p.toLowerCase()} className="row stack" style={{ gridTemplateColumns: "72px 64px minmax(0, 6fr) minmax(0, 5fr) 80px", gap: "28px", padding: "30px 0" }}>
                  <span className="lab hide-m">{num(i)}</span>
                  <span className="lab lab-teal">{p}</span>
                  <span className="t" style={{ fontSize: "38px", lineHeight: 1.15 }}>{PILLAR_META[p].title}</span>
                  <span style={{ lineHeight: 1.6, color: "var(--navy-muted)" }}>{PILLAR_META[p].line}</span>
                  <span className="ta-r" style={{ fontSize: "15px", textDecoration: "underline", textUnderlineOffset: "5px" }}>Open</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {latest.length > 0 && (
          <section className="wrap" style={{ paddingTop: "80px", paddingBottom: "96px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "20px", marginBottom: "40px" }}>
              <h2 className="d-section">Recently published</h2>
              <Link href="/articles" className="alink">The full library &rarr;</Link>
            </div>
            <div style={{ borderTop: "1px solid var(--ink)" }}>
              {latest.map((item) => (
                <Link key={item.id} href={"/" + item.slug} className="row stack" style={{ gridTemplateColumns: "130px 56px minmax(0, 1fr) 200px", gap: "28px", padding: "28px 0" }}>
                  <span className="lab">{formatDate(item.publishedAt)}</span>
                  <span className="lab hide-m">{item.pillar}</span>
                  <span className="t" style={{ fontSize: "26px", lineHeight: 1.25 }}>{cleanTitle(item.title)}</span>
                  <span className="lab ta-r">{entryMeta(item)}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="wrap" style={{ paddingTop: "24px", paddingBottom: "80px" }}>
          <div className="lab" style={{ marginBottom: "40px" }}>Selected outcomes</div>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
            {OUTCOMES.map((o, i) => (
              <div
                key={o.value}
                className="outcome"
                style={{
                  padding: i === 0 ? "8px 40px 8px 0" : i === 2 ? "8px 0 8px 40px" : "8px 40px",
                  borderRight: i < 2 ? "1px solid var(--line)" : undefined,
                  display: "flex", flexDirection: "column", gap: "14px",
                }}
              >
                <span style={{ fontFamily: "var(--serif)", fontSize: "64px", lineHeight: 1, letterSpacing: "-0.02em" }}>{o.value}</span>
                <span className="body" style={{ lineHeight: 1.6 }}>{o.text}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: "44px" }}>
            <Link href="/work#enterprise" className="alink">All six case studies &rarr;</Link>
          </div>
        </section>

        <section className="band" style={{ borderTop: "1px solid var(--line)" }}>
          <div className="wrap stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 8fr) minmax(0, 4fr)", gap: "40px 72px", alignItems: "end", paddingTop: "80px", paddingBottom: "80px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div className="lab">Contact</div>
              <h2 className="d-band">Have an enterprise AI or data platform question? Let&rsquo;s talk.</h2>
              <p className="body" style={{ fontSize: "18px", lineHeight: 1.6 }}>
                18+ years across architecture and enterprise delivery.
              </p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "18px", fontSize: "18px" }}>
              <Link href="/contact" className="alink">Get in touch &rarr;</Link>
              <a href="/cv/Yuvaraj-CV.pdf" download className="alink">Download CV &darr;</a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
