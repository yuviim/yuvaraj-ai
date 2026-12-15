import React from "react";
import Link from "next/link";
import { PILLARS, PILLAR_META } from "@/lib/library";

// Topic tabs plus search. The search is a plain GET form, so it works without JS.
export function LibraryBar({ active, query = "" }: { active?: string; query?: string }) {
  return (
    <section style={{ borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
      <div className="wrap" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "20px", paddingTop: "18px", paddingBottom: "18px" }}>
        <nav aria-label="Topics" className="site-links">
          <Link href="/articles" aria-current={active === "ALL" ? "page" : undefined}>All</Link>
          {PILLARS.map((p) => (
            <Link key={p} href={"/hub/" + p.toLowerCase()} aria-current={active === p ? "page" : undefined}>
              {PILLAR_META[p].short}
            </Link>
          ))}
        </nav>
        <form action="/search" role="search" style={{ display: "flex", alignItems: "center", gap: "12px", borderBottom: "1px solid var(--ink)", padding: "8px 0", minWidth: "260px" }}>
          <label htmlFor="q" className="lab">Search</label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Notes, videos and perspectives"
            style={{ border: 0, background: "transparent", font: "inherit", fontSize: "15px", color: "var(--ink)", flex: 1, minWidth: 0 }}
          />
        </form>
      </div>
    </section>
  );
}
