import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { publishDuePosts } from "@/lib/social/publisher";

export const runtime = "nodejs";
export const maxDuration = 300;

// Publishes scheduled Instagram, LinkedIn and X posts that are due.
// Call it every few minutes with:  Authorization: Bearer <CRON_SECRET>
// (Vercel cron sends this header automatically when CRON_SECRET is set.)
function authorized(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") || "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const published = await publishDuePosts();
  return NextResponse.json({ ok: true, published: published.length });
}
