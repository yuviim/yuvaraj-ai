import React from "react";
import { prisma } from "@/lib/db";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContentStream } from "@/components/ContentStream";
import Link from "next/link";
import type { Metadata } from "next";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Library: articles, videos and diagrams",
  description:
    "Every article, video, and diagram published on yuvarajai.com — data platforms, agentic AI, sovereign AI, governance, and Exasol internals.",
  openGraph: {
    title: "Articles | Yuvaraj — Enterprise AI Architecture Library",
    description: "Every article, video, and diagram published on yuvarajai.com.",
    images: ["/og-image.png"],
  },
};

const topicLabels: Record<string, string> = {
  DP: "Data Platforms",
  ES: "Enterprise AI",
  AA: "Agentic AI",
  SV: "Sovereign AI",
  KX: "Know Exasol",
};

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: { topic?: string };
}) {
  const activeTopic = searchParams.topic?.toUpperCase();

  const items = await prisma.contentItem.findMany({
    where: {
      status: "PUBLISHED",
      ...(activeTopic && Object.keys(topicLabels).includes(activeTopic)
        ? { pillar: activeTopic }
        : {}),
    },
    orderBy: [{ publishedAt: { sort: "desc", nulls: "first" } }, { createdAt: "desc" }],
  });

  const allCounts = await prisma.contentItem.groupBy({
    by: ["pillar"],
    where: { status: "PUBLISHED" },
    _count: true,
  });
  const countByPillar: Record<string, number> = {};
  allCounts.forEach((c: { pillar: string; _count: number }) => { countByPillar[c.pillar] = c._count; });
  const totalCount = allCounts.reduce((sum: number, c: { _count: number }) => sum + c._count, 0);

  return (
    <div>
      <SiteHeader active="library" />
      <main className="wrap" style={{ paddingTop: "88px", paddingBottom: "112px" }}>
        <div style={{ marginBottom: "48px", maxWidth: "760px" }}>
          <span className="eyebrow">The library &middot; {totalCount} pieces</span>
          <h1 style={{ marginBottom: "24px" }}>
            Articles, videos and <em>diagrams</em>.
          </h1>
          <p className="lede">
            Everything published on this site, newest first, across the five areas I work in:
            data platforms, enterprise AI, agentic AI, sovereign AI and Exasol internals.
          </p>
        </div>

        <nav className="tabs" aria-label="Filter by topic" style={{ marginBottom: "48px" }}>
          <Link href="/articles" className="tab" aria-current={!activeTopic ? "page" : undefined}>
            All<span className="count">{totalCount}</span>
          </Link>
          {Object.entries(topicLabels).map(([code, label]) => {
            const count = countByPillar[code] || 0;
            if (count === 0) return null;
            return (
              <Link
                key={code}
                href={"/articles?topic=" + code.toLowerCase()}
                className="tab"
                aria-current={activeTopic === code ? "page" : undefined}
              >
                {label}
                <span className="count">{count}</span>
              </Link>
            );
          })}
        </nav>

        {items.length > 0 ? (
          <ContentStream items={items} />
        ) : (
          <p className="body" style={{ padding: "48px 0" }}>Nothing published in this topic yet.</p>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
