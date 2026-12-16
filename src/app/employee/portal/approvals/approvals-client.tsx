"use client";

// One approvals inbox instead of five separate cards: every request that is
// waiting on a decision, in one table, filtered by the stats strip.

import { useState } from "react";
import { Check, ExternalLink, Inbox, Search, X } from "lucide-react";
import {
  approveCrmSheet,
  approveEmployeeDocument,
  rejectEmployeeDocument,
  updateEmployeeRecordStatus,
} from "@/app/actions/employee-portal";
import { getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cleanDocumentNotes, documentApproved, documentPending, fmtDate, fmtInr, timeAgo } from "@/components/portal-ui/format";
import { useRunAction } from "@/components/portal-ui/portal-context";
import { PageHeader, QuietState, StatStrip, StatusBadge } from "@/components/portal-ui/scaffold";
import type { ActionResult, PortalData } from "@/components/portal-ui/types";

type Kind = "leave" | "expense" | "document" | "crm" | "hiring";
type Filter = "all" | Kind;

type Request = {
  key: string;
  kind: Kind;
  who: string;
  title: string;
  detail: string;
  submitted: Date | string;
  link?: string | null;
  approveLabel: string;
  approve: () => Promise<ActionResult>;
  reject: () => Promise<ActionResult>;
};

const KIND_LABEL: Record<Kind, string> = {
  leave: "Leave",
  expense: "Expense",
  document: "Document",
  crm: "CRM sheet",
  hiring: "Applicant",
};

export default function ApprovalsClient({ data }: { data: PortalData }) {
  const { run, pending } = useRunAction();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState("");
  const caps = data.capabilities;

  const requests: Request[] = [
    ...data.leaveRequests
      .filter((l) => l.status === "Pending")
      .map((l): Request => ({
        key: `leave-${l.id}`,
        kind: "leave",
        who: l.employeeName,
        title: `${l.leaveType} leave`,
        detail: `${fmtDate(l.startsAt)} – ${fmtDate(l.endsAt)}${l.reason ? ` · ${l.reason}` : ""}`,
        submitted: l.createdAt,
        approveLabel: "Approve",
        approve: () => updateEmployeeRecordStatus({ entityType: "leave", id: String(l.id), status: "Approved" }),
        reject: () => updateEmployeeRecordStatus({ entityType: "leave", id: String(l.id), status: "Rejected" }),
      })),
    ...data.expenses
      .filter((e) => e.status === "Pending")
      .map((e): Request => ({
        key: `expense-${e.id}`,
        kind: "expense",
        who: e.employeeName,
        title: `${e.category} · ${fmtInr(e.amount)}`,
        detail: `${fmtDate(e.claimDate)}${e.notes ? ` · ${e.notes}` : ""}`,
        submitted: e.createdAt,
        link: e.receiptUrl,
        approveLabel: "Approve",
        approve: () => updateEmployeeRecordStatus({ entityType: "expense", id: String(e.id), status: "Approved" }),
        reject: () => updateEmployeeRecordStatus({ entityType: "expense", id: String(e.id), status: "Rejected" }),
      })),
    ...data.documents
      .filter((d) => documentPending(d.notes) && !documentApproved(d.notes))
      .map((d): Request => ({
        key: `document-${d.id}`,
        kind: "document",
        who: d.employeeName || "Company",
        title: d.title,
        detail: `${d.documentType}${cleanDocumentNotes(d.notes) ? ` · ${cleanDocumentNotes(d.notes)}` : ""}`,
        submitted: d.createdAt,
        link: d.url,
        approveLabel: "Sign & approve",
        approve: () => approveEmployeeDocument({ id: String(d.id) }),
        reject: () => rejectEmployeeDocument({ id: String(d.id) }),
      })),
    ...data.crmSheets
      .filter((s) => s.status === "Pending")
      .map((s): Request => ({
        key: `crm-${s.id}`,
        kind: "crm",
        who: s.requestedByName || "Unknown",
        title: s.title,
        detail: `${s.rows.length} rows${s.sourceName ? ` · ${s.sourceName}` : ""}`,
        submitted: s.createdAt,
        link: `/employee/portal/crm/${s.id}`,
        approveLabel: "Approve",
        approve: () => approveCrmSheet({ id: String(s.id), status: "Approved" }),
        reject: () => approveCrmSheet({ id: String(s.id), status: "Rejected" }),
      })),
    ...(caps.canManageApplicants ? data.applicants : [])
      .filter((a) => !["Offer", "Appointed", "Rejected"].includes(a.stage))
      .map((a): Request => ({
        key: `hiring-${a.id}`,
        kind: "hiring",
        who: a.name,
        title: a.roleApplied,
        detail: `${a.stage} · ${a.email}${a.phone ? ` · ${a.phone}` : ""}`,
        submitted: a.createdAt,
        link: "/employee/portal/hiring",
        approveLabel: "Make offer",
        approve: () => updateEmployeeRecordStatus({ entityType: "applicant", id: String(a.id), status: "Offer" }),
        reject: () => updateEmployeeRecordStatus({ entityType: "applicant", id: String(a.id), status: "Rejected" }),
      })),
  ].sort((a, b) => new Date(a.submitted).getTime() - new Date(b.submitted).getTime());

  const count = (kind: Kind) => requests.filter((r) => r.kind === kind).length;
  const visible = requests.filter((r) => {
    if (filter !== "all" && r.kind !== filter) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return [r.who, r.title, r.detail].some((v) => v.toLowerCase().includes(q));
  });

  const decide = async (request: Request, approve: boolean) => {
    setBusy(`${request.key}-${approve ? "a" : "r"}`);
    await run(approve ? request.approve : request.reject, {
      success: approve ? `${KIND_LABEL[request.kind]} approved.` : `${KIND_LABEL[request.kind]} rejected.`,
    });
    setBusy("");
  };

  const strip: { kind: Kind; label: string }[] = [
    { kind: "leave", label: "Leave" },
    { kind: "expense", label: "Expenses" },
    { kind: "document", label: "Documents" },
    { kind: "crm", label: "CRM sheets" },
    ...(caps.canManageApplicants ? [{ kind: "hiring" as Kind, label: "Applicants" }] : []),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Approvals"
        subtitle={requests.length ? `${requests.length} ${requests.length === 1 ? "request is" : "requests are"} waiting on a decision, oldest first.` : "Nothing is waiting on you."}
      />

      <StatStrip
        items={[
          { label: "All requests", value: requests.length, onClick: () => setFilter("all"), active: filter === "all" },
          ...strip.map((s) => ({ label: s.label, value: count(s.kind), onClick: () => setFilter(s.kind), active: filter === s.kind })),
        ]}
      />

      <Card>
        <CardHeader className="pb-4">
          <div className="relative md:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search requests" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
          </div>
        </CardHeader>
        <CardContent>
          {visible.length === 0 ? (
            <QuietState icon={Inbox}>{requests.length ? "No requests match this filter." : "You're all caught up. New requests from the team will show up here."}</QuietState>
          ) : (
            <div className="rounded-md border">
              <div className="no-scrollbar overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>From</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Request</TableHead>
                      <TableHead>Waiting</TableHead>
                      <TableHead className="text-right">Decision</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visible.map((r) => (
                      <TableRow key={r.key} className="hover:bg-muted/70">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                              <AvatarFallback className="bg-indigo-500 text-xs font-semibold text-white">{getInitials(r.who)}</AvatarFallback>
                            </Avatar>
                            <span className="whitespace-nowrap font-medium">{r.who}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge tone={r.kind === "expense" ? "amber" : r.kind === "document" ? "blue" : "gray"}>{KIND_LABEL[r.kind]}</StatusBadge>
                        </TableCell>
                        <TableCell className="max-w-[28rem]">
                          <div className="flex items-center gap-1.5 font-medium">
                            <span className="truncate">{r.title}</span>
                            {r.link && (
                              <a href={r.link} target={r.link.startsWith("/") ? undefined : "_blank"} rel="noopener noreferrer" className="shrink-0 text-muted-foreground hover:text-foreground" aria-label="Open">
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                          <div className="truncate text-sm text-muted-foreground">{r.detail}</div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{timeAgo(r.submitted)}</TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex gap-2">
                            <Button size="sm" variant="outline" disabled={pending || busy !== ""} onClick={() => decide(r, false)}>
                              <X /> Reject
                            </Button>
                            <Button size="sm" disabled={pending || busy !== ""} onClick={() => decide(r, true)}>
                              <Check /> {r.approveLabel}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
