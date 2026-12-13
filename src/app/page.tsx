import React from "react";
import Link from "next/link";
import { getLatestContent } from "@/lib/content";
import { prisma } from "@/lib/db";
import { PILLARS, PILLAR_META, cleanTitle, entryMeta, formatDate, getSeries } from "@/lib/library";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const revalidate = 60;

const EMPLOYERS = ["Exasol", "Maveric Systems", "EXL", "Crayon Data", "Applied Data Finance", "Accenture"];

const OUTCOMES = [
  { value: "$1.5M", text: "saved each year by moving a manual invoice cycle onto GCP Document AI and BigQuery." },
  { value: "−90%", text: "cycle time on policy logic and medical reviews, with a GenAI rule platform for US healthcare." },
  { value: "AED 4M+", text: "in revenue from a recommendation engine delivered to more than seven banks." },
];

const num = (i: number) => String(i + 1).padStart(2, "0");

export default async function Home() {
  const latest = await getLatestContent(4);
  const agentic = await prisma.contentItem.findMany({
    where: { pillar: "AA", format: "ARTICLE", status: "PUBLISHED" },
    select: { title: true, slug: true, pillar: true, format: true, publishedAt: true },
  });
  const seriesStart = getSeries("AA", agentic)[0]?.item;

  const startHere = [
    {
      href: seriesStart ? "/" + seriesStart.slug : "/hub/aa",
      title: "Building Enterprise Agentic AI Systems",
      text: "A 9-layer reference architecture for enterprise agents. Part 1 of the deep-dive series.",
      label: "Series · Article",
    },
    {
      href: "/nexusiq",
      title: "NexusIQ",
      text: "Multi-agent AI with federated query across Databricks, Snowflake, MySQL and Exasol, with role-based governance.",
      label: "Flagship platform",
    },
    {
      href: "/nexusretail",
      title: "NexusRetail",
      text: "VPC, ECS Fargate, Cognito, WAF, Textract and CI/CD, designed, deployed and operated in a real AWS account.",
      label: "Built solo on AWS",
    },
    {
      href: "/work#enterprise",
      title: "Systems I’ve designed and delivered",
      text: "Six production systems in financial services, healthcare and fintech, with architecture, stack and measured impact.",
      label: "Enterprise work",
    },
  ];

  return (
    <>
      <SiteHeader active="none" />

      <main>
        <section className="wrap" style={{ paddingTop: "96px", paddingBottom: "88px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 7fr) minmax(0, 5fr)", gap: "72px", alignItems: "end" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "36px" }}>
              <div className="lab">Enterprise AI Architecture Library</div>
              <h1 className="d-hero">Practical reference architectures for enterprise AI.</h1>
              <p className="intro" style={{ maxWidth: "600px" }}>
                Eighteen years of building data and AI systems in financial services, healthcare and fintech,
                written down as reference designs, deep-dives and videos. I&rsquo;m Yuvaraj, Enterprise AI &amp;
                Platform Architect at Exasol.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 32px" }}>
                {latest[0] && <Link href={"/" + latest[0].slug} className="alink">Read the latest article &rarr;</Link>}
                <Link href="/work" className="alink">See selected work</Link>
              </div>
            </div>
            <figure style={{ margin: 0, display: "flex", flexDirection: "column", gap: "14px" }}>
              <img
                src="/images/yuvaraj-profile.png"
                alt="Portrait of Yuvaraj"
                style={{ width: "100%", aspectRatio: "4 / 5", objectFit: "cover", display: "block", background: "#E6E1D6" }}
              />
              <figcaption className="lab" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "4px 12px" }}>
                <span>Chennai, India</span>
                <span>Open to roles in India and abroad</span>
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

        <section className="wrap" style={{ paddingTop: "120px", paddingBottom: "120px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 4fr) minmax(0, 8fr)", gap: "24px 72px", marginBottom: "48px" }}>
            <div className="lab">Start here</div>
            <h2 className="d-section">Four ways into the library, from first principles to production systems.</h2>
          </div>
          <div style={{ borderTop: "1px solid var(--ink)" }}>
            {startHere.map((s, i) => (
              <Link key={s.title} href={s.href} className="row stack" style={{ gridTemplateColumns: "72px minmax(0, 5fr) minmax(0, 5fr) 170px", gap: "32px", padding: "34px 0" }}>
                <span className="lab">{num(i)}</span>
                <span className="t" style={{ fontSize: "30px", lineHeight: 1.2 }}>{s.title}</span>
                <span className="body" style={{ lineHeight: 1.6 }}>{s.text}</span>
                <span className="lab ta-r">{s.label}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="navy">
          <div className="wrap" style={{ paddingTop: "120px", paddingBottom: "120px" }}>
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
          <section className="wrap" style={{ paddingTop: "120px", paddingBottom: "96px" }}>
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

        <section className="wrap" style={{ paddingTop: "24px", paddingBottom: "120px" }}>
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
          <div className="wrap stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 8fr) minmax(0, 4fr)", gap: "40px 72px", alignItems: "end", paddingTop: "112px", paddingBottom: "112px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div className="lab">Availability</div>
              <h2 className="d-band">Open to enterprise AI architecture roles, in India and abroad.</h2>
              <p className="body" style={{ fontSize: "18px", lineHeight: 1.6 }}>
                18 years of enterprise delivery. Product companies, global capability centres and enterprise teams.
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
