import React from "react";
import { prisma } from "@/lib/db";
import { PillarPill } from "@/components/PillarPill";
import { ContentCard } from "@/components/ContentCard";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const revalidate = 60;

const pillarMeta: Record<string, { title: string; desc: string; img: string }> = {
  DP: {
    title: "Modern AI Data Platforms",
    desc: "Warehouses, lakehouses, federation, MPP engines, and the data layer that powers enterprise AI.",
    img: "/images/pillar-dp.png",
  },
  ES: {
    title: "Enterprise AI, in production",
    desc: "AI gateways, policy engines, governance frameworks, audit systems, and operational control planes.",
    img: "/images/pillar-es.png",
  },
  AA: {
    title: "Enterprise Agentic AI",
    desc: "Multi-agent orchestration, MCP, tool use, memory systems, planning, and human-in-the-loop patterns.",
    img: "/images/pillar-aa.png",
  },
  SV: {
    title: "Sovereign AI Systems",
    desc: "Data residency, trust boundaries, compliance enforcement, encryption, and regional AI infrastructure.",
    img: "/images/pillar-sv.png",
  },
  KX: {
    title: "Know Exasol",
    desc: "Deep technical walkthroughs of Exasol's MPP architecture, query optimizer, virtual schemas, and federation engine.",
    img: "/images/pillar-kx.png",
  },
};

const validPillars = ["DP", "ES", "AA", "SV", "KX"];

export function generateStaticParams() {
  return validPillars.map((pillar) => ({ pillar: pillar.toLowerCase() }));
}

interface HubContentItem {
  id: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  coverImage?: string | null;
  pillar: string;
  source: string;
  format: string;
  body?: string | null;
  readingTimeMin?: number | null;
  publishedAt?: Date | string | null;
}

export default async function HubPage({ params }: { params: { pillar: string } }) {
  const pillar = params.pillar.toUpperCase();

  if (!validPillars.includes(pillar)) return notFound();

  const meta = pillarMeta[pillar];

  const articles = await prisma.contentItem.findMany({
    where: { pillar, format: "ARTICLE", status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
  });

  const videos = await prisma.contentItem.findMany({
    where: { pillar, format: "VIDEO", status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
  });

  const others = await prisma.contentItem.findMany({
    where: {
      pillar,
      status: "PUBLISHED",
      format: { notIn: ["ARTICLE", "VIDEO"] },
    },
    orderBy: { publishedAt: "desc" },
  });

  const totalCount = articles.length + videos.length + others.length;

  const sectionHead = (title: string, count: number) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "24px", borderBottom: "1px solid var(--ink)", paddingBottom: "14px", marginBottom: "40px" }}>
      <h2 style={{ fontSize: "32px" }}>{title}</h2>
      <span className="lab">{count}</span>
    </div>
  );

  return (
    <div>
      <SiteHeader active="library" />

      <main className="wrap" style={{ paddingTop: "72px", paddingBottom: "96px" }}>
        <div style={{ marginBottom: "40px" }}>
          <Link href="/articles" className="ulink" style={{ fontSize: "14px", fontWeight: 600 }}>&larr; Library</Link>
        </div>

        <div className="hero-grid" style={{ marginBottom: "96px", alignItems: "end" }}>
          <div>
            <div style={{ marginBottom: "18px" }}>
              <PillarPill pillar={pillar} />
            </div>
            <h1 style={{ marginBottom: "24px" }}>{meta.title}</h1>
            <p className="lede" style={{ marginBottom: "28px", maxWidth: "560px" }}>{meta.desc}</p>
            <div className="lab" style={{ display: "flex", gap: "24px", flexWrap: "wrap", borderTop: "1px solid var(--line)", paddingTop: "14px" }}>
              <span>{totalCount} pieces</span>
              <span>{articles.length} articles</span>
              <span>{videos.length} videos</span>
            </div>
          </div>
          <div style={{ border: "1px solid var(--line)", overflow: "hidden", aspectRatio: "16/10", background: "var(--band)" }}>
            <img src={meta.img} alt={meta.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </div>
        </div>

        {articles.length > 0 && (
          <section style={{ marginBottom: "96px" }}>
            {sectionHead("Articles", articles.length)}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", columnGap: "40px", rowGap: "56px" }}>
              {articles.map((item: HubContentItem) => (
                <ContentCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {videos.length > 0 && (
          <section style={{ marginBottom: "96px" }}>
            {sectionHead("Videos", videos.length)}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", columnGap: "40px", rowGap: "56px" }}>
              {videos.map((video: HubContentItem) => {
                const ytMatch = (video.body || "").match(/youtube\.com\/watch\?v=([^&\s]+)/) || (video.body || "").match(/youtu\.be\/([^?\s]+)/);
                const ytId = ytMatch ? ytMatch[1] : null;
                const thumb = ytId ? `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg` : null;

                return (
                  <Link key={video.id} href={"/" + video.slug} className="ed-card" style={{ display: "block", color: "inherit" }}>
                    <div style={{ aspectRatio: "16/9", position: "relative", overflow: "hidden", border: "1px solid var(--line)", background: "var(--ink)", marginBottom: "16px" }}>
                      {thumb && <img src={thumb} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
                      <span className="lab" style={{ position: "absolute", left: "12px", bottom: "10px", color: "#fff", background: "rgba(14,22,33,.8)", padding: "3px 8px" }}>
                        &#9654; Watch
                      </span>
                    </div>
                    <h4 className="ed-card-title" style={{ fontSize: "21px", lineHeight: 1.25, marginBottom: "8px" }}>{video.title}</h4>
                    <span className="lab" style={{ fontSize: "11px" }}>
                      {video.publishedAt ? new Date(video.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Draft"}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {others.length > 0 && (
          <section style={{ marginBottom: "96px" }}>
            {sectionHead("Notes and diagrams", others.length)}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", columnGap: "40px", rowGap: "56px" }}>
              {others.map((item: HubContentItem) => (
                <ContentCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {totalCount === 0 && (
          <p className="body" style={{ padding: "48px 0" }}>Nothing published in this topic yet.</p>
        )}

        <section>
          <span className="eyebrow">Other topics</span>
          <div style={{ borderTop: "1px solid var(--ink)" }}>
            {validPillars.filter((p) => p !== pillar).map((p, i) => (
              <Link key={p} href={"/hub/" + p.toLowerCase()} className="index-row" style={{ gridTemplateColumns: "64px 1fr auto", padding: "20px 0" }}>
                <span className="num">{String(i + 1).padStart(2, "0")}</span>
                <span className="title" style={{ fontSize: "22px" }}>{pillarMeta[p].title}</span>
                <span className="lab" aria-hidden>&rarr;</span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
