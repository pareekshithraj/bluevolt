"use client";

// My profile, like Schools24's profile page: identity card on the left,
// details, documents and password on the right.

import { useState, type FormEvent } from "react";
import { Download, FileText, IdCard, KeyRound, Loader2, ShieldAlert } from "lucide-react";
import { changeEmployeePassword } from "@/app/actions/employee-portal";
import { getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { documentStatus, fmtDate, fmtShortDate } from "@/components/portal-ui/format";
import { usePortal, useRunAction } from "@/components/portal-ui/portal-context";
import { PageHeader, QuietState, StatusBadge } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";

function to12h(value?: string | null) {
  if (!value) return "—";
  const [h, m] = value.split(":").map(Number);
  if (Number.isNaN(h)) return value;
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}${h >= 12 ? "pm" : "am"}`;
}

export default function ProfileClient({ data }: { data: PortalData }) {
  const { shell, displayRole } = usePortal();
  const { run } = useRunAction();
  const [saving, setSaving] = useState(false);
  const meId = Number(data.session.userId);
  const me = data.users.find((u) => u.id === meId) || null;
  const manager = me?.managerId ? data.users.find((u) => u.id === me.managerId) : null;
  const myLeave = data.leaveRequests.filter((l) => l.employeeId === meId).slice(0, 6);
  const myDocs = data.documents.filter((d) => d.employeeId === meId);
  const myReviews = data.reviews.filter((r) => r.employeeId === meId);

  const changePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setSaving(true);
    const ok = await run(
      () =>
        changeEmployeePassword({
          currentPassword: String(f.get("currentPassword") || ""),
          newPassword: String(f.get("newPassword") || ""),
          confirmPassword: String(f.get("confirmPassword") || ""),
        }),
      { success: "Password changed." },
    );
    setSaving(false);
    if (ok) form.reset();
  };

  const details: [string, string][] = me
    ? [
        ["Email", me.email],
        ["Role", displayRole(me.role)],
        ["Department", me.department || "—"],
        ["Reports to", manager?.name || "—"],
        ["Employment", `${me.employeeType} · ${me.compensationStatus}`],
        ["Working hours", `${to12h(me.workStartTime)} – ${to12h(me.workEndTime)}`],
        ["Joined", fmtDate(me.employmentStart || me.createdAt)],
        ["With BLUEVOLT", me.durationLabel || "—"],
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader title="My profile" subtitle="Your details, ID card, documents and password." />

      {shell.mustChangePassword && (
        <div className="flex items-start gap-3 rounded-[15px] border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">You&apos;re still using the default password.</p>
            <p>Change it below so only you can sign in.</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card>
            <CardContent className="flex flex-col items-center p-6 text-center">
              <Avatar className="h-20 w-20 rounded-[22px]">
                <AvatarFallback className="rounded-[22px] bg-gradient-to-br from-blue-500 to-indigo-600 text-2xl font-semibold text-white">{getInitials(data.session.name)}</AvatarFallback>
              </Avatar>
              <h2 className="mt-4 text-lg font-semibold">{data.session.name}</h2>
              <p className="text-sm text-muted-foreground">{me?.title || displayRole(data.session.role)}</p>
              <div className="mt-2">
                <StatusBadge status={me?.status || "Active"} />
              </div>
              {me && (
                <div className="mt-6 grid w-full gap-2">
                  <Button asChild>
                    <a href={`/api/employee/id-card?employeeId=${me.id}&download=1`}>
                      <Download /> Download ID card
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a href={`/api/employee/id-card?employeeId=${me.id}`} target="_blank" rel="noopener noreferrer">
                      <IdCard /> View ID card
                    </a>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <KeyRound className="h-4 w-4" /> Change password
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={changePassword} className="grid gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="currentPassword">Current password</Label>
                  <Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" required />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="newPassword">New password</Label>
                  <Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" minLength={8} required />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="confirmPassword">Confirm new password</Label>
                  <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required />
                </div>
                <Button type="submit" disabled={saving} className="mt-1">
                  {saving && <Loader2 className="animate-spin" />} Update password
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Details</CardTitle>
              <CardDescription>Ask HR to change anything that&apos;s wrong.</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-px overflow-hidden rounded-[12px] border bg-border text-sm sm:grid-cols-2">
                {details.map(([label, value]) => (
                  <div key={label} className="bg-card px-4 py-3">
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="mt-0.5 truncate font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">My documents</CardTitle>
              <CardDescription>Letters released to you.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {myDocs.length === 0 ? (
                <QuietState icon={FileText}>No documents yet.</QuietState>
              ) : (
                myDocs.map((d) => (
                  <a key={d.id} href={d.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-[12px] border px-3 py-2.5 hover:bg-muted/60">
                    <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-muted text-foreground/70">
                      <FileText className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{d.title}</span>
                      <span className="text-xs text-muted-foreground">{d.documentType} · {fmtDate(d.createdAt)}</span>
                    </span>
                    <StatusBadge status={documentStatus(d.notes)} />
                  </a>
                ))
              )}
            </CardContent>
          </Card>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">My leave</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {myLeave.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No leave taken yet.</p>
                ) : (
                  myLeave.map((l) => (
                    <div key={l.id} className="flex items-center justify-between gap-3 rounded-[12px] border px-3 py-2.5 text-sm">
                      <span>
                        <span className="font-medium">{l.leaveType}</span>
                        <span className="text-muted-foreground"> · {fmtShortDate(l.startsAt)} – {fmtShortDate(l.endsAt)}</span>
                      </span>
                      <StatusBadge status={l.status} />
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">My reviews</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {myReviews.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No reviews yet.</p>
                ) : (
                  myReviews.map((r) => (
                    <div key={r.id} className="flex items-center justify-between gap-3 rounded-[12px] border px-3 py-2.5 text-sm">
                      <span className="font-medium">{r.reviewPeriod}</span>
                      <span className="tabular-nums">{r.score ? `${r.score}/10` : "—"}</span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
