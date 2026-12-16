import Parser from "rss-parser";
import { prisma } from "@/lib/db";
import { SIGNAL_FEEDS } from "@/lib/signalFeeds";

// Feed ingestion for the Radar, kept free of Next.js request objects so it can
// run from the API route (Vercel cron, admin "Sync" button) or from a
// standalone scheduled Lambda on AWS.

const parser = new Parser({
  timeout: 10000,
  headers: { "User-Agent": "Mozilla/5.0 (compatible; yuvarajai-signal-bot/1.0)" },
});

// Cap how many items we pull per feed per run — feeds are checked every few
// hours, so recent items are enough; this avoids flooding on the first run.
const MAX_ITEMS_PER_FEED = 15;

export interface SignalSyncResult {
  synced: string;
  results: Record<string, { added: number; error?: string }>;
}

export async function syncSignalFeeds(): Promise<SignalSyncResult> {
  const results: SignalSyncResult["results"] = {};

  // Feeds are fetched in parallel so a slow one cannot push the run past the
  // function's time limit; each feed's own items are still added in order.
  await Promise.all(SIGNAL_FEEDS.map(async (feed) => {
    try {
      const parsed = await parser.parseURL(feed.url);
      const items = (parsed.items || []).slice(0, MAX_ITEMS_PER_FEED);
      let added = 0;

      for (const item of items) {
        const url = item.link;
        if (!url) continue;
        if (feed.match && !feed.match.test(item.title || "")) continue;

        const existing = await prisma.signalItem.findUnique({ where: { url } });
        if (existing) continue;

        const rawSummary = item.contentSnippet || item.content || item.summary || null;
        const summary = rawSummary ? rawSummary.slice(0, 400).trim() : null;

        const feedPublishedAt = item.isoDate
          ? new Date(item.isoDate)
          : item.pubDate
          ? new Date(item.pubDate)
          : null;

        // Another feed may have added the same link a moment ago; skip it then.
        const created = await prisma.signalItem.create({
          data: {
            title: item.title || "Untitled",
            url,
            source: feed.source,
            summary,
            status: "PENDING",
            feedPublishedAt,
          },
        }).catch(() => null);
        if (created) added++;
      }

      results[feed.source] = { added };
    } catch (err) {
      results[feed.source] = { added: 0, error: err instanceof Error ? err.message : "Unknown error" };
    }
  }));

  return { synced: new Date().toISOString(), results };
}
