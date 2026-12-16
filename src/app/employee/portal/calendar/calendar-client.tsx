"use client";

// Calendar: one place for events and meetings. Month grid on the left, the
// picked day's agenda in the side panel. Saving an event notifies the people
// it's for, and events for everyone can also go to team chat.

import { useMemo, useState } from "react";
import { CalendarDays, CalendarPlus, ChevronLeft, ChevronRight, Clock, MapPin, Pencil, Plus, Trash2, Users, Video } from "lucide-react";
import { deleteEmployeeEntity, saveMeeting } from "@/app/actions/employee-portal";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CheckGroup, ConfirmDialog, FormDialog, TextAreaField, TextField } from "@/components/portal-ui/forms";
import { dayKey, fmtTime, inputDateTime, istToIso, toDate } from "@/components/portal-ui/format";
import { usePortal } from "@/components/portal-ui/portal-context";
import { DashHeader, Glow, SidePanel } from "@/components/portal-ui/dashboard-parts";
import { Segmented, StatusBadge } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";

type CalEvent = PortalData["meetings"][number];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const KIND_STYLE = {
  meeting: { dot: "bg-[#2563eb]", chip: "bg-[#eef4ff] text-[#1d4ed8] dark:bg-[#2563eb]/20 dark:text-blue-200", label: "Meeting" },
  event: { dot: "bg-[#c98500]", chip: "bg-[#fdf3dc] text-[#8a5a00] dark:bg-[#c98500]/20 dark:text-amber-200", label: "Event" },
} as const;
const kindOf = (e: CalEvent) => (e.kind === "event" ? "event" : "meeting");

/** YYYY-MM-DD → parts, and calendar math on plain dates (no time zones). */
const parseKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return { y, m: m - 1, d };
};
const keyOf = (y: number, m: number, d: number) => {
  const date = new Date(Date.UTC(y, m, d));
  return date.toISOString().slice(0, 10);
};
const addDays = (key: string, days: number) => {
  const { y, m, d } = parseKey(key);
  return keyOf(y, m, d + days);
};
const monthTitle = (y: number, m: number) => new Date(Date.UTC(y, m, 1)).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
const dayTitle = (key: string) => {
  const { y, m, d } = parseKey(key);
  return new Date(Date.UTC(y, m, d)).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
};

/** Every IST day an event touches (capped, so a bad end date can't explode). */
function daysOf(e: CalEvent) {
  const start = dayKey(e.startsAt);
  const endDate = toDate(e.endsAt);
  const end = endDate ? dayKey(new Date(endDate.getTime() - 1)) : start;
  const keys = [start];
  for (let k = start, i = 0; k < end && i < 31; i++) keys.push((k = addDays(k, 1)));
  return keys;
}

export default function CalendarClient({ data }: { data: PortalData }) {
  const { displayRole } = usePortal();
  const canSchedule = data.capabilities.canScheduleMeetings;
  const today = dayKey(new Date());
  const [selected, setSelected] = useState(today);
  const [cursor, setCursor] = useState(() => {
    const { y, m } = parseKey(today);
    return { y, m };
  });
  const [viewing, setViewing] = useState<CalEvent | null>(null);
  const [editing, setEditing] = useState<CalEvent | "new" | null>(null);
  const [deleting, setDeleting] = useState<CalEvent | null>(null);

  const byDay = useMemo(() => {
    const map = new Map<string, CalEvent[]>();
    const sorted = [...data.meetings].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
    for (const e of sorted) for (const k of daysOf(e)) map.set(k, [...(map.get(k) || []), e]);
    return map;
  }, [data.meetings]);

  // Six weeks starting on the Monday on/before the 1st.
  const cells = useMemo(() => {
    const first = keyOf(cursor.y, cursor.m, 1);
    const weekday = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7;
    const start = addDays(first, -weekday);
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [cursor]);

  const now = Date.now();
  const upcoming = data.meetings.filter((e) => (toDate(e.endsAt)?.getTime() ?? 0) >= now);
  const todayCount = (byDay.get(today) || []).length;
  const weekEnd = addDays(today, 7);
  const weekCount = upcoming.filter((e) => dayKey(e.startsAt) < weekEnd).length;
  const dayEvents = byDay.get(selected) || [];
  const nextUp = upcoming.filter((e) => dayKey(e.startsAt) > selected).slice(0, 3);

  const shiftMonth = (delta: number) => setCursor(({ y, m }) => ({ y: m + delta < 0 ? y - 1 : m + delta > 11 ? y + 1 : y, m: (m + delta + 12) % 12 }));
  const goToday = () => {
    const { y, m } = parseKey(today);
    setCursor({ y, m });
    setSelected(today);
  };
  const pick = (key: string) => {
    setSelected(key);
    const { y, m } = parseKey(key);
    if (y !== cursor.y || m !== cursor.m) setCursor({ y, m });
  };
  const live = (e: CalEvent) => new Date(e.startsAt).getTime() <= now && (toDate(e.endsAt)?.getTime() ?? 0) >= now;
  const audienceText = (e: CalEvent) => {
    const people = (e.audienceUsers || "").split(",").filter(Boolean).map((id) => data.users.find((u) => String(u.id) === id)?.name).filter(Boolean);
    if (e.audienceRoles === "all") return "Everyone";
    const roles = e.audienceRoles === "none" ? "" : displayRole(e.audienceRoles);
    return [roles, people.join(", ")].filter(Boolean).join(" · ") || "Only you";
  };

  return (
    <div className="relative space-y-4 pb-6">
      <Glow />
      <DashHeader
        title="Calendar"
        subtitle={`${todayCount} today · ${weekCount} in the next 7 days`}
        actions={
          canSchedule && (
            <Button onClick={() => setEditing("new")} className="h-10 rounded-[10px] shadow-[0_10px_20px_-8px_rgba(37,99,235,0.6)]">
              <Plus /> New event
            </Button>
          )
        }
      />

      <div className="gap-8 xl:grid xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* Month */}
        <section className="relative min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#0a0a0a] dark:text-foreground">{monthTitle(cursor.y, cursor.m)}</h2>
            <div className="flex items-center gap-1.5">
              <Button variant="outline" size="sm" onClick={goToday}>
                Today
              </Button>
              <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => shiftMonth(-1)} aria-label="Previous month">
                <ChevronLeft />
              </Button>
              <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => shiftMonth(1)} aria-label="Next month">
                <ChevronRight />
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-[15px] bg-white shadow-[0_18px_40px_-22px_rgba(0,0,0,0.4)] ring-1 ring-black/[0.05] dark:bg-white/[0.03] dark:ring-white/10">
            <div className="grid grid-cols-7 border-b border-black/[0.06] bg-[#fafafa] dark:border-white/10 dark:bg-white/[0.02]">
              {WEEKDAYS.map((d) => (
                <div key={d} className="py-2.5 text-center text-xs font-medium text-[#71717a]">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {cells.map((key, i) => {
                const { m, d } = parseKey(key);
                const inMonth = m === cursor.m;
                const items = byDay.get(key) || [];
                const isSel = key === selected;
                const isToday = key === today;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => pick(key)}
                    onDoubleClick={() => {
                      if (!canSchedule) return;
                      pick(key);
                      setEditing("new");
                    }}
                    className={cn(
                      "group relative flex min-h-[64px] flex-col items-stretch gap-1 border-black/[0.05] p-1.5 text-left transition-colors sm:min-h-[104px] sm:p-2 dark:border-white/[0.06]",
                      i % 7 !== 6 && "border-r",
                      i < 35 && "border-b",
                      !inMonth && "bg-[#fafafa]/70 dark:bg-white/[0.01]",
                      isSel ? "bg-[#eef4ff] dark:bg-[#2563eb]/10" : "hover:bg-[#f5f8ff] dark:hover:bg-white/[0.03]",
                    )}
                    aria-label={`${dayTitle(key)}, ${items.length} item${items.length === 1 ? "" : "s"}`}
                    aria-pressed={isSel}
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 items-center justify-center self-center rounded-full text-sm tabular-nums sm:self-start",
                        isToday ? "bg-[#2563eb] font-bold text-white" : inMonth ? "font-medium text-[#0a0a0a] dark:text-foreground" : "text-[#a1a1aa]",
                      )}
                    >
                      {d}
                    </span>
                    {/* Phone: dots. Wider: chips. */}
                    <span className="flex justify-center gap-0.5 sm:hidden">
                      {items.slice(0, 3).map((e) => (
                        <span key={e.id} className={cn("h-1.5 w-1.5 rounded-full", KIND_STYLE[kindOf(e)].dot)} />
                      ))}
                    </span>
                    <span className="hidden min-w-0 flex-col gap-1 sm:flex">
                      {items.slice(0, 2).map((e) => (
                        <span
                          key={e.id}
                          role="button"
                          tabIndex={-1}
                          onClick={(ev) => {
                            ev.stopPropagation();
                            pick(key);
                            setViewing(e);
                          }}
                          className={cn("truncate rounded-[6px] px-1.5 py-0.5 text-[11px] font-medium", KIND_STYLE[kindOf(e)].chip)}
                        >
                          <span className="tabular-nums opacity-70">{fmtTime(e.startsAt).replace(" ", "")}</span> {e.title}
                        </span>
                      ))}
                      {items.length > 2 && <span className="px-1.5 text-[11px] font-medium text-[#71717a]">+{items.length - 2} more</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#71717a]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#2563eb]" /> Meeting
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#c98500]" /> Event
            </span>
            {canSchedule && <span className="hidden sm:inline">Double-click a day to add something on it.</span>}
          </div>
        </section>

        {/* Day agenda */}
        <SidePanel className="mt-8 self-start xl:sticky xl:top-0 xl:mt-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-2xl font-bold tracking-tight text-[#0a0a0a] dark:text-foreground">{selected === today ? "Today" : dayTitle(selected).split(",")[0]}</h2>
              <p className="mt-1 text-sm font-medium text-[#0a0a0a]/70 dark:text-muted-foreground">{dayTitle(selected)}</p>
            </div>
            {canSchedule && (
              <button
                type="button"
                onClick={() => setEditing("new")}
                aria-label="Add on this day"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#2563eb] shadow-sm transition-colors hover:bg-[#2563eb] hover:text-white dark:bg-white/10"
              >
                <Plus className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="mt-5 space-y-2.5">
            {dayEvents.length === 0 ? (
              <div className="rounded-[12px] border-2 border-dashed border-[#bfd3fb] px-4 py-6 text-center text-sm text-[#71717a] dark:border-white/10">Nothing on this day.</div>
            ) : (
              dayEvents.map((e) => (
                <AgendaCard key={e.id} e={e} live={live(e)} onOpen={() => setViewing(e)} />
              ))
            )}
          </div>

          {nextUp.length > 0 && (
            <div className="mt-7 border-t border-black/10 pt-5 dark:border-white/10">
              <h3 className="text-sm font-semibold text-[#0a0a0a] dark:text-foreground">Coming up</h3>
              <ul className="mt-3 space-y-2">
                {nextUp.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => pick(dayKey(e.startsAt))} className="flex w-full items-center gap-3 text-left text-sm">
                      <span className={cn("h-2 w-2 shrink-0 rounded-full", KIND_STYLE[kindOf(e)].dot)} />
                      <span className="min-w-0 flex-1 truncate font-medium text-[#0a0a0a] hover:text-[#2563eb] dark:text-foreground">{e.title}</span>
                      <span className="shrink-0 text-xs tabular-nums text-[#71717a]">
                        {new Date(e.startsAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" })}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </SidePanel>
      </div>

      {/* Event details */}
      <Dialog open={viewing !== null} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="no-scrollbar max-w-md rounded-[18px]">
          {viewing && (
            <>
              <DialogHeader className="text-left">
                <div className="flex items-center gap-2">
                  <StatusBadge tone={kindOf(viewing) === "meeting" ? "blue" : "amber"}>{KIND_STYLE[kindOf(viewing)].label}</StatusBadge>
                  {live(viewing) && <StatusBadge tone="green">On now</StatusBadge>}
                  {viewing.applicantName && <StatusBadge tone="gray">Interview</StatusBadge>}
                </div>
                <DialogTitle className="pt-1 text-xl font-bold">{viewing.title}</DialogTitle>
                <DialogDescription className="sr-only">Event details</DialogDescription>
              </DialogHeader>
              <ul className="space-y-2.5 text-sm">
                <li className="flex gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#71717a]" />
                  <span>
                    {new Date(viewing.startsAt).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" })}
                    <span className="block text-[#71717a]">
                      {fmtTime(viewing.startsAt)} – {fmtTime(viewing.endsAt)}
                    </span>
                  </span>
                </li>
                {viewing.location && (
                  <li className="flex gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#71717a]" />
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(viewing.location)}`} target="_blank" rel="noopener noreferrer" className="hover:text-[#2563eb] hover:underline">
                      {viewing.location}
                    </a>
                  </li>
                )}
                <li className="flex gap-3">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#71717a]" />
                  <span>{audienceText(viewing)}</span>
                </li>
                {viewing.applicantName && <li className="pl-7 text-[#71717a]">With {viewing.applicantName}</li>}
                {viewing.notes && <li className="whitespace-pre-wrap rounded-[12px] bg-[#fafafa] p-3 text-[#3f3f46] dark:bg-white/[0.04] dark:text-muted-foreground">{viewing.notes}</li>}
              </ul>
              <div className="flex flex-wrap gap-2 pt-2">
                {viewing.meetUrl && (
                  <Button asChild>
                    <a href={viewing.meetUrl} target="_blank" rel="noopener noreferrer">
                      <Video /> Join meeting
                    </a>
                  </Button>
                )}
                {viewing.calendarUrl && (
                  <Button variant="outline" asChild>
                    <a href={viewing.calendarUrl} target="_blank" rel="noopener noreferrer">
                      <CalendarPlus /> Google Calendar
                    </a>
                  </Button>
                )}
                {canSchedule && (
                  <>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setEditing(viewing);
                        setViewing(null);
                      }}
                    >
                      <Pencil /> Edit
                    </Button>
                    <Button
                      variant="ghost"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => {
                        setDeleting(viewing);
                        setViewing(null);
                      }}
                    >
                      <Trash2 /> Delete
                    </Button>
                  </>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {editing !== null && (
        <EventForm
          key={editing === "new" ? `new-${selected}` : `e-${editing.id}`}
          edit={editing === "new" ? null : editing}
          day={selected}
          data={data}
          onClose={() => setEditing(null)}
        />
      )}

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this from the calendar?"
        description={deleting ? `${deleting.title}, ${dayTitle(dayKey(deleting.startsAt))} at ${fmtTime(deleting.startsAt)}. People who already saw it won't get a cancellation notice.` : ""}
        confirmText="Delete"
        success="Deleted."
        onConfirm={() => deleteEmployeeEntity({ entityType: "meeting", id: String(deleting!.id) })}
      />
    </div>
  );
}

function AgendaCard({ e, live, onOpen }: { e: CalEvent; live: boolean; onOpen: () => void }) {
  const kind = kindOf(e);
  return (
    <div className="rounded-[12px] bg-white p-3.5 shadow-sm dark:bg-white/[0.05]">
      <button type="button" onClick={onOpen} className="flex w-full gap-3 text-left">
        <span className={cn("mt-1 w-1 shrink-0 self-stretch rounded-full", KIND_STYLE[kind].dot)} />
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold tabular-nums text-[#71717a]">
            {fmtTime(e.startsAt)} – {fmtTime(e.endsAt)}
            {live && <span className="ml-1.5 text-emerald-600">· on now</span>}
          </span>
          <span className="block truncate font-semibold text-[#0a0a0a] dark:text-foreground">{e.title}</span>
          {e.location && (
            <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-[#71717a]">
              <MapPin className="h-3 w-3 shrink-0" /> {e.location}
            </span>
          )}
        </span>
      </button>
      {e.meetUrl && (
        <Button size="sm" className="mt-2.5 w-full" asChild>
          <a href={e.meetUrl} target="_blank" rel="noopener noreferrer">
            <Video /> Join
          </a>
        </Button>
      )}
    </div>
  );
}

/* ---------------- Add / edit ---------------- */

function EventForm({ edit, day, data, onClose }: { edit: CalEvent | null; day: string; data: PortalData; onClose: () => void }) {
  const [kind, setKind] = useState<"meeting" | "event">(edit ? kindOf(edit) : "meeting");
  const initialAudience = !edit || edit.audienceRoles === "all" ? "everyone" : edit.audienceUsers && (edit.audienceRoles === "none" || !edit.audienceRoles) ? "people" : "roles";
  const [audience, setAudience] = useState<"everyone" | "roles" | "people">(initialAudience);
  const [toChat, setToChat] = useState(!edit);

  // Defaults: the picked day, next whole hour (or 10 am), one hour long.
  const startDefault = edit ? inputDateTime(edit.startsAt) : (() => {
    const nowKey = dayKey(new Date());
    const hour = day === nowKey ? Math.min(Number(inputDateTime(new Date()).slice(11, 13)) + 1, 22) : 10;
    return `${day}T${String(hour).padStart(2, "0")}:00`;
  })();
  const endDefault = edit
    ? inputDateTime(edit.endsAt)
    : `${startDefault.slice(0, 11)}${String(Number(startDefault.slice(11, 13)) + 1).padStart(2, "0")}:00`;

  const roleOptions = (data.roleDefinitions || []).map((r) => ({ value: r.key, label: r.label }));
  const people = data.users.filter((u) => u.status === "Active").map((u) => ({ value: String(u.id), label: u.name }));

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={edit ? "Edit" : kind === "meeting" ? "New meeting" : "New event"}
      description="Everyone it's for gets a notification."
      submitLabel={edit ? "Save changes" : "Add to calendar"}
      success={edit ? "Updated and people notified." : "Added. People have been notified."}
      wide
      onSubmit={(v) =>
        saveMeeting({
          id: edit ? String(edit.id) : undefined,
          title: v.title,
          kind,
          startsAt: istToIso(`${v.date}T${v.start}`),
          endsAt: istToIso(`${v.date}T${v.end}`),
          location: v.location,
          meetUrl: kind === "meeting" ? v.meetUrl : "",
          audienceRoles: audience === "everyone" ? "all" : audience === "roles" ? v.audienceRoles || "" : "none",
          audienceUsers: audience === "people" ? v.audienceUsers : "",
          applicantName: edit?.applicantName || undefined,
          applicantEmail: edit?.applicantEmail || undefined,
          notes: v.notes,
          postToChat: audience === "everyone" && toChat,
        })
      }
    >
      <div className="grid gap-1.5 sm:col-span-2">
        <Segmented
          value={kind}
          onChange={setKind}
          options={[
            { value: "meeting", label: "Meeting" },
            { value: "event", label: "Event" },
          ]}
          className="w-full [&>button]:flex-1"
        />
      </div>
      <TextField label="Title" name="title" defaultValue={edit?.title} required wide placeholder={kind === "meeting" ? "e.g. Weekly sales review" : "e.g. Demo day at Green Valley School"} />
      <TextField label="Date" name="date" type="date" defaultValue={startDefault.slice(0, 10)} required />
      <div className="grid grid-cols-2 gap-3">
        <TextField label="From" name="start" type="time" defaultValue={startDefault.slice(11, 16)} required />
        <TextField label="To" name="end" type="time" defaultValue={endDefault.slice(11, 16)} required />
      </div>
      <TextField label="Location" name="location" defaultValue={edit?.location || ""} placeholder={kind === "meeting" ? "Optional, if people meet in person" : "Office, school name or address"} wide={kind === "event"} />
      {kind === "meeting" && <TextField label="Meeting link" name="meetUrl" type="url" defaultValue={edit?.meetUrl || ""} placeholder="https://meet.google.com/…" />}

      <div className="grid gap-2 sm:col-span-2">
        <span className="text-sm font-medium">Who sees it</span>
        <Segmented
          value={audience}
          onChange={setAudience}
          options={[
            { value: "everyone", label: "Everyone" },
            { value: "roles", label: "By role" },
            { value: "people", label: "Specific people" },
          ]}
          className="w-full [&>button]:flex-1"
        />
      </div>
      {audience === "roles" && <CheckGroup label="Roles" name="audienceRoles" options={roleOptions} defaultValues={edit && edit.audienceRoles !== "all" ? edit.audienceRoles.split(",").filter(Boolean) : []} />}
      {audience === "people" && <CheckGroup label="People" name="audienceUsers" options={people} defaultValues={(edit?.audienceUsers || "").split(",").filter(Boolean)} />}

      <TextAreaField label="Notes" name="notes" defaultValue={edit?.notes || ""} placeholder="Agenda, what to bring…" />

      {audience === "everyone" ? (
        <label className="flex cursor-pointer items-center gap-2.5 text-sm sm:col-span-2">
          <input type="checkbox" checked={toChat} onChange={(e) => setToChat(e.target.checked)} className="h-4 w-4 accent-[#2563eb]" />
          Also post it in Team Chat
        </label>
      ) : (
        <p className="flex items-center gap-2 text-xs text-[#71717a] sm:col-span-2">
          <CalendarDays className="h-3.5 w-3.5" /> Only the people it&apos;s for are notified. It isn&apos;t posted in Team Chat, which everyone can read.
        </p>
      )}
    </FormDialog>
  );
}
