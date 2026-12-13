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
  title: "Library: articles, videos and diagrams",
  description:
    "Every article, video, and diagram published on yuvarajai.com — data platforms, agentic AI, sovereign AI, governance, and Exasol internals.",
  openGraph: {
    title: "Library | Yuvaraj — Enterprise AI Architecture Library",
    description: "Every article, video, and diagram published on yuvarajai.com.",
    images: ["/og-image.png"],
  },
};

export default async function LibraryPage({ searchParams }: { searchParams: { topic?: string } }) {
  // Old filter links (/articles?topic=aa) now live on the topic hubs.
  const topic = typeof searchParams.topic === "string" ? searchParams.topic.toUpperCase() : "";
  if (PILLAR_META[topic]) redirect("/hub/" + topic.toLowerCase());

  const items = await prisma.contentItem.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ publishedAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
  });

  return (
    <div>
      <SiteHeader active="library" />
      <main>
        <section className="wrap" style={{ paddingTop: "88px", paddingBottom: "56px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 4fr) minmax(0, 8fr)", gap: "24px 72px", alignItems: "end" }}>
            <div className="lab">Library &middot; {items.length} entries</div>
            <h1 className="d-page">Everything I&rsquo;ve written, filmed and drawn, in one index.</h1>
          </div>
        </section>
        <LibraryBar active="ALL" />
        <section className="wrap" style={{ paddingTop: "72px", paddingBottom: "104px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "16px", marginBottom: "28px" }}>
            <span className="lab">Every entry</span>
            <span className="lab">Newest first</span>
          </div>
          <EntryList items={items} showTopic />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
