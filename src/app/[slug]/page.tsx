// src/app/[slug]/page.tsx
import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { PillarPill } from "@/components/PillarPill";
import { SourceBadge } from "@/components/SourceBadge";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isValidAdminCookie } from "@/lib/adminAuth";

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

  const formatLabel: Record<string, string> = {
    ARTICLE: "Article",
    VIDEO: "Video",
    NOTE: "Note",
    DIAGRAM: "Diagram",
    RESEARCH: "Research",
  };
  const published = item.publishedAt
    ? new Date(item.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : "Draft";

  return (
    <div>
      <SiteHeader active="library" />

      <main style={{ paddingTop: "72px", paddingBottom: "96px", overflow: "visible" }}>
        <header className="wrap-narrow" style={{ maxWidth: "880px", marginBottom: "48px" }}>
          <div style={{ marginBottom: "40px" }}>
            <Link href="/articles" className="ulink" style={{ fontSize: "14px", fontWeight: 600 }}>
              &larr; Library
            </Link>
          </div>

          <div style={{ display: "flex", gap: "18px", alignItems: "baseline", marginBottom: "22px", flexWrap: "wrap" }}>
            <PillarPill pillar={item.pillar} />
            <span className="lab">{formatLabel[item.format] || item.format}</span>
            <SourceBadge source={item.source} />
          </div>

          <h1 className="article-title" style={{ marginBottom: "20px" }}>{item.title}</h1>

          {item.subtitle ? (
            <p className="lede" style={{ fontSize: "21px", fontFamily: "var(--serif)", fontStyle: "italic", color: "var(--body)", marginBottom: "28px" }}>
              {item.subtitle}
            </p>
          ) : null}

          <div
            className="lab"
            style={{ display: "flex", gap: "18px", alignItems: "baseline", flexWrap: "wrap", borderTop: "1px solid var(--ink)", borderBottom: "1px solid var(--line)", padding: "14px 0" }}
          >
            <span>By Yuvaraj</span>
            <span>{published}</span>
            {item.readingTimeMin ? <span>{item.readingTimeMin} min read</span> : null}
            {item.sourceUrl ? (
              <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="ulink" style={{ marginLeft: "auto", textTransform: "none", letterSpacing: 0, fontFamily: "var(--sans)", fontSize: "14px" }}>
                View original
              </a>
            ) : null}
          </div>
        </header>

        {/* ARTICLE BODY */}
        <article className="wrap-narrow article-body" style={{ maxWidth: "720px", lineHeight: 1.75, color: "var(--body)" }}>
          <MarkdownRenderer content={item.body || ""} />

          {item.tags ? (
            <div className="lab" style={{ marginTop: "56px", paddingTop: "18px", borderTop: "1px solid var(--line)", lineHeight: 1.9 }}>
              {item.tags
                .split(",")
                .map((tag: string) => tag.trim())
                .filter(Boolean)
                .join(" \u00B7 ")}
            </div>
          ) : null}

          <div style={{ marginTop: "56px", borderTop: "1px solid var(--ink)", paddingTop: "28px", display: "flex", justifyContent: "space-between", alignItems: "end", gap: "24px", flexWrap: "wrap" }}>
            <div>
              <span className="eyebrow">Continue reading</span>
              <div style={{ fontFamily: "var(--serif)", fontSize: "26px", lineHeight: 1.2 }}>More from the library.</div>
            </div>
            <div style={{ display: "flex", gap: "24px", alignItems: "center", flexWrap: "wrap" }}>
              <Link href={"/hub/" + item.pillar.toLowerCase()} className="ulink" style={{ fontSize: "15px", fontWeight: 600 }}>
                This topic
              </Link>
              <Link href="/articles" className="btn btn-pri">Browse the library</Link>
            </div>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
