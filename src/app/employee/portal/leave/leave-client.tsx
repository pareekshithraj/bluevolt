"use client";

// Leave: who is away today and soon, then every request with inline
// approve / reject.

import { useState } from "react";
import { CalendarOff, Check, MoreHorizontal, Plus, Search, Trash2, X } from "lucide-react";
import { deleteEmployeeEntity, saveLeaveRequest, updateEmployeeRecordStatus } from "@/app/actions/employee-portal";
import { getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDialog, FormDialog, SelectField, TextAreaField, TextField } from "@/components/portal-ui/forms";
import { dayKey, fmtDate, fmtShortDate, inputDate, toDate } from "@/components/portal-ui/format";
import { useRunAction } from "@/components/portal-ui/portal-context";
import { EmptyRow, PageHeader, QuietState, StatStrip, StatusBadge } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";

type Leave = PortalData["leaveRequests"][number];
export const LEAVE_TYPES = ["Casual", "Sick", "Earned", "Unpaid", "Work from home", "Comp off"];

function days(l: Leave) {
  const a = toDate(l.startsAt);
  const b = toDate(l.endsAt);
  if (!a || !b) return 1;
  return Math.max(1, Math.round((b.getTime() - a.getTime()) / 86400000) + 1);
}

export default function LeaveClient({ data }: { data: PortalData }) {
  const { run, pending } = useRunAction();
  const [status, setStatus] = useState("Pending");
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<Leave | null>(null);
  const canDecide = data.capabilities.canManageOps;

  const today = dayKey(new Date());
  const approved = data.leaveRequests.filter((l) => l.status === "Approved");
  const awayToday = approved.filter((l) => dayKey(l.startsAt) <= today && dayKey(l.endsAt) >= today);
  const upcoming = approved
    .filter((l) => dayKey(l.startsAt) > today)
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())
    .slice(0, 6);

  const count = (s: string) => data.leaveRequests.filter((l) => l.status === s).length;
  const visible = data.leaveRequests.filter((l) => {
    if (status !== "all" && l.status !== status) return false;
    if (query && !`${l.employeeName} ${l.leaveType} ${l.reason || ""}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const decide = (l: Leave, next: "Approved" | "Rejected") =>
    run(() => updateEmployeeRecordStatus({ entityType: "leave", id: String(l.id), status: next }), { success: `Leave ${next.toLowerCase()}. ${l.employeeName} has been notified.` });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave"
        subtitle="Who's away, who's asking, and the full history."
        actions={
          <Button onClick={() => setAdding(true)}>
            <Plus /> Add leave
          </Button>
        }
      />

      <StatStrip
        items={[
          { label: "Waiting for you", value: count("Pending"), onClick: () => setStatus("Pending"), active: status === "Pending" },
          { label: "Away today", value: awayToday.length },
          { label: "Approved", value: count("Approved"), onClick: () => setStatus("Approved"), active: status === "Approved" },
          { label: "Rejected", value: count("Rejected"), onClick: () => setStatus("Rejected"), active: status === "Rejected" },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Away today</CardTitle>
            <CardDescription>{fmtDate(new Date())}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {awayToday.length === 0 ? (
              <QuietState icon={CalendarOff}>Everyone is in today.</QuietState>
            ) : (
              awayToday.map((l) => (
                <div key={l.id} className="flex items-center gap-3 rounded-[12px] border px-3 py-2.5">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-amber-500 text-xs font-semibold text-white">{getInitials(l.employeeName)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{l.employeeName}</div>
                    <div className="text-xs text-muted-foreground">{l.leaveType} · back after {fmtShortDate(l.endsAt)}</div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Coming up</CardTitle>
            <CardDescription>Approved leave ahead</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {upcoming.length === 0 ? (
              <QuietState icon={CalendarOff}>No approved leave coming up.</QuietState>
            ) : (
              upcoming.map((l) => (
                <div key={l.id} className="flex items-center gap-3 rounded-[12px] border px-3 py-2.5">
                  <div className="w-14 shrink-0 text-center">
                    <div className="text-xs text-muted-foreground">{fmtShortDate(l.startsAt).split(" ")[1]}</div>
                    <div className="text-lg font-semibold leading-none tabular-nums">{fmtShortDate(l.startsAt).split(" ")[0]}</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{l.employeeName}</div>
                    <div className="text-xs text-muted-foreground">
                      {l.leaveType} · {days(l)} {days(l) === 1 ? "day" : "days"}
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1 md:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search name, type, reason" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
            </div>
            <Button variant={status === "all" ? "secondary" : "ghost"} size="sm" className="md:ml-auto" onClick={() => setStatus("all")}>
              Show all ({data.leaveRequests.length})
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
                    <TableHead>Type</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.length === 0 ? (
                    <EmptyRow colSpan={6}>{status === "Pending" ? "No leave requests waiting." : "No leave requests here."}</EmptyRow>
                  ) : (
                    visible.map((l) => (
                      <TableRow key={l.id} className="hover:bg-muted/70">
                        <TableCell className="font-medium">{l.employeeName}</TableCell>
                        <TableCell className="text-sm">{l.leaveType}</TableCell>
                        <TableCell className="whitespace-nowrap text-sm">
                          {fmtShortDate(l.startsAt)} – {fmtShortDate(l.endsAt)} <span className="text-muted-foreground">· {days(l)}d</span>
                        </TableCell>
                        <TableCell className="max-w-[18rem] truncate text-sm text-muted-foreground">{l.reason || "—"}</TableCell>
                        <TableCell>
                          <StatusBadge status={l.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center gap-1">
                            {canDecide && l.status === "Pending" && (
                              <>
                                <Button size="sm" variant="outline" disabled={pending} onClick={() => decide(l, "Rejected")}>
                                  <X /> Reject
                                </Button>
                                <Button size="sm" disabled={pending} onClick={() => decide(l, "Approved")}>
                                  <Check /> Approve
                                </Button>
                              </>
                            )}
                            {canDecide && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="More">
                                    <MoreHorizontal />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {l.status !== "Approved" && <DropdownMenuItem onClick={() => decide(l, "Approved")}><Check className="mr-2 h-4 w-4" /> Approve</DropdownMenuItem>}
                                  {l.status !== "Rejected" && <DropdownMenuItem onClick={() => decide(l, "Rejected")}><X className="mr-2 h-4 w-4" /> Reject</DropdownMenuItem>}
                                  <DropdownMenuItem onClick={() => setDeleting(l)} className="text-destructive focus:text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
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

      <LeaveDialog open={adding} onOpenChange={setAdding} employees={canDecide ? data.users.filter((u) => u.status === "Active") : undefined} />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this leave request?"
        description={deleting ? `${deleting.employeeName}: ${deleting.leaveType}, ${fmtShortDate(deleting.startsAt)} – ${fmtShortDate(deleting.endsAt)}.` : ""}
        confirmText="Delete"
        success="Leave request deleted."
        onConfirm={() => deleteEmployeeEntity({ entityType: "leave", id: String(deleting!.id) })}
      />
    </div>
  );
}

/** Request (or, for managers, record) leave. Used here and on the dashboard. */
export function LeaveDialog({ open, onOpenChange, employees }: { open: boolean; onOpenChange: (o: boolean) => void; employees?: PortalData["users"] }) {
  const today = inputDate(new Date());
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={employees ? "Add leave" : "Request leave"}
      description={employees ? "Record leave for someone on the team. It's approved straight away." : "Your manager gets a notification to approve it."}
      submitLabel={employees ? "Save leave" : "Send request"}
      success={employees ? "Leave saved." : "Request sent."}
      wide
      onSubmit={(v) =>
        saveLeaveRequest({
          employeeId: v.employeeId || undefined,
          leaveType: v.leaveType,
          startsAt: v.startsAt,
          endsAt: v.endsAt || v.startsAt,
          status: employees ? "Approved" : undefined,
          reason: v.reason,
        })
      }
    >
      {employees && <SelectField label="Employee" name="employeeId" options={employees.map((u) => ({ value: String(u.id), label: u.name }))} required wide />}
      <SelectField label="Type" name="leaveType" options={LEAVE_TYPES} defaultValue="Casual" wide />
      <TextField label="From" name="startsAt" type="date" defaultValue={today} required />
      <TextField label="To" name="endsAt" type="date" defaultValue={today} required />
      <TextAreaField label="Reason" name="reason" placeholder="Optional" />
    </FormDialog>
  );
}
