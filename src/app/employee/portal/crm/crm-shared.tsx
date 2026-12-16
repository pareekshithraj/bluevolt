"use client";

// Shared CRM sheet helpers and the import / access dialog, used by the
// sheet list and the full-screen sheet page.

import { useMemo, useState } from "react";
import { FileUp } from "lucide-react";
import { saveCrmSheetRequest } from "@/app/actions/employee-portal";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CheckGroup, Field, FormDialog, SelectField, TextAreaField, TextField } from "@/components/portal-ui/forms";
import type { PortalData } from "@/components/portal-ui/types";

export type Sheet = PortalData["crmSheets"][number];
export type SheetRow = Sheet["rows"][number];

export const ROW_STATUSES = ["Open", "Done", "Callback", "Not Interested", "Invalid"] as const;

export const ROW_TINT: Record<string, string> = {
  Done: "bg-emerald-50/80 dark:bg-emerald-500/10",
  Callback: "bg-amber-50/80 dark:bg-amber-500/10",
  "Not Interested": "bg-zinc-100/80 text-muted-foreground dark:bg-white/5",
  Invalid: "bg-red-50/70 dark:bg-red-500/10",
};

export function sheetColumns(sheet: Sheet): string[] {
  return Array.isArray(sheet.columns) && sheet.columns.every((c) => typeof c === "string") ? (sheet.columns as string[]) : ["Company", "Contact", "Email", "Phone", "Next Action"];
}

export function rowData(row: SheetRow): Record<string, string> {
  if (!row.data) return {};
  if (typeof row.data === "string") {
    try {
      return JSON.parse(row.data) as Record<string, string>;
    } catch {
      return {};
    }
  }
  return typeof row.data === "object" && !Array.isArray(row.data) ? (row.data as Record<string, string>) : {};
}

export function isPhoneColumn(column: string) {
  const v = column.toLowerCase();
  return v.includes("phone") || v.includes("mobile") || v.includes("contact number") || v.includes("call number");
}

export function formatPhone(value: string) {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return trimmed;
  if (digits.length === 10 && digits.startsWith("11")) return `011-${digits.slice(2)}`;
  if (digits.length === 11 && digits.startsWith("0")) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  if (digits.length === 12 && digits.startsWith("91")) {
    const n = digits.slice(2);
    return n.startsWith("11") ? `+91-11-${n.slice(2)}` : `+91 ${n.slice(0, 5)} ${n.slice(5)}`;
  }
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  return trimmed;
}

export const displayCell = (column: string, value: string) => (isPhoneColumn(column) ? formatPhone(value) : value);

export function columnLetter(index: number) {
  let out = "";
  let n = index + 1;
  while (n > 0) {
    const r = (n - 1) % 26;
    out = String.fromCharCode(65 + r) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

const list = (v?: string | null) => (v || "").split(",").map((s) => s.trim()).filter(Boolean);
const normRole = (v: string) => v.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");

export function canEditSheet(sheet: Sheet, data: PortalData) {
  if (data.capabilities.canManageCrmSheets) return true;
  if (sheet.status !== "Approved" || sheet.locked) return false;
  const roles = list(sheet.editorRoles).map(normRole);
  return roles.includes("all") || roles.includes(data.session.role) || list(sheet.editorUsers).includes(String(data.session.userId));
}

export function sheetProgress(sheet: Sheet) {
  const total = sheet.rows.length;
  const done = sheet.rows.filter((r) => r.status === "Done").length;
  return { total, done, percent: total ? Math.round((done / total) * 100) : 0 };
}

export function audienceLabel(sheet: Sheet, data: PortalData) {
  const roles = list(sheet.audienceRoles);
  const roleText = roles.includes("all") || roles.length === 0 ? "Everyone" : roles.map((r) => data.roleDefinitions.find((d) => d.key === r)?.label || r).join(", ");
  return list(sheet.audienceUsers).length ? `${roleText} + ${list(sheet.audienceUsers).length} people` : roleText;
}

function parsePreview(source: string) {
  const lines = source.trim().split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return null;
  const delimiter = lines[0].includes("\t") ? "\t" : ",";
  const headers = lines[0].split(delimiter).map((c) => c.trim()).filter(Boolean);
  const phoneIdx = headers.map((h, i) => (isPhoneColumn(h) ? i : -1)).filter((i) => i >= 0);
  const phones = lines.slice(1).flatMap((l) => {
    const cells = l.split(delimiter);
    return phoneIdx.map((i) => cells[i]?.replace(/\D/g, "") || "").filter(Boolean);
  });
  return { rows: lines.length - 1, columns: headers.length, headers, duplicates: phones.length - new Set(phones).size };
}

/** Create a sheet from Excel/CSV, or edit an existing sheet's name and access. */
export function SheetDialog({ data, sheet, open, onOpenChange }: { data: PortalData; sheet?: Sheet | null; open: boolean; onOpenChange: (o: boolean) => void }) {
  const [paste, setPaste] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileError, setFileError] = useState("");
  const preview = useMemo(() => parsePreview(paste), [paste]);
  const editing = Boolean(sheet);

  const roleOptions = data.roleDefinitions.filter((r) => r.status !== "Inactive").map((r) => ({ value: r.key, label: r.label }));
  const people = data.users.filter((u) => u.status === "Active").map((u) => ({ value: String(u.id), label: u.name }));

  const loadFile = async (file?: File) => {
    if (!file) return;
    setFileError("");
    setFileName(file.name);
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext === "csv" || ext === "tsv" || ext === "txt") return setPaste(await file.text());
    if (ext === "xlsx" || ext === "xls") {
      const { readSheet } = await import("read-excel-file/browser");
      const rows = await readSheet(file);
      setPaste(rows.map((r) => r.map((c) => String(c ?? "").replace(/\t/g, " ").trim()).join("\t")).filter((l) => l.trim()).join("\n"));
      return;
    }
    setFileError("Use an Excel, CSV or TSV file.");
  };

  return (
    <FormDialog
      key={sheet ? `sheet-${sheet.id}` : "sheet-new"}
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) {
          setPaste("");
          setFileName("");
        }
      }}
      title={editing ? "Sheet access" : "Import a sheet"}
      description={editing ? "Who can see this sheet and who can work it." : "Upload Excel or CSV, or paste rows copied from a spreadsheet. The first row is the header."}
      submitLabel={editing ? "Save" : "Import sheet"}
      success={editing ? "Sheet updated." : "Sheet imported."}
      wide
      onSubmit={(v) =>
        saveCrmSheetRequest({
          id: sheet ? String(sheet.id) : undefined,
          title: v.title,
          sourceName: sheet?.sourceName || v.sourceName || "Imported data",
          ownerRole: v.ownerRole || sheet?.ownerRole || data.session.role,
          audienceRoles: v.audienceRoles || "all",
          audienceUsers: v.audienceUsers,
          editorRoles: v.editorRoles,
          editorUsers: v.editorUsers,
          description: v.description,
          pasteData: editing ? "" : paste,
        })
      }
    >
      <TextField label="Sheet name" name="title" defaultValue={sheet?.title} placeholder="e.g. December leads, Bengaluru" required />
      {editing ? (
        <SelectField label="Owner role" name="ownerRole" options={roleOptions} defaultValue={sheet?.ownerRole || data.session.role} />
      ) : (
        <TextField label="Source" name="sourceName" placeholder="e.g. JustDial export" />
      )}
      <CheckGroup label="Who can see it" name="audienceRoles" options={[{ value: "all", label: "Everyone" }, ...roleOptions]} defaultValues={list(sheet?.audienceRoles || "all")} />
      {people.length > 0 && <CheckGroup label="Also these people" name="audienceUsers" options={people} defaultValues={list(sheet?.audienceUsers)} />}
      <CheckGroup label="Who can mark rows and edit cells" name="editorRoles" options={[{ value: "all", label: "Everyone who can see it" }, ...roleOptions]} defaultValues={list(sheet?.editorRoles || sheet?.ownerRole || data.session.role)} />
      {people.length > 0 && <CheckGroup label="Also these editors" name="editorUsers" options={people} defaultValues={list(sheet?.editorUsers)} />}
      {editing ? (
        <TextAreaField label="Notes" name="description" defaultValue={sheet?.description || ""} />
      ) : (
        <>
          <Field label="Upload file" wide hint={fileError || (fileName ? `${fileName} loaded below.` : "Excel (.xlsx), CSV or TSV")}>
            <label className="flex cursor-pointer items-center gap-3 rounded-[12px] border border-dashed px-4 py-3 text-sm text-muted-foreground hover:bg-muted/50">
              <FileUp className="h-4 w-4" />
              <span>{fileName || "Choose a file"}</span>
              <Input type="file" accept=".xlsx,.xls,.csv,.tsv,.txt" className="hidden" onChange={(e) => loadFile(e.target.files?.[0])} />
            </label>
          </Field>
          <Field label="Rows" wide hint={preview ? `${preview.rows} rows · ${preview.columns} columns${preview.duplicates ? ` · ${preview.duplicates} duplicate phone numbers` : ""}` : "Paste with the header row first."}>
            <Textarea value={paste} onChange={(e) => setPaste(e.target.value)} rows={6} required className="no-scrollbar font-mono text-xs" placeholder={"Company\tContact\tPhone\tNext action\nAcme Pvt Ltd\tRavi\t9999999999\tCall today"} />
          </Field>
        </>
      )}
    </FormDialog>
  );
}
