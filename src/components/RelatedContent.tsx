import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { EntryList } from "@/components/EntryList";

// The four independent builds. An article that names one links to its page,
// and each project page lists the articles that name it.
export const PROJECTS = [
  { name: "NexusIQ", href: "/nexusiq", line: "Multi-agent AI governance platform", pillars: ["ES", "AA"] },
  { name: "FirstPass", href: "/firstpass", line: "Healthcare claim denial prevention", pillars: ["DP"] },
  { name: "NexusRetail", href: "/nexusretail", line: "Multi-tenant SaaS on AWS", pillars: [] as string[] },
  { name: "Convoy", href: "/convoy", line: "Real-time fleet re-optimization", pillars: ["DP"] },
];

interface Props {
  // Items that mention one of these words come first.
  keywords?: string[];
  // Then other items from these topics fill the list.
  pillars?: string[];
  excludeIds?: string[];
  // Project pages to link, besides the content list.
  projects?: typeof PROJECTS;
  heading?: string;
  limit?: number;
}

export async function RelatedContent({ keywords = [], pillars = [], excludeIds = [], projects = [], heading = "Related", limit = 4 }: Props) {
  const select = { id: true, slug: true, title: true, format: true, pillar: true, body: true, readingTimeMin: true, publishedAt: true };
  const order = [{ publishedAt: { sort: "desc" as const, nulls: "last" as const } }];
  const notSelf = { id: { notIn: excludeIds } };

  const named = keywords.length
    ? await prisma.contentItem.findMany({
        where: {
          status: "PUBLISHED",
          ...notSelf,
          OR: keywords.flatMap((k) => [
            { title: { contains: k, mode: "insensitive" as const } },
            { body: { contains: k, mode: "insensitive" as const } },
          ]),
        },
        orderBy: order,
        take: limit,
        select,
      })
    : [];
  const byTopic =
    named.length < limit && pillars.length
      ? await prisma.contentItem.findMany({
          where: { status: "PUBLISHED", pillar: { in: pillars }, id: { notIn: [...excludeIds, ...named.map((n) => n.id)] } },
          orderBy: order,
          take: limit - named.length,
          select,
        })
      : [];
  const items = [...named, ...byTopic];

  if (items.length === 0 && projects.length === 0) return null;

  return (
    <section style={{ borderTop: "1px solid var(--line)" }}>
      <div className="wrap" style={{ paddingTop: "56px", paddingBottom: "56px", display: "flex", flexDirection: "column", gap: "28px" }}>
        <div className="lab page-lab">{heading}</div>
        {projects.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 40px" }}>
            {projects.map((p) => (
              <Link key={p.href} href={p.href} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span className="lab">Case study</span>
                <span className="t" style={{ fontFamily: "var(--serif)", fontSize: "24px" }}>{p.name} &rarr;</span>
                <span className="body" style={{ fontSize: "15px" }}>{p.line}</span>
              </Link>
            ))}
          </div>
        )}
        {items.length > 0 && <EntryList items={items} />}
      </div>
    </section>
  );
}
