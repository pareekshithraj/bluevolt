"use client";

// Shared page building blocks, copied from Schools24
// (components/admin/PageScaffold.tsx + dashboard/DashboardParts.tsx):
// a plain page header, one slim stats strip, a segmented filter, quiet empty
// states and status badges.

import type { CSSProperties, ComponentType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({ title, subtitle, badge, actions }: { title: string; subtitle?: ReactNode; badge?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
          {badge}
        </div>
        {subtitle && <div className="mt-1 text-sm text-muted-foreground">{subtitle}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export type StatItem = { label: string; value: ReactNode; hint?: ReactNode; onClick?: () => void; active?: boolean };

/** One bordered strip with dividers instead of a row of separate stat cards. */
export function StatStrip({ items }: { items: StatItem[] }) {
  return (
    <div
      className="grid grid-cols-2 gap-px overflow-hidden rounded-[15px] border border-border bg-border sm:[grid-template-columns:repeat(var(--stat-cols),minmax(0,1fr))]"
      style={{ ["--stat-cols" as string]: items.length } as CSSProperties}
    >
      {items.map((item, i) => {
        const body = (
          <>
            <span className="block text-xs font-medium text-muted-foreground">{item.label}</span>
            <span className={cn("mt-1 block truncate text-2xl font-semibold tabular-nums", item.active ? "text-[#1d4ed8] dark:text-[#93b4fb]" : "text-foreground")}>{item.value}</span>
            {item.hint && <span className="mt-0.5 block truncate text-xs text-muted-foreground">{item.hint}</span>}
          </>
        );
        const cls = cn(
          "min-w-0 bg-card px-4 py-3.5 text-left sm:px-5",
          items.length % 2 === 1 && i === items.length - 1 && "col-span-2 sm:col-span-1",
          item.active && "!bg-[#eef4ff] shadow-[inset_0_-2px_0_#2563eb] dark:!bg-[#172554]",
        );
        return item.onClick ? (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            aria-pressed={item.active}
            className={cn(cls, "transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring")}
          >
            {body}
          </button>
        ) : (
          <div key={item.label} className={cls}>{body}</div>
        );
      })}
    </div>
  );
}

/** Pill-style segmented control for status filters. */
export function Segmented<T extends string>({ value, onChange, options, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; className?: string }) {
  return (
    <div role="tablist" className={cn("inline-flex rounded-[10px] bg-muted p-1", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-[7px] px-3 py-1.5 text-sm font-medium transition-colors",
            value === o.value ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Quiet empty state (Schools24 QuietState). */
export function QuietState({ icon: Icon, children, className }: { icon: ComponentType<{ className?: string }>; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 rounded-[15px] border-2 border-dashed border-[#e4e4e7] px-4 py-6 text-sm text-[#71717a] dark:border-white/10", className)}>
      <Icon className="h-5 w-5 shrink-0 opacity-70" />
      <div>{children}</div>
    </div>
  );
}

const TONES = {
  green: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400",
  amber: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400",
  red: "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400",
  blue: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300",
  gray: "border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300",
} as const;

export type Tone = keyof typeof TONES;

const STATUS_TONE: Record<string, Tone> = {
  approved: "green", done: "green", paid: "green", active: "green", final: "green", present: "green", appointed: "green", offer: "green", released: "green", remote: "blue", working: "green",
  pending: "amber", callback: "amber", "needs review": "amber", draft: "gray", late: "amber", "half-day": "amber", screening: "blue", interview: "blue", new: "blue", ready: "blue", "pending approval": "amber", hold: "amber", "awaiting approval": "amber", open: "blue",
  rejected: "red", blocked: "red", absent: "red", inactive: "gray", invalid: "red", "not interested": "gray", urgent: "red", high: "red", important: "amber", medium: "amber", low: "gray", normal: "gray",
};

export function toneFor(status: string | null | undefined): Tone {
  return STATUS_TONE[(status || "").toLowerCase()] || "gray";
}

export function StatusBadge({ status, tone, className, children }: { status?: string | null; tone?: Tone; className?: string; children?: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium", TONES[tone || toneFor(status)], className)}>
      {children ?? status}
    </span>
  );
}

/** Table row used for loading/empty messages. */
export function EmptyRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="py-10 text-center text-sm text-muted-foreground">{children}</td>
    </tr>
  );
}
