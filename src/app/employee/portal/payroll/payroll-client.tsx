"use client";

// Payroll, like Schools24's Salary management: pick a pay period, see the
// total, and run each person from Draft → Ready → Paid.

import { useMemo, useState } from "react";
import { Download, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteEmployeeEntity, savePayrollInput, updateEmployeeRecordStatus } from "@/app/actions/employee-portal";
import { getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDialog, FormDialog, SelectField, TextAreaField, TextField } from "@/components/portal-ui/forms";
import { downloadCsv, fmtInr } from "@/components/portal-ui/format";
import { useRunAction } from "@/components/portal-ui/portal-context";
import { EmptyRow, PageHeader, StatStrip } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";

type Row = PortalData["payrollInputs"][number];
const STATUSES = ["Draft", "Ready", "Hold", "Paid"];
const PAY_TYPES = ["Salary", "Stipend", "Contract", "Bonus only"];

const net = (r: Row) => r.amount + r.bonus - r.deductions;
const currentPeriod = () => new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date());

export default function PayrollClient({ data }: { data: PortalData }) {
  const { run } = useRunAction();
  const rows = data.payrollInputs;
  const periods = useMemo(() => Array.from(new Set(rows.map((r) => r.payPeriod))), [rows]);
  const [period, setPeriod] = useState(periods[0] || "all");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);

  const inPeriod = rows.filter((r) => period === "all" || r.payPeriod === period);
  const visible = inPeriod.filter((r) => status === "all" || r.status === status);
  const total = (list: Row[]) => list.reduce((t, r) => t + net(r), 0);
  const by = (s: string) => inPeriod.filter((r) => r.status === s);

  const setRowStatus = (r: Row, next: string) => run(() => updateEmployeeRecordStatus({ entityType: "payroll", id: String(r.id), status: next }), { success: `${r.employeeName}: ${next.toLowerCase()}.` });

  const exportCsv = () => {
    const ok = downloadCsv(
      `bluevolt-payroll-${period === "all" ? "all" : period.replace(/\s+/g, "-")}.csv`,
      visible.map((r) => ({ Employee: r.employeeName, Period: r.payPeriod, Type: r.payType, Base: r.amount, Bonus: r.bonus, Deductions: r.deductions, Net: net(r), "Working days": r.workingDays, "Unpaid leave": r.unpaidLeaveDays, Status: r.status, Notes: r.notes || "" })),
    );
    if (!ok) toast.error("Nothing to export.");
  };

  const edit = editing === "new" ? null : editing;
  const people = data.users.filter((u) => u.status === "Active" || u.id === edit?.employeeId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payroll"
        subtitle="Salaries and stipends per pay period. Mark each person paid once the transfer is done."
        actions={
          <>
            <Button variant="outline" onClick={exportCsv}>
              <Download /> Export
            </Button>
            <Button onClick={() => setEditing("new")}>
              <Plus /> Add pay record
            </Button>
          </>
        }
      />

      <StatStrip
        items={[
          { label: period === "all" ? "Total, all periods" : `Total for ${period}`, value: fmtInr(total(inPeriod)), hint: `${inPeriod.length} people`, onClick: () => setStatus("all"), active: status === "all" },
          { label: "Draft", value: fmtInr(total(by("Draft"))), hint: `${by("Draft").length} people`, onClick: () => setStatus("Draft"), active: status === "Draft" },
          { label: "Ready to pay", value: fmtInr(total(by("Ready"))), hint: `${by("Ready").length} people`, onClick: () => setStatus("Ready"), active: status === "Ready" },
          { label: "Paid", value: fmtInr(total(by("Paid"))), hint: `${by("Paid").length} people`, onClick: () => setStatus("Paid"), active: status === "Paid" },
        ]}
      />

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All periods</SelectItem>
                {periods.map((p) => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground">Net = base + bonus − deductions</span>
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
                    <TableHead className="text-right">Base</TableHead>
                    <TableHead className="text-right">Bonus</TableHead>
                    <TableHead className="text-right">Deductions</TableHead>
                    <TableHead className="text-right">Net pay</TableHead>
                    <TableHead>Days</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.length === 0 ? (
                    <EmptyRow colSpan={9}>{rows.length ? "No pay records here." : "No pay records yet. Add one per person for each month."}</EmptyRow>
                  ) : (
                    visible.map((r) => (
                      <TableRow key={r.id} className="hover:bg-muted/70">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                              <AvatarFallback className="bg-indigo-500 text-xs font-semibold text-white">{getInitials(r.employeeName)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{r.employeeName}</div>
                              <div className="text-sm text-muted-foreground">{r.payType}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm">{r.payPeriod}</TableCell>
                        <TableCell className="text-right text-sm tabular-nums">{fmtInr(r.amount)}</TableCell>
                        <TableCell className="text-right text-sm tabular-nums text-emerald-700 dark:text-emerald-400">{r.bonus ? `+${fmtInr(r.bonus)}` : "—"}</TableCell>
                        <TableCell className="text-right text-sm tabular-nums text-red-600 dark:text-red-400">{r.deductions ? `−${fmtInr(r.deductions)}` : "—"}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">{fmtInr(net(r))}</TableCell>
                        <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                          {r.workingDays || "—"}
                          {r.unpaidLeaveDays ? ` · ${r.unpaidLeaveDays} unpaid` : ""}
                        </TableCell>
                        <TableCell>
                          <Select value={r.status} onValueChange={(v) => setRowStatus(r, v)}>
                            <SelectTrigger className="h-8 w-[108px] text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Array.from(new Set([...STATUSES, r.status])).map((s) => (
                                <SelectItem key={s} value={s}>{s}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-right">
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

      <FormDialog
        key={edit ? `p-${edit.id}` : "p-new"}
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        title={edit ? `Edit ${edit.employeeName}'s pay` : "Add pay record"}
        submitLabel="Save"
        success="Pay record saved."
        wide
        onSubmit={(v) =>
          savePayrollInput({
            id: edit ? String(edit.id) : undefined,
            employeeId: v.employeeId,
            payPeriod: v.payPeriod,
            payType: v.payType,
            amount: v.amount,
            workingDays: v.workingDays,
            unpaidLeaveDays: v.unpaidLeaveDays,
            bonus: v.bonus,
            deductions: v.deductions,
            status: v.status,
            notes: v.notes,
          })
        }
      >
        <SelectField label="Employee" name="employeeId" options={people.map((u) => ({ value: String(u.id), label: u.name }))} defaultValue={edit ? String(edit.employeeId) : undefined} required />
        <TextField label="Pay period" name="payPeriod" defaultValue={edit?.payPeriod || (period !== "all" ? period : currentPeriod())} required hint="e.g. Dec 2026" />
        <SelectField label="Pay type" name="payType" options={Array.from(new Set([...PAY_TYPES, edit?.payType || "Salary"]))} defaultValue={edit?.payType || "Salary"} />
        <TextField label="Base amount (₹)" name="amount" type="number" min="0" defaultValue={edit ? String(edit.amount) : ""} required />
        <TextField label="Bonus (₹)" name="bonus" type="number" min="0" defaultValue={edit ? String(edit.bonus) : "0"} />
        <TextField label="Deductions (₹)" name="deductions" type="number" min="0" defaultValue={edit ? String(edit.deductions) : "0"} />
        <TextField label="Working days" name="workingDays" type="number" min="0" step="0.5" defaultValue={edit ? String(edit.workingDays) : ""} />
        <TextField label="Unpaid leave days" name="unpaidLeaveDays" type="number" min="0" step="0.5" defaultValue={edit ? String(edit.unpaidLeaveDays) : "0"} />
        <SelectField label="Status" name="status" options={STATUSES} defaultValue={edit?.status || "Draft"} />
        <div className="hidden sm:block" />
        <TextAreaField label="Notes" name="notes" defaultValue={edit?.notes || ""} />
      </FormDialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this pay record?"
        description={deleting ? `${deleting.employeeName}, ${deleting.payPeriod}.` : ""}
        confirmText="Delete"
        success="Pay record deleted."
        onConfirm={() => deleteEmployeeEntity({ entityType: "payroll", id: String(deleting!.id) })}
      />
    </div>
  );
}
