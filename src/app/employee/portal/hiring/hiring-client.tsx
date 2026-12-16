"use client";

// Hiring, laid out like Schools24's Admissions: stage strip as the filter,
// one table, stage changed inline, and an "Appoint" step that turns an
// accepted applicant into an employee.

import { useState } from "react";
import { Copy, ExternalLink, MoreHorizontal, Pencil, Plus, Search, Trash2, UserPlus, Video, X } from "lucide-react";
import { toast } from "sonner";
import { appointApplicantAsEmployee, deleteEmployeeEntity, saveApplicant, updateEmployeeRecordStatus } from "@/app/actions/employee-portal";
import { getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDialog, FormDialog, SelectField, TextAreaField, TextField } from "@/components/portal-ui/forms";
import { downloadCsv, fmtDate } from "@/components/portal-ui/format";
import { useRunAction } from "@/components/portal-ui/portal-context";
import { EmptyRow, PageHeader, StatStrip, StatusBadge } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";

type Applicant = PortalData["applicants"][number];
const STAGES = ["New", "Screening", "Interview", "Offer", "Appointed", "Rejected"];
const SOURCES = ["Manual", "Website", "Referral", "LinkedIn", "Naukri", "Instagram", "Walk-in"];

export default function HiringClient({ data }: { data: PortalData }) {
  const { run } = useRunAction();
  const [stage, setStage] = useState("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Applicant | "new" | null>(null);
  const [appointing, setAppointing] = useState<Applicant | null>(null);
  const [deleting, setDeleting] = useState<Applicant | null>(null);

  const applicants = data.applicants;
  const count = (s: string) => applicants.filter((a) => a.stage === s).length;
  const open = applicants.filter((a) => !["Offer", "Appointed", "Rejected"].includes(a.stage)).length;
  const visible = applicants.filter((a) => {
    if (stage === "open" && ["Offer", "Appointed", "Rejected"].includes(a.stage)) return false;
    if (stage !== "all" && stage !== "open" && a.stage !== stage) return false;
    if (!query) return true;
    return `${a.name} ${a.email} ${a.phone || ""} ${a.roleApplied} ${a.notes || ""}`.toLowerCase().includes(query.toLowerCase());
  });

  const applyLink = () => `${window.location.origin}/employee/apply`;
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`BLUEVOLT application link:\n${applyLink()}\n\nFill this form to apply for an employee or internship role.`);
      toast.success("Application link copied. Paste it in WhatsApp.");
    } catch {
      toast.error("Couldn't copy. Open the form and copy its address instead.");
    }
  };

  const setApplicantStage = (a: Applicant, next: string) =>
    run(() => updateEmployeeRecordStatus({ entityType: "applicant", id: String(a.id), status: next }), { success: `${a.name} moved to ${next}.` });

  const exportCsv = () => {
    const ok = downloadCsv(
      "bluevolt-applicants.csv",
      visible.map((a) => ({ Name: a.name, Email: a.email, Phone: a.phone || "", Role: a.roleApplied, Stage: a.stage, Source: a.source, Applied: fmtDate(a.createdAt), Notes: a.notes || "" })),
    );
    if (!ok) toast.error("Nothing to export.");
  };

  const edit = editing === "new" ? null : editing;
  const departmentOptions = [{ value: "", label: "No department" }, ...data.departments.map((d) => ({ value: String(d.id), label: d.name }))];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hiring"
        subtitle={`${open} open ${open === 1 ? "application" : "applications"}. Share the form, move people through stages, then appoint.`}
        actions={
          <>
            <Button variant="outline" onClick={copyLink}>
              <Copy /> Copy apply link
            </Button>
            <Button variant="outline" asChild>
              <a href="/employee/apply" target="_blank" rel="noopener noreferrer">
                <ExternalLink /> Open form
              </a>
            </Button>
            <Button onClick={() => setEditing("new")}>
              <Plus /> Add applicant
            </Button>
          </>
        }
      />

      <StatStrip
        items={[
          { label: "Open", value: open, onClick: () => setStage("open"), active: stage === "open" },
          ...["New", "Interview", "Offer", "Appointed", "Rejected"].map((s) => ({ label: s, value: count(s), onClick: () => setStage(s), active: stage === s })),
        ]}
      />

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1 md:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search name, email, role" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
            </div>
            <div className="flex flex-wrap gap-2 md:ml-auto">
              <Button variant={stage === "all" ? "secondary" : "ghost"} size="sm" onClick={() => setStage("all")}>
                Show all ({applicants.length})
              </Button>
              <Button variant="outline" size="sm" onClick={exportCsv}>
                Export CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <div className="no-scrollbar overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Applied</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.length === 0 ? (
                    <EmptyRow colSpan={6}>{applicants.length ? "No applicants match." : "No applicants yet. Share the apply link to start receiving them."}</EmptyRow>
                  ) : (
                    visible.map((a) => (
                      <TableRow key={a.id} className="hover:bg-muted/70">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                              <AvatarFallback className="bg-indigo-500 text-xs font-semibold text-white">{getInitials(a.name)}</AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <div className="truncate font-medium">{a.name}</div>
                              <div className="truncate text-sm text-muted-foreground">
                                {a.email}
                                {a.phone ? ` · ${a.phone}` : ""}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{a.roleApplied}</TableCell>
                        <TableCell>
                          {a.stage === "Appointed" ? (
                            <StatusBadge status="Appointed" />
                          ) : (
                            <Select value={a.stage} onValueChange={(v) => setApplicantStage(a, v)}>
                              <SelectTrigger className="h-8 w-[132px] text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {STAGES.filter((s) => s !== "Appointed").map((s) => (
                                  <SelectItem key={s} value={s}>{s}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{a.source}</TableCell>
                        <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{fmtDate(a.createdAt)}</TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center gap-1">
                            {a.stage === "Offer" && (
                              <Button size="sm" onClick={() => setAppointing(a)}>
                                <UserPlus /> Appoint
                              </Button>
                            )}
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Actions for ${a.name}`}>
                                  <MoreHorizontal />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuItem onClick={() => setEditing(a)}>
                                  <Pencil className="mr-2 h-4 w-4" /> Edit
                                </DropdownMenuItem>
                                {a.meetUrl && (
                                  <DropdownMenuItem asChild>
                                    <a href={a.meetUrl} target="_blank" rel="noopener noreferrer">
                                      <Video className="mr-2 h-4 w-4" /> Join interview
                                    </a>
                                  </DropdownMenuItem>
                                )}
                                {a.stage !== "Appointed" && a.stage !== "Offer" && (
                                  <DropdownMenuItem onClick={() => setApplicantStage(a, "Offer")}>
                                    <UserPlus className="mr-2 h-4 w-4" /> Make offer
                                  </DropdownMenuItem>
                                )}
                                {a.stage !== "Rejected" && a.stage !== "Appointed" && (
                                  <DropdownMenuItem onClick={() => setApplicantStage(a, "Rejected")}>
                                    <X className="mr-2 h-4 w-4" /> Reject
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => setDeleting(a)} className="text-destructive focus:text-destructive">
                                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Showing {visible.length} of {applicants.length} applicants
          </p>
        </CardContent>
      </Card>

      <FormDialog
        key={edit ? `a-${edit.id}` : "a-new"}
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        title={edit ? `Edit ${edit.name}` : "Add applicant"}
        submitLabel={edit ? "Save changes" : "Add applicant"}
        success={edit ? "Applicant updated." : "Applicant added."}
        wide
        onSubmit={(v) =>
          saveApplicant({
            id: edit ? String(edit.id) : undefined,
            name: v.name,
            email: v.email,
            phone: v.phone,
            roleApplied: v.roleApplied,
            stage: v.stage,
            source: v.source,
            meetUrl: v.meetUrl,
            notes: v.notes,
          })
        }
      >
        <TextField label="Full name" name="name" defaultValue={edit?.name} required />
        <TextField label="Email" name="email" type="email" defaultValue={edit?.email} required />
        <TextField label="Phone" name="phone" defaultValue={edit?.phone || ""} />
        <TextField label="Role applied for" name="roleApplied" defaultValue={edit?.roleApplied} required />
        <SelectField label="Stage" name="stage" options={STAGES.filter((s) => s !== "Appointed")} defaultValue={edit?.stage === "Appointed" ? "Offer" : edit?.stage || "New"} />
        <SelectField label="Source" name="source" options={Array.from(new Set([...SOURCES, edit?.source || "Manual"]))} defaultValue={edit?.source || "Manual"} />
        <TextField label="Interview link" name="meetUrl" type="url" placeholder="https://meet.google.com/…" defaultValue={edit?.meetUrl || ""} wide />
        <TextAreaField label="Notes" name="notes" defaultValue={edit?.notes || ""} />
      </FormDialog>

      <FormDialog
        key={appointing ? `ap-${appointing.id}` : "ap"}
        open={appointing !== null}
        onOpenChange={(o) => !o && setAppointing(null)}
        title={`Appoint ${appointing?.name ?? ""}`}
        description="Creates their employee account with the default password. They should change it after their first sign-in."
        submitLabel="Appoint as employee"
        success="Appointed. They're now on the Employees page."
        wide
        onSubmit={(v) =>
          appointApplicantAsEmployee({
            applicantId: String(appointing!.id),
            title: v.title,
            departmentId: v.departmentId,
            workStartTime: v.workStartTime,
            workEndTime: v.workEndTime,
          })
        }
      >
        <TextField label="Job title" name="title" defaultValue={appointing?.roleApplied || "Team Member"} required />
        <SelectField label="Department" name="departmentId" options={departmentOptions} defaultValue="" />
        <TextField label="Work starts" name="workStartTime" type="time" defaultValue="09:00" required />
        <TextField label="Work ends" name="workEndTime" type="time" defaultValue="18:00" required />
      </FormDialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.name}?`}
        description="Their application is removed for good."
        confirmText="Delete applicant"
        success="Applicant deleted."
        onConfirm={() => deleteEmployeeEntity({ entityType: "applicant", id: String(deleting!.id) })}
      />
    </div>
  );
}
