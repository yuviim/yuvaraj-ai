import React from "react";
import { ContentCard } from "./ContentCard";

interface ContentStreamProps {
  items: Array<{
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
  }>;
}

export function ContentStream({ items }: ContentStreamProps) {
  if (items.length === 0) {
    return (
      <div className="body" style={{ padding: "48px 0", borderTop: "1px solid var(--line)" }}>
        Nothing published here yet.
      </div>
    );
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
        columnGap: "40px",
        rowGap: "56px",
        marginTop: "8px",
      }}
    >
      {items.map((item) => (
        <ContentCard key={item.id} item={item} />
      ))}
    </div>
  );
}
