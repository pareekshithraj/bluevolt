"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { AlertTriangle, ExternalLink, Pause, Pencil, Play, RotateCw } from "lucide-react";
import { getAdsDashboard, setAdCampaignBudget, setAdCampaignStatus } from "@/app/actions/ads";
import { ADS_RANGES, type AccountSnapshot, type AdsRange, type InsightRow } from "@/lib/ads/meta";
import Pipeline from "./Pipeline";
import css from "./AdsTab.module.css";

type Dashboard = Awaited<ReturnType<typeof getAdsDashboard>>;

const ADS_MANAGER_URL = "https://adsmanager.facebook.com/adsmanager/manage/campaigns";

function money(value: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: value < 100 ? 2 : 0 }).format(value);
}
function count(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}
function pct(part: number, whole: number) {
  return whole > 0 ? `${((part / whole) * 100).toFixed(2)}%` : "–";
}
function per(spend: number, n: number, currency: string) {
  return n > 0 ? money(spend / n, currency) : "–";
}
function shortDate(iso: string) {
  const date = new Date(`${iso}T00:00:00`);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function sumRows(rows: InsightRow[]): InsightRow {
  return rows.reduce<InsightRow>(
    (total, row) => ({
      ...total,
      spend: total.spend + row.spend,
      impressions: total.impressions + row.impressions,
      reach: total.reach + row.reach,
      clicks: total.clicks + row.clicks,
      conversations: total.conversations + row.conversations,
      leads: total.leads + row.leads,
    }),
    { id: "all", name: "All accounts", spend: 0, impressions: 0, reach: 0, clicks: 0, frequency: 0, conversations: 0, leads: 0 },
  );
}

/** One single-series bar chart. Hover a bar for its exact value. */
function DailyBars(props: { title: string; rows: InsightRow[]; value: (row: InsightRow) => number; format: (n: number) => string }) {
  const [hover, setHover] = useState<number | null>(null);
  const values = props.rows.map(props.value);
  const max = Math.max(...values, 0);
  const total = values.reduce((a, b) => a + b, 0);
  const width = 640;
  const height = 160;
  const gap = 2;
  const barWidth = props.rows.length > 0 ? Math.max(2, (width - gap * (props.rows.length - 1)) / props.rows.length) : 0;

  return (
    <div className={css.chartCard}>
      <div className={css.chartHead}>
        <span className={css.chartTitle}>{props.title}</span>
        <span className={css.chartTotal}>{props.format(total)}</span>
      </div>
      {props.rows.length === 0 || max === 0 ? (
        <div className={css.emptyChart}>No data for this period yet.</div>
      ) : (
        <div className={css.chartWrap}>
          <svg viewBox={`0 0 ${width} ${height + 22}`} className={css.chart} role="img" aria-label={`${props.title}, ${props.rows.length} days`}>
            <line x1={0} x2={width} y1={height} y2={height} className={css.baseline} />
            {props.rows.map((row, index) => {
              const value = values[index];
              const h = max > 0 ? Math.max(value > 0 ? 3 : 0, (value / max) * (height - 8)) : 0;
              const x = index * (barWidth + gap);
              return (
                <g key={row.id} onMouseEnter={() => setHover(index)} onMouseLeave={() => setHover(null)}>
                  {/* Hit area is the full column, larger than the bar. */}
                  <rect x={x} y={0} width={barWidth + gap} height={height} fill="transparent" />
                  <path
                    className={hover === index ? css.barActive : css.bar}
                    d={h > 0
                      ? `M${x},${height} V${height - h + Math.min(4, h)} Q${x},${height - h} ${x + Math.min(4, barWidth / 2)},${height - h} H${x + barWidth - Math.min(4, barWidth / 2)} Q${x + barWidth},${height - h} ${x + barWidth},${height - h + Math.min(4, h)} V${height} Z`
                      : ""}
                  />
                </g>
              );
            })}
            <text x={0} y={height + 16} className={css.axisLabel}>{shortDate(props.rows[0].id)}</text>
            <text x={width} y={height + 16} textAnchor="end" className={css.axisLabel}>{shortDate(props.rows[props.rows.length - 1].id)}</text>
          </svg>
          {hover !== null && (
            <div className={css.tooltip} style={{ left: `${((hover + 0.5) / props.rows.length) * 100}%` }}>
              <strong>{props.format(values[hover])}</strong>
              <span>{shortDate(props.rows[hover].id)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Funnel(props: { totals: InsightRow; won: number }) {
  const steps = [
    { label: "Saw the ad (impressions)", value: props.totals.impressions },
    { label: "Clicked", value: props.totals.clicks },
    { label: "Started a WhatsApp chat", value: props.totals.conversations },
    { label: "Became a customer (won)", value: props.won },
  ];
  const top = Math.max(...steps.map((step) => step.value), 1);
  return (
    <div className={css.panel}>
      <div className={css.panelHead}>
        <h3 className={css.panelTitle}>Funnel</h3>
        <span className={css.muted}>From ad view to paying school</span>
      </div>
      <div className={css.funnel}>
        {steps.map((step, index) => (
          <div key={step.label} className={css.funnelRow}>
            <div className={css.funnelLabel}>
              <span>{step.label}</span>
              <strong>{count(step.value)}</strong>
            </div>
            <div className={css.funnelTrack}>
              <div className={css.funnelFill} style={{ width: `${Math.max(step.value > 0 ? 1.5 : 0, (step.value / top) * 100)}%` }} />
            </div>
            {index > 0 && <span className={css.funnelRate}>{pct(step.value, steps[index - 1].value)} of previous step</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone = status === "active" ? css.pillGood : status.includes("paused") || status.includes("pending") || status.includes("review") ? css.pillWarn : css.pillMuted;
  return <span className={`${css.pill} ${tone}`}>{status}</span>;
}


type CampaignRow = AccountSnapshot["campaigns"][number];

/** Pause / resume and budget edit. Every change asks for a second click. */
function CampaignControls({ row, currency, onChanged }: { row: CampaignRow; currency: string; onChanged: () => void }) {
  const [mode, setMode] = useState<"idle" | "confirm" | "budget">("idle");
  const [budget, setBudget] = useState(String(row.dailyBudget || ""));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const active = row.status === "active";

  const run = async (action: () => Promise<{ success: boolean; error?: string }>) => {
    setBusy(true);
    setError("");
    const result = await action();
    setBusy(false);
    if (result.success) {
      setMode("idle");
      onChanged();
    } else setError(result.error || "Failed.");
  };

  if (mode === "confirm") {
    return (
      <div className={css.controlRow}>
        <span className={css.cellSub}>{active ? "Pause this campaign?" : "Resume? It starts spending again."}</span>
        <button type="button" className={css.primaryButton} disabled={busy} onClick={() => run(() => setAdCampaignStatus({ campaignId: row.id, active: !active }))}>
          {busy ? "…" : active ? "Pause" : "Resume"}
        </button>
        <button type="button" className={css.iconButton} onClick={() => setMode("idle")}>Cancel</button>
        {error && <span className={css.errorText}>{error}</span>}
      </div>
    );
  }
  if (mode === "budget") {
    return (
      <div className={css.controlRow}>
        <input className={css.budgetInput} inputMode="decimal" value={budget} onChange={(event) => setBudget(event.target.value)} aria-label={`Daily budget in ${currency}`} />
        <button type="button" className={css.primaryButton} disabled={busy} onClick={() => run(() => setAdCampaignBudget({ campaignId: row.id, dailyBudget: Number(budget) }))}>
          {busy ? "…" : `Set ${currency}/day`}
        </button>
        <button type="button" className={css.iconButton} onClick={() => setMode("idle")}>Cancel</button>
        {error && <span className={css.errorText}>{error}</span>}
      </div>
    );
  }
  const canToggle = active || row.status === "paused" || row.status === "campaign paused";
  return (
    <div className={css.controlRow}>
      {canToggle && (
        <button type="button" className={css.iconButton} onClick={() => setMode("confirm")} aria-label={active ? "Pause campaign" : "Resume campaign"}>
          {active ? <Pause size={13} /> : <Play size={13} />} {active ? "Pause" : "Resume"}
        </button>
      )}
      {row.dailyBudget > 0 && (
        <button type="button" className={css.iconButton} onClick={() => setMode("budget")} aria-label="Edit daily budget">
          <Pencil size={13} /> Budget
        </button>
      )}
    </div>
  );
}

function AccountPanel({ account, onChanged }: { account: AccountSnapshot; onChanged: () => void }) {
  const c = account.currency;
  return (
    <>
      <div className={css.panel}>
        <div className={css.panelHead}>
          <h3 className={css.panelTitle}>Campaigns</h3>
          <span className={css.muted}>{account.name} · lifetime spend {money(account.amountSpent, c)}</span>
        </div>
        {account.campaigns.length === 0 ? (
          <p className={css.muted}>No published campaigns in this ad account yet. Drafts don&apos;t show here until they are published.</p>
        ) : (
          <div className={css.tableWrap}>
            <table className={css.table}>
              <thead>
                <tr>
                  <th>Campaign</th><th>Status</th><th className={css.num}>Daily budget</th><th className={css.num}>Spent</th>
                  <th className={css.num}>Reach</th><th className={css.num}>Clicks</th><th className={css.num}>Chats</th><th className={css.num}>Cost / chat</th><th>Control</th>
                </tr>
              </thead>
              <tbody>
                {account.campaigns.map((row) => (
                  <tr key={row.id}>
                    <td><span className={css.cellTitle}>{row.name}</span><span className={css.cellSub}>{row.objective}</span></td>
                    <td><StatusPill status={row.status} /></td>
                    <td className={css.num}>{row.dailyBudget > 0 ? money(row.dailyBudget, c) : "–"}</td>
                    <td className={css.num}>{money(row.spend, c)}</td>
                    <td className={css.num}>{count(row.reach)}</td>
                    <td className={css.num}>{count(row.clicks)}</td>
                    <td className={css.num}>{count(row.conversations)}</td>
                    <td className={css.num}>{per(row.spend, row.conversations, c)}</td>
                    <td><CampaignControls row={row} currency={c} onChanged={onChanged} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {account.ads.length > 0 && (
        <div className={css.panel}>
          <div className={css.panelHead}>
            <h3 className={css.panelTitle}>Ads</h3>
            <span className={css.muted}>Which creative brings chats</span>
          </div>
          <div className={css.tableWrap}>
            <table className={css.table}>
              <thead>
                <tr>
                  <th>Ad</th><th className={css.num}>Spent</th><th className={css.num}>Impressions</th><th className={css.num}>CTR</th>
                  <th className={css.num}>Chats</th><th className={css.num}>Cost / chat</th>
                </tr>
              </thead>
              <tbody>
                {[...account.ads].sort((a, b) => b.conversations - a.conversations || b.spend - a.spend).map((row) => (
                  <tr key={row.id}>
                    <td><span className={css.cellTitle}>{row.name}</span><span className={css.cellSub}>{row.parent}</span></td>
                    <td className={css.num}>{money(row.spend, c)}</td>
                    <td className={css.num}>{count(row.impressions)}</td>
                    <td className={css.num}>{pct(row.clicks, row.impressions)}</td>
                    <td className={css.num}>{count(row.conversations)}</td>
                    <td className={css.num}>{per(row.spend, row.conversations, c)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

function SetupNotice({ reason }: { reason: string }) {
  return (
    <div className={css.panel}>
      <div className={css.setup}>
        <AlertTriangle size={18} className={css.setupIcon} />
        <div>
          <h3 className={css.panelTitle}>Connect Meta Ads to see live numbers</h3>
          <p className={css.muted}>{reason}</p>
          <ol className={css.steps}>
            <li>In Meta Business Settings (portfolio “Bluevolt Groups”), open <b>Users → System users</b> and add an admin system user.</li>
            <li>Give it the <b>Schools24 Ads</b> ad account with “View performance” access.</li>
            <li>Click <b>Generate token</b>, pick your app, tick <b>ads_read</b>, and copy the token.</li>
            <li>Add <code>META_ADS_ACCESS_TOKEN</code> and <code>META_AD_ACCOUNT_IDS=act_988633310742293</code> to the server environment (Vercel → Settings → Environment Variables) and redeploy.</li>
          </ol>
          <p className={css.muted}>Lead tracking below works without this.</p>
        </div>
      </div>
    </div>
  );
}

export default function AdsTab() {
  const [range, setRange] = useState<AdsRange>("last_7d");
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, startLoading] = useTransition();

  const load = useCallback((nextRange: AdsRange) => {
    startLoading(async () => {
      setDashboard(await getAdsDashboard(nextRange));
    });
  }, []);

  useEffect(() => { load(range); }, [load, range]);

  const performance = dashboard?.ok ? dashboard.performance : null;
  const accounts = useMemo(() => (performance?.connected ? performance.accounts : []), [performance]);
  const totals = sumRows(accounts.map((account) => account.totals));
  const currency = accounts[0]?.currency || "INR";
  const daily = useMemo(() => {
    const merged = new Map<string, InsightRow>();
    for (const account of accounts) {
      for (const row of account.daily) {
        const existing = merged.get(row.id);
        merged.set(row.id, existing ? { ...sumRows([existing, row]), id: row.id, name: row.name } : row);
      }
    }
    return [...merged.values()].sort((a, b) => a.id.localeCompare(b.id));
  }, [accounts]);
  const leads = dashboard?.ok ? dashboard.leads : [];
  const won = leads.filter((lead) => lead.stage === "Won");
  const wonValue = won.reduce((total, lead) => total + lead.estimatedValue, 0);
  const adNames = [...new Set(accounts.flatMap((account) => account.ads.map((ad) => ad.name)))];
  const paymentMissing = accounts.some((account) => account.hasPaymentMethod === false);

  return (
    <div className={css.root}>
      <div className={css.header}>
        <div>
          <h2 className={css.title}>Sales</h2>
          <p className={css.muted}>
            Every school in the pipeline, the follow-ups due, and what your ads bring in.
            {performance?.connected && ` Updated ${new Date(performance.fetchedAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}.`}
          </p>
        </div>
        <div className={css.headerTools}>
          <select className={css.rangeSelect} value={range} onChange={(event) => setRange(event.target.value as AdsRange)} aria-label="Date range">
            {ADS_RANGES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <button className={css.iconButton} type="button" onClick={() => load(range)} disabled={loading} aria-label="Refresh">
            <RotateCw size={15} className={loading ? css.spin : ""} />
          </button>
          <a className={css.ghostLink} href={ADS_MANAGER_URL} target="_blank" rel="noreferrer">Ads Manager <ExternalLink size={13} /></a>
        </div>
      </div>

      {!dashboard && <div className={css.panel}><p className={css.muted}>Loading…</p></div>}
      {dashboard && !dashboard.ok && <div className={css.panel}><p className={css.errorText}>{dashboard.error}</p></div>}

      {dashboard?.ok && (
        <>
          {performance && !performance.connected && <SetupNotice reason={performance.reason} />}
          {performance?.connected && performance.errors.length > 0 && (
            <div className={css.alert}><AlertTriangle size={15} /> {performance.errors.join(" · ")}</div>
          )}
          {paymentMissing && (
            <div className={css.alert}><AlertTriangle size={15} /> An ad account has no payment method, so its ads can&apos;t run. Add one in Billing &amp; payments.</div>
          )}

          <div className={css.stats}>
            <div className={css.stat}><span>Spent</span><strong>{money(totals.spend, currency)}</strong><em>{ADS_RANGES.find((r) => r.value === range)?.label}</em></div>
            <div className={css.stat}><span>People reached</span><strong>{count(totals.reach)}</strong><em>{count(totals.impressions)} impressions</em></div>
            <div className={css.stat}><span>WhatsApp chats</span><strong>{count(totals.conversations)}</strong><em>{per(totals.spend, totals.conversations, currency)} per chat</em></div>
            <div className={css.stat}><span>Click-through rate</span><strong>{pct(totals.clicks, totals.impressions)}</strong><em>{count(totals.clicks)} clicks</em></div>
            <div className={`${css.stat} ${css.statAccent}`}><span>Schools won</span><strong>{won.length}</strong><em>{wonValue > 0 ? `${money(wonValue)} / year` : `${leads.length} leads logged`}</em></div>
          </div>

          {performance?.connected && (
            <div className={css.chartGrid}>
              <DailyBars title="Spend per day" rows={daily} value={(row) => row.spend} format={(n) => money(n, currency)} />
              <DailyBars title="WhatsApp chats per day" rows={daily} value={(row) => row.conversations} format={(n) => count(n)} />
            </div>
          )}

          <div className={css.twoCol}>
            <Funnel totals={totals} won={won.length} />
            <div className={css.panel}>
              <div className={css.panelHead}>
                <h3 className={css.panelTitle}>Cost per result</h3>
                <span className={css.muted}>What each step costs you</span>
              </div>
              <dl className={css.costList}>
                <div><dt>Per 1,000 impressions</dt><dd>{totals.impressions > 0 ? money((totals.spend / totals.impressions) * 1000, currency) : "–"}</dd></div>
                <div><dt>Per click</dt><dd>{per(totals.spend, totals.clicks, currency)}</dd></div>
                <div><dt>Per WhatsApp chat</dt><dd>{per(totals.spend, totals.conversations, currency)}</dd></div>
                <div><dt>Per lead logged</dt><dd>{per(totals.spend, leads.length, currency)}</dd></div>
                <div><dt>Per school won</dt><dd>{per(totals.spend, won.length, currency)}</dd></div>
              </dl>
              <p className={css.footnote}>Lead and school costs compare this period&apos;s spend with all logged leads, so they are approximate.</p>
            </div>
          </div>

          {accounts.map((account) => <AccountPanel key={account.id} account={account} onChanged={() => load(range)} />)}

          <Pipeline leads={leads} ads={adNames} error={dashboard.leadsError} onChanged={() => load(range)} />
        </>
      )}
    </div>
  );
}
