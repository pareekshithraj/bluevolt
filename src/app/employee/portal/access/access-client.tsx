"use client";

// Roles & access: what each role can open, plus the audit log of who did what.

import { useState } from "react";
import { History, Lock, MoreHorizontal, Pencil, Plus, Search, ShieldCheck, Trash2 } from "lucide-react";
import { deleteEmployeeRoleDefinition, saveEmployeeRoleDefinition } from "@/app/actions/employee-portal";
import { EMPLOYEE_PORTAL_FEATURES } from "@/lib/employee/roles";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckGroup, ConfirmDialog, FormDialog, SelectField, TextAreaField, TextField } from "@/components/portal-ui/forms";
import { auditLabel, fmtDateTime, timeAgo } from "@/components/portal-ui/format";
import { EmptyRow, PageHeader, Segmented, StatStrip, StatusBadge } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";

type Role = PortalData["roleDefinitions"][number];
const PROTECTED = new Set(["super_admin", "director", "authorized_signatory", "admin", "hr", "sales", "content", "operations", "employee"]);
const FULL_ACCESS = new Set(["super_admin", "director", "authorized_signatory"]);
const TOTAL = EMPLOYEE_PORTAL_FEATURES.length;

const features = (r: Role) => (FULL_ACCESS.has(r.key) ? new Set<string>(EMPLOYEE_PORTAL_FEATURES.map((f) => f.id)) : new Set((r.featureAccess || "").split(",").map((s) => s.trim()).filter(Boolean)));

export default function AccessClient({ data }: { data: PortalData }) {
  const [view, setView] = useState<"roles" | "audit">("roles");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Role | "new" | null>(null);
  const [deleting, setDeleting] = useState<Role | null>(null);

  const roles = data.roleDefinitions || [];
  const peopleIn = (key: string) => data.users.filter((u) => u.role === key).length;
  const events = data.auditEvents.filter((e) => !query || `${e.actorName || ""} ${e.action} ${e.entityType} ${e.entityId || ""}`.toLowerCase().includes(query.toLowerCase()));
  const edit = editing === "new" ? null : editing;
  const locked = edit ? FULL_ACCESS.has(edit.key) : false;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & access"
        subtitle="Each role decides which pages people can open. Changes apply on their next page load."
        actions={
          view === "roles" && (
            <Button onClick={() => setEditing("new")}>
              <Plus /> New role
            </Button>
          )
        }
      />

      <StatStrip
        items={[
          { label: "Roles", value: roles.length },
          { label: "Leadership roles", value: roles.filter((r) => r.dashboardType === "superior").length },
          { label: "People", value: data.users.length },
          { label: "Actions logged", value: data.auditEvents.length, hint: "last 180 days" },
        ]}
      />

      <Segmented value={view} onChange={setView} options={[{ value: "roles", label: "Roles" }, { value: "audit", label: "Audit log" }]} />

      {view === "roles" ? (
        <Card>
          <CardContent className="pt-6">
            <div className="rounded-md border">
              <div className="no-scrollbar overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Role</TableHead>
                      <TableHead>Dashboard</TableHead>
                      <TableHead>Access</TableHead>
                      <TableHead>People</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {roles.map((r) => {
                      const count = features(r).size;
                      return (
                        <TableRow key={r.key} className="hover:bg-muted/70">
                          <TableCell className="max-w-[24rem]">
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-muted text-foreground/70">
                                {PROTECTED.has(r.key) ? <Lock className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                              </span>
                              <div className="min-w-0">
                                <div className="font-medium">{r.label}</div>
                                {r.description && <div className="truncate text-sm text-muted-foreground">{r.description}</div>}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">{r.dashboardType === "superior" ? "Leadership" : "Workspace"}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
                                <div className="h-full rounded-full bg-primary" style={{ width: `${(count / TOTAL) * 100}%` }} />
                              </div>
                              <span className="text-sm tabular-nums text-muted-foreground">{count}/{TOTAL}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm tabular-nums">{peopleIn(r.key)}</TableCell>
                          <TableCell>
                            <StatusBadge status={r.status} />
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Actions for ${r.label}`}>
                                  <MoreHorizontal />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setEditing(r)}>
                                  <Pencil className="mr-2 h-4 w-4" /> Edit access
                                </DropdownMenuItem>
                                {!PROTECTED.has(r.key) && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => setDeleting(r)} className="text-destructive focus:text-destructive">
                                      <Trash2 className="mr-2 h-4 w-4" /> Delete role
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="pb-4">
            <div className="relative md:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search person or action" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <div className="no-scrollbar overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>When</TableHead>
                      <TableHead>Who</TableHead>
                      <TableHead>What</TableHead>
                      <TableHead>Record</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {events.length === 0 ? (
                      <EmptyRow colSpan={4}>
                        <span className="inline-flex items-center gap-2">
                          <History className="h-4 w-4" /> No activity logged.
                        </span>
                      </EmptyRow>
                    ) : (
                      events.slice(0, 200).map((e) => (
                        <TableRow key={e.id} className="hover:bg-muted/70">
                          <TableCell className="whitespace-nowrap text-sm text-muted-foreground" title={fmtDateTime(e.createdAt)}>{timeAgo(e.createdAt)}</TableCell>
                          <TableCell className="whitespace-nowrap text-sm font-medium">{e.actorName || "System"}</TableCell>
                          <TableCell className="text-sm">{auditLabel(e.action)}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {e.entityType}
                            {e.entityId ? ` #${e.entityId}` : ""}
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
      )}

      <FormDialog
        key={edit ? `role-${edit.key}` : "role-new"}
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        title={edit ? `Edit ${edit.label}` : "New role"}
        description={locked ? "This role always has full access. You can change its description." : "Tick the pages people in this role can open."}
        submitLabel="Save role"
        success="Role saved."
        wide
        onSubmit={(v) =>
          saveEmployeeRoleDefinition({
            key: edit?.key,
            label: v.label,
            description: v.description,
            permissions: edit?.permissions,
            featureAccess: locked ? edit!.featureAccess : v.featureAccess || "",
            dashboardType: v.dashboardType || edit?.dashboardType,
            status: v.status || edit?.status,
          })
        }
      >
        <TextField label="Role name" name="label" defaultValue={edit?.label} required disabled={!!edit && PROTECTED.has(edit.key)} hint={edit && PROTECTED.has(edit.key) ? "System role names can't be changed." : undefined} />
        {edit && PROTECTED.has(edit.key) && <input type="hidden" name="label" value={edit.label} />}
        {!locked ? (
          <SelectField label="Dashboard" name="dashboardType" options={[{ value: "workspace", label: "Workspace (their own work)" }, { value: "superior", label: "Leadership (manages the team)" }]} defaultValue={edit?.dashboardType || "workspace"} />
        ) : (
          <div />
        )}
        {!(edit && PROTECTED.has(edit.key)) && <SelectField label="Status" name="status" options={["Active", "Inactive"]} defaultValue={edit?.status || "Active"} />}
        <TextAreaField label="Description" name="description" defaultValue={edit?.description || ""} />
        {!locked && (
          <CheckGroup
            label="Pages they can open"
            name="featureAccess"
            options={EMPLOYEE_PORTAL_FEATURES.map((f) => ({ value: f.id, label: f.label }))}
            defaultValues={edit ? Array.from(features(edit)) : ["dashboard", "chat"]}
            hint="Leadership roles also get the manage actions for the pages they can open."
          />
        )}
      </FormDialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete the ${deleting?.label} role?`}
        description={deleting && peopleIn(deleting.key) ? `${peopleIn(deleting.key)} people have this role. Move them to another role first.` : "No one has this role."}
        confirmText="Delete role"
        success="Role deleted."
        onConfirm={() => deleteEmployeeRoleDefinition({ key: deleting!.key })}
      />
    </div>
  );
}
