import React from "react";
import Link from "next/link";

const pillars = [
  { p: "DP", t: "Modern AI Data Platforms", d: "Your AI is only as good as the data layer beneath it." },
  { p: "ES", t: "Enterprise AI, in production", d: "What it takes to run AI with governance and audit." },
  { p: "AA", t: "Enterprise Agentic AI", d: "Agents that plan, use tools and operate under policy." },
  { p: "SV", t: "Sovereign AI Systems", d: "When your data can’t leave the building, or the country." },
  { p: "KX", t: "Know Exasol", d: "Inside the MPP engine, from architecture to execution." },
];

export function PillarGrid({ counts }: { counts?: Record<string, number> }) {
  return (
    <div className="pillar-grid" style={{ marginBottom: "0" }}>
      {pillars.map((hub, i) => (
        <Link key={hub.p} href={"/hub/" + hub.p.toLowerCase()} className="pillar-cell">
          <div className="lab" style={{ marginBottom: "28px", display: "flex", justifyContent: "space-between", gap: "8px" }}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            {counts && typeof counts[hub.p] === "number" ? <span>{counts[hub.p]} pieces</span> : null}
          </div>
          <h4 className="pillar-title" style={{ fontSize: "22px", lineHeight: 1.25, marginBottom: "10px" }}>
            {hub.t}
          </h4>
          <p className="body" style={{ fontSize: "14.5px", lineHeight: 1.55 }}>{hub.d}</p>
        </Link>
      ))}
    </div>
  );
}
