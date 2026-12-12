import React from "react";

export const PILLAR_LABELS: Record<string, string> = {
  DP: "Data Platforms",
  ES: "Enterprise AI",
  AA: "Agentic AI",
  SV: "Sovereign AI",
  KX: "Know Exasol",
};

// Mono text label (no pill, no colour dot) in the editorial system.
export function PillarPill({ pillar }: { pillar: string }) {
  const label = PILLAR_LABELS[pillar] || PILLAR_LABELS["DP"];
  return (
    <span className="lab lab-teal" style={{ fontSize: "11.5px" }}>
      {label}
    </span>
  );
}
