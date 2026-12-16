"use client";

// Tasks: status strip as filter, one table with inline status, and a task
// sheet with the description, proof link and comment thread.

import { useState, type FormEvent } from "react";
import { ExternalLink, MessageSquare, MoreHorizontal, Pencil, Plus, Search, Send, Trash2 } from "lucide-react";
import { deleteEmployeeEntity, saveEmployeeComment, saveTask, updateEmployeeRecordStatus } from "@/app/actions/employee-portal";
import { cn, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog, FormDialog, SelectField, TextAreaField, TextField } from "@/components/portal-ui/forms";
import { fmtDateTime, inputDateTime, istToIso, timeAgo, toDate } from "@/components/portal-ui/format";
import { usePortal, useRunAction } from "@/components/portal-ui/portal-context";
import { EmptyRow, PageHeader, StatStrip, StatusBadge } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";

type Task = PortalData["tasks"][number];
export const TASK_STATUSES = ["Open", "Pending", "Needs Review", "Blocked", "Done"];
const PRIORITIES = ["Low", "Medium", "High", "Urgent"];

const overdue = (t: Task) => t.status !== "Done" && !!t.dueAt && (toDate(t.dueAt)?.getTime() ?? Infinity) < Date.now();

export default function TasksClient({ data }: { data: PortalData }) {
  const { displayRole } = usePortal();
  const { run } = useRunAction();
  const [filter, setFilter] = useState("active");
  const [query, setQuery] = useState("");
  const [assignee, setAssignee] = useState("all");
  const [editing, setEditing] = useState<Task | "new" | null>(null);
  const [opened, setOpened] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const canManage = data.capabilities.canManageOps;

  const tasks = data.tasks;
  const active = tasks.filter((t) => t.status !== "Done");
  const visible = tasks.filter((t) => {
    if (filter === "active" && t.status === "Done") return false;
    if (filter === "overdue" && !overdue(t)) return false;
    if (!["active", "overdue", "all"].includes(filter) && t.status !== filter) return false;
    if (assignee !== "all" && String(t.assignedTo ?? "") !== assignee) return false;
    if (query && !`${t.title} ${t.description || ""} ${t.assignedName || ""}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const setStatus = (t: Task, status: string) => run(() => updateEmployeeRecordStatus({ entityType: "task", id: String(t.id), status }), { success: `Marked ${status.toLowerCase()}.` });
  const edit = editing === "new" ? null : editing;
  const activeUsers = data.users.filter((u) => u.status === "Active");
  const roleOptions = [{ value: "all", label: "Everyone" }, ...(data.roleDefinitions || []).map((r) => ({ value: r.key, label: r.label }))];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        subtitle={`${active.length} open · ${tasks.filter(overdue).length} overdue`}
        actions={
          canManage && (
            <Button onClick={() => setEditing("new")}>
              <Plus /> Assign task
            </Button>
          )
        }
      />

      <StatStrip
        items={[
          { label: "Open", value: active.length, onClick: () => setFilter("active"), active: filter === "active" },
          { label: "Overdue", value: tasks.filter(overdue).length, onClick: () => setFilter("overdue"), active: filter === "overdue" },
          { label: "Needs review", value: tasks.filter((t) => t.status === "Needs Review").length, onClick: () => setFilter("Needs Review"), active: filter === "Needs Review" },
          { label: "Blocked", value: tasks.filter((t) => t.status === "Blocked").length, onClick: () => setFilter("Blocked"), active: filter === "Blocked" },
          { label: "Done", value: tasks.filter((t) => t.status === "Done").length, onClick: () => setFilter("Done"), active: filter === "Done" },
        ]}
      />

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1 md:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search tasks" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
            </div>
            <Select value={assignee} onValueChange={setAssignee}>
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Anyone</SelectItem>
                {activeUsers.map((u) => (
                  <SelectItem key={u.id} value={String(u.id)}>{u.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant={filter === "all" ? "secondary" : "ghost"} size="sm" className="md:ml-auto" onClick={() => setFilter("all")}>
              Show all ({tasks.length})
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <div className="no-scrollbar overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Task</TableHead>
                    <TableHead>Assigned to</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.length === 0 ? (
                    <EmptyRow colSpan={6}>No tasks here.</EmptyRow>
                  ) : (
                    visible.map((t) => {
                      const comments = data.comments.filter((c) => c.entityType === "task" && c.entityId === t.id).length;
                      return (
                        <TableRow key={t.id} className="hover:bg-muted/70">
                          <TableCell className="max-w-[26rem]">
                            <button type="button" className="block max-w-full text-left" onClick={() => setOpened(t)}>
                              <span className="block truncate font-medium hover:underline">{t.title}</span>
                              {t.description && <span className="block truncate text-sm text-muted-foreground">{t.description}</span>}
                            </button>
                            {comments > 0 && (
                              <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                                <MessageSquare className="h-3 w-3" /> {comments}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-sm">{t.assignedName || displayRole(t.ownerRole)}</TableCell>
                          <TableCell>
                            <StatusBadge status={t.priority} />
                          </TableCell>
                          <TableCell className={cn("whitespace-nowrap text-sm", overdue(t) ? "font-medium text-red-600 dark:text-red-400" : "text-muted-foreground")}>
                            {t.dueAt ? fmtDateTime(t.dueAt) : "—"}
                          </TableCell>
                          <TableCell>
                            <Select value={t.status} onValueChange={(v) => setStatus(t, v)}>
                              <SelectTrigger className="h-8 w-[136px] text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {TASK_STATUSES.map((s) => (
                                  <SelectItem key={s} value={s}>{s}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Actions">
                                  <MoreHorizontal />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setOpened(t)}>
                                  <MessageSquare className="mr-2 h-4 w-4" /> Open
                                </DropdownMenuItem>
                                {canManage && (
                                  <>
                                    <DropdownMenuItem onClick={() => setEditing(t)}>
                                      <Pencil className="mr-2 h-4 w-4" /> Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => setDeleting(t)} className="text-destructive focus:text-destructive">
                                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Showing {visible.length} of {tasks.length} tasks</p>
        </CardContent>
      </Card>

      <FormDialog
        key={edit ? `t-${edit.id}` : "t-new"}
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        title={edit ? "Edit task" : "Assign a task"}
        submitLabel={edit ? "Save changes" : "Assign task"}
        success={edit ? "Task updated." : "Task assigned."}
        wide
        onSubmit={(v) =>
          saveTask({
            id: edit ? String(edit.id) : undefined,
            title: v.title,
            assignedTo: v.assignedTo,
            ownerRole: v.ownerRole || "all",
            priority: v.priority,
            status: v.status,
            dueAt: istToIso(v.dueAt),
            proofUrl: v.proofUrl,
            description: v.description,
          })
        }
      >
        <TextField label="Task" name="title" defaultValue={edit?.title} required wide placeholder="What needs doing?" />
        <SelectField label="Assign to" name="assignedTo" options={[{ value: "", label: "A role (anyone in it)" }, ...activeUsers.map((u) => ({ value: String(u.id), label: u.name }))]} defaultValue={edit?.assignedTo ? String(edit.assignedTo) : ""} />
        <SelectField label="Role" name="ownerRole" options={roleOptions} defaultValue={edit?.ownerRole || "all"} hint="Used when no one person is picked." />
        <SelectField label="Priority" name="priority" options={PRIORITIES} defaultValue={edit?.priority || "Medium"} />
        <SelectField label="Status" name="status" options={TASK_STATUSES} defaultValue={edit?.status || "Open"} />
        <TextField label="Due" name="dueAt" type="datetime-local" defaultValue={inputDateTime(edit?.dueAt)} />
        <TextField label="Proof link" name="proofUrl" type="url" defaultValue={edit?.proofUrl || ""} placeholder="https://" />
        <TextAreaField label="Details" name="description" defaultValue={edit?.description || ""} />
      </FormDialog>

      <TaskSheet task={opened} onClose={() => setOpened(null)} comments={data.comments} />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this task?"
        description={deleting?.title || ""}
        confirmText="Delete task"
        success="Task deleted."
        onConfirm={() => deleteEmployeeEntity({ entityType: "task", id: String(deleting!.id) })}
      />
    </div>
  );
}

/** Task details + comment thread. Also used from the dashboard. */
export function TaskSheet({ task, onClose, comments }: { task: Task | null; onClose: () => void; comments: PortalData["comments"] }) {
  const { displayRole } = usePortal();
  const { run } = useRunAction();
  const [body, setBody] = useState("");
  const thread = task ? comments.filter((c) => c.entityType === "task" && c.entityId === task.id).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) : [];

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!task || !body.trim()) return;
    const ok = await run(() => saveEmployeeComment({ entityType: "task", entityId: String(task.id), body }));
    if (ok) setBody("");
  };

  return (
    <Dialog open={task !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="no-scrollbar max-w-xl rounded-[18px]">
        {task && (
          <>
            <DialogHeader className="text-left">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={task.status} />
                <StatusBadge status={task.priority} />
                {overdue(task) && <StatusBadge tone="red">Overdue</StatusBadge>}
              </div>
              <DialogTitle className="pt-1 text-lg font-semibold">{task.title}</DialogTitle>
              <DialogDescription>
                {task.assignedName || displayRole(task.ownerRole)}
                {task.dueAt ? ` · due ${fmtDateTime(task.dueAt)}` : ""}
              </DialogDescription>
            </DialogHeader>
            {task.description && <p className="whitespace-pre-wrap rounded-[12px] bg-muted/60 p-4 text-sm">{task.description}</p>}
            {task.proofUrl && (
              <a href={task.proofUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                <ExternalLink className="h-4 w-4" /> Open proof
              </a>
            )}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Comments</h3>
              {thread.length === 0 ? (
                <p className="text-sm text-muted-foreground">No comments yet.</p>
              ) : (
                thread.map((c) => (
                  <div key={c.id} className="flex gap-3">
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className="bg-muted text-[10px] font-semibold">{getInitials(c.authorName)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">{c.authorName || "Someone"}</span> · {timeAgo(c.createdAt)}
                      </p>
                      <p className="whitespace-pre-wrap text-sm">{c.body}</p>
                    </div>
                  </div>
                ))
              )}
              <form onSubmit={send} className="flex items-end gap-2">
                <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={2} placeholder="Add an update…" className="min-h-0" />
                <Button type="submit" size="icon" disabled={!body.trim()} aria-label="Send">
                  <Send />
                </Button>
              </form>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
