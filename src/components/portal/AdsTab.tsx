"use client";

// Ads & Leads: Meta ad performance + the school sales pipeline, in the
// Schools24 admin-dashboard layout.

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { AlertTriangle, ArrowRight, ExternalLink, Loader2, Megaphone, Pause, Pencil, Play, RotateCw } from "lucide-react";
import { toast } from "sonner";
import { getAdsDashboard, setAdCampaignBudget, setAdCampaignStatus } from "@/app/actions/ads";
import { ADS_RANGES, type AccountSnapshot, type AdsRange, type InsightRow } from "@/lib/ads/meta";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { BLUE, BlueSquare, DashHeader, FeatureCard, Glow, SectionHead, SidePanel, SummaryTile, TileEmpty } from "@/components/portal-ui/dashboard-parts";
import { StatusBadge } from "@/components/portal-ui/scaffold";
import Pipeline from "./Pipeline";

type Dashboard = Awaited<ReturnType<typeof getAdsDashboard>>;

const ADS_MANAGER_URL = "https://adsmanager.facebook.com/adsmanager/manage/campaigns";

const money = (value: number, currency = "INR") =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: value < 100 ? 2 : 0 }).format(value);
const count = (value: number) => new Intl.NumberFormat("en-IN").format(Math.round(value));
const pct = (part: number, whole: number) => (whole > 0 ? `${((part / whole) * 100).toFixed(2)}%` : "–");
const per = (spend: number, n: number, currency: string) => (n > 0 ? money(spend / n, currency) : "–");
function shortDate(iso: string) {
  const date = new Date(`${iso}T00:00:00`);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function sumRows(rows: InsightRow[]): InsightRow {
  return rows.reduce<InsightRow>(
    (t, r) => ({ ...t, spend: t.spend + r.spend, impressions: t.impressions + r.impressions, reach: t.reach + r.reach, clicks: t.clicks + r.clicks, conversations: t.conversations + r.conversations, leads: t.leads + r.leads }),
    { id: "all", name: "All accounts", spend: 0, impressions: 0, reach: 0, clicks: 0, frequency: 0, conversations: 0, leads: 0 },
  );
}

/** Daily bars sized for a summary tile; hover a column for its value. */
function TileDaily({ rows, value, format }: { rows: InsightRow[]; value: (row: InsightRow) => number; format: (n: number) => string }) {
  const [hover, setHover] = useState<number | null>(null);
  const values = rows.map(value);
  const max = Math.max(...values, 0);
  if (rows.length === 0 || max === 0) return <TileEmpty>No data for this period yet</TileEmpty>;
  const width = 300;
  const height = 70;
  const gap = 2;
  const barWidth = Math.max(2, (width - gap * (rows.length - 1)) / rows.length);
  return (
    <div className="relative px-4 pb-4">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="h-[70px] w-full" role="img" aria-label={`${rows.length} days`}>
        {rows.map((row, i) => {
          const h = Math.max(values[i] > 0 ? 2 : 0, (values[i] / max) * (height - 4));
          const x = i * (barWidth + gap);
          return (
            <g key={row.id} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={x} y={0} width={barWidth + gap} height={height} fill="transparent" />
              {h > 0 && <rect x={x} y={height - h} width={barWidth} height={h} rx={Math.min(3, barWidth / 2)} fill={BLUE} opacity={hover === null || hover === i ? 1 : 0.45} />}
            </g>
          );
        })}
      </svg>
      <div className="mt-1 flex justify-between text-[11px] text-[#71717a]">
        <span>{shortDate(rows[0].id)}</span>
        <span>{shortDate(rows[rows.length - 1].id)}</span>
      </div>
      {hover !== null && (
        <div
          className="pointer-events-none absolute -top-9 -translate-x-1/2 whitespace-nowrap rounded-[10px] bg-[#0a0a0a] px-2.5 py-1.5 text-xs text-white shadow-lg"
          style={{ left: `calc(1rem + ${((hover + 0.5) / rows.length) * 100}% - ${((hover + 0.5) / rows.length) * 2}rem)` }}
        >
          <span className="font-semibold tabular-nums">{format(values[hover])}</span> <span className="text-white/60">{shortDate(rows[hover].id)}</span>
        </div>
      )}
    </div>
  );
}

type CampaignRow = AccountSnapshot["campaigns"][number];

/** Pause / resume and budget edit. Every change asks for a second click. */
function CampaignControls({ row, currency, onChanged }: { row: CampaignRow; currency: string; onChanged: () => void }) {
  const [mode, setMode] = useState<"idle" | "confirm" | "budget">("idle");
  const [budget, setBudget] = useState(String(row.dailyBudget || ""));
  const [busy, setBusy] = useState(false);
  const active = row.status === "active";

  const run = async (action: () => Promise<{ success: boolean; error?: string }>, done: string) => {
    setBusy(true);
    const result = await action();
    setBusy(false);
    if (result.success) {
      toast.success(done);
      setMode("idle");
      onChanged();
    } else toast.error(result.error || "Failed.");
  };

  if (mode === "confirm")
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-[#71717a]">{active ? "Pause this campaign?" : "Resume? It starts spending again."}</span>
        <Button size="sm" disabled={busy} onClick={() => run(() => setAdCampaignStatus({ campaignId: row.id, active: !active }), active ? "Campaign paused." : "Campaign resumed.")}>
          {busy && <Loader2 className="animate-spin" />} {active ? "Pause" : "Resume"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setMode("idle")}>
          Cancel
        </Button>
      </div>
    );
  if (mode === "budget")
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <Input className="h-8 w-24" inputMode="decimal" value={budget} onChange={(e) => setBudget(e.target.value)} aria-label={`Daily budget in ${currency}`} />
        <Button size="sm" disabled={busy} onClick={() => run(() => setAdCampaignBudget({ campaignId: row.id, dailyBudget: Number(budget) }), "Budget updated.")}>
          {busy && <Loader2 className="animate-spin" />} Set {currency}/day
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setMode("idle")}>
          Cancel
        </Button>
      </div>
    );
  const canToggle = active || row.status === "paused" || row.status === "campaign paused";
  return (
    <div className="flex gap-1.5">
      {canToggle && (
        <Button size="sm" variant="outline" onClick={() => setMode("confirm")}>
          {active ? <Pause /> : <Play />} {active ? "Pause" : "Resume"}
        </Button>
      )}
      {row.dailyBudget > 0 && (
        <Button size="sm" variant="ghost" onClick={() => setMode("budget")}>
          <Pencil /> Budget
        </Button>
      )}
    </div>
  );
}

function statusTone(status: string) {
  return status === "active" ? "green" : status.includes("paused") || status.includes("pending") || status.includes("review") ? "amber" : "gray";
}

const TH = "px-4 py-3 font-medium";
const TD = "px-4 py-3";

function AccountTables({ account, onChanged }: { account: AccountSnapshot; onChanged: () => void }) {
  const c = account.currency;
  return (
    <section className="mt-8 min-w-0">
      <SectionHead title="Campaigns" />
      <p className="mt-1 text-sm font-medium text-[#71717a]">
        {account.name} · lifetime spend {money(account.amountSpent, c)}
      </p>
      <div className="mt-4">
        {account.campaigns.length === 0 ? (
          <div className="rounded-[15px] border-2 border-dashed border-[#e4e4e7] px-4 py-6 text-sm text-[#71717a] dark:border-white/10">
            No published campaigns in this ad account yet. Drafts don&apos;t show here until they are published.
          </div>
        ) : (
          <div className="no-scrollbar overflow-x-auto rounded-[15px] ring-1 ring-black/[0.06] dark:ring-white/10">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="bg-[#fafafa] text-left text-xs text-[#71717a] dark:bg-white/[0.03]">
                  <th className={TH}>Campaign</th>
                  <th className={TH}>Status</th>
                  {["Daily budget", "Spent", "Reach", "Clicks", "Chats", "Cost / chat"].map((h) => (
                    <th key={h} className={cn(TH, "text-right")}>
                      {h}
                    </th>
                  ))}
                  <th className={TH}>Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05] dark:divide-white/10">
                {account.campaigns.map((row) => (
                  <tr key={row.id}>
                    <td className={TD}>
                      <span className="block font-semibold text-[#0a0a0a] dark:text-foreground">{row.name}</span>
                      <span className="block text-xs text-[#71717a]">{row.objective}</span>
                    </td>
                    <td className={TD}>
                      <StatusBadge tone={statusTone(row.status)}>{row.status}</StatusBadge>
                    </td>
                    <td className={cn(TD, "text-right tabular-nums")}>{row.dailyBudget > 0 ? money(row.dailyBudget, c) : "–"}</td>
                    <td className={cn(TD, "text-right tabular-nums")}>{money(row.spend, c)}</td>
                    <td className={cn(TD, "text-right tabular-nums")}>{count(row.reach)}</td>
                    <td className={cn(TD, "text-right tabular-nums")}>{count(row.clicks)}</td>
                    <td className={cn(TD, "text-right tabular-nums")}>{count(row.conversations)}</td>
                    <td className={cn(TD, "text-right tabular-nums")}>{per(row.spend, row.conversations, c)}</td>
                    <td className={TD}>
                      <CampaignControls row={row} currency={c} onChanged={onChanged} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {account.ads.length > 0 && (
        <>
          <h2 className="mt-8 text-lg font-bold text-[#0a0a0a] dark:text-foreground">Ads</h2>
          <p className="mt-1 text-sm font-medium text-[#71717a]">Which creative brings chats</p>
          <div className="no-scrollbar mt-4 overflow-x-auto rounded-[15px] ring-1 ring-black/[0.06] dark:ring-white/10">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="bg-[#fafafa] text-left text-xs text-[#71717a] dark:bg-white/[0.03]">
                  <th className={TH}>Ad</th>
                  {["Spent", "Impressions", "CTR", "Chats", "Cost / chat"].map((h) => (
                    <th key={h} className={cn(TH, "text-right")}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05] dark:divide-white/10">
                {[...account.ads]
                  .sort((a, b) => b.conversations - a.conversations || b.spend - a.spend)
                  .map((row) => (
                    <tr key={row.id}>
                      <td className={TD}>
                        <span className="block font-semibold text-[#0a0a0a] dark:text-foreground">{row.name}</span>
                        <span className="block text-xs text-[#71717a]">{row.parent}</span>
                      </td>
                      <td className={cn(TD, "text-right tabular-nums")}>{money(row.spend, c)}</td>
                      <td className={cn(TD, "text-right tabular-nums")}>{count(row.impressions)}</td>
                      <td className={cn(TD, "text-right tabular-nums")}>{pct(row.clicks, row.impressions)}</td>
                      <td className={cn(TD, "text-right tabular-nums")}>{count(row.conversations)}</td>
                      <td className={cn(TD, "text-right tabular-nums")}>{per(row.spend, row.conversations, c)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

function SetupNotice({ reason }: { reason: string }) {
  return (
    <div className="flex gap-3 rounded-[15px] border-2 border-dashed border-[#bfd3fb] bg-[#f5f8ff] p-5 text-sm dark:border-white/10 dark:bg-white/[0.03]">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#c98500]" />
      <div className="min-w-0">
        <h3 className="font-semibold text-[#0a0a0a] dark:text-foreground">Connect Meta Ads to see live numbers</h3>
        <p className="mt-1 text-[#71717a]">{reason}</p>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[#3f3f46] dark:text-muted-foreground">
          <li>
            In Meta Business Settings (portfolio “Bluevolt Groups”), open <b>Users → System users</b> and add an admin system user.
          </li>
          <li>
            Give it the <b>Schools24 Ads</b> ad account with “View performance” access.
          </li>
          <li>
            Click <b>Generate token</b>, pick your app, tick <b>ads_read</b>, and copy the token.
          </li>
          <li>
            Add <code className="rounded bg-white px-1 py-0.5 text-xs dark:bg-white/10">META_ADS_ACCESS_TOKEN</code> and{" "}
            <code className="rounded bg-white px-1 py-0.5 text-xs dark:bg-white/10">META_AD_ACCOUNT_IDS=act_988633310742293</code> to the server environment (Vercel → Settings → Environment Variables) and redeploy.
          </li>
        </ol>
        <p className="mt-3 text-[#71717a]">Lead tracking below works without this.</p>
      </div>
    </div>
  );
}

function Alert({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 rounded-[15px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
      <AlertTriangle className="h-4 w-4 shrink-0" /> {children}
    </div>
  );
}

export default function AdsTab() {
  const [range, setRange] = useState<AdsRange>("last_7d");
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, startLoading] = useTransition();

  const load = useCallback((nextRange: AdsRange) => {
    startLoading(async () => setDashboard(await getAdsDashboard(nextRange)));
  }, []);
  useEffect(() => {
    load(range);
  }, [load, range]);

  const performance = dashboard?.ok ? dashboard.performance : null;
  const accounts = useMemo(() => (performance?.connected ? performance.accounts : []), [performance]);
  const totals = sumRows(accounts.map((a) => a.totals));
  const currency = accounts[0]?.currency || "INR";
  const daily = useMemo(() => {
    const merged = new Map<string, InsightRow>();
    for (const account of accounts)
      for (const row of account.daily) {
        const existing = merged.get(row.id);
        merged.set(row.id, existing ? { ...sumRows([existing, row]), id: row.id, name: row.name } : row);
      }
    return [...merged.values()].sort((a, b) => a.id.localeCompare(b.id));
  }, [accounts]);
  const leads = useMemo(() => (dashboard?.ok ? dashboard.leads : []), [dashboard]);
  const won = leads.filter((lead) => lead.stage === "Won");
  const adNames = [...new Set(accounts.flatMap((a) => a.ads.map((ad) => ad.name)))];
  const paymentMissing = accounts.some((a) => a.hasPaymentMethod === false);
  const rangeLabel = ADS_RANGES.find((r) => r.value === range)?.label || "";
  const connected = Boolean(performance?.connected);

  const funnel = [
    { label: "Saw the ad", value: totals.impressions },
    { label: "Clicked", value: totals.clicks },
    { label: "Started a WhatsApp chat", value: totals.conversations },
    { label: "Became a customer", value: won.length },
  ];
  const funnelTop = Math.max(...funnel.map((s) => s.value), 1);

  return (
    <div className="relative space-y-4 pb-6">
      <Glow />
      <DashHeader
        title="Ads & Leads"
        subtitle={
          <>
            Every school in the pipeline, the follow-ups due, and what your ads bring in.
            {performance?.connected && ` Updated ${new Date(performance.fetchedAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}.`}
          </>
        }
        actions={
          <>
            <Select value={range} onValueChange={(v) => setRange(v as AdsRange)}>
              <SelectTrigger className="h-10 w-[150px] rounded-[10px] border-0 bg-[#eef4ff] font-medium dark:bg-white/[0.06]" aria-label="Date range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ADS_RANGES.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={() => load(range)} disabled={loading} aria-label="Refresh" className="h-10 w-10 rounded-[10px]">
              <RotateCw className={cn(loading && "animate-spin")} />
            </Button>
            <BlueSquare label="Open Ads Manager" icon={ExternalLink} href={ADS_MANAGER_URL} />
          </>
        }
      />

      {!dashboard && (
        <div className="grid gap-6 pt-2 lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="space-y-3">
            <Skeleton className="h-[112px] rounded-[15px]" />
            <Skeleton className="h-[112px] rounded-[15px]" />
          </div>
          <Skeleton className="h-[280px] rounded-[15px]" />
        </div>
      )}
      {dashboard && !dashboard.ok && <div className="rounded-[15px] border border-red-200 bg-red-50 p-4 text-sm text-red-700">{dashboard.error}</div>}

      {dashboard?.ok && (
        <div className="gap-8 xl:grid xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-4">
            {performance && !performance.connected && <SetupNotice reason={performance.reason} />}
            {performance?.connected && performance.errors.length > 0 && <Alert>{performance.errors.join(" · ")}</Alert>}
            {paymentMissing && <Alert>An ad account has no payment method, so its ads can&apos;t run. Add one in Billing &amp; payments.</Alert>}

            <Pipeline
              leads={leads}
              ads={adNames}
              error={dashboard.leadsError}
              onChanged={() => load(range)}
              cards={
                <FeatureCard
                  variant="blue"
                  label={`Ad spend · ${rangeLabel.toLowerCase()}`}
                  value={connected ? money(totals.spend, currency) : "—"}
                  icon={Megaphone}
                  footLeft={connected ? `${count(totals.conversations)} chats` : "Meta not connected"}
                  footRight={connected ? `${per(totals.spend, totals.conversations, currency)}/chat` : undefined}
                />
              }
            >
              <section className="mt-8">
                <SectionHead title={`Ad results · ${rangeLabel.toLowerCase()}`} />
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <SummaryTile title="Spend per day" value={connected ? money(totals.spend, currency) : "—"} unit={rangeLabel.toLowerCase()}>
                    {connected ? <TileDaily rows={daily} value={(r) => r.spend} format={(n) => money(n, currency)} /> : <TileEmpty>Connect Meta Ads</TileEmpty>}
                  </SummaryTile>
                  <SummaryTile title="WhatsApp chats" value={connected ? count(totals.conversations) : "—"} unit={connected ? `${per(totals.spend, totals.conversations, currency)} per chat` : "per day"}>
                    {connected ? <TileDaily rows={daily} value={(r) => r.conversations} format={count} /> : <TileEmpty>Connect Meta Ads</TileEmpty>}
                  </SummaryTile>
                  <SummaryTile title="People reached" value={connected ? count(totals.reach) : "—"} unit={connected ? `${count(totals.impressions)} impressions` : "reach"}>
                    {connected ? <TileDaily rows={daily} value={(r) => r.reach} format={count} /> : <TileEmpty>Connect Meta Ads</TileEmpty>}
                  </SummaryTile>
                  <SummaryTile title="Click-through rate" value={connected ? pct(totals.clicks, totals.impressions) : "—"} unit={connected ? `${count(totals.clicks)} clicks` : "CTR"}>
                    {connected ? <TileDaily rows={daily} value={(r) => r.clicks} format={(n) => `${count(n)} clicks`} /> : <TileEmpty>Connect Meta Ads</TileEmpty>}
                  </SummaryTile>
                </div>
              </section>
            </Pipeline>

            {accounts.map((account) => (
              <AccountTables key={account.id} account={account} onChanged={() => load(range)} />
            ))}
          </div>

          <SidePanel className="mt-10 self-start xl:sticky xl:top-0 xl:mt-0">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold tracking-tight text-[#0a0a0a] dark:text-foreground">Funnel</h2>
              <a
                href={ADS_MANAGER_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="Open Ads Manager"
                className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white text-[#2563eb] shadow-sm transition-colors hover:bg-[#2563eb] hover:text-white dark:bg-white/10"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
            <p className="mt-2 text-sm font-medium text-[#0a0a0a]/80 dark:text-muted-foreground">From ad view to paying school</p>

            <ul className="mt-5 space-y-2.5">
              {funnel.map((step, i) => (
                <li key={step.label} className="rounded-[12px] bg-white px-4 py-3 shadow-sm dark:bg-white/[0.05]">
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="text-[#71717a]">{step.label}</span>
                    <span className="font-semibold tabular-nums text-[#0a0a0a] dark:text-foreground">{count(step.value)}</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#eef4ff] dark:bg-white/10">
                    <div className="h-full rounded-full bg-[#2563eb]" style={{ width: `${Math.max(step.value > 0 ? 2 : 0, (step.value / funnelTop) * 100)}%` }} />
                  </div>
                  {i > 0 && <p className="mt-1 text-[11px] text-[#71717a]">{pct(step.value, funnel[i - 1].value)} of previous step</p>}
                </li>
              ))}
            </ul>

            <h3 className="mt-7 text-sm font-semibold text-[#0a0a0a] dark:text-foreground">Cost per result</h3>
            <dl className="mt-2 divide-y divide-black/[0.06] text-sm dark:divide-white/10">
              {[
                ["Per 1,000 impressions", totals.impressions > 0 ? money((totals.spend / totals.impressions) * 1000, currency) : "–"],
                ["Per click", per(totals.spend, totals.clicks, currency)],
                ["Per WhatsApp chat", per(totals.spend, totals.conversations, currency)],
                ["Per lead logged", per(totals.spend, leads.length, currency)],
                ["Per school won", per(totals.spend, won.length, currency)],
              ].map(([label, value]) => [label, connected ? value : "–"]).map(([label, value]) => (
                <div key={label} className="flex justify-between gap-2 py-2">
                  <dt className="text-[#71717a]">{label}</dt>
                  <dd className="font-semibold tabular-nums text-[#0a0a0a] dark:text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-[11px] leading-snug text-[#71717a]">Lead and school costs compare this period&apos;s spend with all logged leads, so they are approximate.</p>

            <div className="relative mt-7 border-t border-black/10 pt-6 dark:border-white/10">
              <svg aria-hidden className="pointer-events-none absolute -bottom-8 -right-8 h-40 w-52 opacity-70 dark:opacity-10" viewBox="0 0 220 170" fill="none">
                <path d="M40 170C40 90 110 40 220 30V170Z" fill="#fde7b0" />
              </svg>
              <p className="relative text-lg font-semibold leading-snug text-[#0a0a0a] dark:text-foreground">
                Change budgets or pause ads
                <span className="block text-sm font-medium text-[#0a0a0a]/70 dark:text-muted-foreground">Use the campaign table, or open Ads Manager.</span>
              </p>
              <a
                href={ADS_MANAGER_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="Open Ads Manager"
                className="relative mt-5 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#2563eb] text-white ring-8 ring-[#2563eb]/15 transition-colors hover:bg-[#1d4ed8]"
              >
                <ArrowRight className="h-5 w-5" />
              </a>
            </div>
          </SidePanel>
        </div>
      )}
    </div>
  );
}
