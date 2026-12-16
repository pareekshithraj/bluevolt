"use client";

// Sales pipeline: month compare cards, follow-ups due (Fee-activity style),
// and the drag-and-drop board / list. Schools24 look, Tailwind only.

import { DragEvent, FormEvent, useEffect, useMemo, useState, useTransition } from "react";
import { AlarmClock, ArrowDownRight, ArrowUpRight, CalendarClock, LayoutGrid, List, Loader2, MessageCircle, Minus, PartyPopper, Plus, Search, Trophy, Users } from "lucide-react";
import { toast } from "sonner";
import { saveAdLead, updatePipelineLead } from "@/app/actions/ads";
import { AD_LEAD_STAGES, LEAD_SOURCES, OPEN_STAGES, type AdLead } from "@/lib/ads/stages";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Field, FormDialog, SelectField, TextField } from "@/components/portal-ui/forms";
import { ActivityRow, DashedEmpty, FeatureCard, SectionHead } from "@/components/portal-ui/dashboard-parts";
import { Segmented } from "@/components/portal-ui/scaffold";

const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const shortDateTime = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const waLink = (phone: string) => `https://wa.me/${phone.replace(/[^0-9]/g, "").replace(/^(\d{10})$/, "91$1")}`;

/** ISO → value for <input type="datetime-local"> in the viewer's time zone. */
function toLocalInput(iso: string) {
  if (!iso) return "";
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
function inDays(days: number, hour = 10) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

type FollowState = "overdue" | "today" | "upcoming" | "none";
function followState(lead: AdLead, now: Date): FollowState {
  if (!lead.reminderAt || !OPEN_STAGES.includes(lead.stage)) return "none";
  const due = new Date(lead.reminderAt);
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);
  if (due < now) return "overdue";
  if (due <= endOfToday) return "today";
  return "upcoming";
}
const FOLLOW_TONE: Record<FollowState, string> = {
  overdue: "text-red-600 dark:text-red-400",
  today: "text-amber-700 dark:text-amber-400",
  upcoming: "text-[#71717a]",
  none: "text-[#71717a]",
};

/* ---------------- This month vs last month ---------------- */

function monthBounds(offset: number) {
  const now = new Date();
  return { start: new Date(now.getFullYear(), now.getMonth() + offset, 1), end: new Date(now.getFullYear(), now.getMonth() + offset + 1, 1) };
}

function deltaText(now: number, before: number, format: (n: number) => string) {
  const diff = now - before;
  const Icon = diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : Minus;
  return (
    <span className="inline-flex items-center gap-1">
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {diff === 0 ? "Same as" : `${diff > 0 ? "+" : "−"}${format(Math.abs(diff))} vs`} {new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1).toLocaleDateString("en-IN", { month: "short" })}
    </span>
  );
}

export function useMonthStats(leads: AdLead[]) {
  return useMemo(() => {
    const calc = (offset: number) => {
      const { start, end } = monthBounds(offset);
      const inMonth = (iso: string) => {
        const date = new Date(iso);
        return date >= start && date < end;
      };
      const added = leads.filter((lead) => inMonth(lead.createdAt)).length;
      // Won date isn't stored separately; the last update of a Won lead is when it closed.
      const won = leads.filter((lead) => lead.stage === "Won" && inMonth(lead.updatedAt));
      return { added, won: won.length, value: won.reduce((sum, lead) => sum + lead.estimatedValue, 0) };
    };
    const open = leads.filter((lead) => OPEN_STAGES.includes(lead.stage));
    return { current: calc(0), previous: calc(-1), openCount: open.length, openValue: open.reduce((sum, lead) => sum + lead.estimatedValue, 0) };
  }, [leads]);
}

/* ---------------- Follow-ups ---------------- */

function FollowUps({ leads, onOpen, onSnooze }: { leads: AdLead[]; onOpen: (lead: AdLead) => void; onSnooze: (lead: AdLead, days: number) => void }) {
  const now = new Date();
  const due = leads.filter((lead) => ["overdue", "today"].includes(followState(lead, now))).sort((a, b) => a.reminderAt.localeCompare(b.reminderAt));
  const noFollowUp = leads.filter((lead) => OPEN_STAGES.includes(lead.stage) && !lead.reminderAt).length;

  return (
    <section className="min-w-0">
      <SectionHead title="Follow-ups due" />
      <p className="mt-2 text-sm font-medium text-[#71717a]">
        {due.length === 0 ? "Nothing due today." : `${due.length} to do today.`}
        {noFollowUp > 0 && ` ${noFollowUp} open ${noFollowUp === 1 ? "deal has" : "deals have"} no follow-up date.`}
      </p>
      <div className="mt-4 space-y-2">
        {due.length === 0 ? (
          <DashedEmpty icon={PartyPopper}>You&apos;re caught up on follow-ups.</DashedEmpty>
        ) : (
          due.map((lead, i) => {
            const state = followState(lead, now);
            return (
              <ActivityRow
                key={lead.id}
                first={i === 0}
                tile={
                  <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] text-white", state === "overdue" ? "bg-[#d97706]" : "bg-[#1e3a8a]")}>
                    <AlarmClock className="h-[18px] w-[18px]" />
                  </span>
                }
                title={
                  <button type="button" onClick={() => onOpen(lead)} className="truncate text-left hover:text-[#2563eb]">
                    {lead.school}
                  </button>
                }
                detail={
                  <>
                    <span className={cn("font-medium", FOLLOW_TONE[state])}>{state === "overdue" ? "Overdue" : "Today"} · {shortDateTime(lead.reminderAt)}</span> · {lead.nextAction || "Follow up"} · {lead.contactName}
                  </>
                }
                aside={
                  <div className="flex shrink-0 gap-1.5">
                    {lead.phone && (
                      <Button size="icon" variant="outline" className="h-8 w-8" asChild>
                        <a href={waLink(lead.phone)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${lead.contactName}`}>
                          <MessageCircle />
                        </a>
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => onSnooze(lead, 1)}>
                      Tomorrow
                    </Button>
                    <Button size="sm" variant="ghost" className="hidden sm:inline-flex" onClick={() => onSnooze(lead, 3)}>
                      +3 days
                    </Button>
                  </div>
                }
              />
            );
          })
        )}
      </div>
    </section>
  );
}

/* ---------------- Board ---------------- */

const STAGE_DOT: Record<string, string> = { New: "#2563eb", Contacted: "#1e3a8a", "Demo booked": "#c98500", Demo: "#c98500", Proposal: "#7c3aed", Won: "#0ca30c", Lost: "#a1a1aa" };

function LeadCard({ lead, onOpen, onDragStart }: { lead: AdLead; onOpen: () => void; onDragStart: (event: DragEvent) => void }) {
  const state = followState(lead, new Date());
  return (
    <button
      type="button"
      draggable
      onDragStart={onDragStart}
      onClick={onOpen}
      className="block w-full cursor-grab rounded-[12px] bg-white p-3 text-left shadow-[0_8px_20px_-14px_rgba(0,0,0,0.45)] ring-1 ring-black/[0.05] transition-shadow hover:shadow-[0_14px_30px_-14px_rgba(0,0,0,0.45)] active:cursor-grabbing dark:bg-white/[0.06] dark:ring-white/10"
    >
      <span className="block truncate text-sm font-semibold text-[#0a0a0a] dark:text-foreground">{lead.school}</span>
      <span className="block truncate text-xs text-[#71717a]">{lead.contactName}</span>
      <span className="mt-2 flex items-center justify-between gap-2 text-xs">
        {lead.estimatedValue > 0 ? <span className="font-semibold tabular-nums text-[#0a0a0a] dark:text-foreground">{money(lead.estimatedValue)}</span> : <span />}
        <span className="truncate rounded-full bg-[#eef4ff] px-2 py-0.5 font-medium text-[#2563eb] dark:bg-white/10">{lead.source}</span>
      </span>
      {state !== "none" && (
        <span className={cn("mt-2 flex items-center gap-1 text-xs font-medium", FOLLOW_TONE[state])}>
          <CalendarClock className="h-3 w-3" aria-hidden /> {state === "overdue" ? "Overdue · " : ""}
          {shortDateTime(lead.reminderAt)}
        </span>
      )}
    </button>
  );
}

function Board({ leads, onOpen, onMove }: { leads: AdLead[]; onOpen: (lead: AdLead) => void; onMove: (lead: AdLead, stage: string) => void }) {
  const [over, setOver] = useState("");
  const byStage = useMemo(() => {
    const map = new Map<string, AdLead[]>(AD_LEAD_STAGES.map((stage) => [stage, []]));
    for (const lead of leads) (map.get(lead.stage) || map.get("New"))!.push(lead);
    return map;
  }, [leads]);

  const drop = (stage: string) => (event: DragEvent) => {
    event.preventDefault();
    setOver("");
    const id = Number(event.dataTransfer.getData("text/plain"));
    const lead = leads.find((item) => item.id === id);
    if (lead && lead.stage !== stage) onMove(lead, stage);
  };

  return (
    <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
      {AD_LEAD_STAGES.map((stage) => {
        const items = byStage.get(stage) || [];
        const value = items.reduce((sum, lead) => sum + lead.estimatedValue, 0);
        return (
          <div
            key={stage}
            onDragOver={(event) => {
              event.preventDefault();
              setOver(stage);
            }}
            onDragLeave={() => setOver((current) => (current === stage ? "" : current))}
            onDrop={drop(stage)}
            className={cn(
              "flex w-[230px] shrink-0 flex-col rounded-[15px] bg-[#f5f8ff] p-2.5 transition-colors dark:bg-white/[0.03]",
              over === stage && "bg-[#eef4ff] ring-2 ring-[#2563eb]/40",
            )}
          >
            <div className="flex items-center justify-between px-1.5 pb-1">
              <span className="flex items-center gap-2 text-sm font-semibold text-[#0a0a0a] dark:text-foreground">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STAGE_DOT[stage] || "#71717a" }} aria-hidden />
                {stage}
              </span>
              <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold tabular-nums text-[#71717a] dark:bg-white/10">{items.length}</span>
            </div>
            <span className="px-1.5 pb-2 text-xs tabular-nums text-[#71717a]">{value > 0 ? money(value) : " "}</span>
            <div className="flex min-h-[120px] flex-col gap-2">
              {items.map((lead) => (
                <LeadCard
                  key={lead.id}
                  lead={lead}
                  onOpen={() => onOpen(lead)}
                  onDragStart={(event) => {
                    event.dataTransfer.setData("text/plain", String(lead.id));
                    event.dataTransfer.effectAllowed = "move";
                  }}
                />
              ))}
              {items.length === 0 && (
                <span className="flex flex-1 items-center justify-center rounded-[12px] border-2 border-dashed border-[#bfd3fb] text-xs font-medium text-[#71717a] dark:border-white/10">Drop here</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function LeadTable({ leads, onOpen }: { leads: AdLead[]; onOpen: (lead: AdLead) => void }) {
  return (
    <div className="no-scrollbar overflow-x-auto rounded-[15px] ring-1 ring-black/[0.06] dark:ring-white/10">
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="bg-[#fafafa] text-left text-xs font-medium text-[#71717a] dark:bg-white/[0.03]">
            {["School", "Contact", "Source", "Stage", "Next follow-up", "Value", "Added"].map((h) => (
              <th key={h} className={cn("px-4 py-3 font-medium", h === "Value" && "text-right")}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-black/[0.05] dark:divide-white/10">
          {leads.map((lead) => {
            const state = followState(lead, new Date());
            return (
              <tr key={lead.id} onClick={() => onOpen(lead)} className="cursor-pointer hover:bg-[#f5f8ff] dark:hover:bg-white/[0.03]">
                <td className="px-4 py-3 font-semibold text-[#0a0a0a] dark:text-foreground">{lead.school}</td>
                <td className="px-4 py-3">
                  <span className="block">{lead.contactName}</span>
                  {lead.phone && <span className="block text-xs text-[#71717a]">{lead.phone}</span>}
                </td>
                <td className="px-4 py-3 text-[#71717a]">{lead.source}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STAGE_DOT[lead.stage] || "#71717a" }} aria-hidden />
                    {lead.stage}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {state === "none" ? <span className="text-[#71717a]">–</span> : <span className={cn("block font-medium", FOLLOW_TONE[state])}>{state === "overdue" ? "Overdue · " : ""}{shortDateTime(lead.reminderAt)}</span>}
                  {lead.nextAction && <span className="block text-xs text-[#71717a]">{lead.nextAction}</span>}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{lead.estimatedValue > 0 ? money(lead.estimatedValue) : "–"}</td>
                <td className="px-4 py-3 text-[#71717a]">{shortDate(lead.createdAt)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- Editor ---------------- */

function LeadEditor({ lead, onClose, onSaved }: { lead: AdLead; onClose: () => void; onSaved: () => void }) {
  const [stage, setStage] = useState(lead.stage);
  const [nextAction, setNextAction] = useState(lead.nextAction);
  const [reminder, setReminder] = useState(toLocalInput(lead.reminderAt));
  const [value, setValue] = useState(lead.estimatedValue ? String(lead.estimatedValue) : "");
  const [notes, setNotes] = useState(lead.notes);
  const [saving, startSaving] = useTransition();

  const save = (event: FormEvent) => {
    event.preventDefault();
    startSaving(async () => {
      const result = await updatePipelineLead({
        id: lead.id,
        stage,
        nextAction,
        reminderAt: reminder ? new Date(reminder).toISOString() : null,
        estimatedValue: Number(value || 0),
        notes,
      });
      if (result.success) {
        toast.success("Lead updated.");
        onSaved();
        onClose();
      } else toast.error(result.error || "Could not save.");
    });
  };

  const closed = stage === "Won" || stage === "Lost";

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="no-scrollbar max-w-lg rounded-[18px] p-0 sm:p-0">
        <form onSubmit={save}>
          <DialogHeader className="px-6 pb-2 pt-6 text-left">
            <DialogTitle className="text-lg font-semibold">{lead.school}</DialogTitle>
            <DialogDescription>
              {lead.contactName} · {lead.source} · added {shortDate(lead.createdAt)}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 px-6 py-4">
            {lead.phone && (
              <a
                href={waLink(lead.phone)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-[10px] bg-[#16a34a] text-sm font-semibold text-white hover:bg-[#15803d]"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp {lead.phone}
              </a>
            )}
            <Field label="Stage">
              <Select value={stage} onValueChange={setStage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AD_LEAD_STAGES.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            {!closed && (
              <>
                <Field label="Next step" htmlFor="lead-next">
                  <Input id="lead-next" value={nextAction} onChange={(e) => setNextAction(e.target.value)} placeholder="e.g. Send pricing PDF" />
                </Field>
                <Field label="Follow up on" htmlFor="lead-reminder">
                  <Input id="lead-reminder" type="datetime-local" value={reminder} onChange={(e) => setReminder(e.target.value)} />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(
                      [
                        ["Tomorrow", 1],
                        ["In 3 days", 3],
                        ["Next week", 7],
                      ] as const
                    ).map(([label, days]) => (
                      <Button key={label} type="button" size="sm" variant="outline" className="h-7 rounded-full text-xs" onClick={() => setReminder(toLocalInput(inDays(days)))}>
                        {label}
                      </Button>
                    ))}
                    {reminder && (
                      <Button type="button" size="sm" variant="ghost" className="h-7 rounded-full text-xs" onClick={() => setReminder("")}>
                        Clear
                      </Button>
                    )}
                  </div>
                </Field>
              </>
            )}
            <Field label="Deal value (₹/year)" htmlFor="lead-value">
              <Input id="lead-value" value={value} onChange={(e) => setValue(e.target.value)} inputMode="numeric" />
            </Field>
            <Field label="Notes" htmlFor="lead-notes">
              <Textarea id="lead-notes" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </Field>
          </div>
          <DialogFooter className="gap-2 border-t bg-muted/40 px-6 py-4 sm:gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="animate-spin" />} Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Add lead ---------------- */

function AddLead({ open, onOpenChange, ads, onSaved }: { open: boolean; onOpenChange: (o: boolean) => void; ads: string[]; onSaved: () => void }) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Add lead"
      description="A school that contacted you. The first follow-up defaults to tomorrow 10 am."
      submitLabel="Add lead"
      success="Lead added."
      wide
      onSubmit={async (data) => {
        const result = await saveAdLead({
          contactName: data.contactName,
          school: data.school,
          phone: data.phone,
          source: data.source || LEAD_SOURCES[0],
          city: data.city,
          students: data.students,
          adName: data.adName,
          estimatedValue: data.estimatedValue,
          reminderAt: data.reminderAt ? new Date(data.reminderAt).toISOString() : undefined,
        });
        if (result.success) onSaved();
        return result;
      }}
    >
      <TextField label="School" name="school" required placeholder="School name" />
      <TextField label="Contact name" name="contactName" required />
      <TextField label="Phone / WhatsApp" name="phone" inputMode="tel" placeholder="+91" />
      <SelectField label="Source" name="source" options={[...LEAD_SOURCES]} defaultValue={LEAD_SOURCES[0]} />
      <TextField label="City" name="city" />
      <TextField label="Students" name="students" inputMode="numeric" />
      {ads.length > 0 && <SelectField label="Came from ad (Meta leads)" name="adName" options={[{ value: "", label: "Not sure" }, ...ads]} defaultValue="" />}
      <TextField label="Deal value (₹/year)" name="estimatedValue" inputMode="numeric" />
      <TextField label="First follow-up" name="reminderAt" type="datetime-local" defaultValue={toLocalInput(inDays(1))} />
    </FormDialog>
  );
}

/* ---------------- Pipeline ---------------- */

/** Month-compare feature cards for the left card column. */
function PipelineCards({ leads }: { leads: AdLead[] }) {
  const stats = useMonthStats(leads);
  const month = new Date().toLocaleDateString("en-IN", { month: "long" });
  return (
    <>
      <FeatureCard
        variant="teal"
        label={`Schools won · ${month}`}
        value={String(stats.current.won)}
        icon={Trophy}
        footLeft={deltaText(stats.current.won, stats.previous.won, String)}
        footRight={stats.current.value > 0 ? money(stats.current.value) : undefined}
      />
      <FeatureCard variant="amber" label={`New leads · ${month}`} value={String(stats.current.added)} icon={Users} footLeft={deltaText(stats.current.added, stats.previous.added, String)} />
    </>
  );
}

export default function Pipeline({
  leads,
  ads,
  error,
  onChanged,
  cards,
  children,
}: {
  leads: AdLead[];
  ads: string[];
  error?: string;
  onChanged: () => void;
  /** Left card column beside the follow-ups list. */
  cards: React.ReactNode;
  /** Rendered between the follow-ups row and the board. */
  children?: React.ReactNode;
}) {
  const [view, setView] = useState<"board" | "list">("board");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<AdLead | null>(null);
  const [local, setLocal] = useState<AdLead[]>(leads);
  const [query, setQuery] = useState("");

  useEffect(() => setLocal(leads), [leads]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return local;
    return local.filter((lead) => `${lead.school} ${lead.contactName} ${lead.phone} ${lead.source}`.toLowerCase().includes(q));
  }, [local, query]);

  const patch = async (lead: AdLead, change: Partial<AdLead>, request: Parameters<typeof updatePipelineLead>[0]) => {
    const before = local;
    setLocal((current) => current.map((item) => (item.id === lead.id ? { ...item, ...change, updatedAt: new Date().toISOString() } : item)));
    const result = await updatePipelineLead(request);
    if (!result.success) {
      setLocal(before);
      toast.error(result.error || "Could not update.");
    } else onChanged();
  };

  const move = (lead: AdLead, stage: string) => {
    const closed = stage === "Won" || stage === "Lost";
    void patch(lead, { stage, ...(closed ? { reminderAt: "" } : {}) }, { id: lead.id, stage });
  };
  const snooze = (lead: AdLead, days: number) => {
    const reminderAt = inDays(days);
    void patch(lead, { reminderAt }, { id: lead.id, reminderAt });
  };

  return (
    <>
      <div className="grid gap-6 pt-2 lg:grid-cols-[240px_minmax(0,1fr)] xl:gap-10">
        <div className="grid content-start gap-3 sm:grid-cols-3 lg:grid-cols-1">
          {cards}
          <PipelineCards leads={local} />
        </div>
        <FollowUps leads={local} onOpen={setEditing} onSnooze={snooze} />
      </div>

      {children}

      <section className="mt-8 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0a0a0a] dark:text-foreground">Pipeline</h2>
            <p className="mt-1 text-sm font-medium text-[#71717a]">Drag a school to the next stage, or click it to update the follow-up and notes.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a1a1aa]" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search schools" aria-label="Search leads" className="h-9 w-48 rounded-[10px] pl-9" />
            </div>
            <Segmented
              value={view}
              onChange={setView}
              options={[
                { value: "board", label: "Board" },
                { value: "list", label: "List" },
              ]}
            />
            <Button onClick={() => setAdding(true)}>
              <Plus /> Add lead
            </Button>
          </div>
        </div>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <div className="mt-4">
          {local.length === 0 ? (
            <DashedEmpty icon={view === "board" ? LayoutGrid : List}>No leads yet. Add the first school that contacted you.</DashedEmpty>
          ) : view === "board" ? (
            <Board leads={shown} onOpen={setEditing} onMove={move} />
          ) : (
            <LeadTable leads={shown} onOpen={setEditing} />
          )}
        </div>
      </section>

      <AddLead open={adding} onOpenChange={setAdding} ads={ads} onSaved={onChanged} />
      {editing && <LeadEditor lead={editing} onClose={() => setEditing(null)} onSaved={onChanged} />}
    </>
  );
}
