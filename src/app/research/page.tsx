import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PILLARS, PILLAR_META, cleanTitle } from "@/lib/library";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Perspectives: How I See the Industry Evolving",
  description:
    "Field notes on emerging technologies — AI architectures, data systems, agent frameworks, vector databases, and experiment logs.",
  openGraph: {
    title: "Perspectives | Yuvaraj",
    description: "Field notes on emerging technologies — AI architectures, data systems, agent frameworks.",
    images: ["/og-image.png"],
  },
};

const SCOPE = [
  "Industry trends and technology shifts",
  "Enterprise architecture challenges",
  "Technology and platform comparisons",
  "Architectural opinions and trade-offs",
  "Emerging technologies and their implications",
];

const part = (d: Date, opts: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-GB", { ...opts, timeZone: "Asia/Kolkata" });

export default async function ResearchPage() {
  const notes = await prisma.contentItem.findMany({
    where: { status: "PUBLISHED", format: { in: ["RESEARCH", "NOTE"] } },
    orderBy: [{ publishedAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
  });
  const topics = PILLARS.map((p) => ({ p, count: notes.filter((n) => n.pillar === p).length })).filter((t) => t.count > 0);

  return (
    <div>
      <SiteHeader active="research" />
      <main>
        <section className="wrap" style={{ paddingTop: "48px", paddingBottom: "88px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "14px" }}>
            <div className="lab page-lab">Perspectives &middot; Independent analysis</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <h1 className="d-page">Looking beyond the technology to understand what it means for enterprise architecture.</h1>
              <p className="page-intro">
                Independent perspectives on industry shifts, emerging technologies, architectural challenges and the
                decisions shaping modern enterprise systems.
              </p>
            </div>
          </div>
        </section>

        <section className="wrap" style={{ paddingBottom: "72px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 4fr) minmax(0, 8fr)", gap: "56px 72px", alignItems: "start" }}>
            <aside style={{ display: "flex", flexDirection: "column", gap: "40px", fontSize: "15px" }}>
              <div className="body" style={{ borderTop: "1px solid var(--ink)", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <span className="lab">What goes here</span>
                {SCOPE.map((s) => <span key={s}>{s}</span>)}
              </div>
              {topics.length > 0 && (
                <div style={{ borderTop: "1px solid var(--ink)", paddingTop: "20px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "12px" }}>
                  <span className="lab">By topic</span>
                  {topics.map(({ p, count }) => (
                    <Link key={p} href={"/hub/" + p.toLowerCase()} className="ulink">
                      {PILLAR_META[p].short} <span className="muted">&middot; {count}</span>
                    </Link>
                  ))}
                </div>
              )}
            </aside>
            <div style={{ borderTop: "1px solid var(--ink)" }}>
              {notes.length === 0 && <p className="body" style={{ padding: "40px 0" }}>The first field note is on its way.</p>}
              {notes.map((n) => (
                <Link key={n.id} href={"/" + n.slug} className="row stack" style={{ gridTemplateColumns: "120px minmax(0, 1fr)", gap: "32px", padding: "40px 0", alignItems: "start" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {n.publishedAt && (
                      <>
                        <span style={{ fontFamily: "var(--serif)", fontSize: "56px", lineHeight: 1 }}>{part(n.publishedAt, { day: "numeric" })}</span>
                        <span className="lab">{part(n.publishedAt, { month: "short", year: "numeric" })}</span>
                      </>
                    )}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    <span className="lab">
                      {PILLAR_META[n.pillar]?.short ?? n.pillar}{n.readingTimeMin ? ` · ${n.readingTimeMin} min` : ""}
                    </span>
                    <span className="t" style={{ fontSize: "36px", lineHeight: 1.2, letterSpacing: "-0.01em" }}>{cleanTitle(n.title)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="band" style={{ borderTop: "1px solid var(--line)" }}>
          <div className="wrap" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "24px", paddingTop: "80px", paddingBottom: "80px" }}>
            <h2 className="d-cta" style={{ maxWidth: "760px" }}>Have thoughts on these explorations? I read every reply.</h2>
            <Link href="/contact" className="alink" style={{ fontSize: "18px" }}>Write to me &rarr;</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
