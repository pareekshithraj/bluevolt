// Formatting and small helpers shared by every portal page.

export type DateValue = string | Date | null | undefined;

const tz = "Asia/Kolkata";
const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: tz });
const shortDateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: tz });
const timeFmt = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: tz });
const dateTimeFmt = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: tz });
const dayKeyFmt = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: tz });
const numberFmt = new Intl.NumberFormat("en-IN");
const inrFmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export function toDate(value: DateValue): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export const fmtDate = (v: DateValue) => { const d = toDate(v); return d ? dateFmt.format(d) : "—"; };
export const fmtShortDate = (v: DateValue) => { const d = toDate(v); return d ? shortDateFmt.format(d) : "—"; };
export const fmtTime = (v: DateValue) => { const d = toDate(v); return d ? timeFmt.format(d) : "—"; };
export const fmtDateTime = (v: DateValue) => { const d = toDate(v); return d ? dateTimeFmt.format(d) : "—"; };
export const fmtNumber = (n: number) => numberFmt.format(n);
export const fmtInr = (n: number | null | undefined) => (n === null || n === undefined ? "—" : inrFmt.format(n));
export const dayKey = (v: DateValue) => { const d = toDate(v); return d ? dayKeyFmt.format(d) : ""; };
export const isToday = (v: DateValue) => dayKey(v) === dayKey(new Date());

export function timeAgo(value: DateValue) {
  const date = toDate(value);
  if (!date) return "—";
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return dateFmt.format(date);
}

/** Value for <input type="date">. */
export function inputDate(value: DateValue) {
  const d = toDate(value);
  return d ? dayKeyFmt.format(d) : "";
}

/** Value for <input type="datetime-local"> in IST. */
export function inputDateTime(value: DateValue) {
  const d = toDate(value);
  if (!d) return "";
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour") === "24" ? "00" : get("hour")}:${get("minute")}`;
}

/** <input type="datetime-local"> value (IST wall time) → ISO string with the IST offset. */
export function istToIso(value?: string) {
  if (!value) return "";
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? `${value}:00+05:30` : value;
}

export function friendlyError(error: unknown, fallback = "That didn't work. Please try again.") {
  const text = error instanceof Error ? error.message : String(error || "");
  if (!text || text === "[object Object]" || text === "[object Event]") return fallback;
  if (/server action|failed to fetch|network|prisma|database|neon|timeout|temporarily unavailable/i.test(text)) {
    return "The portal is temporarily unavailable. Refresh and try again.";
  }
  return text;
}

export function downloadCsv(fileName: string, rows: Record<string, string | number | null | undefined>[]) {
  if (!rows.length) return false;
  const headers = Object.keys(rows[0]);
  const escape = (value: string | number | null | undefined) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.join(","), ...rows.map((row) => headers.map((h) => escape(row[h])).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
  return true;
}

// Documents keep their workflow state as "Label: value" lines in notes.
export const documentApproved = (notes?: string | null) => (notes || "").includes("Approval status: Approved");
export const documentPending = (notes?: string | null) => (notes || "").includes("Approval status: Pending");
export function documentMeta(notes: string | null | undefined, label: string) {
  const match = (notes || "").match(new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}:\\s*(.*)$`, "im"));
  return match?.[1]?.trim() || "";
}
export function documentStatus(notes?: string | null) {
  const workflow = documentMeta(notes, "Workflow status");
  if (workflow) return workflow;
  if (documentApproved(notes)) return "Released";
  if (documentPending(notes)) return "Awaiting approval";
  return "Draft";
}
export function cleanDocumentNotes(notes?: string | null) {
  return (notes || "")
    .split(/\r?\n/)
    .filter((line) => !/^(Approval status|Workflow status|Approved by|Signed at|Released at|Sent status|Downloaded status|Signature):/.test(line))
    .join("\n")
    .trim();
}

const AUDIT_LABELS: Record<string, string> = {
  "attendance.clock_in": "Clocked in",
  "attendance.clock_out": "Clocked out",
  "employee.create": "Employee added",
  "employee.update": "Employee updated",
  "employee.delete": "Employee removed",
  "employee.login": "Signed in",
  "employee.logout": "Signed out",
  "leave.create": "Leave requested",
  "leave.approve": "Leave approved",
  "leave.reject": "Leave rejected",
  "expense.create": "Expense submitted",
  "expense.approve": "Expense approved",
  "expense.reject": "Expense rejected",
  "document.create": "Document created",
  "document.approve": "Document approved",
  "document.reject": "Document rejected",
  "crm.import": "CRM sheet imported",
  "crm.approve": "CRM sheet approved",
  "role.update": "Role updated",
  "role.create": "Role created",
  "role.delete": "Role deleted",
  "payroll.create": "Payroll record added",
  "payroll.update": "Payroll updated",
  "task.create": "Task created",
  "task.update": "Task updated",
};

export function auditLabel(action: string) {
  return AUDIT_LABELS[action] || action.split(".").map((part) => part.replace(/_/g, " ")).join(" · ").replace(/^\w/, (c) => c.toUpperCase());
}
