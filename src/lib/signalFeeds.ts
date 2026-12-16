// Verified RSS sources for the AI signal radar.
// Anthropic, Perplexity and Mistral have no official RSS feed, and Exasol's
// blocks automated requests: they are left out rather than scraped. Add their
// news by hand if needed.

export interface SignalFeedSource {
  source: string;
  url: string;
  // Only items whose title matches are added (for busy feeds such as
  // PostgreSQL's, where most news is small tool releases).
  match?: RegExp;
}

export const SIGNAL_FEEDS: SignalFeedSource[] = [
  { source: "OpenAI", url: "https://openai.com/news/rss.xml" },
  { source: "Google DeepMind", url: "https://deepmind.google/blog/feed/basic/" },
  { source: "Hugging Face", url: "https://huggingface.co/blog/feed.xml" },
  { source: "AWS", url: "https://aws.amazon.com/blogs/machine-learning/feed/" },
  { source: "Google Cloud", url: "https://cloud.google.com/blog/products/ai-machine-learning/rss" },
  { source: "Azure", url: "https://azure.microsoft.com/en-us/blog/feed/" },
  { source: "Snowflake", url: "https://www.snowflake.com/en/blog/feed/" },
  { source: "Databricks", url: "https://www.databricks.com/feed" },
  { source: "Google AI", url: "https://blog.google/technology/ai/rss/" },
  { source: "Microsoft Research", url: "https://www.microsoft.com/en-us/research/feed/" },
  { source: "NVIDIA", url: "https://blogs.nvidia.com/feed/" },
  { source: "Meta Engineering", url: "https://engineering.fb.com/feed/" },
  {
    source: "PostgreSQL",
    url: "https://www.postgresql.org/news.rss",
    match: /^PostgreSQL \d|\b(security|CVE|pgvector|vector|AI|agents?|agentic|LLMs?|embeddings?)\b/i,
  },
  {
    source: "EDB",
    url: "https://www.enterprisedb.com/blog/rss.xml",
    match: /\b(AI|agents?|agentic|governance|Postgres\w*|lakehouse|semantic|security|data|vector|sovereign\w*|LLMs?)\b/i,
  },
];

// Categories for curated signal items. NEXUSIQ is only for direct, specific
// connections — not every item needs a category at all.
export const SIGNAL_CATEGORIES = [
  { value: "NEXUSIQ", label: "NexusIQ", color: "#0F6E56", bg: "#E1F5EE" },
  { value: "INDUSTRY", label: "Industry", color: "#185FA5", bg: "#E6F1FB" },
  { value: "CAREER", label: "Career", color: "#854F0B", bg: "#FAEEDA" },
] as const;

// Technology topics for the public Tech Radar filter. An item gets one topic,
// stored in the same category field; the older tags above still display.
export const SIGNAL_TOPICS = [
  { value: "AI_ML", label: "AI & ML", color: "#4B3F8F", bg: "#E3E1F0" },
  { value: "DATA", label: "Data & Databases", color: "#0B6B5B", bg: "#DCE8E4" },
  { value: "CLOUD", label: "Cloud", color: "#21566F", bg: "#DCE7ED" },
  { value: "INFRA", label: "Infrastructure", color: "#8A4B12", bg: "#F1E5D3" },
  { value: "SECURITY", label: "Security", color: "#8F2D2D", bg: "#F2DEDC" },
] as const;

export const ALL_SIGNAL_TAGS = [...SIGNAL_TOPICS, ...SIGNAL_CATEGORIES];
