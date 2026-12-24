// Verified RSS sources for the AI signal radar.
// Perplexity and Mistral have no official RSS feed, and Exasol's blocks
// automated requests: they are left out rather than scraped. Add their news by
// hand if needed. Anthropic's feed covers its Claude articles only; posts on
// anthropic.com/news (company, policy, research) have no feed.

export interface SignalFeedSource {
  source: string;
  url: string;
  // Only items whose title matches are added (for blogs that
  // also post company news, such as EDB's).
  match?: RegExp;
  // General company blogs also post about gaming, events and culture: their
  // items are kept only when they match SIGNAL_RELEVANT.
  filter?: boolean;
}

// Pending items older than this are not added, and are removed on each sync.
// Published items are never touched.
export const SIGNAL_MAX_AGE_DAYS = 8;

export const SIGNAL_RELEVANT = /\b(AI|agent(s|ic)?|LLMs?|models?|inference|GPUs?|data|database|lakehouse|warehouse|analytics|cloud|security|privacy|governance|RAG|retrieval|ML|machine learning|generative|GenAI|Gemini|GPT|Claude|Llama|Copilot|reasoning|training|fine-tun\w*|open[- ]source|enterprise|semantic|vector|embedding\w*|compute|kubernetes|serverless|MCP|robot\w*|automation|Azure|Fabric|Spark|SQL|Postgres|Iceberg|Delta|CUDA|accelerat\w*|supercomput\w*|neural|quantum)\b/i;

// Never relevant, from any source.
export const SIGNAL_OFF_TOPIC = /\b(GeForce|GFN Thursday|gaming|games?|esports|gift guide|Santa|recipes?)\b/i;

export const SIGNAL_FEEDS: SignalFeedSource[] = [
  { source: "OpenAI", url: "https://openai.com/news/rss.xml" },
  { source: "Anthropic", url: "https://claude.com/resources/articles/rss.xml" },
  { source: "Google DeepMind", url: "https://deepmind.google/blog/feed/basic/" },
  { source: "Hugging Face", url: "https://huggingface.co/blog/feed.xml" },
  { source: "AWS", url: "https://aws.amazon.com/blogs/machine-learning/feed/" },
  { source: "Google Cloud", url: "https://cloud.google.com/blog/products/ai-machine-learning/rss" },
  { source: "Azure", url: "https://azure.microsoft.com/en-us/blog/feed/", filter: true },
  { source: "Snowflake", url: "https://www.snowflake.com/en/blog/feed/", filter: true },
  { source: "Databricks", url: "https://www.databricks.com/feed", filter: true },
  { source: "Google AI", url: "https://blog.google/technology/ai/rss/" },
  { source: "Microsoft Research", url: "https://www.microsoft.com/en-us/research/feed/", filter: true },
  { source: "NVIDIA", url: "https://blogs.nvidia.com/feed/", filter: true },
  { source: "Meta Engineering", url: "https://engineering.fb.com/feed/", filter: true },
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
