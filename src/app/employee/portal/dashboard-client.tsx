"use client";

// Dashboard. The owner gets Jarvis (briefing + assistant). Everyone else
// gets "My day": what's on their plate today, in the Schools24 layout.

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, CalendarOff, CheckCircle2, ClipboardList, Megaphone, Video } from "lucide-react";
import JarvisTab from "@/components/portal/JarvisTab";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fmtShortDate, fmtTime, isToday, timeAgo, toDate } from "@/components/portal-ui/format";
import { BASE, LEGACY_TAB_ROUTES } from "@/components/portal-ui/nav";
import { usePortal } from "@/components/portal-ui/portal-context";
import { PageHeader, QuietState, StatStrip, StatusBadge } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";
import { LeaveDialog } from "./leave/leave-client";
import { TaskSheet } from "./tasks/tasks-client";

type Task = PortalData["tasks"][number];

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

const overdue = (t: Task) => t.status !== "Done" && !!t.dueAt && (toDate(t.dueAt)?.getTime() ?? Infinity) < Date.now();

export default function DashboardClient({ data }: { data: PortalData }) {
  const router = useRouter();
  if (data.adsAccess) return <JarvisTab onOpenTab={(tab) => router.push(LEGACY_TAB_ROUTES[tab] || BASE)} />;
  return <MyDay data={data} />;
}

function MyDay({ data }: { data: PortalData }) {
  const router = useRouter();
  const { shell } = usePortal();
  const [opened, setOpened] = useState<Task | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const meId = Number(data.session.userId);
  const firstName = data.session.name.split(" ")[0];
  const manager = data.capabilities.canUseSuperiorDashboard || data.capabilities.canManage;

  const myTasks = data.tasks
    .filter((t) => t.status !== "Done" && (t.assignedTo === meId || !t.assignedTo))
    .sort((a, b) => (toDate(a.dueAt)?.getTime() ?? Infinity) - (toDate(b.dueAt)?.getTime() ?? Infinity));
  const late = myTasks.filter(overdue);
  const now = Date.now();
  const meetings = data.meetings.filter((m) => (toDate(m.endsAt)?.getTime() ?? 0) > now).slice(0, 5);
  const todaysMeetings = meetings.filter((m) => isToday(m.startsAt));
  const myLeave = data.leaveRequests.filter((l) => l.employeeId === meId);
  const pendingLeave = myLeave.filter((l) => l.status === "Pending").length;
  const unread = shell.notifications.filter((n) => !n.readAt).length;

  // Team view for managers.
  const active = data.users.filter((u) => u.status === "Active");
  const awayToday = data.leaveRequests.filter((l) => l.status === "Approved" && (toDate(l.startsAt)?.getTime() ?? 0) <= now && (toDate(l.endsAt)?.getTime() ?? 0) + 86400000 > now);
  const inToday = new Set(data.attendance.filter((a) => isToday(a.workDate)).map((a) => a.employeeId));
  const pendingApprovals =
    data.leaveRequests.filter((l) => l.status === "Pending").length +
    data.expenses.filter((e) => e.status === "Pending").length +
    data.crmSheets.filter((s) => s.status === "Pending").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        subtitle={new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" }).format(new Date())}
        actions={
          <Button variant="outline" onClick={() => setLeaveOpen(true)}>
            <CalendarOff /> Request leave
          </Button>
        }
      />

      <StatStrip
        items={
          manager
            ? [
                { label: "In today", value: `${inToday.size}/${active.length}` },
                { label: "Away today", value: awayToday.length },
                { label: "Waiting for you", value: pendingApprovals, hint: pendingApprovals ? "Open approvals" : undefined, onClick: pendingApprovals ? () => router.push(`${BASE}/approvals`) : undefined },
                { label: "My open tasks", value: myTasks.length, hint: late.length ? `${late.length} overdue` : undefined },
              ]
            : [
                { label: shell.duty.working ? "On duty since" : "On duty", value: shell.duty.working ? fmtTime(shell.duty.since!) : "No" },
                { label: "My open tasks", value: myTasks.length, hint: late.length ? `${late.length} overdue` : undefined },
                { label: "On today", value: todaysMeetings.length },
                { label: "Unread", value: unread, onClick: unread ? () => router.push(`${BASE}/notifications`) : undefined },
              ]
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardList className="h-4 w-4" /> My tasks
            </CardTitle>
            {data.capabilities.canManageOps && (
              <Button variant="ghost" size="sm" asChild>
                <Link href={`${BASE}/tasks`}>
                  All tasks <ArrowRight />
                </Link>
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-2">
            {myTasks.length === 0 ? (
              <QuietState icon={CheckCircle2}>Nothing on your plate. Nice.</QuietState>
            ) : (
              myTasks.slice(0, 8).map((t) => (
                <button key={t.id} type="button" onClick={() => setOpened(t)} className="flex w-full items-center gap-3 rounded-[12px] border px-3 py-2.5 text-left transition-colors hover:bg-muted/60">
                  <span className={cn("h-2 w-2 shrink-0 rounded-full", overdue(t) ? "bg-red-500" : t.priority === "High" || t.priority === "Urgent" ? "bg-amber-500" : "bg-muted-foreground/40")} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{t.title}</span>
                    <span className={cn("text-xs", overdue(t) ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}>{t.dueAt ? `${overdue(t) ? "Was due" : "Due"} ${fmtShortDate(t.dueAt)}` : "No due date"}</span>
                  </span>
                  <StatusBadge status={t.status} />
                </button>
              ))
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarDays className="h-4 w-4" /> Coming up
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href={`${BASE}/calendar`}>
                  Calendar <ArrowRight />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {meetings.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nothing scheduled.</p>
              ) : (
                meetings.map((m) => (
                  <div key={m.id} className="flex items-center gap-3 rounded-[12px] border px-3 py-2.5">
                    <div className="w-14 shrink-0 text-center">
                      <div className="text-xs text-muted-foreground">{isToday(m.startsAt) ? "Today" : fmtShortDate(m.startsAt)}</div>
                      <div className="text-sm font-semibold tabular-nums">{fmtTime(m.startsAt)}</div>
                    </div>
                    <div className="min-w-0 flex-1 truncate text-sm font-medium">{m.title}</div>
                    {m.meetUrl && (
                      <Button size="sm" variant="outline" asChild>
                        <a href={m.meetUrl} target="_blank" rel="noopener noreferrer">
                          <Video /> Join
                        </a>
                      </Button>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Megaphone className="h-4 w-4" /> Announcements
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href={`${BASE}/announcements`}>
                  All <ArrowRight />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.announcements.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nothing new.</p>
              ) : (
                data.announcements.slice(0, 3).map((a) => (
                  <div key={a.id} className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium">{a.title}</span>
                      {a.priority !== "Normal" && <StatusBadge status={a.priority} />}
                    </div>
                    <p className="line-clamp-2 text-sm text-muted-foreground">{a.body}</p>
                    <p className="text-xs text-muted-foreground">{timeAgo(a.createdAt)}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {myLeave.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">My leave{pendingLeave ? ` · ${pendingLeave} waiting` : ""}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {myLeave.slice(0, 3).map((l) => (
                  <div key={l.id} className="flex items-center justify-between gap-3 text-sm">
                    <span>
                      {l.leaveType} · {fmtShortDate(l.startsAt)} – {fmtShortDate(l.endsAt)}
                    </span>
                    <StatusBadge status={l.status} />
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <TaskSheet task={opened} onClose={() => setOpened(null)} comments={data.comments} />
      <LeaveDialog open={leaveOpen} onOpenChange={setLeaveOpen} />
    </div>
  );
}
