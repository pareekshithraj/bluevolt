"use client";

// Dialog forms in the Schools24 style: a shadcn Dialog with labelled fields,
// a two-column grid on wider screens, and Cancel / primary buttons.

import { useState, type FormEvent, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useRunAction } from "./portal-context";
import type { ActionResult } from "./types";

export type FormValues = Record<string, string>;

/** Radix Select can't hold "", so "no value" options use this sentinel. */
const NONE = "__none__";

/** FormData → plain object; repeated names (checkbox groups) join with commas. */
export function formValues(form: HTMLFormElement): FormValues {
  const output: FormValues = {};
  for (const [key, value] of new FormData(form).entries()) {
    if (value instanceof File) continue;
    const text = value === NONE ? "" : String(value);
    output[key] = key in output ? `${output[key]},${text}` : text;
  }
  return output;
}

export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  submitLabel = "Save",
  success,
  onSubmit,
  children,
  wide = false,
  destructive = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  submitLabel?: string;
  success?: string;
  onSubmit: (values: FormValues) => Promise<ActionResult | undefined | void>;
  children: ReactNode;
  wide?: boolean;
  destructive?: boolean;
}) {
  const { run } = useRunAction();
  const [busy, setBusy] = useState(false);

  const handle = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = formValues(event.currentTarget);
    setBusy(true);
    const ok = await run(() => onSubmit(values), { success });
    setBusy(false);
    if (ok) onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("no-scrollbar rounded-[18px] p-0 sm:p-0", wide ? "max-w-2xl" : "max-w-lg")}>
        <form onSubmit={handle} className="flex flex-col">
          <DialogHeader className="px-6 pb-2 pt-6 text-left">
            <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
            {description && <DialogDescription>{description}</DialogDescription>}
          </DialogHeader>
          <div className={cn("grid gap-4 px-6 py-4", wide && "sm:grid-cols-2")}>{children}</div>
          <DialogFooter className="gap-2 border-t bg-muted/40 px-6 py-4 sm:gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant={destructive ? "destructive" : "default"} disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function Field({ label, hint, children, wide, htmlFor }: { label: string; hint?: ReactNode; children: ReactNode; wide?: boolean; htmlFor?: string }) {
  return (
    <div className={cn("grid min-w-0 gap-1.5", wide && "sm:col-span-2")}>
      <Label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function TextField({ label, hint, wide, ...props }: { label: string; hint?: ReactNode; wide?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} hint={hint} wide={wide} htmlFor={props.id || props.name}>
      <Input id={props.id || props.name} {...props} />
    </Field>
  );
}

export function TextAreaField({ label, hint, wide = true, ...props }: { label: string; hint?: ReactNode; wide?: boolean } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field label={label} hint={hint} wide={wide} htmlFor={props.id || props.name}>
      <Textarea id={props.id || props.name} rows={3} {...props} />
    </Field>
  );
}

export type Option = string | { value: string; label: string };
const optValue = (o: Option) => (typeof o === "string" ? o : o.value) || NONE;
const optLabel = (o: Option) => (typeof o === "string" ? o : o.label);

export function SelectField({
  label,
  name,
  options,
  defaultValue,
  placeholder = "Select",
  hint,
  wide,
  required,
}: {
  label: string;
  name: string;
  options: Option[];
  defaultValue?: string;
  placeholder?: string;
  hint?: ReactNode;
  wide?: boolean;
  required?: boolean;
}) {
  const fallback = defaultValue === "" ? NONE : defaultValue ?? (required && options[0] ? optValue(options[0]) : undefined);
  return (
    <Field label={label} hint={hint} wide={wide}>
      <Select name={name} defaultValue={fallback || undefined} required={required}>
        <SelectTrigger>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={optValue(o)} value={optValue(o)}>
              {optLabel(o)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

/** Multi-choice as a wrap of checkbox chips; values arrive comma-joined. */
export function CheckGroup({ label, name, options, defaultValues = [], hint, wide = true }: { label: string; name: string; options: Option[]; defaultValues?: string[]; hint?: ReactNode; wide?: boolean }) {
  return (
    <Field label={label} hint={hint} wide={wide}>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={optValue(o)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border bg-background px-3 py-1.5 text-sm transition-colors hover:bg-muted has-[:checked]:border-primary/40 has-[:checked]:bg-primary/[0.06] has-[:checked]:text-primary"
          >
            <input type="checkbox" name={name} value={optValue(o)} defaultChecked={defaultValues.includes(optValue(o))} className="h-3.5 w-3.5 accent-[hsl(var(--primary))]" />
            {optLabel(o)}
          </label>
        ))}
      </div>
    </Field>
  );
}

/** Controlled confirm step for destructive or irreversible actions. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmText = "Continue",
  destructive = true,
  success,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmText?: string;
  destructive?: boolean;
  success?: string;
  onConfirm: () => Promise<ActionResult | undefined | void>;
}) {
  const { run } = useRunAction();
  const [busy, setBusy] = useState(false);
  const confirm = async () => {
    setBusy(true);
    const ok = await run(onConfirm, { success });
    setBusy(false);
    if (ok) onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-[18px]" hideClose>
        <DialogHeader className="text-left">
          <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant={destructive ? "destructive" : "default"} onClick={confirm} disabled={busy}>
            {busy && <Loader2 className="animate-spin" />}
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Uploads a file to /api/employee/upload as soon as it's picked and puts the
 * result in hidden fields: `${name}` (url) plus fileName/fileSize/mimeType
 * when `withMeta` is set. A pasted link works too.
 */
export function UploadField({ label, name, defaultUrl = "", hint, wide = true, withMeta = false, accept }: { label: string; name: string; defaultUrl?: string; hint?: ReactNode; wide?: boolean; withMeta?: boolean; accept?: string }) {
  const [url, setUrl] = useState(defaultUrl);
  const [meta, setMeta] = useState({ fileName: "", fileSize: "", mimeType: "" });
  const [status, setStatus] = useState<"idle" | "uploading" | "error">("idle");

  const upload = async (file?: File) => {
    if (!file) return;
    setStatus("uploading");
    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/employee/upload", { method: "POST", body });
      const result = await response.json();
      if (!result.success) throw new Error(result.error || "Upload failed");
      setUrl(result.url);
      setMeta({ fileName: result.fileName, fileSize: String(result.fileSize), mimeType: result.mimeType });
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  };

  return (
    <Field label={label} wide={wide} hint={status === "error" ? <span className="text-destructive">Upload failed. Try again or paste a link.</span> : hint}>
      <div className="flex gap-2">
        <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste a link or upload" className="min-w-0 flex-1" />
        <Button type="button" variant="outline" disabled={status === "uploading"} asChild>
          <label className="cursor-pointer">
            {status === "uploading" ? <Loader2 className="animate-spin" /> : null}
            {status === "uploading" ? "Uploading" : "Upload"}
            <input type="file" className="hidden" accept={accept} onChange={(e) => upload(e.target.files?.[0])} />
          </label>
        </Button>
      </div>
      <input type="hidden" name={name} value={url} />
      {withMeta && (
        <>
          <input type="hidden" name="fileName" value={meta.fileName} />
          <input type="hidden" name="fileSize" value={meta.fileSize} />
          <input type="hidden" name="mimeType" value={meta.mimeType} />
        </>
      )}
    </Field>
  );
}
