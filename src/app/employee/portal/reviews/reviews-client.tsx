"use client";

// Performance reviews: one row per person per period, scored out of 10.

import { useState } from "react";
import { MoreHorizontal, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { deleteEmployeeEntity, savePerformanceReview } from "@/app/actions/employee-portal";
import { cn, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDialog, FormDialog, SelectField, TextAreaField, TextField } from "@/components/portal-ui/forms";
import { fmtDate } from "@/components/portal-ui/format";
import { EmptyRow, PageHeader, StatStrip, StatusBadge } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";

type Review = PortalData["reviews"][number];

function ScoreBar({ score }: { score: number }) {
  const pct = Math.max(0, Math.min(100, score * 10));
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full", score >= 8 ? "bg-emerald-500" : score >= 5 ? "bg-blue-500" : "bg-amber-500")} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-sm font-semibold tabular-nums">{score ? score.toFixed(1) : "—"}</span>
    </div>
  );
}

export default function ReviewsClient({ data }: { data: PortalData }) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Review | "new" | null>(null);
  const [viewing, setViewing] = useState<Review | null>(null);
  const [deleting, setDeleting] = useState<Review | null>(null);
  const canEdit = data.capabilities.canReviewPerformance;

  const reviews = data.reviews;
  const scored = reviews.filter((r) => r.score > 0);
  const avg = scored.length ? scored.reduce((t, r) => t + r.score, 0) / scored.length : 0;
  const visible = reviews.filter((r) => {
    if (filter !== "all" && r.status !== filter) return false;
    if (query && !`${r.employeeName} ${r.reviewPeriod}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });
  const edit = editing === "new" ? null : editing;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reviews"
        subtitle="Performance reviews by period."
        actions={
          canEdit && (
            <Button onClick={() => setEditing("new")}>
              <Plus /> New review
            </Button>
          )
        }
      />

      <StatStrip
        items={[
          { label: "All reviews", value: reviews.length, onClick: () => setFilter("all"), active: filter === "all" },
          { label: "Drafts", value: reviews.filter((r) => r.status === "Draft").length, onClick: () => setFilter("Draft"), active: filter === "Draft" },
          { label: "Final", value: reviews.filter((r) => r.status === "Final").length, onClick: () => setFilter("Final"), active: filter === "Final" },
          { label: "Average score", value: avg ? `${avg.toFixed(1)}/10` : "—" },
        ]}
      />

      <Card>
        <CardHeader className="pb-4">
          <div className="relative md:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search person or period" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <div className="no-scrollbar overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Summary</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.length === 0 ? (
                    <EmptyRow colSpan={6}>No reviews yet.</EmptyRow>
                  ) : (
                    visible.map((r) => (
                      <TableRow key={r.id} className="cursor-pointer hover:bg-muted/70" onClick={() => setViewing(r)}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                              <AvatarFallback className="bg-indigo-500 text-xs font-semibold text-white">{getInitials(r.employeeName)}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{r.employeeName}</span>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm">{r.reviewPeriod}</TableCell>
                        <TableCell>
                          <ScoreBar score={r.score} />
                        </TableCell>
                        <TableCell className="max-w-[22rem] truncate text-sm text-muted-foreground">{r.kpiSummary || "—"}</TableCell>
                        <TableCell>
                          <StatusBadge status={r.status} />
                        </TableCell>
                        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                          {canEdit && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Actions">
                                  <MoreHorizontal />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setEditing(r)}>
                                  <Pencil className="mr-2 h-4 w-4" /> Edit
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => setDeleting(r)} className="text-destructive focus:text-destructive">
                                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={viewing !== null} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="max-w-lg rounded-[18px]">
          {viewing && (
            <>
              <DialogHeader className="text-left">
                <DialogTitle className="text-lg font-semibold">{viewing.employeeName}</DialogTitle>
                <DialogDescription>
                  {viewing.reviewPeriod} · {viewing.status} · updated {fmtDate(viewing.updatedAt)}
                </DialogDescription>
              </DialogHeader>
              <ScoreBar score={viewing.score} />
              {[
                ["KPIs and results", viewing.kpiSummary],
                ["Strengths", viewing.strengths],
                ["To improve", viewing.improvements],
              ].map(([label, text]) => (
                <div key={label}>
                  <h3 className="mb-1 text-sm font-semibold">{label}</h3>
                  <p className="whitespace-pre-wrap text-sm text-muted-foreground">{text || "—"}</p>
                </div>
              ))}
            </>
          )}
        </DialogContent>
      </Dialog>

      <FormDialog
        key={edit ? `r-${edit.id}` : "r-new"}
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        title={edit ? `Edit review: ${edit.employeeName}` : "New review"}
        submitLabel="Save review"
        success="Review saved."
        wide
        onSubmit={(v) =>
          savePerformanceReview({
            id: edit ? String(edit.id) : undefined,
            employeeId: v.employeeId,
            reviewPeriod: v.reviewPeriod,
            score: v.score,
            kpiSummary: v.kpiSummary,
            strengths: v.strengths,
            improvements: v.improvements,
            status: v.status,
          })
        }
      >
        <SelectField label="Employee" name="employeeId" options={data.users.map((u) => ({ value: String(u.id), label: u.name }))} defaultValue={edit ? String(edit.employeeId) : undefined} required />
        <TextField label="Period" name="reviewPeriod" defaultValue={edit?.reviewPeriod || ""} placeholder="e.g. Q4 2026" required />
        <TextField label="Score (0–10)" name="score" type="number" min="0" max="10" step="0.5" defaultValue={edit ? String(edit.score) : ""} />
        <SelectField label="Status" name="status" options={["Draft", "Final"]} defaultValue={edit?.status || "Draft"} />
        <TextAreaField label="KPIs and results" name="kpiSummary" defaultValue={edit?.kpiSummary || ""} />
        <TextAreaField label="Strengths" name="strengths" defaultValue={edit?.strengths || ""} />
        <TextAreaField label="To improve" name="improvements" defaultValue={edit?.improvements || ""} />
      </FormDialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this review?"
        description={deleting ? `${deleting.employeeName}, ${deleting.reviewPeriod}.` : ""}
        confirmText="Delete review"
        success="Review deleted."
        onConfirm={() => deleteEmployeeEntity({ entityType: "review", id: String(deleting!.id) })}
      />
    </div>
  );
}
