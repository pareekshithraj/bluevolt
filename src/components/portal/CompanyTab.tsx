"use client";

import { FormEvent, useCallback, useEffect, useState, useTransition } from "react";
import { AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight, Minus, PencilLine, RotateCw } from "lucide-react";
import { getCompanyDashboard, saveCompanyNumbers } from "@/app/actions/company";
import type { MetricKey, MetricSeries } from "@/lib/company/metrics";
import base from "./AdsTab.module.css";
import css from "./CompanyTab.module.css";

type Dashboard = Awaited<ReturnType<typeof getCompanyDashboard>>;
type OkDashboard = Extract<Dashboard, { ok: true }>;

function inr(value: number) {
  const compact = value >= 1e5;
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: compact ? 1 : 0, notation: compact ? "compact" : "standard" }).format(value);
}
function num(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}
function fmt(unit: "inr" | "count", value: number) {
  return unit === "inr" ? inr(value) : num(value);
}
function dayLabel(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
function ago(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  return days === 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
}

/* ---------------- Tiles ---------------- */

/** For support issues, going down is good. */
const LOWER_IS_BETTER = new Set<MetricKey>(["support_open", "spend"]);

function Change({ series }: { series: MetricSeries }) {
  const [prev, last] = series.history.slice(-2);
  if (!prev || !last) return <em>{last ? `Updated ${ago(last.recordedAt)}` : "Not entered yet"}</em>;
  const diff = last.value - prev.value;
  const good = LOWER_IS_BETTER.has(series.key) ? diff < 0 : diff > 0;
  const Icon = diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : Minus;
  return (
    <em className={diff === 0 ? css.flat : good ? css.good : css.bad}>
      <Icon size={13} aria-hidden /> {diff === 0 ? "No change" : `${diff > 0 ? "+" : "−"}${fmt(series.unit, Math.abs(diff))}`} since {dayLabel(prev.recordedAt)}
    </em>
  );
}

function MetricTile({ series }: { series?: MetricSeries }) {
  if (!series) return null;
  const last = series.history[series.history.length - 1];
  return (
    <div className={base.stat}>
      <span>{series.label}</span>
      <strong>{last ? fmt(series.unit, last.value) : "–"}</strong>
      <Change series={series} />
    </div>
  );
}

function Tile({ label, value, note, tone, onClick }: { label: string; value: string; note?: string; tone?: "warn"; onClick?: () => void }) {
  const body = (
    <>
      <span>{label}</span>
      <strong>{value}</strong>
      {note && <em className={tone === "warn" ? css.warnText : undefined}>{tone === "warn" && <AlertTriangle size={12} aria-hidden />} {note}</em>}
    </>
  );
  return onClick ? (
    <button type="button" className={`${base.stat} ${css.linkTile}`} onClick={onClick}>{body}<ArrowRight size={14} className={css.go} aria-hidden /></button>
  ) : (
    <div className={base.stat}>{body}</div>
  );
}

/* ---------------- History chart (one series, hover for values) ---------------- */

function HistoryBars({ series }: { series?: MetricSeries }) {
  const [hover, setHover] = useState<number | null>(null);
  if (!series) return null;
  const points = series.history;
  const max = Math.max(...points.map((point) => point.value), 0);
  const width = 640;
  const height = 160;
  const gap = 8;
  const barWidth = points.length ? (width - gap * (points.length - 1)) / points.length : 0;

  return (
    <div className={base.chartCard}>
      <div className={base.chartHead}>
        <span className={base.chartTitle}>{series.label}</span>
        <span className={base.chartTotal}>{points.length ? fmt(series.unit, points[points.length - 1].value) : "–"}</span>
      </div>
      {points.length < 2 ? (
        <div className={base.emptyChart}>{points.length === 0 ? "Enter numbers to start the history." : "The chart appears after your second update."}</div>
      ) : (
        <div className={base.chartWrap}>
          <svg viewBox={`0 0 ${width} ${height + 22}`} className={base.chart} role="img" aria-label={`${series.label} over the last ${points.length} updates`}>
            <line x1={0} x2={width} y1={height} y2={height} className={base.baseline} />
            {points.map((point, index) => {
              const h = max > 0 ? Math.max(point.value > 0 ? 3 : 0, (point.value / max) * (height - 8)) : 0;
              const x = index * (barWidth + gap);
              const r = Math.min(4, barWidth / 2, h);
              return (
                <g key={point.recordedAt} onMouseEnter={() => setHover(index)} onMouseLeave={() => setHover(null)}>
                  <rect x={x - gap / 2} y={0} width={barWidth + gap} height={height} fill="transparent" />
                  {h > 0 && (
                    <path
                      className={hover === index ? base.barActive : base.bar}
                      d={`M${x},${height} V${height - h + r} Q${x},${height - h} ${x + r},${height - h} H${x + barWidth - r} Q${x + barWidth},${height - h} ${x + barWidth},${height - h + r} V${height} Z`}
                    />
                  )}
                  <text x={x + barWidth / 2} y={height + 16} textAnchor="middle" className={base.axisLabel}>
                    {index === 0 || index === points.length - 1 ? dayLabel(point.recordedAt) : ""}
                  </text>
                </g>
              );
            })}
          </svg>
          {hover !== null && (
            <div className={base.tooltip} style={{ left: `${((hover * (barWidth + gap) + barWidth / 2) / width) * 100}%` }}>
              <strong>{fmt(series.unit, points[hover].value)}</strong>
              <span>{dayLabel(points[hover].recordedAt)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------- Update form ---------------- */

function UpdateNumbers({ metrics, onSaved, onCancel }: { metrics: MetricSeries[]; onSaved: () => void; onCancel: () => void }) {
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
    setError("");
    startSaving(async () => {
      const result = await saveCompanyNumbers(data);
      if (result.success) onSaved();
      else setError(result.error || "Could not save.");
    });
  };

  return (
    <form className={base.panel} onSubmit={submit}>
      <div className={base.panelHead}>
        <div>
          <h3 className={base.panelTitle}>Update this week&apos;s numbers</h3>
          <span className={base.muted}>Last values are filled in. Change what moved; leave a box empty to skip it.</span>
        </div>
      </div>
      <div className={css.formGrid}>
        {metrics.map((metric) => {
          const last = metric.history[metric.history.length - 1];
          return (
            <label key={metric.key} className={base.field}>
              <span>{metric.label}{metric.unit === "inr" ? " (₹)" : ""}</span>
              <input name={metric.key} inputMode="decimal" defaultValue={last ? String(last.value) : ""} placeholder={metric.hint} />
            </label>
          );
        })}
      </div>
      <div className={base.formActions}>
        {error && <span className={base.errorText}>{error}</span>}
        <button type="button" className={base.iconButton} onClick={onCancel}>Cancel</button>
        <button type="submit" className={base.primaryButton} disabled={saving}>{saving ? "Saving…" : "Save numbers"}</button>
      </div>
    </form>
  );
}

/* ---------------- Tab ---------------- */

function latest(metrics: MetricSeries[] | null, key: MetricKey) {
  const series = metrics?.find((metric) => metric.key === key);
  return series?.history[series.history.length - 1]?.value;
}

function Body({ data, onOpenTab, onEdit }: { data: OkDashboard; onOpenTab: (tab: string) => void; onEdit: () => void }) {
  const metrics = data.metrics;
  const find = (key: MetricKey) => metrics?.find((metric) => metric.key === key);
  const cash = latest(metrics, "cash");
  const spend = latest(metrics, "spend");
  const revenue = latest(metrics, "revenue");
  const burn = spend !== undefined ? spend - (revenue || 0) : undefined;
  const runway = cash !== undefined && burn !== undefined ? (burn > 0 ? cash / burn : Infinity) : undefined;
  const lastUpdate = metrics?.flatMap((metric) => metric.history).map((point) => point.recordedAt).sort().pop();
  const stale = !lastUpdate || Date.now() - new Date(lastUpdate).getTime() > 8 * 86_400_000;
  const { sales, marketing, team } = data;

  return (
    <>
      {stale && (
        <div className={css.nudge}>
          <AlertTriangle size={15} aria-hidden />
          {lastUpdate ? `Numbers last updated ${ago(lastUpdate)}.` : "Add your numbers to fill in money and customers."}
          <button type="button" className={base.primaryButton} onClick={onEdit}><PencilLine size={14} /> Update now</button>
        </div>
      )}

      <section className={css.section}>
        <h3 className={css.sectionTitle}>Money</h3>
        <div className={css.grid4}>
          <MetricTile series={find("cash")} />
          <MetricTile series={find("revenue")} />
          <MetricTile series={find("spend")} />
          <Tile
            label="Runway"
            value={runway === undefined ? "–" : runway === Infinity ? "Profitable" : `${runway.toFixed(1)} months`}
            note={runway === undefined ? "Needs cash and spending" : runway === Infinity ? "Revenue covers spending" : `Burning ${inr(burn || 0)}/month`}
            tone={runway !== undefined && runway !== Infinity && runway < 6 ? "warn" : undefined}
          />
        </div>
      </section>

      <div className={base.chartGrid}>
        <HistoryBars series={find("cash")} />
        <HistoryBars series={find("revenue")} />
      </div>

      <section className={css.section}>
        <h3 className={css.sectionTitle}>Customers</h3>
        <div className={css.grid4}>
          <MetricTile series={find("s24_schools")} />
          <MetricTile series={find("tq_campuses")} />
          <MetricTile series={find("support_open")} />
          {sales.available ? (
            <Tile label="Schools won this month" value={String(sales.wonThisMonth)} note={`${inr(sales.wonValueThisMonth)} / year`} onClick={() => onOpenTab("ads")} />
          ) : <Tile label="Schools won this month" value="–" note={sales.error} />}
        </div>
      </section>

      <section className={css.section}>
        <h3 className={css.sectionTitle}>Sales &amp; marketing</h3>
        <div className={css.grid4}>
          {sales.available ? (
            <>
              <Tile label="Open pipeline" value={inr(sales.openValue)} note={`${sales.openDeals} deals · ${sales.newThisMonth} new this month`} onClick={() => onOpenTab("ads")} />
              <Tile
                label="Overdue follow-ups"
                value={String(sales.overdueFollowUps)}
                note={sales.overdueFollowUps ? "Schools waiting on you" : "All caught up"}
                tone={sales.overdueFollowUps ? "warn" : undefined}
                onClick={() => onOpenTab("ads")}
              />
            </>
          ) : <Tile label="Pipeline" value="–" note={sales.error} />}
          {marketing.connected ? (
            <>
              <Tile label="Ad spend this month" value={inr(marketing.spend)} note={`${num(marketing.chats)} WhatsApp chats${marketing.chats ? ` · ${inr(marketing.spend / marketing.chats)} each` : ""}`} onClick={() => onOpenTab("ads")} />
              <Tile label="Followers (Facebook + Instagram)" value={marketing.followers === null ? "–" : num(marketing.followers)} onClick={() => onOpenTab("social")} />
            </>
          ) : (
            <Tile label="Ads & social" value="Not connected" note="Add the Meta token to see spend and followers" onClick={() => onOpenTab("social")} />
          )}
        </div>
      </section>

      <section className={css.section}>
        <h3 className={css.sectionTitle}>Team</h3>
        <div className={css.grid4}>
          <Tile label="Active people" value={team.activePeople === null ? "–" : String(team.activePeople)} onClick={() => onOpenTab("admin")} />
          <Tile label="Clocked in today" value={team.presentToday === null ? "–" : String(team.presentToday)} note={team.activePeople ? `of ${team.activePeople}` : undefined} onClick={() => onOpenTab("today")} />
          <Tile label="Leave requests waiting" value={team.pendingLeave === null ? "–" : String(team.pendingLeave)} tone={team.pendingLeave ? "warn" : undefined} note={team.pendingLeave ? "Needs your approval" : undefined} onClick={() => onOpenTab("approvals")} />
          <Tile
            label="Expense claims waiting"
            value={team.pendingExpenseAmount === null ? "–" : inr(team.pendingExpenseAmount)}
            note={team.pendingExpenseCount ? `${team.pendingExpenseCount} claims` : undefined}
            onClick={() => onOpenTab("expenses")}
          />
        </div>
      </section>
    </>
  );
}

export default function CompanyTab({ onOpenTab }: { onOpenTab: (tab: string) => void }) {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, startLoading] = useTransition();
  const [editing, setEditing] = useState(false);

  const load = useCallback(() => {
    startLoading(async () => setDashboard(await getCompanyDashboard()));
  }, []);

  useEffect(() => { load(); }, [load]);

  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className={base.root}>
      <div className={base.header}>
        <div>
          <h2 className={base.title}>Company</h2>
          <p className={base.muted}>{today} · money, customers, sales and team on one page.</p>
        </div>
        <div className={base.headerTools}>
          <button className={base.iconButton} type="button" onClick={load} disabled={loading} aria-label="Refresh">
            <RotateCw size={15} className={loading ? base.spin : ""} />
          </button>
          {dashboard?.ok && dashboard.metrics && (
            <button className={base.primaryButton} type="button" onClick={() => setEditing((open) => !open)}>
              <PencilLine size={14} /> Update numbers
            </button>
          )}
        </div>
      </div>

      {!dashboard && <div className={base.panel}><p className={base.muted}>Loading…</p></div>}
      {dashboard && !dashboard.ok && <div className={base.panel}><p className={base.errorText}>{dashboard.error}</p></div>}
      {dashboard?.ok && !dashboard.metrics && (
        <div className={base.alert}><AlertTriangle size={15} /> Could not read saved company numbers from the database.</div>
      )}
      {dashboard?.ok && editing && dashboard.metrics && (
        <UpdateNumbers metrics={dashboard.metrics} onSaved={() => { setEditing(false); load(); }} onCancel={() => setEditing(false)} />
      )}
      {dashboard?.ok && <Body data={dashboard} onOpenTab={onOpenTab} onEdit={() => setEditing(true)} />}
    </div>
  );
}
