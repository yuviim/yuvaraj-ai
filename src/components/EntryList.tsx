import React from "react";
import Link from "next/link";
import { cleanTitle, entryMeta, formatDate } from "@/lib/library";

interface Entry {
  id: string;
  slug: string;
  title: string;
  format: string;
  pillar: string;
  body?: string | null;
  readingTimeMin?: number | null;
  publishedAt: Date | null;
}

// The main pattern for lists: date, serif title, one label.
export function EntryList({ items, showTopic = false }: { items: Entry[]; showTopic?: boolean }) {
  return (
    <div style={{ borderTop: "1px solid var(--ink)" }}>
      {items.map((item) => (
        <Link
          key={item.id}
          href={"/" + item.slug}
          className="row stack"
          style={{ gridTemplateColumns: showTopic ? "130px 40px minmax(0, 1fr) 200px" : "130px minmax(0, 1fr) 200px", gap: "28px", padding: "26px 0" }}
        >
          <span className="lab">{formatDate(item.publishedAt)}</span>
          {showTopic && <span className="lab hide-m">{item.pillar}</span>}
          <span className="t" style={{ fontSize: "25px", lineHeight: 1.25 }}>{cleanTitle(item.title)}</span>
          <span className="lab ta-r">{entryMeta(item)}</span>
        </Link>
      ))}
    </div>
  );
}
