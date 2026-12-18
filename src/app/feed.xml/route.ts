import { prisma } from "@/lib/db";
import { FORMAT_LABELS } from "@/lib/library";

// RSS feed of Technical Notes and Perspectives, for feed readers and
// "follow by email" services.
export const revalidate = 3600;

const SITE = "https://www.yuvarajai.com";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

const plain = (md: string) =>
  md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#*_`>]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export async function GET() {
  const items = await prisma.contentItem.findMany({
    where: { status: "PUBLISHED", format: { in: ["ARTICLE", "RESEARCH", "NOTE"] } },
    orderBy: [{ publishedAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
    take: 30,
    select: { title: true, slug: true, subtitle: true, excerpt: true, body: true, format: true, publishedAt: true, createdAt: true },
  });

  const entries = items
    .map((i) => {
      const url = `${SITE}/${i.slug}`;
      const desc = i.excerpt || i.subtitle || (i.body ? plain(i.body).slice(0, 300) + "…" : "");
      const date = (i.publishedAt || i.createdAt).toUTCString();
      return `    <item>
      <title>${esc(i.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${date}</pubDate>
      <category>${esc(FORMAT_LABELS[i.format] || i.format)}</category>
      <description>${esc(desc)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Yuvaraj — Enterprise AI Architecture</title>
    <link>${SITE}</link>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Technical notes and perspectives on enterprise AI, data platforms and architecture.</description>
    <language>en</language>
${entries}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
