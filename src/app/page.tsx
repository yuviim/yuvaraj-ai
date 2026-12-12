import React from "react";
import Link from "next/link";
import { getLatestContent, getPillarStats } from "@/lib/content";
import { ContentStream } from "@/components/ContentStream";
import { PillarGrid } from "@/components/PillarGrid";
import { PillarPill } from "@/components/PillarPill";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const revalidate = 60;

const SELECTED_WORK = [
  {
    href: "/nexusiq",
    title: "NexusIQ",
    kind: "Multi-agent AI governance",
    line: "Text-to-SQL, RAG and federated query across Databricks, Snowflake, MySQL and Exasol, under role-based policy.",
  },
  {
    href: "/nexusretail",
    title: "NexusRetail",
    kind: "End-to-end AWS build",
    line: "VPC, ECS Fargate, Cognito, WAF, Textract and CI/CD, designed, deployed and run in a real AWS account.",
  },
  {
    href: "/convoy",
    title: "Convoy",
    kind: "Local-first data federation",
    line: "Fleet re-optimisation on Exasol Personal, with live MongoDB federation and an in-database UDF.",
  },
  {
    href: "/work#enterprise",
    title: "Enterprise delivery",
    kind: "Six production systems",
    line: "RAG platforms, document and invoice intelligence, healthcare rules and ML lending, with $16M+ in measured impact.",
  },
];

const PROOF = [
  { value: "18+", label: "years building enterprise data and AI systems" },
  { value: "$16M+", label: "measured business impact across six delivered systems" },
  { value: "3", label: "clouds in production: AWS, Azure and GCP" },
];

export default async function Home() {
  const latest = await getLatestContent(7);
  const stats = await getPillarStats();
  const counts: Record<string, number> = {};
  stats.forEach((s) => {
    counts[s.pillar] = s.count;
  });
  const totalPieces = stats.reduce((sum, s) => sum + s.count, 0);
  const featured = latest[0];
  const rest = latest.slice(1, 7);

  return (
    <>
      <SiteHeader active="none" />

      <main>
        {/* ===== HERO ===== */}
        <section className="wrap hero-grid" style={{ paddingTop: "96px", paddingBottom: "96px", alignItems: "end" }}>
          <div>
            <span className="eyebrow">Enterprise AI &amp; Data Platform Architect &middot; Chennai</span>
            <h1 style={{ marginBottom: "32px" }}>
              I design the data and AI platforms enterprises <em>actually run on</em>.
            </h1>
            <p className="lede" style={{ maxWidth: "560px", marginBottom: "40px" }}>
              Eighteen years of enterprise delivery, from Accenture to Exasol. This site is my working
              library: reference architectures, platforms I&rsquo;ve built end to end, and notes from
              putting AI into production.
            </p>
            <div style={{ display: "flex", gap: "28px", alignItems: "center", flexWrap: "wrap" }}>
              <Link href="/work" className="btn btn-pri">See the work</Link>
              <Link href="/about" className="ulink" style={{ fontWeight: 600 }}>About me</Link>
              <a href="/cv/Yuvaraj-CV.pdf" download className="ulink" style={{ fontWeight: 600 }}>Download CV</a>
            </div>
          </div>

          <figure style={{ margin: 0 }}>
            <div style={{ aspectRatio: "4/5", overflow: "hidden", border: "1px solid var(--line)", background: "var(--band)" }}>
              <img
                src="/images/yuvaraj-profile.png"
                alt="Yuvaraj"
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center", display: "block" }}
              />
            </div>
            <figcaption className="lab" style={{ marginTop: "14px", display: "flex", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
              <span>Enterprise AI &amp; Platform Architect, Exasol</span>
              <span className="lab-teal">Open to roles across India</span>
            </figcaption>
          </figure>
        </section>

        {/* ===== PROOF LINE ===== */}
        <section className="wrap">
          <div className="grid-3 proof-row">
            {PROOF.map((p) => (
              <div key={p.label} className="proof-cell">
                <div style={{ fontFamily: "var(--serif)", fontSize: "44px", lineHeight: 1, marginBottom: "10px" }}>{p.value}</div>
                <div className="body" style={{ fontSize: "15px", maxWidth: "260px" }}>{p.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ===== FEATURED ===== */}
        {featured && (
          <section className="wrap section">
            <span className="eyebrow">Latest from the library</span>
            <Link href={"/" + featured.slug} className="ed-card grid-2" style={{ alignItems: "center", color: "inherit" }}>
              <div style={{ aspectRatio: "16/10", overflow: "hidden", border: "1px solid var(--line)", background: "var(--band)" }}>
                <img
                  src={featured.coverImage || "/images/pillar-" + featured.pillar.toLowerCase() + ".png"}
                  alt=""
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </div>
              <div>
                <div style={{ marginBottom: "16px" }}><PillarPill pillar={featured.pillar} /></div>
                <h2 className="ed-card-title" style={{ marginBottom: "18px" }}>{featured.title}</h2>
                {(featured.excerpt || featured.subtitle) && (
                  <p className="lede" style={{ fontSize: "17px", marginBottom: "20px" }}>
                    {(featured.excerpt || featured.subtitle || "").slice(0, 220)}
                    {(featured.excerpt || featured.subtitle || "").length > 220 ? "…" : ""}
                  </p>
                )}
                <span className="lab">
                  {[
                    featured.publishedAt
                      ? new Date(featured.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
                      : null,
                    featured.readingTimeMin ? featured.readingTimeMin + " min read" : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </div>
            </Link>
          </section>
        )}

        {/* ===== SELECTED WORK ===== */}
        <section className="band">
          <div className="wrap section">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "24px", marginBottom: "32px", flexWrap: "wrap" }}>
              <div>
                <span className="eyebrow">Selected work</span>
                <h2>Built end to end, <em>not stopped at a diagram</em>.</h2>
              </div>
              <Link href="/work" className="ulink" style={{ fontWeight: 600 }}>All work</Link>
            </div>
            <div>
              {SELECTED_WORK.map((w, i) => (
                <Link key={w.href} href={w.href} className="index-row index-row-wide">
                  <span className="num">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <div className="lab lab-teal" style={{ marginBottom: "8px" }}>{w.kind}</div>
                    <div className="title" style={{ fontSize: "30px" }}>{w.title}</div>
                  </div>
                  <p className="body" style={{ fontSize: "15.5px" }}>{w.line}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ===== TOPICS ===== */}
        <section className="wrap section">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "24px", marginBottom: "32px", flexWrap: "wrap" }}>
            <div>
              <span className="eyebrow">The library &middot; {totalPieces} pieces</span>
              <h2>Five areas I work in every day.</h2>
            </div>
            <Link href="/articles" className="ulink" style={{ fontWeight: 600 }}>Browse the library</Link>
          </div>
          <PillarGrid counts={counts} />
        </section>

        {/* ===== RECENT ===== */}
        {rest.length > 0 && (
          <section className="wrap" style={{ paddingBottom: "96px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "24px", marginBottom: "32px", borderTop: "1px solid var(--line)", paddingTop: "56px", flexWrap: "wrap" }}>
              <div>
                <span className="eyebrow">Recently published</span>
                <h2>Articles, videos and notes.</h2>
              </div>
              <Link href="/articles" className="ulink" style={{ fontWeight: 600 }}>See everything</Link>
            </div>
            <ContentStream items={rest} />
          </section>
        )}

        {/* ===== HIRING (INDIA) ===== */}
        <section className="navy">
          <div className="wrap section grid-2" style={{ alignItems: "end" }}>
            <div>
              <span className="eyebrow lab-teal">For hiring managers in India</span>
              <h2 style={{ fontSize: "44px" }}>
                Looking for a senior AI or data platform architect?
              </h2>
            </div>
            <div>
              <p style={{ color: "var(--navy-muted)", fontSize: "17px", lineHeight: 1.65, marginBottom: "32px" }}>
                I&rsquo;m open to enterprise AI and data platform architecture roles across India, with
                product companies, global capability centres and enterprise teams. I bring hands-on
                delivery in BFSI, healthcare and fintech, across AWS, Azure and GCP.
              </p>
              <div style={{ display: "flex", gap: "28px", alignItems: "center", flexWrap: "wrap" }}>
                <Link href="/contact" className="btn" style={{ background: "#fff", color: "var(--ink)", borderColor: "#fff" }}>
                  Start a conversation
                </Link>
                <a href="/cv/Yuvaraj-CV.pdf" download className="ulink" style={{ fontWeight: 600 }}>Download CV</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
