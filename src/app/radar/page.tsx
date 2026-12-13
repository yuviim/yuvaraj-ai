import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SIGNAL_CATEGORIES, SIGNAL_FEEDS } from "@/lib/signalFeeds";

export const metadata: Metadata = {
  title: "Signals — What shipped in AI, for architects",
  description: "What matters in enterprise AI and data platforms, with an architect's read on each item. Curated, not aggregated.",
};

const TZ = "Asia/Kolkata";
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });

function dayHeading(d: Date) {
  const sameYear = dayKey(d).slice(0, 4) === dayKey(new Date()).slice(0, 4);
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: sameYear ? undefined : "numeric", timeZone: TZ });
}

export default async function SignalsPage({ searchParams }: { searchParams: { source?: string } }) {
  const all = await prisma.signalItem.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    take: 60,
  });
  const sources = Array.from(new Set(all.map((i) => i.source))).sort();
  const active = sources.find((s) => s === searchParams.source);
  const items = active ? all.filter((i) => i.source === active) : all;

  const days: { key: string; date: Date; items: typeof items }[] = [];
  for (const item of items) {
    const date = item.publishedAt ?? item.createdAt;
    const key = dayKey(date);
    const day = days.find((d) => d.key === key);
    if (day) day.items.push(item);
    else days.push({ key, date, items: [item] });
  }

  return (
    <div>
      <SiteHeader active="signals" />
      <main>
        <section className="wrap" style={{ paddingTop: "88px", paddingBottom: "72px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 4fr) minmax(0, 8fr)", gap: "24px 72px", alignItems: "end" }}>
            <div className="lab">Signals &middot; Curated by hand</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <h1 className="d-page">What shipped in AI, and what it means for enterprise architecture.</h1>
              <p className="intro" style={{ maxWidth: "640px" }}>
                Picked from vendor release notes and research feeds. What changed, and why an architect should care.
              </p>
            </div>
          </div>
        </section>

        {sources.length > 1 && (
          <section style={{ borderTop: "1px solid var(--line)" }}>
            <div className="wrap" style={{ paddingTop: "18px", paddingBottom: "18px" }}>
              <nav aria-label="Signal sources" className="site-links">
                <Link href="/radar" aria-current={!active ? "page" : undefined}>All</Link>
                {sources.map((s) => (
                  <Link key={s} href={"/radar?source=" + encodeURIComponent(s)} aria-current={active === s ? "page" : undefined}>{s}</Link>
                ))}
              </nav>
            </div>
          </section>
        )}

        <section style={{ borderTop: "1px solid var(--line)" }}>
          <div className="wrap stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 8fr) minmax(0, 4fr)", gap: "72px", alignItems: "start", paddingTop: "72px", paddingBottom: "104px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "64px" }}>
              {days.length === 0 && <p className="intro">Nothing published yet. Check back soon.</p>}
              {days.map((day) => (
                <div key={day.key}>
                  <h2 style={{ fontSize: "34px", letterSpacing: "-0.01em", marginBottom: "8px" }}>{dayHeading(day.date)}</h2>
                  <div style={{ borderTop: "1px solid var(--ink)" }}>
                    {day.items.map((item) => {
                      const cat = SIGNAL_CATEGORIES.find((c) => c.value === item.category);
                      return (
                        <article key={item.id} className="row stack" style={{ gridTemplateColumns: "150px minmax(0, 1fr)", gap: "28px", padding: "30px 0", alignItems: "start" }}>
                          <span className="lab" style={{ paddingTop: "6px" }}>
                            {item.source}
                            {cat && <span style={{ display: "block", color: "var(--teal)" }}>{cat.label}</span>}
                          </span>
                          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                            <a href={item.url} target="_blank" rel="noopener noreferrer">
                              <h3 className="t" style={{ fontSize: "26px", lineHeight: 1.3, color: "inherit" }}>{item.title}</h3>
                            </a>
                            {item.whyMatters && (
                              <p className="body">
                                <span style={{ fontWeight: 600, color: "var(--teal)" }}>Architect&rsquo;s read.</span> {item.whyMatters}
                              </p>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <aside className="body" style={{ borderTop: "1px solid var(--ink)", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "10px", fontSize: "15px" }}>
              <span className="lab">Sources</span>
              {SIGNAL_FEEDS.map((f) => <span key={f.source}>{f.source}</span>)}
            </aside>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
