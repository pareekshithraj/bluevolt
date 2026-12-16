import { createHash, randomBytes } from "node:crypto";
import { getConnection, saveConnection, type Connection, type OAuthProvider } from "./store";

// "Connect" buttons for LinkedIn, X and YouTube. Each platform needs a
// developer app whose client id/secret live in env vars, with
// <site>/api/social/oauth/<provider>/callback registered as the redirect URL.

type ProviderConfig = {
  label: string;
  authorizeUrl: string;
  tokenUrl: string;
  scopes: string[];
  clientIdEnv: string;
  clientSecretEnv: string;
  pkce: boolean;
  basicAuth: boolean;
  extraAuthParams?: Record<string, string>;
};

export const PROVIDERS: Record<OAuthProvider, ProviderConfig> = {
  linkedin: {
    label: "LinkedIn",
    authorizeUrl: "https://www.linkedin.com/oauth/v2/authorization",
    tokenUrl: "https://www.linkedin.com/oauth/v2/accessToken",
    scopes: ["r_organization_social", "w_organization_social", "rw_organization_admin"],
    clientIdEnv: "LINKEDIN_CLIENT_ID",
    clientSecretEnv: "LINKEDIN_CLIENT_SECRET",
    pkce: false,
    basicAuth: false,
  },
  x: {
    label: "X",
    authorizeUrl: "https://x.com/i/oauth2/authorize",
    tokenUrl: "https://api.x.com/2/oauth2/token",
    scopes: ["tweet.read", "tweet.write", "users.read", "media.write", "offline.access"],
    clientIdEnv: "X_CLIENT_ID",
    clientSecretEnv: "X_CLIENT_SECRET",
    pkce: true,
    basicAuth: true,
  },
  youtube: {
    label: "YouTube",
    authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: ["https://www.googleapis.com/auth/youtube.readonly", "https://www.googleapis.com/auth/youtube.upload"],
    clientIdEnv: "GOOGLE_CLIENT_ID",
    clientSecretEnv: "GOOGLE_CLIENT_SECRET",
    pkce: true,
    basicAuth: false,
    extraAuthParams: { access_type: "offline", prompt: "consent", include_granted_scopes: "true" },
  },
};

export function isOAuthProvider(value: string): value is OAuthProvider {
  return value === "linkedin" || value === "x" || value === "youtube";
}

export function providerConfigured(provider: OAuthProvider): boolean {
  const config = PROVIDERS[provider];
  return Boolean(process.env[config.clientIdEnv] && process.env[config.clientSecretEnv]);
}

function credentials(provider: OAuthProvider) {
  const config = PROVIDERS[provider];
  const clientId = process.env[config.clientIdEnv];
  const clientSecret = process.env[config.clientSecretEnv];
  if (!clientId || !clientSecret) throw new Error(`${config.clientIdEnv} and ${config.clientSecretEnv} are not set.`);
  return { clientId, clientSecret };
}

export function redirectUri(origin: string, provider: OAuthProvider) {
  const base = (process.env.SOCIAL_OAUTH_BASE_URL || origin).replace(/\/$/, "");
  return `${base}/api/social/oauth/${provider}/callback`;
}

export function buildAuthorizeUrl(provider: OAuthProvider, origin: string) {
  const config = PROVIDERS[provider];
  const { clientId } = credentials(provider);
  const state = randomBytes(16).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const url = new URL(config.authorizeUrl);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri(origin, provider));
  url.searchParams.set("scope", config.scopes.join(" "));
  url.searchParams.set("state", state);
  if (config.pkce) {
    url.searchParams.set("code_challenge", createHash("sha256").update(verifier).digest("base64url"));
    url.searchParams.set("code_challenge_method", "S256");
  }
  for (const [key, value] of Object.entries(config.extraAuthParams || {})) url.searchParams.set(key, value);
  return { url: url.toString(), state, verifier };
}

type TokenResponse = {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
};

async function tokenRequest(provider: OAuthProvider, params: Record<string, string>): Promise<TokenResponse> {
  const config = PROVIDERS[provider];
  const { clientId, clientSecret } = credentials(provider);
  const body = new URLSearchParams(params);
  const headers: Record<string, string> = { "Content-Type": "application/x-www-form-urlencoded" };
  if (config.basicAuth) {
    headers.Authorization = `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`;
    body.set("client_id", clientId);
  } else {
    body.set("client_id", clientId);
    body.set("client_secret", clientSecret);
  }
  const response = await fetch(config.tokenUrl, { method: "POST", headers, body, cache: "no-store" });
  const json = (await response.json().catch(() => ({}))) as TokenResponse;
  if (!response.ok || !json.access_token) {
    throw new Error(json.error_description || json.error || `${config.label} token request failed (${response.status})`);
  }
  return json;
}

export async function exchangeCode(provider: OAuthProvider, code: string, origin: string, verifier: string) {
  const params: Record<string, string> = {
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri(origin, provider),
  };
  if (PROVIDERS[provider].pkce) params.code_verifier = verifier;
  return tokenRequest(provider, params);
}

export function expiryFrom(seconds?: number): Date | null {
  return seconds ? new Date(Date.now() + (seconds - 60) * 1000) : null;
}

/**
 * Returns a working access token, refreshing it when it has expired.
 * X rotates its refresh token on every use, so the new one is saved each time.
 */
export async function accessTokenFor(provider: OAuthProvider): Promise<Connection> {
  const connection = await getConnection(provider);
  if (!connection) throw new Error(`${PROVIDERS[provider].label} is not connected.`);
  const fresh = !connection.expiresAt || connection.expiresAt.getTime() > Date.now();
  if (fresh) return connection;
  if (!connection.refreshToken) {
    throw new Error(`${PROVIDERS[provider].label} access expired. Click Reconnect.`);
  }
  const token = await tokenRequest(provider, { grant_type: "refresh_token", refresh_token: connection.refreshToken });
  const updated: Connection = {
    ...connection,
    accessToken: token.access_token,
    refreshToken: token.refresh_token || connection.refreshToken,
    expiresAt: expiryFrom(token.expires_in),
  };
  await saveConnection(updated);
  return updated;
}
