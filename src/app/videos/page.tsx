import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PILLAR_META, SERIES, cleanTitle, episodeNumber, formatDate, getSeries, youTubeId } from "@/lib/library";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { VideoThumb } from "@/components/VideoThumb";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Showcase: demos, experiments and walkthroughs",
  description: "Deep-dives and live demos on enterprise AI, agentic systems, sovereign AI and Exasol, grouped into series.",
};

const ORDER = ["KX", "AA", "ES", "SV", "DP"];

export default async function VideosPage() {
  const published = await prisma.contentItem.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
  });

  const groups = ORDER.map((pillar) => {
    // Videos, plus articles that carry an episode on YouTube.
    const videos = published.filter((i) => i.pillar === pillar && (i.format === "VIDEO" || youTubeId(i.body)));
    const numbers = new Map(getSeries(pillar, published).map((e) => [e.item.id, e.n]));
    const label = (v: (typeof videos)[number]) => numbers.get(v.id) ?? episodeNumber(v.title);
    const episodes = [...videos].sort((a, b) => {
      const byNumber = (label(a) ?? -1) - (label(b) ?? -1);
      return byNumber || (a.publishedAt?.getTime() ?? 0) - (b.publishedAt?.getTime() ?? 0);
    });
    return { pillar, episodes, latest: videos[0], label };
  }).filter((g) => g.episodes.length > 0);

  return (
    <div>
      <SiteHeader active="videos" />
      <main>
        <section className="wrap" style={{ paddingTop: "48px", paddingBottom: "88px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "14px" }}>
            <div className="lab page-lab">Showcase &middot; {groups.length} series</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <h1 className="d-page">Bringing architecture to life through demonstrations, experiments and technical walkthroughs.</h1>
              <p className="page-intro">
                Recorded demonstrations, hands-on experiments, technical walkthroughs and working proofs of concept that
                bring architectural ideas to life.
              </p>
            </div>
          </div>
        </section>

        {groups.map(({ pillar, episodes, latest, label }) => {
          const meta = PILLAR_META[pillar];
          const n = label(latest);
          return (
            <section key={pillar} id={pillar.toLowerCase()} className="wrap" style={{ paddingBottom: "96px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "12px 28px", borderTop: "1px solid var(--ink)", paddingTop: "24px", marginBottom: "32px" }}>
                <span className="lab" style={{ color: meta.ink }}>{pillar}</span>
                <h2 style={{ fontSize: "40px", lineHeight: 1.1, letterSpacing: "-0.02em", flex: 1, minWidth: "260px" }}>
                  {SERIES[pillar]?.title ?? meta.title}
                </h2>
                <span className="lab">{episodes.length} {episodes.length === 1 ? "episode" : "episodes"}</span>
                <Link href={"/hub/" + pillar.toLowerCase()} className="alink" style={{ fontSize: "15px" }}>Open the topic &rarr;</Link>
              </div>
              <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 7fr) minmax(0, 5fr)", gap: "48px", alignItems: "start" }}>
                <Link href={"/" + latest.slug} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <VideoThumb cover={latest.coverImage} ytId={youTubeId(latest.body)} tint={meta.tint} />
                  <span className="lab">Latest &middot; {formatDate(latest.publishedAt)}</span>
                  <span className="t" style={{ fontFamily: "var(--serif)", fontSize: "30px", lineHeight: 1.2 }}>
                    {n ? `Ep ${n} · ` : ""}{cleanTitle(latest.title)}
                  </span>
                  {(latest.subtitle || latest.excerpt) && <span className="body">{latest.subtitle || latest.excerpt}</span>}
                </Link>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span className="lab" style={{ paddingBottom: "6px" }}>All episodes</span>
                  <ol style={{ listStyle: "none", borderTop: "1px solid var(--line)" }}>
                    {episodes.map((v) => {
                      const ep = label(v);
                      return (
                        <li key={v.id} style={{ display: "grid", gridTemplateColumns: "44px minmax(0, 1fr)", gap: "16px", padding: "16px 0", borderBottom: "1px solid var(--line)" }}>
                          <span className="lab" style={{ paddingTop: "3px" }}>{ep ? String(ep).padStart(2, "0") : "–"}</span>
                          <Link href={"/" + v.slug} className="ulink" style={{ fontWeight: 500, lineHeight: 1.45, textDecorationColor: "transparent" }}>
                            {cleanTitle(v.title)}
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            </section>
          );
        })}
        {groups.length === 0 && <p className="wrap body" style={{ paddingBottom: "96px" }}>No videos published yet.</p>}
      </main>
      <SiteFooter />
    </div>
  );
}
