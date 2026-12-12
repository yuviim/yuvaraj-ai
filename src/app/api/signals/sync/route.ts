import { NextRequest, NextResponse } from "next/server";
import { syncSignalFeeds } from "@/lib/signalSync";

// Seven feeds fetched one after another, each with a 10s timeout.
export const maxDuration = 60;

function isAuthorized(request: NextRequest): boolean {
  const authHeader = request.headers.get("authorization");
  if (!authHeader) return false;
  if (process.env.CRON_SECRET && authHeader === "Bearer " + process.env.CRON_SECRET) return true;
  if (process.env.ADMIN_PASSWORD && authHeader === "Bearer " + process.env.ADMIN_PASSWORD) return true;
  return false;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await syncSignalFeeds());
}
