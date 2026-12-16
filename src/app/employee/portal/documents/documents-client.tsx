"use client";

// Documents: letters and files, each going through sign-off before it is
// released to the employee.

import { useState } from "react";
import { Check, Download, FileText, MoreHorizontal, Plus, Search, Trash2, X } from "lucide-react";
import { approveEmployeeDocument, deleteEmployeeEntity, rejectEmployeeDocument, saveEmployeeDocument } from "@/app/actions/employee-portal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckGroup, ConfirmDialog, FormDialog, SelectField, TextAreaField, TextField, UploadField } from "@/components/portal-ui/forms";
import { cleanDocumentNotes, documentMeta, documentStatus, fmtDate } from "@/components/portal-ui/format";
import { usePortal, useRunAction } from "@/components/portal-ui/portal-context";
import { EmptyRow, PageHeader, StatStrip, StatusBadge, type Tone } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";

type Doc = PortalData["documents"][number];
const TYPES = ["Offer letter", "Joining letter", "Experience letter", "Relieving letter", "ID proof", "Contract", "Policy", "Payslip", "General"];

function statusTone(status: string): Tone {
  if (status === "Released" || status === "Approved" || status === "Signed") return "green";
  if (status === "Rejected") return "red";
  if (status === "Draft") return "gray";
  return "amber";
}

const bucket = (d: Doc) => {
  const s = documentStatus(d.notes);
  if (s === "Rejected") return "rejected";
  if (["Released", "Approved", "Signed"].includes(s) || (d.notes || "").includes("Approval status: Approved")) return "approved";
  return "pending";
};

export default function DocumentsClient({ data }: { data: PortalData }) {
  const { displayRole } = usePortal();
  const { run, pending } = useRunAction();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<Doc | null>(null);
  const caps = data.capabilities;

  const docs = data.documents;
  const count = (b: string) => docs.filter((d) => bucket(d) === b).length;
  const visible = docs.filter((d) => {
    if (filter !== "all" && bucket(d) !== filter) return false;
    if (query && !`${d.title} ${d.employeeName || ""} ${d.documentType}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const roleOptions = (data.roleDefinitions || []).map((r) => ({ value: r.key, label: r.label }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documents"
        subtitle="Letters and files. A signatory approves each one before the employee can see it."
        actions={
          caps.canManageDocuments && (
            <Button onClick={() => setAdding(true)}>
              <Plus /> Add document
            </Button>
          )
        }
      />

      <StatStrip
        items={[
          { label: "All documents", value: docs.length, onClick: () => setFilter("all"), active: filter === "all" },
          { label: "Awaiting sign-off", value: count("pending"), onClick: () => setFilter("pending"), active: filter === "pending" },
          { label: "Approved", value: count("approved"), onClick: () => setFilter("approved"), active: filter === "approved" },
          { label: "Rejected", value: count("rejected"), onClick: () => setFilter("rejected"), active: filter === "rejected" },
        ]}
      />

      <Card>
        <CardHeader className="pb-4">
          <div className="relative md:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search title, person, type" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <div className="no-scrollbar overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document</TableHead>
                    <TableHead>For</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Signed by</TableHead>
                    <TableHead>Added</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.length === 0 ? (
                    <EmptyRow colSpan={7}>No documents here.</EmptyRow>
                  ) : (
                    visible.map((d) => {
                      const status = documentStatus(d.notes);
                      const isPending = bucket(d) === "pending";
                      return (
                        <TableRow key={d.id} className="hover:bg-muted/70">
                          <TableCell className="max-w-[22rem]">
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-muted text-foreground/70">
                                <FileText className="h-4 w-4" />
                              </span>
                              <div className="min-w-0">
                                <a href={d.url} target="_blank" rel="noopener noreferrer" className="block truncate font-medium hover:underline">{d.title}</a>
                                {cleanDocumentNotes(d.notes) && <div className="truncate text-sm text-muted-foreground">{cleanDocumentNotes(d.notes)}</div>}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-sm">{d.employeeName || "Company"}</TableCell>
                          <TableCell className="text-sm">{d.documentType}</TableCell>
                          <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{documentMeta(d.notes, "Approved by") || "—"}</TableCell>
                          <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{fmtDate(d.createdAt)}</TableCell>
                          <TableCell>
                            <StatusBadge tone={statusTone(status)}>{status}</StatusBadge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="inline-flex items-center gap-1">
                              {caps.canSignDocuments && isPending && (
                                <>
                                  <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => rejectEmployeeDocument({ id: String(d.id) }), { success: "Document rejected." })}>
                                    <X /> Reject
                                  </Button>
                                  <Button size="sm" disabled={pending} onClick={() => run(() => approveEmployeeDocument({ id: String(d.id) }), { success: "Signed and approved." })}>
                                    <Check /> Sign
                                  </Button>
                                </>
                              )}
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Actions">
                                    <MoreHorizontal />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-52">
                                  <DropdownMenuItem asChild>
                                    <a href={d.url} target="_blank" rel="noopener noreferrer">
                                      <Download className="mr-2 h-4 w-4" /> Open file
                                    </a>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem disabled className="text-xs">
                                    Visible to {displayRole(d.visibilityRoles)}
                                  </DropdownMenuItem>
                                  {caps.canManageDocuments && (
                                    <>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem onClick={() => setDeleting(d)} className="text-destructive focus:text-destructive">
                                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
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
        open={adding}
        onOpenChange={setAdding}
        title="Add document"
        description="It goes to a signatory for approval first."
        submitLabel="Add document"
        success="Document added and sent for sign-off."
        wide
        onSubmit={(v) =>
          saveEmployeeDocument({
            employeeId: v.employeeId || undefined,
            title: v.title,
            documentType: v.documentType,
            url: v.url,
            fileName: v.fileName || undefined,
            fileSize: v.fileSize || undefined,
            mimeType: v.mimeType || undefined,
            visibilityRoles: v.visibilityRoles || "super_admin,director,authorized_signatory,admin,hr",
            notes: v.notes,
          })
        }
      >
        <TextField label="Title" name="title" required placeholder="e.g. Offer letter – Kiran" />
        <SelectField label="Type" name="documentType" options={TYPES} defaultValue="General" />
        <SelectField label="For employee" name="employeeId" options={[{ value: "", label: "Company document" }, ...data.users.map((u) => ({ value: String(u.id), label: u.name }))]} defaultValue="" wide />
        <UploadField label="File" name="url" withMeta accept=".pdf,image/*,.doc,.docx" />
        <CheckGroup label="Who can see it" name="visibilityRoles" options={roleOptions} defaultValues={["super_admin", "director", "authorized_signatory", "admin", "hr"]} hint="The employee it's for can see it once it's approved." />
        <TextAreaField label="Notes" name="notes" />
      </FormDialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this document?"
        description={deleting?.title || ""}
        confirmText="Delete document"
        success="Document deleted."
        onConfirm={() => deleteEmployeeEntity({ entityType: "document", id: String(deleting!.id) })}
      />
    </div>
  );
}
