"use client";

// One CRM sheet, full height: header, row-marking bar, formula bar and a
// virtualised grid. Edits save on blur; marks save on click.

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Lock, Settings2, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { approveCrmSheet, deleteEmployeeEntity, updateCrmSheetRowData, updateCrmSheetRowStatus } from "@/app/actions/employee-portal";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/portal-ui/forms";
import { fmtDateTime, friendlyError } from "@/components/portal-ui/format";
import { useRunAction } from "@/components/portal-ui/portal-context";
import { StatusBadge } from "@/components/portal-ui/scaffold";
import { BASE } from "@/components/portal-ui/nav";
import type { PortalData } from "@/components/portal-ui/types";
import { audienceLabel, canEditSheet, columnLetter, displayCell, ROW_STATUSES, ROW_TINT, rowData, sheetColumns, SheetDialog, type Sheet, type SheetRow } from "../crm-shared";

const ROW_H = 36;
const OVERSCAN = 12;

const MARK_STYLE: Record<string, string> = {
  Open: "",
  Done: "data-[on=true]:bg-emerald-600 data-[on=true]:text-white data-[on=true]:border-emerald-600",
  Callback: "data-[on=true]:bg-amber-500 data-[on=true]:text-white data-[on=true]:border-amber-500",
  "Not Interested": "data-[on=true]:bg-zinc-600 data-[on=true]:text-white data-[on=true]:border-zinc-600",
  Invalid: "data-[on=true]:bg-red-600 data-[on=true]:text-white data-[on=true]:border-red-600",
};

export default function SheetClient({ data, sheet }: { data: PortalData; sheet: Sheet }) {
  const router = useRouter();
  const { run } = useRunAction();
  const manage = data.capabilities.canManageCrmSheets;
  const editable = canEditSheet(sheet, data) && !sheet.locked;
  const canMark = data.capabilities.canUseCrm && canEditSheet(sheet, data);
  const columns = useMemo(() => sheetColumns(sheet), [sheet]);

  const [rows, setRows] = useState<SheetRow[]>(sheet.rows);
  useEffect(() => setRows(sheet.rows), [sheet.rows]);

  const [selectedId, setSelectedId] = useState<number | null>(sheet.rows[0]?.id ?? null);
  const [cell, setCell] = useState<{ r: number; c: number; value: string } | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewH, setViewH] = useState(800);
  const [accessOpen, setAccessOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setViewH(el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const selected = rows.find((r) => r.id === selectedId) || null;
  const selectedIndex = selected ? rows.indexOf(selected) : -1;
  const counts = Object.fromEntries(ROW_STATUSES.map((s) => [s, rows.filter((r) => r.status === s).length])) as Record<string, number>;

  const start = Math.max(0, Math.floor(scrollTop / ROW_H) - OVERSCAN);
  const end = Math.min(rows.length, start + Math.ceil(viewH / ROW_H) + OVERSCAN * 2);
  const visible = rows.slice(start, end);

  const mark = async (status: string) => {
    if (!selected || !canMark || selected.status === status) return;
    const prev = selected.status;
    const id = selected.id;
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, status, updatedByName: data.session.name, updatedAt: new Date() } : r)));
    // Move to the next row so callers can keep going.
    if (selectedIndex < rows.length - 1) setSelectedId(rows[selectedIndex + 1].id);
    try {
      const res = await updateCrmSheetRowStatus({ rowId: String(id), status, reason: status });
      if (!res.success) throw new Error(res.error);
    } catch (e) {
      setRows((rs) => rs.map((r) => (r.id === id ? { ...r, status: prev } : r)));
      toast.error(friendlyError(e, "Couldn't mark that row."));
    }
  };

  const saveCell = async (row: SheetRow, column: string, value: string) => {
    const before = rowData(row);
    if ((before[column] || "") === value) return;
    const next = { ...before, [column]: value };
    setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, data: next } : r)));
    try {
      const res = await updateCrmSheetRowData({ rowId: String(row.id), data: next });
      if (!res.success) throw new Error(res.error);
    } catch (e) {
      setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, data: before } : r)));
      toast.error(friendlyError(e, "Couldn't save that cell."));
    }
  };

  const move = (e: KeyboardEvent<HTMLInputElement>, r: number, c: number) => {
    let nr = r;
    let nc = c;
    if (e.key === "ArrowUp") nr = Math.max(0, r - 1);
    else if (e.key === "ArrowDown" || e.key === "Enter") nr = Math.min(rows.length - 1, r + 1);
    else if (e.key === "Tab") nc = e.shiftKey ? Math.max(0, c - 1) : Math.min(columns.length - 1, c + 1);
    else if (e.key === "ArrowLeft" && e.currentTarget.selectionStart === 0) nc = Math.max(0, c - 1);
    else if (e.key === "ArrowRight" && e.currentTarget.selectionEnd === e.currentTarget.value.length) nc = Math.min(columns.length - 1, c + 1);
    else return;
    e.preventDefault();
    const grid = gridRef.current;
    if (grid && (nr * ROW_H < grid.scrollTop || (nr + 2) * ROW_H > grid.scrollTop + grid.clientHeight)) grid.scrollTop = Math.max(0, (nr - 3) * ROW_H);
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLInputElement>(`input[data-cell="${nr}:${nc}"]`);
      el?.focus();
      el?.select();
    });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="icon" asChild className="shrink-0">
          <Link href={`${BASE}/crm`} aria-label="Back to sheets">
            <ArrowLeft />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-semibold tracking-tight">{sheet.title}</h1>
          <p className="truncate text-sm text-muted-foreground">
            {sheet.sourceName || "No source"} · {audienceLabel(sheet, data)} · {counts.Done}/{rows.length} done
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={sheet.status} />
          {sheet.locked && (
            <StatusBadge tone="gray">
              <Lock className="mr-1 h-3 w-3" /> Locked
            </StatusBadge>
          )}
          {!canMark && <StatusBadge tone="gray">Read only</StatusBadge>}
          {manage && sheet.status !== "Approved" && (
            <Button size="sm" onClick={() => run(() => approveCrmSheet({ id: String(sheet.id), status: "Approved" }), { success: "Sheet is live." })}>
              <Check /> Approve
            </Button>
          )}
          {manage && sheet.status === "Pending" && (
            <Button size="sm" variant="outline" onClick={() => run(() => approveCrmSheet({ id: String(sheet.id), status: "Rejected" }), { success: "Sheet rejected." })}>
              <X /> Reject
            </Button>
          )}
          {manage && (
            <>
              <Button size="sm" variant="outline" onClick={() => setAccessOpen(true)}>
                <Settings2 /> Access
              </Button>
              <Button size="icon" variant="ghost" className="h-9 w-9 text-destructive hover:text-destructive" onClick={() => setDeleting(true)} aria-label="Delete sheet">
                <Trash2 />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Mark bar */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[14px] border bg-card px-3 py-2.5">
        <div className="min-w-0 flex-1 text-sm">
          {selected ? (
            <>
              <span className="font-semibold">Row {selectedIndex + 2}</span>
              <span className="text-muted-foreground">
                {" "}
                · {selected.status}
                {selected.updatedByName ? ` · ${selected.updatedByName}` : ""}
                {selected.updatedAt && selected.status !== "Open" ? `, ${fmtDateTime(selected.updatedAt)}` : ""}
              </span>
            </>
          ) : (
            <span className="text-muted-foreground">Click a row to mark it.</span>
          )}
        </div>
        {canMark && (
          <div className="flex flex-wrap gap-1.5">
            {ROW_STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                data-on={selected?.status === s}
                disabled={!selected}
                onClick={() => mark(s)}
                className={cn("h-8 rounded-full border px-3 text-xs font-medium transition-colors hover:bg-muted disabled:opacity-50 data-[on=true]:bg-foreground data-[on=true]:text-background", MARK_STYLE[s])}
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <div className="flex gap-3 text-xs tabular-nums text-muted-foreground">
          <span>{counts.Open} open</span>
          <span>{counts.Callback} callback</span>
          <span>{counts.Done} done</span>
        </div>
      </div>

      {/* Formula bar */}
      <div className="flex h-9 items-center overflow-hidden rounded-[10px] border bg-card text-sm">
        <span className="w-16 shrink-0 border-r px-3 text-center font-mono text-xs text-muted-foreground">{cell ? `${columnLetter(cell.c + 1)}${cell.r + 2}` : "—"}</span>
        <span className="border-r px-3 font-serif italic text-muted-foreground">fx</span>
        <span className="truncate px-3">{cell?.value || ""}</span>
      </div>

      {/* Grid */}
      <div ref={gridRef} onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)} className="no-scrollbar relative min-h-0 flex-1 overflow-auto rounded-[14px] border bg-card">
        <table className="w-max min-w-full border-separate border-spacing-0 text-sm">
          <thead className="sticky top-0 z-20">
            <tr className="bg-muted text-xs text-muted-foreground">
              <th className="sticky left-0 z-10 w-12 border-b border-r bg-muted px-2 py-1.5 font-medium" />
              <th className="w-32 border-b border-r px-2 py-1.5 font-medium">A</th>
              {columns.map((c, i) => (
                <th key={c} className="min-w-[10rem] border-b border-r px-2 py-1.5 font-medium">
                  {columnLetter(i + 1)}
                </th>
              ))}
            </tr>
            <tr className="bg-card text-left">
              <th className="sticky left-0 z-10 border-b border-r bg-card px-2 py-2 text-center text-xs font-normal text-muted-foreground">1</th>
              <th className="border-b border-r px-3 py-2 font-semibold">Status</th>
              {columns.map((c) => (
                <th key={c} className="border-b border-r px-3 py-2 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length + 2} className="px-4 py-16 text-center text-muted-foreground">
                  This sheet has no rows.
                </td>
              </tr>
            )}
            {start > 0 && (
              <tr aria-hidden>
                <td colSpan={columns.length + 2} style={{ height: start * ROW_H }} />
              </tr>
            )}
            {visible.map((row, i) => {
              const r = start + i;
              const values = rowData(row);
              const isSel = row.id === selectedId;
              return (
                <tr key={row.id} style={{ height: ROW_H }} onClick={() => setSelectedId(row.id)} className={cn(ROW_TINT[row.status], isSel && "[&>td]:bg-primary/[0.07]")}>
                  <td className={cn("sticky left-0 z-10 border-b border-r bg-muted px-2 text-center text-xs tabular-nums text-muted-foreground", isSel && "!bg-[#eef4ff] text-primary dark:!bg-[#1e2a44]")}>{r + 2}</td>
                  <td className="border-b border-r px-2">
                    <StatusBadge status={row.status} className="text-[11px]" />
                  </td>
                  {columns.map((col, c) => {
                    const shown = displayCell(col, values[col] || "");
                    return (
                      <td key={col} className="border-b border-r p-0">
                        {editable ? (
                          <input
                            data-cell={`${r}:${c}`}
                            defaultValue={shown}
                            key={shown}
                            onFocus={() => {
                              setSelectedId(row.id);
                              setCell({ r, c, value: shown });
                            }}
                            onChange={(e) => setCell({ r, c, value: e.target.value })}
                            onBlur={(e) => saveCell(row, col, displayCell(col, e.target.value))}
                            onKeyDown={(e) => move(e, r, c)}
                            className="h-full w-full min-w-[10rem] bg-transparent px-3 outline-none focus:bg-background focus:ring-2 focus:ring-inset focus:ring-primary"
                          />
                        ) : (
                          <div className="truncate px-3" onClick={() => setCell({ r, c, value: shown })}>
                            {shown}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            {end < rows.length && (
              <tr aria-hidden>
                <td colSpan={columns.length + 2} style={{ height: (rows.length - end) * ROW_H }} />
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {manage && <SheetDialog data={data} sheet={sheet} open={accessOpen} onOpenChange={setAccessOpen} />}
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={`Delete "${sheet.title}"?`}
        description={`All ${rows.length} rows and their call marks go with it. This can't be undone.`}
        confirmText="Delete sheet"
        success="Sheet deleted."
        onConfirm={async () => {
          const res = await deleteEmployeeEntity({ entityType: "crmSheet", id: String(sheet.id) });
          if (res?.success) router.push(`${BASE}/crm`);
          return res;
        }}
      />
    </div>
  );
}
