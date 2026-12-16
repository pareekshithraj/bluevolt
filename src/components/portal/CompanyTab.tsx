"use client";

// Company: money, customers, sales and team on one page, in the Schools24
// admin-dashboard layout. Weekly numbers are typed in by the owner.

import { FormEvent, useCallback, useEffect, useState, useTransition } from "react";
import { AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight, Loader2, Minus, PencilLine, Plus, RotateCw, Wallet } from "lucide-react";
import { toast } from "sonner";
import { getCompanyDashboard, saveCompanyNumbers } from "@/app/actions/company";
import type { MetricKey, MetricSeries } from "@/lib/company/metrics";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AddCard, BLUE, BlueSquare, DashHeader, DateChip, FeatureCard, Glow, SectionHead, SidePanel, STATUS_COLORS, SummaryTile, TileBars, TileEmpty, TileRing,
} from "@/components/portal-ui/dashboard-parts";
import { Segmented } from "@/components/portal-ui/scaffold";

type Dashboard = Awaited<ReturnType<typeof getCompanyDashboard>>;
type OkDashboard = Extract<Dashboard, { ok: true }>;

function inr(value: number) {
  const compact = Math.abs(value) >= 1e5;
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: compact ? 1 : 0, notation: compact ? "compact" : "standard" }).format(value);
}
const num = (value: number) => new Intl.NumberFormat("en-IN").format(Math.round(value));
const fmt = (unit: "inr" | "count", value: number) => (unit === "inr" ? inr(value) : num(value));
const dayLabel = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
function ago(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  return days === 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
}

/** For support issues and spending, going down is good. */
const LOWER_IS_BETTER = new Set<MetricKey>(["support_open", "spend"]);

function Change({ series, light }: { series?: MetricSeries; light?: boolean }) {
  if (!series) return null;
  const [prev, last] = series.history.slice(-2);
  if (!prev || !last) return <span>{last ? `Updated ${ago(last.recordedAt)}` : "Not entered yet"}</span>;
  const diff = last.value - prev.value;
  const good = LOWER_IS_BETTER.has(series.key) ? diff < 0 : diff > 0;
  const Icon = diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : Minus;
  return (
    <span className={cn("inline-flex items-center gap-1", !light && (diff === 0 ? "text-[#71717a]" : good ? "text-emerald-600" : "text-red-600"))}>
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {diff === 0 ? "No change" : `${diff > 0 ? "+" : "−"}${fmt(series.unit, Math.abs(diff))}`} since {dayLabel(prev.recordedAt)}
    </span>
  );
}

/* ---------------- History chart (Schools24 line style, hover for values) ---------------- */

/** Monotone cubic path through the points (no overshoot between weeks). */
function smoothPath(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return "";
  const n = pts.length;
  const dx = pts.slice(1).map((p, i) => p.x - pts[i].x);
  const slope = pts.slice(1).map((p, i) => (p.y - pts[i].y) / dx[i]);
  const m = pts.map((_, i) => (i === 0 ? slope[0] : i === n - 1 ? slope[n - 2] : slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / slope[i];
    const b = m[i + 1] / slope[i];
    const h = a * a + b * b;
    if (h > 9) {
      const t = 3 / Math.sqrt(h);
      m[i] = t * a * slope[i];
      m[i + 1] = t * b * slope[i];
    }
  }
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${pts[i].x + h},${pts[i].y + m[i] * h} ${pts[i + 1].x - h},${pts[i + 1].y - m[i + 1] * h} ${pts[i + 1].x},${pts[i + 1].y}`;
  }
  return d;
}

/** Three round tick values covering [lo, hi]. */
function niceTicks(lo: number, hi: number) {
  const span = hi - lo || Math.abs(hi) || 1;
  const raw = span / 3;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((s) => s >= raw) || raw;
  const start = Math.floor(lo / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= hi + step * 0.001 || ticks.length < 2; v += step) ticks.push(v);
  return ticks;
}

function HistoryChart({ series }: { series?: MetricSeries }) {
  const [hover, setHover] = useState<number | null>(null);
  const [width, setWidth] = useState(640);
  const boxRef = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    setWidth(el.clientWidth || 640);
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width || 640));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  if (!series) return null;
  const points = series.history;
  if (points.length < 2)
    return (
      <div className="flex h-[220px] items-center justify-center rounded-[15px] border-2 border-dashed border-[#e4e4e7] text-sm text-[#71717a] dark:border-white/10">
        {points.length === 0 ? "Enter numbers to start the history." : "The chart appears after your second update."}
      </div>
    );

  const values = points.map((p) => p.value);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pad = (hi - lo || Math.abs(hi) || 1) * 0.25;
  const ticks = niceTicks(Math.max(0, lo - pad), hi + pad);
  const yMin = ticks[0];
  const yMax = ticks[ticks.length - 1];
  const H = 220;
  const top = 14;
  const bottom = 28;
  const left = 56;
  const right = 16;
  const plotW = Math.max(10, width - left - right);
  const plotH = H - top - bottom;
  const x = (i: number) => left + (points.length === 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
  const y = (v: number) => top + plotH - ((v - yMin) / (yMax - yMin || 1)) * plotH;
  const pts = points.map((p, i) => ({ x: x(i), y: y(p.value) }));
  const line = smoothPath(pts);
  const area = `${line} L${pts[pts.length - 1].x},${top + plotH} L${pts[0].x},${top + plotH} Z`;
  const gradId = `fill-${series.key}`;
  const short = (v: number) => (series.unit === "inr" ? inr(v) : num(v));
  const pick = (clientX: number, rect: DOMRect) => {
    const rel = clientX - rect.left - left;
    setHover(Math.max(0, Math.min(points.length - 1, Math.round((rel / plotW) * (points.length - 1)))));
  };

  return (
    <div ref={boxRef} className="relative">
      <svg
        width={width}
        height={H}
        className="block touch-none select-none"
        role="img"
        aria-label={`${series.label} over the last ${points.length} updates`}
        onMouseMove={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
        onTouchMove={(e) => pick(e.touches[0].clientX, e.currentTarget.getBoundingClientRect())}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={BLUE} stopOpacity={0.18} />
            <stop offset="100%" stopColor={BLUE} stopOpacity={0} />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={left} x2={width - right} y1={y(t)} y2={y(t)} stroke="currentColor" className="text-black/[0.06] dark:text-white/10" strokeDasharray={t === yMin ? undefined : "3 4"} />
            <text x={left - 10} y={y(t) + 4} textAnchor="end" fontSize={11} fill="#a1a1aa">
              {short(t)}
            </text>
          </g>
        ))}
        <path d={area} fill={`url(#${gradId})`} />
        {hover !== null && <line x1={pts[hover].x} x2={pts[hover].x} y1={top} y2={top + plotH} stroke={BLUE} strokeOpacity={0.25} />}
        <path d={line} fill="none" stroke={BLUE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <circle key={points[i].recordedAt} cx={p.x} cy={p.y} r={hover === i ? 5.5 : 4} fill="#fff" stroke={BLUE} strokeWidth={2} />
        ))}
        {points.map((p, i) =>
          i === 0 || i === points.length - 1 || (points.length <= 8 && i % Math.ceil(points.length / 4) === 0) ? (
            <text key={p.recordedAt} x={pts[i].x} y={H - 8} textAnchor={i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"} fontSize={11} fill="#a1a1aa">
              {dayLabel(p.recordedAt)}
            </text>
          ) : null,
        )}
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-[10px] bg-[#0a0a0a] px-3 py-2 text-xs text-white shadow-lg"
          style={{ left: Math.min(Math.max(pts[hover].x, 60), width - 60), top: pts[hover].y - 12 }}
        >
          <p className="mb-0.5 font-medium text-white/60">{dayLabel(points[hover].recordedAt)}</p>
          <p className="font-semibold tabular-nums">{fmt(series.unit, points[hover].value)}</p>
        </div>
      )}
    </div>
  );
}

/* ---------------- Update dialog ---------------- */

function UpdateNumbers({ open, onOpenChange, metrics, onSaved }: { open: boolean; onOpenChange: (o: boolean) => void; metrics: MetricSeries[]; onSaved: () => void }) {
  const [saving, startSaving] = useTransition();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
    startSaving(async () => {
      const result = await saveCompanyNumbers(data);
      if (result.success) {
        toast.success("Numbers saved.");
        onOpenChange(false);
        onSaved();
      } else toast.error(result.error || "Could not save.");
    });
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="no-scrollbar max-w-2xl rounded-[18px] p-0 sm:p-0">
        <form onSubmit={submit}>
          <DialogHeader className="px-6 pb-2 pt-6 text-left">
            <DialogTitle className="text-lg font-semibold">Update this week&apos;s numbers</DialogTitle>
            <DialogDescription>Last values are filled in. Change what moved; leave a box empty to skip it.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 px-6 py-4 sm:grid-cols-2">
            {metrics.map((m) => {
              const last = m.history[m.history.length - 1];
              return (
                <div key={m.key} className="grid gap-1.5">
                  <Label htmlFor={`m-${m.key}`}>
                    {m.label}
                    {m.unit === "inr" ? " (₹)" : ""}
                  </Label>
                  <Input id={`m-${m.key}`} name={m.key} inputMode="decimal" defaultValue={last ? String(last.value) : ""} placeholder={m.hint} />
                </div>
              );
            })}
          </div>
          <DialogFooter className="gap-2 border-t bg-muted/40 px-6 py-4 sm:gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="animate-spin" />} Save numbers
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Page ---------------- */

const latest = (s?: MetricSeries) => s?.history[s.history.length - 1]?.value;

function Body({ data, onOpenTab, onEdit, loading }: { data: OkDashboard; onOpenTab: (tab: string) => void; onEdit: () => void; loading: boolean }) {
  const [chartKey, setChartKey] = useState<MetricKey>("cash");
  const metrics = data.metrics || [];
  const find = (key: MetricKey) => metrics.find((m) => m.key === key);
  const cash = latest(find("cash"));
  const spend = latest(find("spend"));
  const revenue = latest(find("revenue"));
  const burn = spend !== undefined ? spend - (revenue || 0) : undefined;
  const runway = cash !== undefined && burn !== undefined ? (burn > 0 ? cash / burn : Infinity) : undefined;
  const lastUpdate = metrics.flatMap((m) => m.history).map((p) => p.recordedAt).sort().pop();
  const stale = !lastUpdate || Date.now() - new Date(lastUpdate).getTime() > 8 * 86_400_000;
  const { sales, marketing, team } = data;
  const chartSeries = find(chartKey);
  const s24 = latest(find("s24_schools"));
  const tq = latest(find("tq_campuses"));
  const support = latest(find("support_open"));
  const present = team.presentToday ?? 0;
  const active = team.activePeople ?? 0;

  return (
    <div className="gap-8 xl:grid xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="relative min-w-0">
        {stale && (
          <div className="relative mt-6 flex flex-wrap items-center gap-3 rounded-[15px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{lastUpdate ? `Numbers last updated ${ago(lastUpdate)}.` : "Add your numbers to fill in money and customers."}</span>
            <Button size="sm" onClick={onEdit}>
              <PencilLine /> Update now
            </Button>
          </div>
        )}

        <div className="relative mt-6 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] xl:gap-10">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <FeatureCard variant="blue" label="Cash in bank" value={loading && cash === undefined ? null : cash !== undefined ? inr(cash) : "—"} footLeft={<Change series={find("cash")} light />} icon={Wallet} onClick={() => setChartKey("cash")} />
            <FeatureCard
              variant="teal"
              label="Runway"
              value={runway === undefined ? "—" : runway === Infinity ? "Profitable" : `${runway.toFixed(1)} mo`}
              footLeft={runway === undefined ? "Needs cash and spending" : runway === Infinity ? "Revenue covers spending" : `Burning ${inr(burn || 0)}/month`}
              footRight={runway !== undefined && runway !== Infinity && runway < 6 ? "Low" : undefined}
              onClick={() => setChartKey("spend")}
            />
            <AddCard icon={Plus} onClick={onEdit}>
              Update this week&apos;s numbers
            </AddCard>
          </div>

          <section className="min-w-0">
            <SectionHead title="Money over time">
              <Segmented
                value={chartKey}
                onChange={setChartKey}
                options={[
                  { value: "cash", label: "Cash" },
                  { value: "revenue", label: "Revenue" },
                  { value: "spend", label: "Spend" },
                ]}
              />
            </SectionHead>
            <p className="mt-2 text-sm font-medium text-[#71717a]">Each point is one weekly update</p>
            <div className="mt-3 flex flex-wrap items-end gap-x-8 gap-y-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2563eb] text-white">
                  <Wallet className="h-4 w-4" />
                </span>
                <p className="text-3xl font-bold tracking-tight tabular-nums text-[#0a0a0a] dark:text-foreground">
                  {latest(chartSeries) !== undefined ? fmt(chartSeries!.unit, latest(chartSeries)!) : "—"}
                  <span className="ml-2 text-base font-semibold text-[#71717a]">{chartSeries?.label.toLowerCase()}</span>
                </p>
              </div>
              <div className="pb-1 text-sm font-medium">
                <Change series={chartSeries} />
              </div>
            </div>
            <div className="mt-5">
              <HistoryChart series={chartSeries} />
            </div>
          </section>
        </div>

        <section className="relative mt-8">
          <SectionHead title="Quick summary of the company" />
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryTile title="Customers" value={s24 !== undefined || tq !== undefined ? num((s24 || 0) + (tq || 0)) : "—"} unit="schools and campuses" onClick={onEdit}>
              {s24 !== undefined || tq !== undefined ? (
                <TileBars
                  rows={[
                    { label: "Schools24 schools", value: s24 || 0 },
                    { label: "TitanQuad campuses", value: tq || 0, color: "#c98500" },
                    ...(support !== undefined ? [{ label: "Open support issues", value: support, color: STATUS_COLORS.critical }] : []),
                  ]}
                  format={num}
                />
              ) : (
                <TileEmpty>Enter customer counts</TileEmpty>
              )}
            </SummaryTile>

            <SummaryTile title="Sales" value={sales.available ? inr(sales.openValue) : "—"} unit={sales.available ? `open pipeline · ${sales.openDeals} deals` : "pipeline"} onClick={() => onOpenTab("ads")}>
              {sales.available ? (
                <TileBars
                  rows={[
                    { label: "New this month", value: sales.newThisMonth },
                    { label: "Won this month", value: sales.wonThisMonth, color: STATUS_COLORS.good },
                    { label: "Overdue follow-ups", value: sales.overdueFollowUps, color: STATUS_COLORS.critical },
                  ]}
                  format={num}
                />
              ) : (
                <TileEmpty>{sales.error}</TileEmpty>
              )}
            </SummaryTile>

            <SummaryTile title="Marketing" value={marketing.connected ? inr(marketing.spend) : "—"} unit={marketing.connected ? "ad spend this month" : "not connected"} onClick={() => onOpenTab(marketing.connected ? "ads" : "social")}>
              {marketing.connected ? (
                <TileBars
                  rows={[
                    { label: "WhatsApp chats", value: marketing.chats },
                    ...(marketing.followers !== null ? [{ label: "FB + IG followers", value: marketing.followers, color: "#c98500" }] : []),
                  ]}
                  format={num}
                />
              ) : (
                <TileEmpty>Add the Meta token to see spend</TileEmpty>
              )}
            </SummaryTile>

            <SummaryTile title="Team" value={team.activePeople === null ? "—" : `${present}/${active}`} unit="clocked in today" onClick={() => onOpenTab("ops")}>
              {active > 0 ? (
                <TileRing
                  slices={[
                    { label: `${present} in today`, value: present, color: STATUS_COLORS.good },
                    { label: `${Math.max(active - present, 0)} not in`, value: Math.max(active - present, 0), color: "#d4d4d8" },
                  ]}
                />
              ) : (
                <TileEmpty>No team yet</TileEmpty>
              )}
            </SummaryTile>
          </div>
        </section>
      </div>

      <SidePanel className="mt-10 xl:mt-0">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-[#0a0a0a] dark:text-foreground">This month</h2>
          <button
            type="button"
            onClick={() => onOpenTab("reports")}
            aria-label="Open reports"
            className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white text-[#2563eb] shadow-sm transition-colors hover:bg-[#2563eb] hover:text-white dark:bg-white/10"
          >
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-sm font-medium text-[#0a0a0a]/80 dark:text-muted-foreground">Money in, money out, and what&apos;s waiting on you</p>

        <ul className="mt-6 space-y-3">
          {[
            { label: "Revenue", value: revenue !== undefined ? inr(revenue) : "—" },
            { label: "Spending", value: spend !== undefined ? inr(spend) : "—" },
            { label: "Schools won", value: sales.available ? `${sales.wonThisMonth} · ${inr(sales.wonValueThisMonth)}/yr` : "—" },
          ].map((row) => (
            <li key={row.label} className="flex items-center justify-between rounded-[12px] bg-white px-4 py-3 text-sm shadow-sm dark:bg-white/[0.05]">
              <span className="text-[#71717a]">{row.label}</span>
              <span className="font-semibold tabular-nums text-[#0a0a0a] dark:text-foreground">{row.value}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 space-y-2">
          {team.pendingLeave ? (
            <WaitingLink onClick={() => onOpenTab("approvals")}>
              {team.pendingLeave} leave request{team.pendingLeave === 1 ? "" : "s"} waiting
            </WaitingLink>
          ) : null}
          {team.pendingExpenseCount ? (
            <WaitingLink onClick={() => onOpenTab("approvals")}>
              {team.pendingExpenseCount} expense claim{team.pendingExpenseCount === 1 ? "" : "s"} · {inr(team.pendingExpenseAmount || 0)}
            </WaitingLink>
          ) : null}
          {sales.available && sales.overdueFollowUps > 0 && <WaitingLink onClick={() => onOpenTab("ads")}>{sales.overdueFollowUps} schools waiting on a follow-up</WaitingLink>}
        </div>

        <div className="relative mt-8 border-t border-black/10 pt-6 dark:border-white/10 xl:mt-auto">
          <svg aria-hidden className="pointer-events-none absolute -bottom-8 -right-8 h-44 w-56 opacity-70 dark:opacity-10" viewBox="0 0 220 170" fill="none">
            <path d="M40 170C40 90 110 40 220 30V170Z" fill="#fde7b0" />
          </svg>
          <p className="relative text-lg font-semibold leading-snug text-[#0a0a0a] dark:text-foreground">
            {lastUpdate ? `Numbers updated ${ago(lastUpdate)}.` : "No numbers yet."}
            <span className="block text-sm font-medium text-[#0a0a0a]/70 dark:text-muted-foreground">Update them every Monday.</span>
          </p>
          <button
            type="button"
            onClick={onEdit}
            aria-label="Update numbers"
            className="relative mt-5 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#2563eb] text-white ring-8 ring-[#2563eb]/15 transition-colors hover:bg-[#1d4ed8]"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </SidePanel>
    </div>
  );
}

function WaitingLink({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-[15px] bg-white/80 p-3 text-left text-sm text-[#0a0a0a] shadow-sm hover:bg-white dark:bg-white/[0.05] dark:text-foreground">
      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <ArrowRight className="h-4 w-4 shrink-0 text-[#71717a]" />
    </button>
  );
}

export default function CompanyTab({ onOpenTab }: { onOpenTab: (tab: string) => void }) {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, startLoading] = useTransition();
  const [editing, setEditing] = useState(false);

  const load = useCallback(() => {
    startLoading(async () => setDashboard(await getCompanyDashboard()));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="relative space-y-4 pb-6">
      <Glow />
      <DashHeader
        title="Company"
        subtitle="Money, customers, sales and team on one page."
        actions={
          <>
            <DateChip />
            <Button variant="outline" size="icon" onClick={load} disabled={loading} aria-label="Refresh" className="h-10 w-10 rounded-[10px]">
              <RotateCw className={cn(loading && "animate-spin")} />
            </Button>
            {dashboard?.ok && dashboard.metrics && <BlueSquare label="Update numbers" icon={PencilLine} onClick={() => setEditing(true)} />}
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
      {dashboard?.ok && !dashboard.metrics && (
        <div className="flex items-center gap-2 rounded-[15px] border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <AlertTriangle className="h-4 w-4" /> Could not read saved company numbers from the database.
        </div>
      )}
      {dashboard?.ok && <Body data={dashboard} onOpenTab={onOpenTab} onEdit={() => setEditing(true)} loading={loading} />}
      {dashboard?.ok && dashboard.metrics && <UpdateNumbers open={editing} onOpenChange={setEditing} metrics={dashboard.metrics} onSaved={load} />}
    </div>
  );
}
