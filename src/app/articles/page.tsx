import React from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PILLAR_META } from "@/lib/library";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LibraryBar } from "@/components/LibraryBar";
import { EntryList } from "@/components/EntryList";

export const metadata: Metadata = {
  title: "Technical Notes: articles and implementation guides",
  description:
    "Technical articles on AI engineering, data platforms, databases, cloud and architectural patterns.",
  openGraph: {
    title: "Technical Notes | Yuvaraj — Enterprise AI Architecture Library",
    description: "Technical articles on AI engineering, data platforms, databases, cloud and architectural patterns.",
    images: ["/og-image.png"],
  },
};

export default async function LibraryPage({ searchParams }: { searchParams: { topic?: string } }) {
  // Old filter links (/articles?topic=aa) now live on the topic hubs.
  const topic = typeof searchParams.topic === "string" ? searchParams.topic.toUpperCase() : "";
  if (PILLAR_META[topic]) redirect("/hub/" + topic.toLowerCase());

  const items = await prisma.contentItem.findMany({
    where: { status: "PUBLISHED", format: "ARTICLE" },
    orderBy: [{ publishedAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
  });

  return (
    <div>
      <SiteHeader active="library" />
      <main>
        <section className="wrap" style={{ paddingTop: "48px", paddingBottom: "56px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "14px" }}>
            <div className="lab page-lab">Technical Notes &middot; {items.length} articles</div>
            <h1 className="d-page">What I explore, learn and explain about the systems behind modern enterprise technology.</h1>
            <p className="page-intro">
              Technical articles covering AI engineering, data platforms, databases, cloud technologies, architectural
              patterns, engineering concepts and implementation guides.
            </p>
          </div>
        </section>
        <LibraryBar active="ALL" />
        <section className="wrap" style={{ paddingTop: "72px", paddingBottom: "72px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "16px", marginBottom: "28px" }}>
            <span className="lab">Every article</span>
            <span className="lab">Newest first</span>
          </div>
          <EntryList items={items} showTopic />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
