"use client";

// Announcements as a feed, newest first, like Schools24's notices.

import { useState } from "react";
import { Megaphone, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteEmployeeEntity, saveAnnouncement } from "@/app/actions/employee-portal";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { CheckGroup, ConfirmDialog, FormDialog, SelectField, TextAreaField, TextField } from "@/components/portal-ui/forms";
import { fmtDateTime, timeAgo } from "@/components/portal-ui/format";
import { usePortal } from "@/components/portal-ui/portal-context";
import { PageHeader, QuietState, Segmented, StatusBadge } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";

type Announcement = PortalData["announcements"][number];
const PRIORITIES = ["Normal", "Important", "Urgent"];

export default function AnnouncementsClient({ data }: { data: PortalData }) {
  const { displayRole } = usePortal();
  const [filter, setFilter] = useState<"all" | "important">("all");
  const [editing, setEditing] = useState<Announcement | "new" | null>(null);
  const [deleting, setDeleting] = useState<Announcement | null>(null);
  const canPublish = data.capabilities.canPublishAnnouncements;

  const items = data.announcements.filter((a) => filter === "all" || a.priority !== "Normal");
  const edit = editing === "new" ? null : editing;
  const roleOptions = [{ value: "all", label: "Everyone" }, ...(data.roleDefinitions || []).map((r) => ({ value: r.key, label: r.label }))];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Announcements"
        subtitle="Company-wide updates."
        actions={
          canPublish && (
            <Button onClick={() => setEditing("new")}>
              <Plus /> New announcement
            </Button>
          )
        }
      />

      <Segmented
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: `All (${data.announcements.length})` },
          { value: "important", label: `Important (${data.announcements.filter((a) => a.priority !== "Normal").length})` },
        ]}
      />

      {items.length === 0 ? (
        <QuietState icon={Megaphone}>No announcements yet.</QuietState>
      ) : (
        <div className="space-y-3">
          {items.map((a) => (
            <Card key={a.id} className={cn(a.priority === "Urgent" && "border-red-200 dark:border-red-500/30", a.priority === "Important" && "border-amber-200 dark:border-amber-500/30")}>
              <CardContent className="flex gap-4 p-5 sm:p-6">
                <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px]", a.priority === "Urgent" ? "bg-red-50 text-red-600 dark:bg-red-500/10" : a.priority === "Important" ? "bg-amber-50 text-amber-600 dark:bg-amber-500/10" : "bg-muted text-foreground/70")}>
                  <Megaphone className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold">{a.title}</h2>
                    {a.priority !== "Normal" && <StatusBadge status={a.priority} />}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground" title={fmtDateTime(a.createdAt)}>
                    {timeAgo(a.createdAt)} · for {displayRole(a.audienceRoles)}
                  </p>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{a.body}</p>
                </div>
                {canPublish && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" aria-label="Actions">
                        <MoreHorizontal />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setEditing(a)}>
                        <Pencil className="mr-2 h-4 w-4" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setDeleting(a)} className="text-destructive focus:text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <FormDialog
        key={edit ? `an-${edit.id}` : "an-new"}
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        title={edit ? "Edit announcement" : "New announcement"}
        submitLabel={edit ? "Save changes" : "Publish"}
        success={edit ? "Announcement updated." : "Announcement published."}
        onSubmit={(v) => saveAnnouncement({ id: edit ? String(edit.id) : undefined, title: v.title, body: v.body, audienceRoles: v.audienceRoles || "all", priority: v.priority })}
      >
        <TextField label="Title" name="title" defaultValue={edit?.title} required />
        <TextAreaField label="Message" name="body" defaultValue={edit?.body} rows={5} required />
        <SelectField label="Priority" name="priority" options={PRIORITIES} defaultValue={edit?.priority || "Normal"} />
        <CheckGroup label="Who sees it" name="audienceRoles" options={roleOptions} defaultValues={(edit?.audienceRoles || "all").split(",")} hint="Pick Everyone, or specific roles." />
      </FormDialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this announcement?"
        description={deleting?.title || ""}
        confirmText="Delete"
        success="Announcement deleted."
        onConfirm={() => deleteEmployeeEntity({ entityType: "announcement", id: String(deleting!.id) })}
      />
    </div>
  );
}
