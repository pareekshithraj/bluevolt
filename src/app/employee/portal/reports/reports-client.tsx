"use client";

// Reports: a summary strip, then every export in one table.

import { Download, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { dayKey, downloadCsv, fmtDate, fmtInr, fmtTime } from "@/components/portal-ui/format";
import { usePortal } from "@/components/portal-ui/portal-context";
import { PageHeader, StatStrip } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";

type Report = { title: string; hint: string; count: number; file: string; rows: () => Record<string, string | number>[] };

export default function ReportsClient({ data }: { data: PortalData }) {
  const { displayRole } = usePortal();
  const month = dayKey(new Date()).slice(0, 7);
  const thisMonth = (d: Date | string) => dayKey(d).slice(0, 7) === month;

  const active = data.users.filter((u) => u.status === "Active");
  const monthAttendance = data.attendance.filter((a) => thisMonth(a.workDate));
  const monthHours = monthAttendance.reduce((t, a) => t + a.totalHours, 0);
  const monthExpenses = data.expenses.filter((e) => thisMonth(e.claimDate) && e.status !== "Rejected").reduce((t, e) => t + e.amount, 0);
  const latestPeriod = data.payrollInputs[0]?.payPeriod;
  const payroll = data.payrollInputs.filter((p) => p.payPeriod === latestPeriod).reduce((t, p) => t + p.amount + p.bonus - p.deductions, 0);

  const reports: Report[] = [
    {
      title: "Employees",
      hint: "Roster with roles, departments, type and pay status",
      count: data.users.length,
      file: "bluevolt-employees.csv",
      rows: () => data.users.map((u) => ({ Name: u.name, Email: u.email, Role: displayRole(u.role), Department: u.department, Title: u.title, Type: u.employeeType, Pay: u.compensationStatus, Status: u.status, Joined: fmtDate(u.employmentStart || u.createdAt) })),
    },
    {
      title: "Attendance",
      hint: "Clock-in, clock-out and hours per day",
      count: data.attendance.length,
      file: "bluevolt-attendance.csv",
      rows: () => data.attendance.map((a) => ({ Employee: a.employeeName, Date: fmtDate(a.workDate), In: fmtTime(a.loginAt), Out: a.logoutAt ? fmtTime(a.logoutAt) : "", Hours: a.totalHours.toFixed(2), Status: a.status })),
    },
    {
      title: "Leave",
      hint: "Every leave request and its decision",
      count: data.leaveRequests.length,
      file: "bluevolt-leave.csv",
      rows: () => data.leaveRequests.map((l) => ({ Employee: l.employeeName, Type: l.leaveType, From: fmtDate(l.startsAt), To: fmtDate(l.endsAt), Status: l.status, Reason: l.reason || "" })),
    },
    {
      title: "Payroll",
      hint: "Pay records per period with net pay",
      count: data.payrollInputs.length,
      file: "bluevolt-payroll.csv",
      rows: () => data.payrollInputs.map((p) => ({ Employee: p.employeeName, Period: p.payPeriod, Type: p.payType, Base: p.amount, Bonus: p.bonus, Deductions: p.deductions, Net: p.amount + p.bonus - p.deductions, Status: p.status })),
    },
    {
      title: "Expenses",
      hint: "Claims, amounts, receipts and status",
      count: data.expenses.length,
      file: "bluevolt-expenses.csv",
      rows: () => data.expenses.map((e) => ({ Employee: e.employeeName, Category: e.category, Amount: e.amount, Date: fmtDate(e.claimDate), Status: e.status, Receipt: e.receiptUrl || "" })),
    },
    {
      title: "Applicants",
      hint: "Applications and where each one stands",
      count: data.applicants.length,
      file: "bluevolt-applicants.csv",
      rows: () => data.applicants.map((a) => ({ Name: a.name, Email: a.email, Phone: a.phone || "", Role: a.roleApplied, Stage: a.stage, Source: a.source, Applied: fmtDate(a.createdAt) })),
    },
    {
      title: "Tasks",
      hint: "Tasks, owners, due dates and status",
      count: data.tasks.length,
      file: "bluevolt-tasks.csv",
      rows: () => data.tasks.map((t) => ({ Task: t.title, Assignee: t.assignedName || displayRole(t.ownerRole), Priority: t.priority, Status: t.status, Due: t.dueAt ? fmtDate(t.dueAt) : "" })),
    },
    {
      title: "Reviews",
      hint: "Performance scores by period",
      count: data.reviews.length,
      file: "bluevolt-reviews.csv",
      rows: () => data.reviews.map((r) => ({ Employee: r.employeeName, Period: r.reviewPeriod, Score: r.score, Status: r.status })),
    },
  ];

  const download = (r: Report) => {
    if (!downloadCsv(r.file, r.rows())) toast.error(`No ${r.title.toLowerCase()} data to export yet.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="This month at a glance, and CSV exports for everything." />

      <StatStrip
        items={[
          { label: "Active people", value: active.length },
          { label: "Hours logged this month", value: Math.round(monthHours).toLocaleString("en-IN") },
          { label: latestPeriod ? `Payroll, ${latestPeriod}` : "Payroll", value: fmtInr(payroll) },
          { label: "Expenses this month", value: fmtInr(monthExpenses) },
        ]}
      />

      <Card>
        <CardContent className="pt-6">
          <div className="rounded-md border">
            <div className="no-scrollbar overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Report</TableHead>
                    <TableHead>Rows</TableHead>
                    <TableHead className="text-right">Export</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reports.map((r) => (
                    <TableRow key={r.title} className="hover:bg-muted/70">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-muted text-foreground/70">
                            <FileSpreadsheet className="h-4 w-4" />
                          </span>
                          <div>
                            <div className="font-medium">{r.title}</div>
                            <div className="text-sm text-muted-foreground">{r.hint}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm tabular-nums">{r.count}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => download(r)} disabled={r.count === 0}>
                          <Download /> CSV
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
