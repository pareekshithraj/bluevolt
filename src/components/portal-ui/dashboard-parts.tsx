"use client";

// Dashboard building blocks copied from Schools24's DashboardParts: the
// gradient "glass" feature cards, white summary tiles, the lavender side
// panel and the elevated activity list.

import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, BarChart3, CalendarDays, IndianRupee, TrendingUp, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

// Schools24 brand data colours (validated pair) and the initials-tile navy.
export const BLUE = "#2563eb";
export const AMBER = "#c98500";
export const NAVY = "#1e3a8a";
export const TILE_COLORS = [BLUE, NAVY, AMBER];
export const STATUS_COLORS = { good: "#0ca30c", warning: "#fab219", critical: "#d03b3b" };

export const CARD_THEMES = {
  blue: {
    base: "#141a4a",
    glows:
      "radial-gradient(120% 90% at 100% 0%, rgba(96,165,250,0.85) 0%, rgba(96,165,250,0) 55%), radial-gradient(70% 70% at 85% 110%, rgba(245,165,36,0.75) 0%, rgba(245,165,36,0) 60%), radial-gradient(60% 60% at 0% 0%, rgba(129,140,248,0.45) 0%, rgba(129,140,248,0) 70%)",
    shadow: "0 20px 40px -18px rgba(20,26,74,0.75)",
    Icon: IndianRupee,
    texture: "dots",
  },
  teal: {
    base: "#062f2c",
    glows:
      "radial-gradient(110% 90% at 100% 0%, rgba(45,212,191,0.85) 0%, rgba(45,212,191,0) 55%), radial-gradient(70% 70% at 90% 110%, rgba(163,230,53,0.55) 0%, rgba(163,230,53,0) 60%), radial-gradient(60% 60% at 0% 0%, rgba(16,185,129,0.4) 0%, rgba(16,185,129,0) 70%)",
    shadow: "0 20px 40px -18px rgba(6,47,44,0.75)",
    Icon: TrendingUp,
    texture: "rings",
  },
  amber: {
    base: "#3a2304",
    glows:
      "radial-gradient(110% 90% at 100% 0%, rgba(245,165,36,0.85) 0%, rgba(245,165,36,0) 55%), radial-gradient(70% 70% at 90% 110%, rgba(96,165,250,0.6) 0%, rgba(96,165,250,0) 60%), radial-gradient(60% 60% at 0% 0%, rgba(234,88,12,0.4) 0%, rgba(234,88,12,0) 70%)",
    shadow: "0 20px 40px -18px rgba(58,35,4,0.75)",
    Icon: Users,
    texture: "rings",
  },
} as const;

type Clickable = { href?: string; onClick?: () => void };

function Clicky({ href, onClick, className, style, children, label }: Clickable & { className: string; style?: React.CSSProperties; children: ReactNode; label?: string }) {
  if (href)
    return (
      <Link href={href} className={className} style={style} aria-label={label}>
        {children}
      </Link>
    );
  return (
    <button type="button" onClick={onClick} className={cn(className, "text-left")} style={style} aria-label={label}>
      {children}
    </button>
  );
}

export function FeatureCard({
  variant,
  label,
  value,
  footLeft,
  footRight,
  icon,
  ...click
}: Clickable & {
  variant: keyof typeof CARD_THEMES;
  label: string;
  value: ReactNode | null;
  footLeft?: ReactNode;
  footRight?: ReactNode;
  icon?: ComponentType<{ className?: string }>;
}) {
  const theme = CARD_THEMES[variant];
  const Icon = icon || theme.Icon;
  return (
    <Clicky
      {...click}
      className="group relative block min-h-[112px] w-full overflow-hidden rounded-[15px] p-4 text-white ring-1 ring-inset ring-white/10 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2"
      style={{ backgroundColor: theme.base, backgroundImage: theme.glows, boxShadow: theme.shadow }}
    >
      {theme.texture === "dots" ? (
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.18] [mask-image:linear-gradient(to_left,black,transparent_75%)]"
          style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1.2px)", backgroundSize: "12px 12px" }}
        />
      ) : (
        <svg aria-hidden className="absolute -right-10 -top-12 h-48 w-48 opacity-25" viewBox="0 0 200 200" fill="none">
          {[30, 50, 70, 90].map((r) => (
            <circle key={r} cx="100" cy="100" r={r} stroke="white" strokeWidth="1" />
          ))}
        </svg>
      )}
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
      <div className="relative flex h-full min-h-[80px] flex-col justify-between gap-3">
        <div className="flex items-start justify-between">
          <p className="text-xs font-medium text-white/75">{label}</p>
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-white/15 ring-1 ring-inset ring-white/20 backdrop-blur-sm">
            <Icon className="h-4 w-4" />
          </span>
        </div>
        <div>
          <p className="truncate text-3xl font-bold tracking-tight tabular-nums">{value ?? <span className="inline-block h-7 w-16 animate-pulse rounded bg-white/20 align-middle" />}</p>
          {(footLeft || footRight) && (
            <div className="mt-1 flex items-center justify-between gap-2 text-xs font-medium text-white/80">
              <span className="truncate">{footLeft}</span>
              {footRight && <span className="shrink-0 rounded-full bg-white/15 px-2 py-0.5">{footRight}</span>}
            </div>
          )}
        </div>
      </div>
    </Clicky>
  );
}

/** Dashed "add" card that sits under the feature cards. */
export function AddCard({ children, icon: Icon, ...click }: Clickable & { children: ReactNode; icon: ComponentType<{ className?: string }> }) {
  return (
    <Clicky
      {...click}
      className="group flex min-h-[64px] w-full items-center justify-center gap-2 rounded-[15px] border-2 border-dashed border-[#bfd3fb] bg-[#f5f8ff] text-sm font-medium text-[#71717a] transition-colors hover:border-[#2563eb] hover:text-[#2563eb] dark:border-white/15 dark:bg-white/[0.03]"
    >
      <Icon className="h-5 w-5" />
      {children}
    </Clicky>
  );
}

export function SummaryTile({ title, value, unit, loading, children, ...click }: Clickable & { title: string; value: ReactNode; unit?: ReactNode; loading?: boolean; children?: ReactNode }) {
  return (
    <div className="relative flex min-h-[190px] flex-col overflow-hidden rounded-[15px] bg-white shadow-[0_18px_40px_-22px_rgba(0,0,0,0.4)] ring-1 ring-black/[0.05] dark:bg-white/[0.04] dark:ring-white/10">
      <div className="flex items-start justify-between gap-2 p-4 pb-0">
        <div className="min-w-0">
          <p className="text-[15px] font-medium text-[#0a0a0a]/80 dark:text-muted-foreground">{title}</p>
          {loading ? <Skeleton className="mt-1.5 h-8 w-24" /> : <p className="mt-0.5 truncate text-2xl font-bold tracking-tight tabular-nums text-[#0a0a0a] dark:text-foreground">{value}</p>}
          {unit && <p className="truncate text-xs font-medium text-[#71717a]">{unit}</p>}
        </div>
        {(click.href || click.onClick) && (
          <Clicky
            {...click}
            label={`Open ${title}`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] text-[#2563eb] shadow-[0_4px_12px_-4px_rgba(37,99,235,0.3)] transition-colors hover:bg-[#eef4ff] dark:text-primary"
          >
            <ArrowUpRight className="h-4 w-4" />
          </Clicky>
        )}
      </div>
      <div className="mt-auto min-h-[96px] w-full min-w-0 pt-2">{loading ? <div className="px-4 pb-4"><Skeleton className="h-[80px] w-full" /></div> : children}</div>
    </div>
  );
}

export function TileEmpty({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[96px] items-end px-4 pb-4">
      <div className="flex h-[80%] w-full items-center justify-center rounded-[10px] bg-[#fafafa] px-2 text-center text-xs font-medium text-[#71717a] dark:bg-white/[0.03]">{children}</div>
    </div>
  );
}

/** Horizontal bars for a tile: label, value, a thin blue bar. */
export function TileBars({ rows, format = (v) => String(v) }: { rows: { label: string; value: number; color?: string }[]; format?: (v: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-2 px-4 pb-4">
      {rows.map((r) => (
        <li key={r.label} className="text-xs">
          <div className="flex justify-between gap-2">
            <span className="truncate font-medium text-[#0a0a0a] dark:text-foreground">{r.label}</span>
            <span className="shrink-0 tabular-nums text-[#71717a]">{format(r.value)}</span>
          </div>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-[#eef4ff] dark:bg-white/10">
            <div className="h-full rounded-full" style={{ width: `${(r.value / max) * 100}%`, backgroundColor: r.color || BLUE }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Donut ring with a legend, drawn in SVG (Schools24 uses recharts here). */
export function TileRing({ slices }: { slices: { label: string; value: number; color: string }[] }) {
  const total = slices.reduce((t, s) => t + s.value, 0);
  const R = 30;
  const C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="flex h-[96px] items-center gap-3 px-4 pb-4">
      <svg viewBox="0 0 80 80" className="h-[76px] w-[76px] shrink-0 -rotate-90">
        <circle cx="40" cy="40" r={R} fill="none" stroke="#f4f4f5" strokeWidth="14" className="dark:stroke-white/10" />
        {total > 0 &&
          slices.map((s) => {
            const len = (s.value / total) * C;
            const el = <circle key={s.label} cx="40" cy="40" r={R} fill="none" stroke={s.color} strokeWidth="14" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset} />;
            offset += len;
            return el;
          })}
      </svg>
      <ul className="min-w-0 space-y-1 text-[11px] leading-tight">
        {slices.map((s) => (
          <li key={s.label} className="flex items-center gap-1.5 text-[#71717a]">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: s.color }} aria-hidden />
            <span className="truncate">{s.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The lavender right-hand panel. */
export function SidePanel({ className, children }: { className?: string; children: ReactNode }) {
  return <aside className={cn("relative flex flex-col overflow-hidden rounded-[15px] bg-[#eef4ff] p-5 sm:p-7 dark:bg-white/[0.03]", className)}>{children}</aside>;
}

/** Big page greeting with the date chip and the blue square action, like Schools24. */
export function DashHeader({ title, subtitle, actions }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="relative flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-[#0a0a0a] dark:text-foreground">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-[#71717a]">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

export function DateChip() {
  return (
    <span className="hidden items-center gap-2 rounded-[10px] bg-[#eef4ff] px-4 py-2.5 text-sm font-medium text-[#0a0a0a] dark:bg-white/[0.06] dark:text-foreground sm:inline-flex">
      <CalendarDays className="h-4 w-4 text-[#2563eb]" />
      {new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(new Date())}
    </span>
  );
}

export function BlueSquare({ label, icon: Icon = BarChart3, ...click }: Clickable & { label: string; icon?: ComponentType<{ className?: string }> }) {
  return (
    <Clicky
      {...click}
      label={label}
      className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#2563eb] text-white shadow-[0_10px_20px_-8px_rgba(37,99,235,0.6)] transition-colors hover:bg-[#1d4ed8]"
    >
      <Icon className="h-[18px] w-[18px]" />
    </Clicky>
  );
}

/** Soft blue glow behind a dashboard's header. */
export function Glow() {
  return <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[720px] rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.07),transparent)] dark:opacity-30" />;
}

/** Section heading with an optional right link. */
export function SectionHead({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-lg font-bold text-[#0a0a0a] dark:text-foreground">{title}</h2>
      {children}
    </div>
  );
}

/** Activity row: first row elevated inside a dashed frame, like Fee activity. */
export function ActivityRow({ first, tile, title, detail, aside }: { first?: boolean; tile: ReactNode; title: ReactNode; detail?: ReactNode; aside?: ReactNode }) {
  return (
    <div className={first ? "rounded-[15px] border-2 border-dashed border-[#e4e4e7] p-1.5 dark:border-white/10" : "px-1.5"}>
      <div className={cn("flex items-center gap-4 rounded-[15px] px-4 py-2.5", first && "bg-white shadow-[0_14px_34px_-14px_rgba(0,0,0,0.35)] dark:bg-white/[0.04]")}>
        {tile}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[#0a0a0a] dark:text-foreground">{title}</p>
          {detail && <p className="truncate text-sm text-[#71717a]">{detail}</p>}
        </div>
        {aside}
      </div>
    </div>
  );
}

export function InitialsTile({ children, index = 0, color, size = "md" }: { children: ReactNode; index?: number; color?: string; size?: "md" | "lg" }) {
  return (
    <span
      className={cn("flex shrink-0 items-center justify-center font-bold text-white", size === "lg" ? "h-12 w-12 rounded-[12px] text-sm" : "h-11 w-11 rounded-[10px] text-sm")}
      style={{ backgroundColor: color || TILE_COLORS[index % TILE_COLORS.length] }}
    >
      {children}
    </span>
  );
}

/** Dashed quiet empty state used inside dashboard sections. */
export function DashedEmpty({ icon: Icon, children }: { icon: ComponentType<{ className?: string }>; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-[15px] border-2 border-dashed border-[#e4e4e7] px-4 py-6 text-sm text-[#71717a] dark:border-white/10">
      <Icon className="h-5 w-5 shrink-0 opacity-70" />
      <div>{children}</div>
    </div>
  );
}
