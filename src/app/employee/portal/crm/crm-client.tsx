"use client";

// CRM sheets list: one row per call list, with progress, and the import dialog.

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, MoreHorizontal, Plus, Search, Settings2, Sheet as SheetIcon, Trash2, X } from "lucide-react";
import { approveCrmSheet, deleteEmployeeEntity } from "@/app/actions/employee-portal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDialog } from "@/components/portal-ui/forms";
import { timeAgo } from "@/components/portal-ui/format";
import { useRunAction } from "@/components/portal-ui/portal-context";
import { EmptyRow, PageHeader, StatStrip, StatusBadge } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";
import { BASE } from "@/components/portal-ui/nav";
import { audienceLabel, sheetProgress, SheetDialog, type Sheet } from "./crm-shared";

type Filter = "all" | "Approved" | "Pending" | "Rejected";

export default function CrmClient({ data }: { data: PortalData }) {
  const router = useRouter();
  const { run } = useRunAction();
  const manage = data.capabilities.canManageCrmSheets;
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<Sheet | "new" | null>(null);
  const [deleting, setDeleting] = useState<Sheet | null>(null);

  const sheets = data.crmSheets;
  const shown = sheets.filter((s) => (filter === "all" || s.status === filter) && (!query || `${s.title} ${s.sourceName || ""}`.toLowerCase().includes(query.toLowerCase())));
  const totalRows = sheets.reduce((t, s) => t + s.rows.length, 0);
  const doneRows = sheets.reduce((t, s) => t + s.rows.filter((r) => r.status === "Done").length, 0);
  const callbacks = sheets.reduce((t, s) => t + s.rows.filter((r) => r.status === "Callback").length, 0);
  const href = (s: Sheet) => `${BASE}/crm/${s.id}`;

  return (
    <div className="space-y-6">
      <PageHeader
        title="CRM sheets"
        subtitle={manage ? "Import a call list, then work through it row by row." : "Open a call list and mark each call."}
        actions={
          manage && (
            <Button onClick={() => setDialog("new")}>
              <Plus /> Import sheet
            </Button>
          )
        }
      />

      <StatStrip
        items={[
          { label: "All sheets", value: sheets.length, active: filter === "all", onClick: () => setFilter("all") },
          { label: "Live", value: sheets.filter((s) => s.status === "Approved").length, active: filter === "Approved", onClick: () => setFilter("Approved") },
          { label: "Waiting for approval", value: sheets.filter((s) => s.status === "Pending").length, active: filter === "Pending", onClick: () => setFilter("Pending") },
          { label: "Calls done", value: `${doneRows.toLocaleString("en-IN")} / ${totalRows.toLocaleString("en-IN")}`, hint: callbacks ? `${callbacks} callbacks due` : undefined },
        ]}
      />

      <Card>
        <CardHeader className="pb-4">
          <div className="relative md:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search sheets" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <div className="no-scrollbar overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sheet</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Visible to</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Updated</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shown.length === 0 ? (
                    <EmptyRow colSpan={6}>{sheets.length === 0 ? (manage ? "No sheets yet. Import one to start calling." : "No sheets shared with you yet.") : "No sheets match."}</EmptyRow>
                  ) : (
                    shown.map((s) => {
                      const p = sheetProgress(s);
                      return (
                        <TableRow key={s.id} className="cursor-pointer hover:bg-muted/70" onClick={() => router.push(href(s))}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                                <SheetIcon className="h-4 w-4" />
                              </span>
                              <div className="min-w-0">
                                <div className="truncate font-medium">{s.title}</div>
                                <div className="truncate text-sm text-muted-foreground">{s.sourceName || "No source"} · by {s.requestedByName || "unknown"}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${p.percent}%` }} />
                              </div>
                              <span className="whitespace-nowrap text-sm tabular-nums text-muted-foreground">
                                {p.done}/{p.total}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="max-w-[14rem] truncate text-sm">{audienceLabel(s, data)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <StatusBadge status={s.status} />
                              {s.locked && <StatusBadge tone="gray">Locked</StatusBadge>}
                            </div>
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{timeAgo(s.updatedAt)}</TableCell>
                          <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Actions for ${s.title}`}>
                                  <MoreHorizontal />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                  <Link href={href(s)}>
                                    <ExternalLink className="mr-2 h-4 w-4" /> Open sheet
                                  </Link>
                                </DropdownMenuItem>
                                {manage && (
                                  <>
                                    {s.status !== "Approved" && (
                                      <DropdownMenuItem onClick={() => run(() => approveCrmSheet({ id: String(s.id), status: "Approved" }), { success: "Sheet is live." })}>
                                        <Check className="mr-2 h-4 w-4" /> Approve
                                      </DropdownMenuItem>
                                    )}
                                    {s.status === "Pending" && (
                                      <DropdownMenuItem onClick={() => run(() => approveCrmSheet({ id: String(s.id), status: "Rejected" }), { success: "Sheet rejected." })}>
                                        <X className="mr-2 h-4 w-4" /> Reject
                                      </DropdownMenuItem>
                                    )}
                                    <DropdownMenuItem onClick={() => setDialog(s)}>
                                      <Settings2 className="mr-2 h-4 w-4" /> Access
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => setDeleting(s)} className="text-destructive focus:text-destructive">
                                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      {manage && <SheetDialog data={data} sheet={dialog === "new" ? null : dialog} open={dialog !== null} onOpenChange={(o) => !o && setDialog(null)} />}

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete "${deleting?.title}"?`}
        description={`All ${deleting?.rows.length ?? 0} rows and their call marks go with it. This can't be undone.`}
        confirmText="Delete sheet"
        success="Sheet deleted."
        onConfirm={() => deleteEmployeeEntity({ entityType: "crmSheet", id: String(deleting!.id) })}
      />
    </div>
  );
}
