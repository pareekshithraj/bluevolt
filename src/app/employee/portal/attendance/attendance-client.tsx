"use client";

// Attendance: "Today" shows every active person and whether they're in;
// "History" is the full timesheet log with filters and export.

import { useState } from "react";
import { Download, MoreHorizontal, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteEmployeeEntity, saveAttendance } from "@/app/actions/employee-portal";
import { getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDialog, FormDialog, SelectField, TextAreaField, TextField } from "@/components/portal-ui/forms";
import { dayKey, downloadCsv, fmtDate, fmtTime, inputDate, inputDateTime, istToIso, isToday } from "@/components/portal-ui/format";
import { EmptyRow, PageHeader, Segmented, StatStrip, StatusBadge } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";

type Entry = PortalData["attendance"][number];
const STATUSES = ["Present", "Late", "Half-day", "Remote", "Absent"];

export default function AttendanceClient({ data }: { data: PortalData }) {
  const [view, setView] = useState<"today" | "history">("today");
  const [person, setPerson] = useState("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Entry | "new" | null>(null);
  const [prefillEmployee, setPrefillEmployee] = useState<string>("");
  const [deleting, setDeleting] = useState<Entry | null>(null);
  const canEdit = data.capabilities.canUseSuperiorDashboard && data.capabilities.canManageOps;

  const active = data.users.filter((u) => u.status === "Active");
  const todays = data.attendance.filter((a) => isToday(a.workDate));
  const todayFor = (id: number) => todays.filter((a) => a.employeeId === id).sort((a, b) => new Date(b.loginAt || 0).getTime() - new Date(a.loginAt || 0).getTime())[0];
  const workingNow = todays.filter((a) => a.loginAt && !a.logoutAt).length;
  const inToday = new Set(todays.map((a) => a.employeeId)).size;

  const weekAgo = Date.now() - 7 * 86400000;
  const week = data.attendance.filter((a) => new Date(a.workDate).getTime() >= weekAgo && a.totalHours > 0);
  const avgHours = week.length ? week.reduce((s, a) => s + a.totalHours, 0) / week.length : 0;

  const history = data.attendance.filter((a) => {
    if (person !== "all" && String(a.employeeId) !== person) return false;
    if (query && !`${a.employeeName} ${a.status} ${a.notes || ""} ${fmtDate(a.workDate)}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const exportCsv = () => {
    const ok = downloadCsv(
      `bluevolt-attendance-${dayKey(new Date())}.csv`,
      history.map((a) => ({ Employee: a.employeeName, Date: fmtDate(a.workDate), In: fmtTime(a.loginAt), Out: a.logoutAt ? fmtTime(a.logoutAt) : "", Hours: a.totalHours.toFixed(2), Status: a.status, Notes: a.notes || "" })),
    );
    if (!ok) toast.error("Nothing to export.");
  };

  const edit = editing === "new" ? null : editing;
  const employeeOptions = active.map((u) => ({ value: String(u.id), label: u.name }));

  const rowMenu = (entry: Entry) =>
    canEdit && (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Actions">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setEditing(entry)}>
            <Pencil className="mr-2 h-4 w-4" /> Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setDeleting(entry)} className="text-destructive focus:text-destructive">
            <Trash2 className="mr-2 h-4 w-4" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance"
        subtitle={`${fmtDate(new Date())} · people clock in and out from the switch at the top of every page.`}
        actions={
          <>
            <Button variant="outline" onClick={exportCsv}>
              <Download /> Export
            </Button>
            {canEdit && (
              <Button onClick={() => { setPrefillEmployee(""); setEditing("new"); }}>
                <Plus /> Add record
              </Button>
            )}
          </>
        }
      />

      <StatStrip
        items={[
          { label: "In today", value: `${inToday}/${active.length}` },
          { label: "Working now", value: workingNow },
          { label: "Not in yet", value: Math.max(active.length - inToday, 0) },
          { label: "Avg day (7 days)", value: `${avgHours.toFixed(1)}h` },
        ]}
      />

      <Segmented value={view} onChange={setView} options={[{ value: "today", label: "Today" }, { value: "history", label: `History (${data.attendance.length})` }]} />

      {view === "today" ? (
        <Card>
          <CardContent className="pt-6">
            <div className="rounded-md border">
              <div className="no-scrollbar overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Shift</TableHead>
                      <TableHead>In</TableHead>
                      <TableHead>Out</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {active.length === 0 ? (
                      <EmptyRow colSpan={7}>No active employees.</EmptyRow>
                    ) : (
                      active.map((u) => {
                        const entry = todayFor(u.id);
                        return (
                          <TableRow key={u.id} className="hover:bg-muted/70">
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar className="h-9 w-9">
                                  <AvatarFallback className="bg-indigo-500 text-xs font-semibold text-white">{getInitials(u.name)}</AvatarFallback>
                                </Avatar>
                                <div className="min-w-0">
                                  <div className="truncate font-medium">{u.name}</div>
                                  <div className="truncate text-sm text-muted-foreground">{u.title}</div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{u.workStartTime}–{u.workEndTime}</TableCell>
                            <TableCell className="text-sm tabular-nums">{entry ? fmtTime(entry.loginAt) : "—"}</TableCell>
                            <TableCell className="text-sm tabular-nums">{entry ? (entry.logoutAt ? fmtTime(entry.logoutAt) : "—") : "—"}</TableCell>
                            <TableCell className="text-sm tabular-nums">{entry && entry.totalHours > 0 ? `${entry.totalHours.toFixed(1)}h` : "—"}</TableCell>
                            <TableCell>
                              {!entry ? (
                                <StatusBadge tone="gray">Not in</StatusBadge>
                              ) : entry.loginAt && !entry.logoutAt ? (
                                <StatusBadge tone="green">Working</StatusBadge>
                              ) : (
                                <StatusBadge status={entry.status} />
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              {entry
                                ? rowMenu(entry)
                                : canEdit && (
                                    <Button variant="outline" size="sm" onClick={() => { setPrefillEmployee(String(u.id)); setEditing("new"); }}>
                                      Mark
                                    </Button>
                                  )}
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
      ) : (
        <Card>
          <CardHeader className="pb-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1 md:max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Search name, status, date" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
              </div>
              <Select value={person} onValueChange={setPerson}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Everyone</SelectItem>
                  {data.users.map((u) => (
                    <SelectItem key={u.id} value={String(u.id)}>{u.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <div className="no-scrollbar overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>In</TableHead>
                      <TableHead>Out</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.length === 0 ? (
                      <EmptyRow colSpan={8}>No attendance records.</EmptyRow>
                    ) : (
                      history.map((a) => (
                        <TableRow key={a.id} className="hover:bg-muted/70">
                          <TableCell className="font-medium">{a.employeeName}</TableCell>
                          <TableCell className="whitespace-nowrap text-sm">{fmtDate(a.workDate)}</TableCell>
                          <TableCell className="text-sm tabular-nums">{fmtTime(a.loginAt)}</TableCell>
                          <TableCell className="text-sm tabular-nums">{a.logoutAt ? fmtTime(a.logoutAt) : a.loginAt ? "Working" : "—"}</TableCell>
                          <TableCell className="text-sm tabular-nums">{a.totalHours.toFixed(1)}h</TableCell>
                          <TableCell>
                            <StatusBadge status={a.status} />
                          </TableCell>
                          <TableCell className="max-w-[16rem] truncate text-sm text-muted-foreground">{a.notes || "—"}</TableCell>
                          <TableCell className="text-right">{rowMenu(a)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">Showing {history.length} of {data.attendance.length} records</p>
          </CardContent>
        </Card>
      )}

      <FormDialog
        key={edit ? `att-${edit.id}` : `att-new-${prefillEmployee}`}
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        title={edit ? `Edit ${edit.employeeName}'s day` : "Add attendance"}
        submitLabel="Save record"
        success="Attendance saved."
        wide
        onSubmit={(v) =>
          saveAttendance({
            id: edit ? String(edit.id) : undefined,
            employeeId: v.employeeId,
            workDate: v.workDate,
            loginAt: istToIso(v.loginAt),
            logoutAt: istToIso(v.logoutAt),
            status: v.status,
            notes: v.notes,
          })
        }
      >
        <SelectField label="Employee" name="employeeId" options={employeeOptions} defaultValue={edit ? String(edit.employeeId) : prefillEmployee || employeeOptions[0]?.value} required />
        <TextField label="Date" name="workDate" type="date" defaultValue={inputDate(edit?.workDate ?? new Date())} required />
        <TextField label="Clock in" name="loginAt" type="datetime-local" defaultValue={inputDateTime(edit?.loginAt)} />
        <TextField label="Clock out" name="logoutAt" type="datetime-local" defaultValue={inputDateTime(edit?.logoutAt)} />
        <SelectField label="Status" name="status" options={STATUSES} defaultValue={edit?.status || "Present"} />
        <div className="hidden sm:block" />
        <TextAreaField label="Notes" name="notes" defaultValue={edit?.notes || ""} />
      </FormDialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this record?"
        description={deleting ? `${deleting.employeeName}, ${fmtDate(deleting.workDate)}.` : ""}
        confirmText="Delete record"
        success="Record deleted."
        onConfirm={() => deleteEmployeeEntity({ entityType: "attendance", id: String(deleting!.id) })}
      />
    </div>
  );
}
