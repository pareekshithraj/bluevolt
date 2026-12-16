import { NextRequest, NextResponse } from "next/server";
import { getEmployeeSession } from "@/lib/employee/session";
import { isAdsOwner } from "@/lib/ads/access";
import { exchangeCode, expiryFrom, isOAuthProvider } from "@/lib/social/oauth";
import { linkedinOrganization, xAccount, youtubeChannel } from "@/lib/social/platforms";
import { saveConnection } from "@/lib/social/store";

export const runtime = "nodejs";

export async function GET(request: NextRequest, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  const back = new URL("/employee/portal", request.url);
  back.searchParams.set("tab", "social");
  const fail = (message: string) => {
    back.searchParams.set("social_error", message);
    return NextResponse.redirect(back);
  };

  const session = await getEmployeeSession();
  if (!session || !isAdsOwner(session.email)) return NextResponse.redirect(new URL("/employee/login", request.url));
  if (!isOAuthProvider(provider)) return fail("Unknown platform.");

  const params = request.nextUrl.searchParams;
  if (params.get("error")) return fail(params.get("error_description") || params.get("error") || "Sign-in was cancelled.");
  const [state, verifier] = (request.cookies.get(`social_oauth_${provider}`)?.value || "").split(".");
  if (!state || state !== params.get("state")) return fail("Sign-in expired. Please try Connect again.");
  const code = params.get("code");
  if (!code) return fail("No authorization code returned.");

  try {
    const token = await exchangeCode(provider, code, request.nextUrl.origin, verifier || "");
    const account =
      provider === "linkedin" ? await linkedinOrganization(token.access_token)
        : provider === "x" ? await xAccount(token.access_token)
          : await youtubeChannel(token.access_token);
    await saveConnection({
      provider,
      accountId: account.id,
      accountName: account.name,
      accessToken: token.access_token,
      refreshToken: token.refresh_token || null,
      expiresAt: expiryFrom(token.expires_in),
    });
    back.searchParams.set("social_connected", provider);
    const response = NextResponse.redirect(back);
    response.cookies.delete({ name: `social_oauth_${provider}`, path: `/api/social/oauth/${provider}` });
    return response;
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Could not finish connecting.");
  }
}
