// Scheduled Lambda for the Radar feed sync on AWS (replaces the Vercel cron).
// Invoked by EventBridge via sst.aws.Cron; see sst.config.ts.
import { syncSignalFeeds } from "../lib/signalSync";
import { prisma } from "../lib/db";

export async function handler() {
  try {
    const result = await syncSignalFeeds();
    console.log(JSON.stringify(result));
    return result;
  } finally {
    await prisma.$disconnect();
  }
}
