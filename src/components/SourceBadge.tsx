import React from "react";

const SOURCE_LABELS: Record<string, string> = {
  NATIVE: "",
  MEDIUM: "Medium",
  LINKEDIN: "LinkedIn",
  YOUTUBE: "YouTube",
};

// Plain mono label; nothing is shown for content published natively here.
export function SourceBadge({ source }: { source: string }) {
  const label = SOURCE_LABELS[source] ?? "";
  if (!label) return null;
  return (
    <span className="lab" style={{ fontSize: "11.5px" }}>
      via {label}
    </span>
  );
}
