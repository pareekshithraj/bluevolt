import { NextRequest, NextResponse } from "next/server";
import { getEmployeeSession } from "@/lib/employee/session";
import { isAdsOwner } from "@/lib/ads/access";
import { saveMedia } from "@/lib/social/store";

export const runtime = "nodejs";

const TYPES = new Set(["image/jpeg", "image/png"]);
const MAX_BYTES = 4 * 1024 * 1024; // Vercel caps request bodies at 4.5 MB.

/** Upload a photo for a post. Instagram only accepts JPEG; PNG works elsewhere. */
export async function POST(request: NextRequest) {
  const session = await getEmployeeSession();
  if (!session || !isAdsOwner(session.email)) return NextResponse.json({ error: "Not allowed." }, { status: 403 });

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  if (!TYPES.has(file.type)) return NextResponse.json({ error: "Upload a JPG or PNG photo." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Photo must be under 4 MB. For videos, paste a public link." }, { status: 400 });

  const id = await saveMedia(file.type, Buffer.from(await file.arrayBuffer()));
  const ext = file.type === "image/png" ? "png" : "jpg";
  const base = (process.env.SOCIAL_PUBLIC_BASE_URL || request.nextUrl.origin).replace(/\/$/, "");
  return NextResponse.json({ url: `${base}/api/social/media/${id}.${ext}`, type: "image" });
}
