import { NextResponse } from "next/server";
import { readMedia } from "@/lib/social/store";

export const runtime = "nodejs";

// Public on purpose: Facebook, Instagram, LinkedIn and X fetch post photos
// from this URL. Ids are long random strings, so files can't be guessed.
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const key = id.replace(/\.(jpg|jpeg|png)$/i, "");
  if (!/^[A-Za-z0-9_-]{20,40}$/.test(key)) return new NextResponse("Not found", { status: 404 });
  const media = await readMedia(key).catch(() => null);
  if (!media) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(new Uint8Array(media.data), {
    headers: {
      "Content-Type": media.mimeType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
