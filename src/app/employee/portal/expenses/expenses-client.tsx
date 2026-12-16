"use client";

// Expenses: claim → approve → paid, in one table with amounts totalled in
// the stats strip.

import { useState } from "react";
import { BadgeIndianRupee, Check, Download, MoreHorizontal, Paperclip, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { deleteEmployeeEntity, saveExpenseClaim, updateEmployeeRecordStatus } from "@/app/actions/employee-portal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDialog, FormDialog, SelectField, TextAreaField, TextField, UploadField } from "@/components/portal-ui/forms";
import { downloadCsv, fmtDate, fmtInr, inputDate } from "@/components/portal-ui/format";
import { useRunAction } from "@/components/portal-ui/portal-context";
import { EmptyRow, PageHeader, StatStrip, StatusBadge } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";

type Claim = PortalData["expenses"][number];
const CATEGORIES = ["Travel", "Food", "Software", "Office", "Marketing", "Client meeting", "Internet & phone", "General"];

export default function ExpensesClient({ data }: { data: PortalData }) {
  const { run, pending } = useRunAction();
  const [status, setStatus] = useState("Pending");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Claim | "new" | null>(null);
  const [deleting, setDeleting] = useState<Claim | null>(null);
  const canReview = data.capabilities.canUseSuperiorDashboard && data.capabilities.canManageExpenses;
  const me = Number(data.session.userId);

  const claims = data.expenses;
  const sum = (s: string) => claims.filter((c) => c.status === s).reduce((t, c) => t + c.amount, 0);
  const count = (s: string) => claims.filter((c) => c.status === s).length;
  const visible = claims.filter((c) => {
    if (status !== "all" && c.status !== status) return false;
    if (query && !`${c.employeeName} ${c.category} ${c.notes || ""}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const setClaimStatus = (c: Claim, next: string) => run(() => updateEmployeeRecordStatus({ entityType: "expense", id: String(c.id), status: next }), { success: `Claim marked ${next.toLowerCase()}.` });
  const edit = editing === "new" ? null : editing;

  const exportCsv = () => {
    const ok = downloadCsv(
      "bluevolt-expenses.csv",
      visible.map((c) => ({ Employee: c.employeeName, Category: c.category, Amount: c.amount, Date: fmtDate(c.claimDate), Status: c.status, Receipt: c.receiptUrl || "", Notes: c.notes || "" })),
    );
    if (!ok) toast.error("Nothing to export.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expenses"
        subtitle={canReview ? "Claims from the team. Approve, then mark paid once reimbursed." : "Claim money you spent for work. Attach the receipt."}
        actions={
          <>
            {canReview && (
              <Button variant="outline" onClick={exportCsv}>
                <Download /> Export
              </Button>
            )}
            <Button onClick={() => setEditing("new")}>
              <Plus /> New claim
            </Button>
          </>
        }
      />

      <StatStrip
        items={[
          { label: "Pending", value: fmtInr(sum("Pending")), hint: `${count("Pending")} claims`, onClick: () => setStatus("Pending"), active: status === "Pending" },
          { label: "Approved, to pay", value: fmtInr(sum("Approved")), hint: `${count("Approved")} claims`, onClick: () => setStatus("Approved"), active: status === "Approved" },
          { label: "Paid", value: fmtInr(sum("Paid")), hint: `${count("Paid")} claims`, onClick: () => setStatus("Paid"), active: status === "Paid" },
          { label: "Rejected", value: count("Rejected"), onClick: () => setStatus("Rejected"), active: status === "Rejected" },
        ]}
      />

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1 md:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search person, category, note" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
            </div>
            <Button variant={status === "all" ? "secondary" : "ghost"} size="sm" className="md:ml-auto" onClick={() => setStatus("all")}>
              Show all ({claims.length})
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <div className="no-scrollbar overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Receipt</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.length === 0 ? (
                    <EmptyRow colSpan={7}>No claims here.</EmptyRow>
                  ) : (
                    visible.map((c) => {
                      const mine = c.employeeId === me;
                      return (
                        <TableRow key={c.id} className="hover:bg-muted/70">
                          <TableCell>
                            <div className="font-medium">{c.employeeName}</div>
                            {c.notes && <div className="max-w-[16rem] truncate text-sm text-muted-foreground">{c.notes}</div>}
                          </TableCell>
                          <TableCell className="text-sm">{c.category}</TableCell>
                          <TableCell className="text-right font-medium tabular-nums">{fmtInr(c.amount)}</TableCell>
                          <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{fmtDate(c.claimDate)}</TableCell>
                          <TableCell>
                            {c.receiptUrl ? (
                              <a href={c.receiptUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                                <Paperclip className="h-3.5 w-3.5" /> View
                              </a>
                            ) : (
                              <span className="text-sm text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={c.status} />
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="inline-flex items-center gap-1">
                              {canReview && c.status === "Pending" && (
                                <>
                                  <Button size="sm" variant="outline" disabled={pending} onClick={() => setClaimStatus(c, "Rejected")}>
                                    <X /> Reject
                                  </Button>
                                  <Button size="sm" disabled={pending} onClick={() => setClaimStatus(c, "Approved")}>
                                    <Check /> Approve
                                  </Button>
                                </>
                              )}
                              {canReview && c.status === "Approved" && (
                                <Button size="sm" disabled={pending} onClick={() => setClaimStatus(c, "Paid")}>
                                  <BadgeIndianRupee /> Mark paid
                                </Button>
                              )}
                              {(canReview || (mine && c.status === "Pending")) && (
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="More">
                                      <MoreHorizontal />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => setEditing(c)}>
                                      <Pencil className="mr-2 h-4 w-4" /> Edit
                                    </DropdownMenuItem>
                                    {canReview && (
                                      <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onClick={() => setDeleting(c)} className="text-destructive focus:text-destructive">
                                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                                        </DropdownMenuItem>
                                      </>
                                    )}
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              )}
                            </div>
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

      <FormDialog
        key={edit ? `e-${edit.id}` : "e-new"}
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        title={edit ? "Edit claim" : "New expense claim"}
        submitLabel={edit ? "Save changes" : "Submit claim"}
        success={edit ? "Claim updated." : "Claim submitted for approval."}
        wide
        onSubmit={(v) =>
          saveExpenseClaim({
            id: edit ? String(edit.id) : undefined,
            employeeId: v.employeeId || undefined,
            category: v.category,
            amount: v.amount,
            claimDate: v.claimDate,
            receiptUrl: v.receiptUrl,
            notes: v.notes,
          })
        }
      >
        {canReview && <SelectField label="Employee" name="employeeId" options={data.users.filter((u) => u.status === "Active").map((u) => ({ value: String(u.id), label: u.name }))} defaultValue={String(edit?.employeeId ?? me)} wide />}
        <SelectField label="Category" name="category" options={Array.from(new Set([...CATEGORIES, edit?.category || "General"]))} defaultValue={edit?.category || "Travel"} />
        <TextField label="Amount (₹)" name="amount" type="number" min="0" step="1" defaultValue={edit ? String(edit.amount) : ""} required />
        <TextField label="Date spent" name="claimDate" type="date" defaultValue={inputDate(edit?.claimDate ?? new Date())} required />
        <div className="hidden sm:block" />
        <UploadField label="Receipt" name="receiptUrl" defaultUrl={edit?.receiptUrl || ""} accept="image/*,.pdf" hint="Photo or PDF of the bill." />
        <TextAreaField label="What was it for?" name="notes" defaultValue={edit?.notes || ""} />
      </FormDialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this claim?"
        description={deleting ? `${deleting.employeeName}: ${deleting.category}, ${fmtInr(deleting.amount)}.` : ""}
        confirmText="Delete claim"
        success="Claim deleted."
        onConfirm={() => deleteEmployeeEntity({ entityType: "expense", id: String(deleting!.id) })}
      />
    </div>
  );
}
