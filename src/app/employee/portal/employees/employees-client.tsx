"use client";

// Employees, laid out like Schools24's admin Users page: header with
// Import / Export / Add, a stats strip that doubles as the status filter,
// one card holding search + filters + the table, and a row menu per person.

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Download,
  Eye,
  FileText,
  IdCard,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import { deleteEmployeeEntity, saveDepartment, saveEmployeeUser } from "@/app/actions/employee-portal";
import { getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDialog, FormDialog, SelectField, TextAreaField, TextField } from "@/components/portal-ui/forms";
import { inputDate, fmtDate, timeAgo } from "@/components/portal-ui/format";
import { usePortal, useRunAction } from "@/components/portal-ui/portal-context";
import { EmptyRow, PageHeader, Segmented, StatStrip, StatusBadge } from "@/components/portal-ui/scaffold";
import type { Employee, PortalData } from "@/components/portal-ui/types";

type Department = PortalData["departments"][number];
type StatusFilter = "all" | "active" | "online" | "inactive";

const EMPLOYEE_TYPES = ["Full-time", "Part-time", "Intern", "Contractor", "Consultant"];
const ALL = "all";

function to12h(value?: string | null) {
  if (!value) return "";
  const [h, m] = value.split(":").map(Number);
  if (Number.isNaN(h)) return value;
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 || 12;
  return m ? `${hour}:${String(m).padStart(2, "0")}${suffix}` : `${hour}${suffix}`;
}

export default function EmployeesClient({ data }: { data: PortalData }) {
  const router = useRouter();
  const { displayRole } = usePortal();
  const { run } = useRunAction();
  const canManage = data.capabilities.canManage;

  const [view, setView] = useState<"people" | "departments">("people");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState(ALL);
  const [role, setRole] = useState(ALL);
  const [type, setType] = useState(ALL);

  const [editing, setEditing] = useState<Employee | "new" | null>(null);
  const [viewing, setViewing] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState<Employee | null>(null);
  const [deptEditing, setDeptEditing] = useState<Department | "new" | null>(null);
  const [deptDeleting, setDeptDeleting] = useState<Department | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const people = data.users;
  const departments = data.departments;
  const deptName = (user: Employee) => departments.find((d) => d.id === user.departmentId)?.name || user.department || "—";
  const managerName = (id?: number | null) => (id ? people.find((u) => u.id === id)?.name || "—" : "—");

  const roleOptions = useMemo(
    () => (data.roleDefinitions || []).filter((r) => r.status !== "Inactive").map((r) => ({ value: r.key, label: r.label })),
    [data.roleDefinitions],
  );
  const employeeOptions = people.filter((u) => u.status === "Active").map((u) => ({ value: String(u.id), label: u.name }));
  const deptOptions = [{ value: "", label: "No department" }, ...departments.map((d) => ({ value: String(d.id), label: d.name }))];
  const rolesInUse = Array.from(new Set(people.map((u) => u.role)));

  const counts = {
    all: people.length,
    active: people.filter((u) => u.status === "Active").length,
    online: people.filter((u) => u.isOnline).length,
    inactive: people.filter((u) => u.status !== "Active").length,
  };

  const filtered = people.filter((u) => {
    if (status === "active" && u.status !== "Active") return false;
    if (status === "online" && !u.isOnline) return false;
    if (status === "inactive" && u.status === "Active") return false;
    if (dept !== ALL && String(u.departmentId ?? "") !== dept) return false;
    if (role !== ALL && u.role !== role) return false;
    if (type !== ALL && u.employeeType !== type) return false;
    if (query) {
      const q = query.toLowerCase();
      return [u.name, u.email, u.title, u.department].some((v) => (v || "").toLowerCase().includes(q));
    }
    return true;
  });

  const resetFilters = () => {
    setQuery("");
    setDept(ALL);
    setRole(ALL);
    setType(ALL);
    setStatus("all");
  };

  const importFile = async (file?: File) => {
    if (!file) return;
    const body = new FormData();
    body.set("file", file);
    const id = toast.loading("Importing employees…");
    try {
      const response = await fetch("/api/employee/import", { method: "POST", body });
      const result = await response.json();
      if (!result.success) toast.error(result.error || "Import failed.", { id });
      else {
        toast.success(`${result.imported} employee records imported or updated.`, { id });
        router.refresh();
      }
    } catch {
      toast.error("Import failed. Check your connection and try again.", { id });
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  };

  const setActive = (user: Employee, active: boolean) =>
    run(
      () =>
        saveEmployeeUser({
          id: String(user.id),
          name: user.name,
          email: user.email,
          role: user.role,
          departmentId: user.departmentId ? String(user.departmentId) : "",
          managerId: user.managerId ? String(user.managerId) : "",
          title: user.title,
          employeeType: user.employeeType,
          compensationStatus: user.compensationStatus,
          employmentStart: inputDate(user.employmentStart),
          employmentEnd: inputDate(user.employmentEnd),
          workStartTime: user.workStartTime,
          workEndTime: user.workEndTime,
          status: active ? "Active" : "Inactive",
        }),
      { success: active ? `${user.name} is active again.` : `${user.name} was deactivated.` },
    );

  const edit = editing === "new" ? null : editing;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employees"
        subtitle={`${counts.active} active ${counts.active === 1 ? "person" : "people"} across ${departments.length} ${departments.length === 1 ? "department" : "departments"}`}
        actions={
          canManage && (
            <>
              <input ref={importRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={(e) => importFile(e.target.files?.[0])} />
              <Button variant="outline" onClick={() => importRef.current?.click()}>
                <Upload /> Import
              </Button>
              <Button variant="outline" asChild>
                <a href="/api/employee/export?type=employees">
                  <Download /> Export
                </a>
              </Button>
              {view === "people" ? (
                <Button onClick={() => setEditing("new")}>
                  <Plus /> Add employee
                </Button>
              ) : (
                <Button onClick={() => setDeptEditing("new")}>
                  <Plus /> Add department
                </Button>
              )}
            </>
          )
        }
      />

      <Segmented
        value={view}
        onChange={setView}
        options={[
          { value: "people", label: `People (${people.length})` },
          { value: "departments", label: `Departments (${departments.length})` },
        ]}
      />

      {view === "people" ? (
        <>
          <StatStrip
            items={[
              { label: "All people", value: counts.all, onClick: () => setStatus("all"), active: status === "all" },
              { label: "Active", value: counts.active, onClick: () => setStatus("active"), active: status === "active" },
              { label: "Online now", value: counts.online, onClick: () => setStatus("online"), active: status === "online" },
              { label: "Inactive", value: counts.inactive, onClick: () => setStatus("inactive"), active: status === "inactive" },
            ]}
          />

          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <div className="relative flex-1 md:max-w-sm">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input placeholder="Search by name, email or title" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Select value={dept} onValueChange={setDept}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL}>All departments</SelectItem>
                      {departments.map((d) => (
                        <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL}>All roles</SelectItem>
                      {rolesInUse.map((r) => (
                        <SelectItem key={r} value={r}>{displayRole(r)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL}>All types</SelectItem>
                      {EMPLOYEE_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="icon" onClick={resetFilters} aria-label="Reset filters">
                    <RefreshCw />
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
                        <TableHead>Employee</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Hours</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.length === 0 ? (
                        <EmptyRow colSpan={8}>No employees match these filters.</EmptyRow>
                      ) : (
                        filtered.map((user) => (
                          <TableRow key={user.id} className="hover:bg-muted/70">
                            <TableCell>
                              <button type="button" onClick={() => setViewing(user)} className="flex items-center gap-3 text-left">
                                <span className="relative">
                                  <Avatar className="h-9 w-9">
                                    <AvatarFallback className="bg-indigo-500 text-xs font-semibold text-white">{getInitials(user.name)}</AvatarFallback>
                                  </Avatar>
                                  {user.isOnline && <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-card" />}
                                </span>
                                <span className="min-w-0">
                                  <span className="block truncate font-medium">{user.name}</span>
                                  <span className="block truncate text-sm text-muted-foreground">{user.email}</span>
                                </span>
                              </button>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="gap-1 whitespace-nowrap font-medium">
                                <ShieldCheck className="h-3 w-3" />
                                {displayRole(user.role)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">{deptName(user)}</div>
                              <div className="text-xs text-muted-foreground">{user.title}</div>
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-sm">
                              {user.employeeType}
                              {user.compensationStatus === "Unpaid" && <span className="text-muted-foreground"> · Unpaid</span>}
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                              {to12h(user.workStartTime)}–{to12h(user.workEndTime)}
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{user.employmentStart ? fmtDate(user.employmentStart) : fmtDate(user.createdAt)}</TableCell>
                            <TableCell>
                              <StatusBadge status={user.status} />
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Actions for ${user.name}`}>
                                    <MoreHorizontal />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuItem onClick={() => setViewing(user)}>
                                    <Eye className="mr-2 h-4 w-4" /> View details
                                  </DropdownMenuItem>
                                  {canManage && (
                                    <DropdownMenuItem onClick={() => setEditing(user)}>
                                      <Pencil className="mr-2 h-4 w-4" /> Edit
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuItem asChild>
                                    <a href={`/api/employee/letter?employeeId=${user.id}`} target="_blank" rel="noopener noreferrer">
                                      <FileText className="mr-2 h-4 w-4" /> Offer letter
                                    </a>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem asChild>
                                    <a href={`/api/employee/id-card?employeeId=${user.id}`} target="_blank" rel="noopener noreferrer">
                                      <IdCard className="mr-2 h-4 w-4" /> ID card
                                    </a>
                                  </DropdownMenuItem>
                                  {canManage && (
                                    <>
                                      <DropdownMenuSeparator />
                                      {user.status === "Active" ? (
                                        <DropdownMenuItem onClick={() => setActive(user, false)}>
                                          <UserX className="mr-2 h-4 w-4" /> Deactivate
                                        </DropdownMenuItem>
                                      ) : (
                                        <DropdownMenuItem onClick={() => setActive(user, true)}>
                                          <UserCheck className="mr-2 h-4 w-4" /> Reactivate
                                        </DropdownMenuItem>
                                      )}
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem onClick={() => setDeleting(user)} className="text-destructive focus:text-destructive">
                                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                                      </DropdownMenuItem>
                                    </>
                                  )}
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
              <p className="mt-4 text-sm text-muted-foreground">
                Showing {filtered.length} of {people.length} employees
              </p>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="rounded-md border">
              <div className="no-scrollbar overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Department</TableHead>
                      <TableHead>Head</TableHead>
                      <TableHead>People</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {departments.length === 0 ? (
                      <EmptyRow colSpan={5}>No departments yet. Add one to group your team.</EmptyRow>
                    ) : (
                      departments.map((d) => (
                        <TableRow key={d.id} className="hover:bg-muted/70">
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-muted text-foreground/70">
                                <Building2 className="h-4 w-4" />
                              </span>
                              <span className="min-w-0">
                                <span className="block font-medium">{d.name}</span>
                                {d.description && <span className="block max-w-md truncate text-sm text-muted-foreground">{d.description}</span>}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">{managerName(d.managerId)}</TableCell>
                          <TableCell className="text-sm tabular-nums">{people.filter((u) => u.departmentId === d.id).length}</TableCell>
                          <TableCell>
                            <StatusBadge status={d.active ? "Active" : "Inactive"} />
                          </TableCell>
                          <TableCell className="text-right">
                            {canManage && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Actions for ${d.name}`}>
                                    <MoreHorizontal />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => setDeptEditing(d)}>
                                    <Pencil className="mr-2 h-4 w-4" /> Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => setDeptDeleting(d)} className="text-destructive focus:text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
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

      {/* Add / edit employee */}
      <FormDialog
        key={edit ? `edit-${edit.id}` : "new"}
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        title={edit ? `Edit ${edit.name}` : "Add employee"}
        description={edit ? "Update their details, role and working hours." : "They can sign in with this email. Leave the password blank to use the default one."}
        submitLabel={edit ? "Save changes" : "Add employee"}
        success={edit ? "Employee updated." : "Employee added."}
        wide
        onSubmit={(v) =>
          saveEmployeeUser({
            id: edit ? String(edit.id) : undefined,
            name: v.name,
            email: v.email,
            password: v.password || undefined,
            role: v.role,
            departmentId: v.departmentId,
            managerId: v.managerId,
            title: v.title,
            employeeType: v.employeeType,
            compensationStatus: v.compensationStatus,
            employmentStart: v.employmentStart,
            employmentEnd: v.employmentEnd,
            workStartTime: v.workStartTime,
            workEndTime: v.workEndTime,
            status: v.status,
          })
        }
      >
        <TextField label="Full name" name="name" defaultValue={edit?.name} required />
        <TextField label="Email" name="email" type="email" defaultValue={edit?.email} required />
        <TextField label="Job title" name="title" defaultValue={edit?.title || "Team Member"} />
        <TextField label={edit ? "New password" : "Password"} name="password" type="password" placeholder={edit ? "Leave blank to keep" : "Optional"} autoComplete="new-password" />
        <SelectField label="Role" name="role" options={roleOptions} defaultValue={edit?.role || (roleOptions.some((r) => r.value === "employee") ? "employee" : roleOptions[0]?.value)} required />
        <SelectField label="Department" name="departmentId" options={deptOptions} defaultValue={edit?.departmentId ? String(edit.departmentId) : ""} />
        <SelectField label="Reports to" name="managerId" options={[{ value: "", label: "No manager" }, ...employeeOptions.filter((o) => o.value !== String(edit?.id))]} defaultValue={edit?.managerId ? String(edit.managerId) : ""} />
        <SelectField label="Employment type" name="employeeType" options={EMPLOYEE_TYPES} defaultValue={edit?.employeeType || "Full-time"} />
        <SelectField label="Pay" name="compensationStatus" options={["Paid", "Unpaid"]} defaultValue={edit?.compensationStatus || "Paid"} />
        <SelectField label="Status" name="status" options={["Active", "Inactive"]} defaultValue={edit?.status || "Active"} />
        <TextField label="Start date" name="employmentStart" type="date" defaultValue={inputDate(edit?.employmentStart)} />
        <TextField label="End date" name="employmentEnd" type="date" defaultValue={inputDate(edit?.employmentEnd)} hint="Only for fixed-term roles." />
        <TextField label="Work starts" name="workStartTime" type="time" defaultValue={edit?.workStartTime || "09:00"} />
        <TextField label="Work ends" name="workEndTime" type="time" defaultValue={edit?.workEndTime || "18:00"} />
      </FormDialog>

      {/* Details */}
      <Dialog open={viewing !== null} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent className="max-w-lg rounded-[18px]">
          {viewing && (
            <>
              <DialogHeader className="text-left">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-indigo-500 text-sm font-semibold text-white">{getInitials(viewing.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <DialogTitle className="truncate text-lg font-semibold">{viewing.name}</DialogTitle>
                    <p className="truncate text-sm text-muted-foreground">{viewing.title} · {viewing.email}</p>
                  </div>
                </div>
              </DialogHeader>
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[12px] border bg-border text-sm">
                {[
                  ["Role", displayRole(viewing.role)],
                  ["Department", deptName(viewing)],
                  ["Reports to", managerName(viewing.managerId)],
                  ["Type", `${viewing.employeeType} · ${viewing.compensationStatus}`],
                  ["Hours", `${to12h(viewing.workStartTime)} – ${to12h(viewing.workEndTime)}`],
                  ["With us", viewing.durationLabel || "—"],
                  ["Started", fmtDate(viewing.employmentStart)],
                  ["Last seen", viewing.isOnline ? "Online now" : timeAgo(viewing.lastSeenAt)],
                ].map(([label, value]) => (
                  <div key={label} className="bg-card px-4 py-3">
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="mt-0.5 truncate font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" asChild>
                  <a href={`/api/employee/letter?employeeId=${viewing.id}`} target="_blank" rel="noopener noreferrer">
                    <FileText /> Offer letter
                  </a>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <a href={`/api/employee/id-card?employeeId=${viewing.id}&download=1`}>
                    <IdCard /> Download ID card
                  </a>
                </Button>
                {canManage && (
                  <Button size="sm" onClick={() => { setEditing(viewing); setViewing(null); }}>
                    <Pencil /> Edit
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name}?`}
        description="Their account and sign-in are removed for good. To keep their history, deactivate them instead."
        confirmText="Delete employee"
        success="Employee deleted."
        onConfirm={() => deleteEmployeeEntity({ entityType: "employee", id: String(deleting!.id) })}
      />

      {/* Departments */}
      <FormDialog
        key={deptEditing && deptEditing !== "new" ? `dept-${deptEditing.id}` : "dept-new"}
        open={deptEditing !== null}
        onOpenChange={(open) => !open && setDeptEditing(null)}
        title={deptEditing && deptEditing !== "new" ? `Edit ${deptEditing.name}` : "Add department"}
        submitLabel="Save department"
        success="Department saved."
        onSubmit={(v) =>
          saveDepartment({
            id: deptEditing && deptEditing !== "new" ? String(deptEditing.id) : undefined,
            name: v.name,
            managerId: v.managerId,
            description: v.description,
            active: v.active,
          })
        }
      >
        {(() => {
          const d = deptEditing && deptEditing !== "new" ? deptEditing : null;
          return (
            <>
              <TextField label="Name" name="name" defaultValue={d?.name} required />
              <SelectField label="Head of department" name="managerId" options={[{ value: "", label: "No head" }, ...employeeOptions]} defaultValue={d?.managerId ? String(d.managerId) : ""} />
              <SelectField label="Status" name="active" options={[{ value: "true", label: "Active" }, { value: "false", label: "Inactive" }]} defaultValue={d ? (d.active ? "true" : "false") : "true"} />
              <TextAreaField label="Description" name="description" defaultValue={d?.description || ""} />
            </>
          );
        })()}
      </FormDialog>

      <ConfirmDialog
        open={deptDeleting !== null}
        onOpenChange={(open) => !open && setDeptDeleting(null)}
        title={`Delete ${deptDeleting?.name}?`}
        description="People in this department stay, but lose the department."
        confirmText="Delete department"
        success="Department deleted."
        onConfirm={() => deleteEmployeeEntity({ entityType: "department", id: String(deptDeleting!.id) })}
      />
    </div>
  );
}
