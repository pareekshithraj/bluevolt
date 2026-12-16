import { NextRequest, NextResponse } from "next/server";
import { getEmployeeSession } from "@/lib/employee/session";
import { isAdsOwner } from "@/lib/ads/access";
import { buildAuthorizeUrl, isOAuthProvider } from "@/lib/social/oauth";

export const runtime = "nodejs";

export async function GET(request: NextRequest, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  const session = await getEmployeeSession();
  if (!session || !isAdsOwner(session.email)) {
    return NextResponse.redirect(new URL("/employee/login", request.url));
  }
  if (!isOAuthProvider(provider)) return NextResponse.json({ error: "Unknown platform." }, { status: 404 });

  try {
    const { url, state, verifier } = buildAuthorizeUrl(provider, request.nextUrl.origin);
    const response = NextResponse.redirect(url);
    response.cookies.set(`social_oauth_${provider}`, `${state}.${verifier}`, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: `/api/social/oauth/${provider}`,
      maxAge: 600,
    });
    return response;
  } catch (error) {
    const back = new URL("/employee/portal", request.url);
    back.searchParams.set("tab", "social");
    back.searchParams.set("social_error", error instanceof Error ? error.message : "Could not start sign-in.");
    return NextResponse.redirect(back);
  }
}
