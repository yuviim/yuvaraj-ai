import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PILLARS, PILLAR_META, SERIES, cleanTitle, getSeries } from "@/lib/library";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LibraryBar } from "@/components/LibraryBar";
import { EntryList } from "@/components/EntryList";

export const revalidate = 60;

export function generateStaticParams() {
  return PILLARS.map((pillar) => ({ pillar: pillar.toLowerCase() }));
}

export function generateMetadata({ params }: { params: { pillar: string } }): Metadata {
  const meta = PILLAR_META[params.pillar.toUpperCase()];
  return meta ? { title: meta.title, description: meta.desc } : {};
}

const num = (p: string) => String(PILLARS.findIndex((x) => x === p) + 1).padStart(2, "0");

export default async function HubPage({ params }: { params: { pillar: string } }) {
  const pillar = params.pillar.toUpperCase();
  const meta = PILLAR_META[pillar];
  if (!meta) return notFound();

  const items = await prisma.contentItem.findMany({
    where: { pillar, status: "PUBLISHED" },
    orderBy: [{ publishedAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
  });
  const series = getSeries(pillar, items);
  const cols = series.length <= 5 ? Math.max(series.length, 1) : 3;

  return (
    <div>
      <SiteHeader active="library" />
      <main>
        <section className="wrap" style={{ paddingTop: "88px", paddingBottom: "72px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 5fr) minmax(0, 7fr)", gap: "24px 72px", alignItems: "start" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <span className="lab">Topic hub &middot; {num(pillar)} &middot; {pillar}</span>
              <h1 className="d-band">{meta.title}</h1>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "22px", paddingTop: "34px" }}>
              <p style={{ fontFamily: "var(--serif)", fontSize: "26px", lineHeight: 1.45 }}>{meta.line}</p>
              <p className="body" style={{ fontSize: "17px", lineHeight: 1.7 }}>{meta.desc}</p>
            </div>
          </div>
        </section>
        <LibraryBar active={pillar} />

        {series.length > 1 && (
          <section className="wrap" style={{ paddingTop: "72px" }}>
            <div className="lab" style={{ marginBottom: "28px" }}>The series, in order: {SERIES[pillar].title}</div>
            <ol className="series-grid stack" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
              {series.map(({ item, n }, i) => (
                <li key={item.id} className={i % cols === 0 ? "first" : undefined}>
                  <span style={{ fontFamily: "var(--serif)", fontSize: "56px", lineHeight: 1, color: "var(--teal)" }}>{n}</span>
                  <Link href={"/" + item.slug} className="t" style={{ fontSize: "17px", fontWeight: 600, lineHeight: 1.4 }}>{cleanTitle(item.title)}</Link>
                  <span className="lab">{n === 0 ? "Introduction" : "Episode " + n}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="wrap" style={{ paddingTop: "72px", paddingBottom: "104px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "16px", marginBottom: "28px" }}>
            <span className="lab">Every entry in this topic</span>
            <span className="lab">Newest first &middot; {items.length} {items.length === 1 ? "entry" : "entries"}</span>
          </div>
          {items.length > 0 ? (
            <EntryList items={items} />
          ) : (
            <p className="body">Nothing published in this topic yet.</p>
          )}
        </section>

        <section className="band" style={{ borderTop: "1px solid var(--line)" }}>
          <div className="wrap" style={{ paddingTop: "72px", paddingBottom: "72px" }}>
            <div className="lab" style={{ marginBottom: "28px" }}>Other topics</div>
            <div className="stack" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "32px" }}>
              {PILLARS.filter((p) => p !== pillar).map((p) => (
                <Link key={p} href={"/hub/" + p.toLowerCase()} style={{ display: "flex", flexDirection: "column", gap: "10px", borderTop: "1px solid var(--ink)", paddingTop: "20px" }}>
                  <span className="lab">{num(p)} &middot; {p}</span>
                  <span className="t" style={{ fontFamily: "var(--serif)", fontSize: "26px", lineHeight: 1.2 }}>{PILLAR_META[p].title}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
