"use client";

// Resources: a searchable library of links and files.

import { useState } from "react";
import { BookOpen, ExternalLink, FileSpreadsheet, FileText, Film, Folder, ImageIcon, Link2, MoreHorizontal, Pencil, Plus, Presentation, Search, Trash2 } from "lucide-react";
import { deleteEmployeeEntity, saveResource } from "@/app/actions/employee-portal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { CheckGroup, ConfirmDialog, FormDialog, SelectField, TextAreaField, TextField, UploadField } from "@/components/portal-ui/forms";
import { timeAgo } from "@/components/portal-ui/format";
import { usePortal } from "@/components/portal-ui/portal-context";
import { PageHeader, QuietState, Segmented } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";

type Resource = PortalData["resources"][number];
const TYPES = ["Link", "PDF", "Excel", "PowerPoint", "Document", "Image", "Video", "Other"];
const ICONS: Record<string, typeof Link2> = { Link: Link2, PDF: FileText, Excel: FileSpreadsheet, PowerPoint: Presentation, Document: FileText, Image: ImageIcon, Video: Film, Other: Folder };

export default function ResourcesClient({ data }: { data: PortalData }) {
  const { displayRole } = usePortal();
  const [type, setType] = useState("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Resource | "new" | null>(null);
  const [deleting, setDeleting] = useState<Resource | null>(null);
  const canManage = data.capabilities.canManageResources;

  const typesInUse = TYPES.filter((t) => data.resources.some((r) => r.resourceType === t));
  const visible = data.resources.filter((r) => {
    if (type !== "all" && r.resourceType !== type) return false;
    if (query && !`${r.title} ${r.description || ""} ${r.tags || ""}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });
  const edit = editing === "new" ? null : editing;
  const roleOptions = [{ value: "all", label: "Everyone" }, ...(data.roleDefinitions || []).map((r) => ({ value: r.key, label: r.label }))];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resources"
        subtitle="Guides, decks, sheets and links the team uses."
        actions={
          canManage && (
            <Button onClick={() => setEditing("new")}>
              <Plus /> Add resource
            </Button>
          )
        }
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1 md:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search resources" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
        </div>
        {typesInUse.length > 1 && <Segmented value={type} onChange={setType} options={[{ value: "all", label: "All" }, ...typesInUse.map((t) => ({ value: t, label: t }))]} className="no-scrollbar max-w-full overflow-x-auto" />}
      </div>

      {visible.length === 0 ? (
        <QuietState icon={BookOpen}>{data.resources.length ? "Nothing matches your search." : "No resources yet."}</QuietState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((r) => {
            const Icon = ICONS[r.resourceType] || Folder;
            return (
              <Card key={r.id} className="group flex flex-col transition-shadow hover:shadow-md">
                <CardContent className="flex flex-1 flex-col gap-3 p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-muted text-foreground/70">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className="line-clamp-2 font-medium hover:underline">{r.title}</a>
                      <p className="text-xs text-muted-foreground">
                        {r.resourceType} · {timeAgo(r.createdAt)}
                      </p>
                    </div>
                    {canManage && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="-mr-2 -mt-1 h-8 w-8" aria-label="Actions">
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setEditing(r)}>
                            <Pencil className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => setDeleting(r)} className="text-destructive focus:text-destructive">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                  {r.description && <p className="line-clamp-3 text-sm text-muted-foreground">{r.description}</p>}
                  <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                    <div className="flex min-w-0 flex-wrap gap-1">
                      {(r.tags || "")
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean)
                        .slice(0, 3)
                        .map((t) => (
                          <span key={t} className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{t}</span>
                        ))}
                      {canManage && <span className="truncate text-[11px] text-muted-foreground">{displayRole(r.audienceRoles)}</span>}
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <a href={r.url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink /> Open
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <FormDialog
        key={edit ? `res-${edit.id}` : "res-new"}
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        title={edit ? "Edit resource" : "Add resource"}
        submitLabel="Save"
        success="Resource saved."
        wide
        onSubmit={(v) =>
          saveResource({
            id: edit ? String(edit.id) : undefined,
            title: v.title,
            resourceType: v.resourceType,
            url: v.url,
            description: v.description,
            audienceRoles: v.audienceRoles || "all",
            tags: v.tags,
          })
        }
      >
        <TextField label="Title" name="title" defaultValue={edit?.title} required />
        <SelectField label="Type" name="resourceType" options={TYPES} defaultValue={edit?.resourceType || "Link"} />
        <UploadField label="Link or file" name="url" defaultUrl={edit?.url || ""} />
        <TextField label="Tags" name="tags" defaultValue={edit?.tags || ""} placeholder="sales, onboarding" wide />
        <CheckGroup label="Who can see it" name="audienceRoles" options={roleOptions} defaultValues={(edit?.audienceRoles || "all").split(",")} />
        <TextAreaField label="Description" name="description" defaultValue={edit?.description || ""} />
      </FormDialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this resource?"
        description={deleting?.title || ""}
        confirmText="Delete"
        success="Resource deleted."
        onConfirm={() => deleteEmployeeEntity({ entityType: "resource", id: String(deleting!.id) })}
      />
    </div>
  );
}
