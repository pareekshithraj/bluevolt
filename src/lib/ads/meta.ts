// Read-only client for the Meta Marketing API (Graph API).
//
// Needs, on the server only:
//   META_ACCESS_TOKEN      a System User token (META_ADS_ACCESS_TOKEN also accepted)
//   META_AD_ACCOUNT_IDS    comma-separated ad account ids, e.g. act_988633310742293
//   META_GRAPH_VERSION     optional, defaults to v23.0
//
// Reads performance, plus two guarded writes: pause/resume a campaign and
// change its daily budget (needs the ads_management permission).

const DEFAULT_VERSION = "v23.0";

export type AdsRange = "today" | "yesterday" | "last_7d" | "last_30d" | "this_month" | "maximum";

export const ADS_RANGES: { value: AdsRange; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "last_7d", label: "Last 7 days" },
  { value: "last_30d", label: "Last 30 days" },
  { value: "this_month", label: "This month" },
  { value: "maximum", label: "Lifetime" },
];

// Action types Meta reports for click-to-WhatsApp / messaging ads. The first
// one found wins, so the most specific comes first.
const CONVERSATION_ACTIONS = [
  "onsite_conversion.messaging_conversation_started_7d",
  "onsite_conversion.total_messaging_connection",
];
const LEAD_ACTIONS = ["lead", "onsite_conversion.lead_grouped", "offsite_conversion.fb_pixel_lead"];

type MetaAction = { action_type: string; value: string };

type RawInsight = {
  campaign_id?: string;
  campaign_name?: string;
  adset_name?: string;
  ad_id?: string;
  ad_name?: string;
  date_start?: string;
  spend?: string;
  impressions?: string;
  reach?: string;
  clicks?: string;
  inline_link_clicks?: string;
  frequency?: string;
  actions?: MetaAction[];
};

export type InsightRow = {
  id: string;
  name: string;
  parent?: string;
  date?: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  frequency: number;
  conversations: number;
  leads: number;
};

export type CampaignInfo = {
  id: string;
  name: string;
  status: string;
  objective: string;
  dailyBudget: number;
};

export type AccountSnapshot = {
  id: string;
  name: string;
  currency: string;
  status: string;
  amountSpent: number;
  hasPaymentMethod: boolean | null;
  totals: InsightRow;
  daily: InsightRow[];
  campaigns: (InsightRow & { status: string; objective: string; dailyBudget: number })[];
  ads: InsightRow[];
};

export type MetaConfig = { token: string; accounts: string[]; version: string };

export function readMetaConfig(): MetaConfig | null {
  const token = (process.env.META_ACCESS_TOKEN || process.env.META_ADS_ACCESS_TOKEN || "").trim();
  const accounts = (process.env.META_AD_ACCOUNT_IDS || "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => (entry.startsWith("act_") ? entry : `act_${entry}`));
  if (!token || accounts.length === 0) return null;
  return { token, accounts, version: (process.env.META_GRAPH_VERSION || DEFAULT_VERSION).trim() };
}

class MetaApiError extends Error {}

async function graph<T>(config: MetaConfig, path: string, params: Record<string, string>, method: "GET" | "POST" = "GET"): Promise<T> {
  const url = new URL(`https://graph.facebook.com/${config.version}/${path}`);
  if (method === "GET") for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  // The token goes in a header, never in a URL that could end up in logs.
  const response = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${config.token}` },
    body: method === "POST" ? new URLSearchParams(params) : undefined,
    cache: "no-store",
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body?.error) {
    const message = body?.error?.message || `Meta API request failed (${response.status})`;
    throw new MetaApiError(message);
  }
  return body as T;
}

async function graphAll<T>(config: MetaConfig, path: string, params: Record<string, string>, maxPages = 10): Promise<T[]> {
  const rows: T[] = [];
  let after: string | undefined;
  for (let page = 0; page < maxPages; page += 1) {
    const body = await graph<{ data?: T[]; paging?: { cursors?: { after?: string }; next?: string } }>(
      config,
      path,
      after ? { ...params, after } : params,
    );
    rows.push(...(body.data || []));
    after = body.paging?.next ? body.paging?.cursors?.after : undefined;
    if (!after) break;
  }
  return rows;
}

function num(value: string | number | undefined): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function pickAction(actions: MetaAction[] | undefined, types: string[]): number {
  if (!actions) return 0;
  for (const type of types) {
    const hit = actions.find((action) => action.action_type === type);
    if (hit) return num(hit.value);
  }
  return 0;
}

function toRow(raw: RawInsight, id: string, name: string, parent?: string): InsightRow {
  return {
    id,
    name,
    parent,
    date: raw.date_start,
    spend: num(raw.spend),
    impressions: num(raw.impressions),
    reach: num(raw.reach),
    clicks: num(raw.inline_link_clicks ?? raw.clicks),
    frequency: num(raw.frequency),
    conversations: pickAction(raw.actions, CONVERSATION_ACTIONS),
    leads: pickAction(raw.actions, LEAD_ACTIONS),
  };
}

function emptyRow(id = "total", name = "Total"): InsightRow {
  return { id, name, spend: 0, impressions: 0, reach: 0, clicks: 0, frequency: 0, conversations: 0, leads: 0 };
}

const INSIGHT_FIELDS = "spend,impressions,reach,clicks,inline_link_clicks,frequency,actions";

const ACCOUNT_STATUS: Record<number, string> = {
  1: "Active",
  2: "Disabled",
  3: "Unsettled",
  7: "Pending risk review",
  8: "Pending settlement",
  9: "In grace period",
  100: "Pending closure",
  101: "Closed",
};

async function fetchAccount(config: MetaConfig, accountId: string, range: AdsRange): Promise<AccountSnapshot> {
  const base = { date_preset: range };

  const [info, totalsRaw, dailyRaw, campaignRaw, adRaw, campaignList] = await Promise.all([
    graph<{ id: string; name?: string; currency?: string; account_status?: number; amount_spent?: string; funding_source_details?: unknown }>(
      config,
      accountId,
      { fields: "name,currency,account_status,amount_spent,funding_source_details" },
    ).catch(async () =>
      // funding_source_details needs extra permission on some tokens; retry without it.
      graph<{ id: string; name?: string; currency?: string; account_status?: number; amount_spent?: string }>(
        config,
        accountId,
        { fields: "name,currency,account_status,amount_spent" },
      ),
    ),
    graph<{ data?: RawInsight[] }>(config, `${accountId}/insights`, { ...base, fields: INSIGHT_FIELDS }),
    graphAll<RawInsight>(config, `${accountId}/insights`, { ...base, fields: INSIGHT_FIELDS, time_increment: "1", limit: "100" }),
    graphAll<RawInsight>(config, `${accountId}/insights`, { ...base, level: "campaign", fields: `campaign_id,campaign_name,${INSIGHT_FIELDS}`, limit: "100" }),
    graphAll<RawInsight>(config, `${accountId}/insights`, { ...base, level: "ad", fields: `ad_id,ad_name,adset_name,${INSIGHT_FIELDS}`, limit: "100" }),
    graphAll<{ id: string; name: string; effective_status?: string; objective?: string; daily_budget?: string }>(
      config,
      `${accountId}/campaigns`,
      { fields: "name,effective_status,objective,daily_budget", limit: "100" },
    ),
  ]);

  // Meta returns money in the account currency; budgets come in the smallest unit (paise).
  const campaignStats = new Map(campaignRaw.map((raw) => [raw.campaign_id || "", raw]));
  const campaigns = campaignList.map((campaign) => {
    const stats = campaignStats.get(campaign.id);
    const row = stats ? toRow(stats, campaign.id, campaign.name) : emptyRow(campaign.id, campaign.name);
    return {
      ...row,
      status: (campaign.effective_status || "UNKNOWN").replace(/_/g, " ").toLowerCase(),
      objective: (campaign.objective || "").replace(/^OUTCOME_/, "").replace(/_/g, " ").toLowerCase(),
      dailyBudget: num(campaign.daily_budget) / 100,
    };
  });

  const fundingKnown = "funding_source_details" in info;
  return {
    id: accountId,
    name: info.name || accountId,
    currency: info.currency || "INR",
    status: ACCOUNT_STATUS[info.account_status ?? 0] || "Unknown",
    amountSpent: num(info.amount_spent) / 100,
    hasPaymentMethod: fundingKnown ? Boolean((info as { funding_source_details?: unknown }).funding_source_details) : null,
    totals: totalsRaw.data?.[0] ? toRow(totalsRaw.data[0], "total", "Total") : emptyRow(),
    daily: dailyRaw.map((raw) => toRow(raw, raw.date_start || "", raw.date_start || "")),
    campaigns,
    ads: adRaw.map((raw) => toRow(raw, raw.ad_id || "", raw.ad_name || "Ad", raw.adset_name)),
  };
}

export type AdsFetchResult =
  | { connected: false; reason: string }
  | { connected: true; range: AdsRange; fetchedAt: string; accounts: AccountSnapshot[]; errors: string[] };

export async function fetchAdsPerformance(range: AdsRange): Promise<AdsFetchResult> {
  const config = readMetaConfig();
  if (!config) {
    return { connected: false, reason: "META_ACCESS_TOKEN and META_AD_ACCOUNT_IDS are not set on the server." };
  }
  const settled = await Promise.allSettled(config.accounts.map((account) => fetchAccount(config, account, range)));
  const accounts: AccountSnapshot[] = [];
  const errors: string[] = [];
  settled.forEach((result, index) => {
    if (result.status === "fulfilled") accounts.push(result.value);
    else errors.push(`${config.accounts[index]}: ${result.reason instanceof Error ? result.reason.message : "request failed"}`);
  });
  return { connected: true, range, fetchedAt: new Date().toISOString(), accounts, errors };
}

/* ---------- Campaign control ---------- */

async function assertCampaignInAccounts(config: MetaConfig, campaignId: string) {
  const campaign = await graph<{ account_id?: string }>(config, campaignId, { fields: "account_id" });
  const allowed = config.accounts.map((account) => account.replace(/^act_/, ""));
  if (!campaign.account_id || !allowed.includes(campaign.account_id)) {
    throw new MetaApiError("That campaign is not in a connected ad account.");
  }
}

export async function setCampaignStatus(campaignId: string, status: "ACTIVE" | "PAUSED") {
  const config = readMetaConfig();
  if (!config) throw new MetaApiError("Meta is not connected.");
  if (!/^\d+$/.test(campaignId)) throw new MetaApiError("Bad campaign id.");
  await assertCampaignInAccounts(config, campaignId);
  await graph(config, campaignId, { status }, "POST");
}

/** dailyBudget is in rupees (account currency); Meta wants the smallest unit. */
export async function setCampaignDailyBudget(campaignId: string, dailyBudget: number) {
  const config = readMetaConfig();
  if (!config) throw new MetaApiError("Meta is not connected.");
  if (!/^\d+$/.test(campaignId)) throw new MetaApiError("Bad campaign id.");
  if (!Number.isFinite(dailyBudget) || dailyBudget < 1) throw new MetaApiError("Enter a budget of at least 1.");
  await assertCampaignInAccounts(config, campaignId);
  await graph(config, campaignId, { daily_budget: String(Math.round(dailyBudget * 100)) }, "POST");
}
