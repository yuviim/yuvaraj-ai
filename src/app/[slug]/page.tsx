// src/app/[slug]/page.tsx
import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { FORMAT_LABELS, PILLAR_META, cleanTitle, formatDate, getSeries, youTubeId } from "@/lib/library";
import { getHeadings } from "@/lib/headings";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isValidAdminCookie } from "@/lib/adminAuth";
import { RelatedContent, PROJECTS } from "@/components/RelatedContent";

// Published items are public. Drafts render only for a signed-in admin, so the
// "View" link in Content Studio still works as a preview. cookies() is only
// read for unpublished items, so published pages render exactly as before.
async function canView(status: string): Promise<boolean> {
  if (status === "PUBLISHED") return true;
  return isValidAdminCookie(cookies().get(ADMIN_COOKIE)?.value);
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const item = await prisma.contentItem.findUnique({ where: { slug: params.slug } });
  if (!item || !(await canView(item.status))) return {};
  const description = item.excerpt || item.subtitle || (item.body ? item.body.replace(/[#*`>\[\]]/g, "").slice(0, 155) : undefined);
  const image = item.coverImage || "/og-image.png";
  return {
    title: item.title,
    description,
    openGraph: {
      type: "article",
      title: item.title,
      description,
      url: "https://yuvarajai.com/" + item.slug,
      images: [{ url: image, width: 1200, height: 630, alt: item.title }],
      publishedTime: item.publishedAt ? item.publishedAt.toISOString() : undefined,
    },
    twitter: { card: "summary_large_image", title: item.title, description, images: [image] },
  };
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const item = await prisma.contentItem.findUnique({
    where: { slug: params.slug },
  });

  if (!item || !(await canView(item.status))) return notFound();

  const siblings = await prisma.contentItem.findMany({
    where: { pillar: item.pillar, status: "PUBLISHED" },
    select: { id: true, title: true, slug: true, pillar: true, format: true, publishedAt: true },
  });
  const series = getSeries(item.pillar, siblings);
  const at = series.findIndex((e) => e.item.id === item.id);
  const current = at >= 0 ? series[at] : null;
  const prev = at > 0 ? series[at - 1] : null;
  const next = at >= 0 && at < series.length - 1 ? series[at + 1] : null;
  const last = series.length > 0 ? series[series.length - 1].n : 0;
  const episodeLabel = (n: number) => (n === 0 ? "Introduction" : "Episode " + n);

  const topic = PILLAR_META[item.pillar];
  const headings = getHeadings(item.body || "");
  const hasVideo = Boolean(youTubeId(item.body));
  const section = item.format === "VIDEO" ? "videos" : item.format === "RESEARCH" ? "research" : "library";
  const tags = (item.tags || "").split(",").map((t: string) => t.trim()).filter(Boolean);

  return (
    <div>
      <SiteHeader active={section} />

      <main>
        <article>
          <header className="wrap" style={{ paddingTop: "48px", paddingBottom: "48px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <nav aria-label="Breadcrumb" className="lab" style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                {section === "research" ? <Link href="/research">Perspectives</Link> : section === "videos" ? <Link href="/videos">Showcase</Link> : <Link href="/articles">Technical Notes</Link>}
                <span aria-hidden>/</span>
                <Link href={"/hub/" + item.pillar.toLowerCase()}>{topic?.title ?? item.pillar}</Link>
                <span aria-hidden>/</span>
                <span>{current ? (current.n === 0 ? "Introduction" : `Episode ${current.n} of ${last}`) : FORMAT_LABELS[item.format] || item.format}</span>
              </nav>
              <h1 className="d-article">{cleanTitle(item.title)}</h1>
              {item.subtitle && (
                <p className="body" style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "26px", lineHeight: 1.4 }}>{item.subtitle}</p>
              )}
              <div className="body" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px 28px", paddingTop: "12px", fontSize: "15px" }}>
                <span style={{ fontWeight: 600, color: "var(--ink)" }}>Yuvaraj</span>
                <span>{formatDate(item.publishedAt)}</span>
                {item.readingTimeMin && item.format !== "VIDEO" ? <span>{item.readingTimeMin} min read</span> : null}
                {hasVideo && item.format !== "VIDEO" && <a href="#video" className="alink">Watch the episode &rarr;</a>}
                {item.sourceUrl && (
                  <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="alink">View original</a>
                )}
              </div>
            </div>
          </header>

          <div className="wrap" style={{ paddingBottom: "96px" }}>
            <div className={headings.length > 1 ? "article-grid" : undefined}>
              {headings.length > 1 && (
                <nav aria-label="In this article" className="toc hide-m">
                  <span className="lab" style={{ marginBottom: "6px" }}>In this article</span>
                  {headings.map((h, i) => <a key={h.id + i} href={"#" + h.id}>{h.text}</a>)}
                </nav>
              )}
              <div className="reading article-body">
                <MarkdownRenderer content={item.body || ""} />
                {tags.length > 0 && (
                  <div className="lab" style={{ marginTop: "56px", paddingTop: "18px", borderTop: "1px solid var(--line)", lineHeight: 1.9 }}>
                    {tags.join(" \u00B7 ")}
                  </div>
                )}
                <div style={{ marginTop: tags.length > 0 ? "28px" : "56px", padding: "22px 26px", border: "1px solid var(--line)", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "14px 24px", fontFamily: "var(--sans)", fontSize: "16px" }}>
                  <span>New articles and perspectives are shared on LinkedIn first.</span>
                  <span style={{ display: "flex", gap: "20px", alignItems: "center" }}>
                    <a href="https://www.linkedin.com/in/yuvim/" target="_blank" rel="noopener noreferrer" className="alink" style={{ fontWeight: 600 }}>Follow on LinkedIn &rarr;</a>
                    <a href="/feed.xml" className="alink">RSS feed</a>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </article>

        {(prev || next) && (
          <nav aria-label="Series" style={{ borderTop: "1px solid var(--line)" }}>
            <div className="wrap stack" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
              {prev ? (
                <Link href={"/" + prev.item.slug} style={{ padding: "44px 40px 44px 0", display: "flex", flexDirection: "column", gap: "12px" }}>
                  <span className="lab">&larr; {episodeLabel(prev.n)}</span>
                  <span className="t" style={{ fontFamily: "var(--serif)", fontSize: "28px", lineHeight: 1.25 }}>{cleanTitle(prev.item.title)}</span>
                </Link>
              ) : (
                <span className="hide-m" />
              )}
              {next && (
                <Link href={"/" + next.item.slug} className="ta-r series-next" style={{ padding: "44px 0 44px 40px", display: "flex", flexDirection: "column", gap: "12px" }}>
                  <span className="lab">{episodeLabel(next.n)} &rarr;</span>
                  <span className="t" style={{ fontFamily: "var(--serif)", fontSize: "28px", lineHeight: 1.25 }}>{cleanTitle(next.item.title)}</span>
                </Link>
              )}
            </div>
          </nav>
        )}

        <RelatedContent
          heading="Related"
          pillars={[item.pillar]}
          excludeIds={[item.id, prev?.item.id, next?.item.id].filter((x): x is string => Boolean(x))}
          limit={3}
          projects={PROJECTS.filter((p) => new RegExp("\\b" + p.name + "\\b", "i").test(item.title + " " + (item.body || "")))}
        />

        <section style={{ borderTop: "1px solid var(--line)" }}>
          <div className="wrap stack" style={{ display: "grid", gridTemplateColumns: "120px minmax(0, 1fr) auto", gap: "32px", alignItems: "center", paddingTop: "72px", paddingBottom: "96px" }}>
            <img src="/images/yuvaraj-portrait.jpg" alt="" style={{ width: "120px", height: "150px", objectFit: "cover", display: "block" }} />
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "620px" }}>
              <span style={{ fontFamily: "var(--serif)", fontSize: "26px", lineHeight: 1.2 }}>Yuvaraj</span>
              <span className="body" style={{ lineHeight: 1.6 }}>
                Enterprise AI and data platform architect. Product Evangelist at Exasol and founding member of its India team. 18+ years
                across architecture and technology delivery.
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "12px", fontSize: "15px" }}>
              <Link href="/about" className="alink">About me</Link>
              <Link href="/contact" className="alink">Get in touch</Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
