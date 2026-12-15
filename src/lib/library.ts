// Shared naming and ordering for topics and series.

export const PILLARS = ["DP", "ES", "AA", "SV", "KX"] as const;

export interface PillarMeta {
  title: string;
  short: string;
  line: string;
  desc: string;
  ink: string; // series colour, for video labels
  tint: string;
}

export const PILLAR_META: Record<string, PillarMeta> = {
  DP: {
    title: "Modern AI Data Platforms",
    short: "Data Platforms",
    line: "Your AI is only as good as the data layer beneath it.",
    desc: "Warehouses, lakehouses, federation, MPP engines, and the data layer that powers enterprise AI.",
    ink: "#0B6B5B",
    tint: "#DCE8E4",
  },
  ES: {
    title: "Enterprise AI Systems",
    short: "Enterprise AI",
    line: "What it takes to put AI into production with governance.",
    desc: "AI gateways, policy engines, governance frameworks, audit systems, and operational control planes.",
    ink: "#4B3F8F",
    tint: "#E3E1F0",
  },
  AA: {
    title: "Enterprise Agentic AI",
    short: "Agentic AI",
    line: "Agents that plan, use tools, and operate under policy.",
    desc: "This hub follows one reference architecture from planner to tools. Each episode takes one layer, shows where it sits, and what it costs to get wrong in an enterprise setting.",
    ink: "#8A4B12",
    tint: "#F1E5D3",
  },
  SV: {
    title: "Sovereign AI Systems",
    short: "Sovereign AI",
    line: "When your data can’t leave the building.",
    desc: "Data residency, trust boundaries, compliance enforcement, encryption, and regional AI infrastructure.",
    ink: "#21566F",
    tint: "#DCE7ED",
  },
  KX: {
    title: "Know Exasol",
    short: "Know Exasol",
    line: "Inside the MPP engine, from architecture to execution.",
    desc: "Technical walkthroughs of Exasol’s MPP architecture, query optimizer, virtual schemas, and federation engine.",
    ink: "#1E6B3E",
    tint: "#DCEADF",
  },
};

export const FORMAT_LABELS: Record<string, string> = {
  ARTICLE: "Article",
  VIDEO: "Video",
  NOTE: "Note",
  DIAGRAM: "Diagram",
  RESEARCH: "Perspective",
};

// Series aren't stored in the database yet, so they are derived here: every
// published item of one format in a topic. "date" counts up from `start` in
// publishing order; "number" uses the episode number written in the title and
// leaves unnumbered items out.
interface SeriesConfig {
  title: string;
  format: "ARTICLE" | "VIDEO";
  order: "date" | "number";
  start: number;
}

export const SERIES: Record<string, SeriesConfig> = {
  DP: { title: "Modern AI Data Platform Architecture", format: "ARTICLE", order: "number", start: 1 },
  AA: { title: "Building Enterprise Agentic AI Systems", format: "ARTICLE", order: "date", start: 0 },
  SV: { title: "Engineering Sovereign AI Systems", format: "VIDEO", order: "date", start: 0 },
  KX: { title: "Know Exasol", format: "VIDEO", order: "number", start: 1 },
};

const EPISODE_PREFIX = /^\s*ep(?:isode)?\.?\s*(\d+)\s*[-–—:]\s*/i;

export function episodeNumber(title: string): number | null {
  const m = title.match(EPISODE_PREFIX);
  return m ? Number(m[1]) : null;
}

// "Episode 3 - How agents..." becomes "How agents..."
export function cleanTitle(title: string): string {
  return title.replace(EPISODE_PREFIX, "").replace(/\s+\)/g, ")").trim();
}

interface SeriesItem {
  title: string;
  pillar: string;
  format: string;
  publishedAt: Date | null;
}

export function getSeries<T extends SeriesItem>(pillar: string, items: T[]): { item: T; n: number }[] {
  const cfg = SERIES[pillar];
  if (!cfg) return [];
  const own = items.filter((i) => i.pillar === pillar && i.format === cfg.format);
  if (cfg.order === "number") {
    return own
      .map((item) => ({ item, n: episodeNumber(item.title) }))
      .filter((e): e is { item: T; n: number } => e.n !== null)
      .sort((a, b) => a.n - b.n);
  }
  return own
    .sort((a, b) => (a.publishedAt?.getTime() ?? 0) - (b.publishedAt?.getTime() ?? 0))
    .map((item, i) => ({ item, n: i + cfg.start }));
}

export function formatDate(d: Date | string | null | undefined): string {
  if (!d) return "Draft";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}

export function youTubeId(text: string | null | undefined): string | null {
  const m = (text || "").match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

// "Article + video · 5 min"
export function entryMeta(item: { format: string; body?: string | null; readingTimeMin?: number | null }): string {
  const label = FORMAT_LABELS[item.format] || "Article";
  if (item.format === "VIDEO") return label;
  const kind = youTubeId(item.body) ? label + " + video" : label;
  return item.readingTimeMin ? kind + " · " + item.readingTimeMin + " min" : kind;
}
