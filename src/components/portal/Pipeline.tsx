"use client";

import { DragEvent, FormEvent, useEffect, useMemo, useState, useTransition } from "react";
import { AlarmClock, ArrowDownRight, ArrowUpRight, CalendarClock, LayoutGrid, List, MessageCircle, Minus, Plus, X as XIcon } from "lucide-react";
import { saveAdLead, updatePipelineLead } from "@/app/actions/ads";
import { AD_LEAD_STAGES, LEAD_SOURCES, OPEN_STAGES, type AdLead } from "@/lib/ads/stages";
import base from "./AdsTab.module.css";
import css from "./Pipeline.module.css";

function money(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}
function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
function shortDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}
/** ISO → value for <input type="datetime-local"> in the viewer's time zone. */
function toLocalInput(iso: string) {
  if (!iso) return "";
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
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

/* ---------------- This month vs last month ---------------- */

function monthBounds(offset: number) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const end = new Date(now.getFullYear(), now.getMonth() + offset + 1, 1);
  return { start, end };
}

function Delta({ now, before, format }: { now: number; before: number; format: (n: number) => string }) {
  const diff = now - before;
  const Icon = diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : Minus;
  const tone = diff > 0 ? css.up : diff < 0 ? css.down : css.flat;
  return (
    <span className={`${css.delta} ${tone}`}>
      <Icon size={13} aria-hidden /> {diff === 0 ? "Same as" : `${diff > 0 ? "+" : "−"}${format(Math.abs(diff))} vs`} last month ({format(before)})
    </span>
  );
}

function MonthCompare({ leads }: { leads: AdLead[] }) {
  const stats = useMemo(() => {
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
  const n = (value: number) => String(value);
  const monthName = new Date().toLocaleDateString("en-IN", { month: "long" });

  return (
    <div className={css.compare}>
      <div className={base.stat}>
        <span>New leads · {monthName}</span>
        <strong>{stats.current.added}</strong>
        <Delta now={stats.current.added} before={stats.previous.added} format={n} />
      </div>
      <div className={base.stat}>
        <span>Schools won · {monthName}</span>
        <strong>{stats.current.won}</strong>
        <Delta now={stats.current.won} before={stats.previous.won} format={n} />
      </div>
      <div className={`${base.stat} ${base.statAccent}`}>
        <span>Value won · {monthName}</span>
        <strong>{money(stats.current.value)}</strong>
        <Delta now={stats.current.value} before={stats.previous.value} format={money} />
      </div>
      <div className={base.stat}>
        <span>Open pipeline</span>
        <strong>{money(stats.openValue)}</strong>
        <em>{stats.openCount} open deals</em>
      </div>
    </div>
  );
}

/* ---------------- Follow-ups ---------------- */

function FollowUps({ leads, onOpen, onSnooze }: { leads: AdLead[]; onOpen: (lead: AdLead) => void; onSnooze: (lead: AdLead, days: number) => void }) {
  const now = new Date();
  const due = leads
    .filter((lead) => ["overdue", "today"].includes(followState(lead, now)))
    .sort((a, b) => a.reminderAt.localeCompare(b.reminderAt));
  const noFollowUp = leads.filter((lead) => OPEN_STAGES.includes(lead.stage) && !lead.reminderAt).length;

  return (
    <div className={base.panel}>
      <div className={base.panelHead}>
        <div>
          <h3 className={base.panelTitle}>Follow-ups due</h3>
          <span className={base.muted}>
            {due.length === 0 ? "Nothing due today." : `${due.length} to do today.`}
            {noFollowUp > 0 && ` ${noFollowUp} open ${noFollowUp === 1 ? "deal has" : "deals have"} no follow-up date.`}
          </span>
        </div>
      </div>
      {due.length > 0 && (
        <ul className={css.followList}>
          {due.map((lead) => {
            const state = followState(lead, now);
            return (
              <li key={lead.id} className={css.followItem}>
                <span className={state === "overdue" ? css.overdue : css.today}>
                  <AlarmClock size={13} aria-hidden /> {state === "overdue" ? "Overdue" : "Today"} · {shortDateTime(lead.reminderAt)}
                </span>
                <button type="button" className={css.followMain} onClick={() => onOpen(lead)}>
                  <strong>{lead.school}</strong>
                  <span>{lead.nextAction || "Follow up"} · {lead.contactName}</span>
                </button>
                <div className={css.followActions}>
                  {lead.phone && (
                    <a className={base.iconButton} href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${lead.contactName}`}>
                      <MessageCircle size={13} />
                    </a>
                  )}
                  <button type="button" className={base.iconButton} onClick={() => onSnooze(lead, 1)}>Tomorrow</button>
                  <button type="button" className={base.iconButton} onClick={() => onSnooze(lead, 3)}>+3 days</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------------- Board ---------------- */

function LeadCard({ lead, onOpen, onDragStart }: { lead: AdLead; onOpen: () => void; onDragStart: (event: DragEvent) => void }) {
  const state = followState(lead, new Date());
  return (
    <button type="button" className={css.card} draggable onDragStart={onDragStart} onClick={onOpen}>
      <span className={css.cardTitle}>{lead.school}</span>
      <span className={css.cardSub}>{lead.contactName}</span>
      <span className={css.cardRow}>
        {lead.estimatedValue > 0 && <span className={css.cardValue}>{money(lead.estimatedValue)}</span>}
        <span className={css.cardSource}>{lead.source}</span>
      </span>
      {state !== "none" && (
        <span className={state === "overdue" ? css.overdue : state === "today" ? css.today : css.upcoming}>
          <CalendarClock size={12} aria-hidden /> {state === "overdue" ? "Overdue · " : ""}{shortDateTime(lead.reminderAt)}
        </span>
      )}
    </button>
  );
}

function Board({ leads, onOpen, onMove }: { leads: AdLead[]; onOpen: (lead: AdLead) => void; onMove: (lead: AdLead, stage: string) => void }) {
  const [over, setOver] = useState<string>("");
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
    <div className={css.board}>
      {AD_LEAD_STAGES.map((stage) => {
        const items = byStage.get(stage) || [];
        const value = items.reduce((sum, lead) => sum + lead.estimatedValue, 0);
        return (
          <div
            key={stage}
            className={`${css.column} ${over === stage ? css.columnOver : ""}`}
            onDragOver={(event) => { event.preventDefault(); setOver(stage); }}
            onDragLeave={() => setOver((current) => (current === stage ? "" : current))}
            onDrop={drop(stage)}
          >
            <div className={css.columnHead}>
              <strong>{stage}</strong>
              <span>{items.length}</span>
            </div>
            {value > 0 && <span className={css.columnValue}>{money(value)}</span>}
            <div className={css.columnBody}>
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
              {items.length === 0 && <span className={css.emptyColumn}>Drop here</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function LeadTable({ leads, onOpen }: { leads: AdLead[]; onOpen: (lead: AdLead) => void }) {
  return (
    <div className={base.tableWrap}>
      <table className={base.table}>
        <thead>
          <tr><th>School</th><th>Contact</th><th>Source</th><th>Stage</th><th>Next follow-up</th><th className={base.num}>Value</th><th>Added</th></tr>
        </thead>
        <tbody>
          {leads.map((lead) => {
            const state = followState(lead, new Date());
            return (
              <tr key={lead.id} className={css.clickRow} onClick={() => onOpen(lead)}>
                <td><span className={base.cellTitle}>{lead.school}</span></td>
                <td><span className={base.cellTitle}>{lead.contactName}</span>{lead.phone && <span className={base.cellSub}>{lead.phone}</span>}</td>
                <td className={base.cellSub}>{lead.source}</td>
                <td>{lead.stage}</td>
                <td>
                  {state === "none" ? <span className={base.cellSub}>–</span> : (
                    <span className={state === "overdue" ? css.overdue : state === "today" ? css.today : css.upcoming}>
                      {state === "overdue" ? "Overdue · " : ""}{shortDateTime(lead.reminderAt)}
                    </span>
                  )}
                  {lead.nextAction && <span className={base.cellSub}>{lead.nextAction}</span>}
                </td>
                <td className={base.num}>{lead.estimatedValue > 0 ? money(lead.estimatedValue) : "–"}</td>
                <td className={base.cellSub}>{shortDate(lead.createdAt)}</td>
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
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const save = (event: FormEvent) => {
    event.preventDefault();
    setError("");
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
        onSaved();
        onClose();
      } else setError(result.error || "Could not save.");
    });
  };

  const closed = stage === "Won" || stage === "Lost";

  return (
    <div className={css.drawerBackdrop} onClick={onClose}>
      <form className={css.drawer} onSubmit={save} onClick={(event) => event.stopPropagation()} aria-label={`Edit ${lead.school}`}>
        <div className={css.drawerHead}>
          <div>
            <h3 className={base.panelTitle}>{lead.school}</h3>
            <span className={base.muted}>{lead.contactName} · {lead.source} · added {shortDate(lead.createdAt)}</span>
          </div>
          <button type="button" className={base.iconButton} onClick={onClose} aria-label="Close"><XIcon size={15} /></button>
        </div>

        {lead.phone && (
          <a className={css.waButton} href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer">
            <MessageCircle size={14} /> WhatsApp {lead.phone}
          </a>
        )}

        <label className={base.field}>
          <span>Stage</span>
          <select value={stage} onChange={(event) => setStage(event.target.value)}>
            {AD_LEAD_STAGES.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>

        {!closed && (
          <>
            <label className={base.field}><span>Next step</span><input value={nextAction} onChange={(event) => setNextAction(event.target.value)} placeholder="e.g. Send pricing PDF" /></label>
            <label className={base.field}>
              <span>Follow up on</span>
              <input type="datetime-local" value={reminder} onChange={(event) => setReminder(event.target.value)} />
            </label>
            <div className={css.quickDates}>
              {[["Tomorrow", 1], ["In 3 days", 3], ["Next week", 7]].map(([label, days]) => (
                <button key={label} type="button" className={base.iconButton} onClick={() => setReminder(toLocalInput(inDays(Number(days))))}>{label}</button>
              ))}
              {reminder && <button type="button" className={base.iconButton} onClick={() => setReminder("")}>Clear</button>}
            </div>
          </>
        )}

        <label className={base.field}><span>Deal value (₹/year)</span><input value={value} onChange={(event) => setValue(event.target.value)} inputMode="numeric" /></label>
        <label className={base.field}><span>Notes</span><textarea className={css.notes} rows={5} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>

        {error && <p className={base.errorText}>{error}</p>}
        <div className={css.drawerFoot}>
          <button type="button" className={base.iconButton} onClick={onClose}>Cancel</button>
          <button type="submit" className={base.primaryButton} disabled={saving}>{saving ? "Saving…" : "Save"}</button>
        </div>
      </form>
    </div>
  );
}

/* ---------------- Add lead ---------------- */

function AddLead({ ads, onSaved, onCancel }: { ads: string[]; onSaved: () => void; onCancel: () => void }) {
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState("");
  const [source, setSource] = useState<string>(LEAD_SOURCES[0]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    setError("");
    startSaving(async () => {
      const result = await saveAdLead({
        contactName: data.contactName,
        school: data.school,
        phone: data.phone,
        source,
        city: data.city,
        students: data.students,
        adName: data.adName,
        estimatedValue: data.estimatedValue,
        reminderAt: data.reminderAt ? new Date(data.reminderAt).toISOString() : undefined,
      });
      if (result.success) {
        form.reset();
        onSaved();
      } else setError(result.error || "Could not save.");
    });
  };

  return (
    <form className={base.leadForm} onSubmit={submit}>
      <label className={base.field}><span>School</span><input name="school" required placeholder="School name" /></label>
      <label className={base.field}><span>Contact name</span><input name="contactName" required /></label>
      <label className={base.field}><span>Phone / WhatsApp</span><input name="phone" inputMode="tel" placeholder="+91" /></label>
      <label className={base.field}>
        <span>Source</span>
        <select value={source} onChange={(event) => setSource(event.target.value)}>
          {LEAD_SOURCES.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
      <label className={base.field}><span>City</span><input name="city" /></label>
      <label className={base.field}><span>Students</span><input name="students" inputMode="numeric" /></label>
      {source.startsWith("Meta") && ads.length > 0 ? (
        <label className={base.field}>
          <span>Came from ad</span>
          <select name="adName" defaultValue="">
            <option value="">Not sure</option>
            {ads.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
      ) : <span />}
      <label className={base.field}><span>Deal value (₹/year)</span><input name="estimatedValue" inputMode="numeric" /></label>
      <label className={base.field}><span>First follow-up</span><input name="reminderAt" type="datetime-local" defaultValue={toLocalInput(inDays(1))} /></label>
      <div className={base.formActions}>
        {error && <span className={base.errorText}>{error}</span>}
        <button type="button" className={base.iconButton} onClick={onCancel}>Cancel</button>
        <button className={base.primaryButton} type="submit" disabled={saving}><Plus size={14} /> {saving ? "Saving…" : "Add lead"}</button>
      </div>
    </form>
  );
}

/* ---------------- Pipeline ---------------- */

export default function Pipeline({ leads, ads, error, onChanged }: { leads: AdLead[]; ads: string[]; error?: string; onChanged: () => void }) {
  const [view, setView] = useState<"board" | "list">("board");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<AdLead | null>(null);
  const [local, setLocal] = useState<AdLead[]>(leads);
  const [actionError, setActionError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => setLocal(leads), [leads]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return local;
    return local.filter((lead) => `${lead.school} ${lead.contactName} ${lead.phone} ${lead.source}`.toLowerCase().includes(q));
  }, [local, query]);

  const patch = async (lead: AdLead, change: Partial<AdLead>, request: Parameters<typeof updatePipelineLead>[0]) => {
    setActionError("");
    const before = local;
    setLocal((current) => current.map((item) => (item.id === lead.id ? { ...item, ...change, updatedAt: new Date().toISOString() } : item)));
    const result = await updatePipelineLead(request);
    if (!result.success) {
      setLocal(before);
      setActionError(result.error || "Could not update.");
    } else onChanged();
  };

  const move = (lead: AdLead, stage: string) => {
    const closed = stage === "Won" || stage === "Lost";
    patch(lead, { stage, ...(closed ? { reminderAt: "" } : {}) }, { id: lead.id, stage });
  };

  const snooze = (lead: AdLead, days: number) => {
    const reminderAt = inDays(days);
    patch(lead, { reminderAt }, { id: lead.id, reminderAt });
  };

  return (
    <>
      <MonthCompare leads={local} />
      <FollowUps leads={local} onOpen={setEditing} onSnooze={snooze} />

      <div className={base.panel}>
        <div className={base.panelHead}>
          <div>
            <h3 className={base.panelTitle}>Pipeline</h3>
            <span className={base.muted}>Drag a school to the next stage, or click it to update the follow-up and notes.</span>
          </div>
          <div className={css.tools}>
            <input className={css.search} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search schools" aria-label="Search leads" />
            <div className={css.toggle} role="group" aria-label="View">
              <button type="button" className={view === "board" ? css.toggleOn : ""} onClick={() => setView("board")} aria-pressed={view === "board"}><LayoutGrid size={14} /> Board</button>
              <button type="button" className={view === "list" ? css.toggleOn : ""} onClick={() => setView("list")} aria-pressed={view === "list"}><List size={14} /> List</button>
            </div>
            <button className={base.primaryButton} type="button" onClick={() => setAdding((open) => !open)}><Plus size={14} /> Add lead</button>
          </div>
        </div>

        {adding && <AddLead ads={ads} onSaved={() => { setAdding(false); onChanged(); }} onCancel={() => setAdding(false)} />}
        {(error || actionError) && <p className={base.errorText}>{error || actionError}</p>}

        {local.length === 0 ? (
          <p className={base.muted}>No leads yet. Add the first school that contacted you.</p>
        ) : view === "board" ? (
          <Board leads={shown} onOpen={setEditing} onMove={move} />
        ) : (
          <LeadTable leads={shown} onOpen={setEditing} />
        )}
      </div>

      {editing && <LeadEditor lead={editing} onClose={() => setEditing(null)} onSaved={onChanged} />}
    </>
  );
}
