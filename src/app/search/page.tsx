import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LibraryBar } from "@/components/LibraryBar";
import { EntryList } from "@/components/EntryList";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const q = (typeof searchParams.q === "string" ? searchParams.q : "").trim();

  const results = q.length > 0
    ? await prisma.contentItem.findMany({
        where: {
          status: "PUBLISHED",
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { subtitle: { contains: q, mode: "insensitive" } },
            { excerpt: { contains: q, mode: "insensitive" } },
            { tags: { contains: q, mode: "insensitive" } },
            { body: { contains: q, mode: "insensitive" } },
          ],
        },
        orderBy: { publishedAt: "desc" },
        take: 40,
      })
    : [];

  return (
    <div>
      <SiteHeader active="library" />
      <main>
        <section className="wrap" style={{ paddingTop: "88px", paddingBottom: "56px" }}>
          <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 4fr) minmax(0, 8fr)", gap: "24px 72px", alignItems: "end" }}>
            <div className="lab">
              Search{q ? <> &middot; {results.length} {results.length === 1 ? "result" : "results"}</> : null}
            </div>
            <h1 className="d-band">{q ? <>Results for &ldquo;{q}&rdquo;</> : "Search the library."}</h1>
          </div>
        </section>
        <LibraryBar query={q} />
        <section className="wrap" style={{ paddingTop: "72px", paddingBottom: "104px" }}>
          {results.length > 0 ? (
            <EntryList items={results} showTopic />
          ) : (
            <p className="intro">
              {q ? "Nothing matched. Try a broader term, or browse " : "Try a keyword such as federation, governance, MCP or virtual schema, or browse "}
              <Link href="/articles" className="alink">the full library</Link>.
            </p>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
