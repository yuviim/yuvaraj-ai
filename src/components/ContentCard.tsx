import React from "react";
import Link from "next/link";
import { PillarPill } from "./PillarPill";
import { SourceBadge } from "./SourceBadge";

const pillarImages: Record<string, string> = {
  DP: "/images/pillar-dp.png",
  ES: "/images/pillar-es.png",
  AA: "/images/pillar-aa.png",
  SV: "/images/pillar-sv.png",
  KX: "/images/pillar-kx.png",
};

const FORMAT_LABELS: Record<string, string> = {
  ARTICLE: "Article",
  VIDEO: "Video",
  NOTE: "Note",
  DIAGRAM: "Diagram",
  RESEARCH: "Perspective",
};

interface ContentCardProps {
  item: {
    id: string;
    title: string;
    slug: string;
    subtitle?: string | null;
    coverImage?: string | null;
    pillar: string;
    source: string;
    format: string;
    readingTimeMin?: number | null;
    publishedAt?: Date | string | null;
  };
}

export function ContentCard({ item }: ContentCardProps) {
  const img = item.coverImage || pillarImages[item.pillar];
  const format = FORMAT_LABELS[item.format] || "Article";
  const meta = [
    item.publishedAt
      ? new Date(item.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
      : null,
    item.format === "VIDEO" ? "Video" : item.readingTimeMin ? item.readingTimeMin + " min read" : format,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link href={"/" + item.slug} className="ed-card" style={{ display: "block", color: "inherit" }}>
      {img ? (
        <div
          style={{
            aspectRatio: "16/10",
            overflow: "hidden",
            border: "1px solid var(--line)",
            background: "var(--band)",
            marginBottom: "18px",
          }}
        >
          <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>
      ) : null}
      <div style={{ display: "flex", gap: "14px", alignItems: "baseline", marginBottom: "10px", flexWrap: "wrap" }}>
        <PillarPill pillar={item.pillar} />
        <SourceBadge source={item.source} />
      </div>
      <h4 className="ed-card-title" style={{ fontSize: "22px", lineHeight: 1.25, marginBottom: "10px" }}>
        {item.title}
      </h4>
      {item.subtitle ? (
        <p className="body" style={{ fontSize: "15px", lineHeight: 1.55, marginBottom: "10px" }}>
          {item.subtitle}
        </p>
      ) : null}
      <span className="lab" style={{ fontSize: "11px" }}>{meta}</span>
    </Link>
  );
}
