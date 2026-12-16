"use client";

// Owner home: the Schools24 admin dashboard layout. Feature cards + "Needs
// you" activity list + quick summary tiles, with Jarvis living in the
// lavender side panel (chat, voice in, voice out, confirm cards).

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import type Anthropic from "@anthropic-ai/sdk";
import {
  ArrowRight, ArrowUp, BarChart3, CalendarDays, Check, CircleAlert, ClipboardList, IndianRupee, Loader2, Mic, MicOff,
  PartyPopper, Phone, Plus, Receipt, RefreshCw, Sparkles, Square, Users, Video, Volume2, VolumeX, X,
} from "lucide-react";
import { askJarvis, confirmJarvisAction, getJarvisBriefing } from "@/app/actions/jarvis";
import type { Briefing } from "@/lib/jarvis/data";
import type { JarvisAction } from "@/lib/jarvis/actions";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ActivityRow, AddCard, BlueSquare, DashedEmpty, DashHeader, DateChip, FeatureCard, Glow, SectionHead, SidePanel, STATUS_COLORS,
  SummaryTile, TileBars, TileEmpty, TileRing, TILE_COLORS,
} from "@/components/portal-ui/dashboard-parts";

type Props = { onOpenTab: (tab: string) => void };

type ChatEntry =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "jarvis"; text: string; actions: (JarvisAction & { state: "pending" | "running" | "done" | "dismissed"; error?: string })[] }
  | { id: number; role: "error"; text: string };

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const money = (value: number | null | undefined) => (value === null || value === undefined ? "—" : inr.format(value));
const IST = { timeZone: "Asia/Kolkata" } as const;

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, ...IST }).format(new Date()));
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}
const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", ...IST });
const timeOf = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", ...IST });
const startOfToday = () => new Date(new Date().setHours(0, 0, 0, 0));

function whenDue(iso: string | null) {
  if (!iso) return "";
  return new Date(iso) < startOfToday() ? `overdue since ${shortDate(iso)}` : `today ${timeOf(iso)}`;
}

// Browser speech recognition (Chrome/Edge expose it with a webkit prefix).
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
};

function makeRecognition(): Recognition | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

const speakable = (text: string) => text.replace(/[*_#`>]/g, "").replace(/\n+/g, ". ");

const SUGGESTIONS = ["What needs me today?", "How are sales this month?", "Who's on leave this week?", "How are the Instagram ads doing?"];

export default function JarvisTab({ onOpenTab }: Props) {
  const [data, setData] = useState<Extract<Awaited<ReturnType<typeof getJarvisBriefing>>, { ok: true }> | null>(null);
  const [loadError, setLoadError] = useState("");
  const [mounted, setMounted] = useState(false);
  const [busyId, setBusyId] = useState("");

  const [history, setHistory] = useState<Anthropic.Beta.BetaMessageParam[]>([]);
  const [chat, setChat] = useState<ChatEntry[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const recognitionRef = useRef<Recognition | null>(null);
  const chatRef = useRef<HTMLDivElement | null>(null);
  const nextId = useRef(1);

  const load = useCallback(async () => {
    const result = await getJarvisBriefing();
    if (result.ok) {
      setData(result);
      setLoadError("");
    } else setLoadError(result.error);
  }, []);

  useEffect(() => {
    setMounted(true);
    setVoiceSupported(Boolean(makeRecognition()));
    void load();
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    };
  }, [load]);

  useEffect(() => {
    const el = chatRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [chat, thinking]);

  const speak = useCallback((text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(speakable(text));
    utterance.lang = "en-IN";
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((v) => v.lang === "en-IN") || voices.find((v) => v.lang.startsWith("en"));
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  }, []);

  const send = useCallback(
    async (raw: string, spokenReply = voiceOn) => {
      const text = raw.trim();
      if (!text || thinking) return;
      setInput("");
      setChat((entries) => [...entries, { id: nextId.current++, role: "user", text }]);
      setThinking(true);
      try {
        const result = await askJarvis({ history, text });
        if (!result.ok) {
          setChat((entries) => [...entries, { id: nextId.current++, role: "error", text: result.error }]);
          return;
        }
        setHistory(result.messages);
        setChat((entries) => [...entries, { id: nextId.current++, role: "jarvis", text: result.reply, actions: result.actions.map((a) => ({ ...a, state: "pending" as const })) }]);
        if (spokenReply) speak(result.reply);
      } catch {
        setChat((entries) => [...entries, { id: nextId.current++, role: "error", text: "Jarvis couldn't be reached. Check your connection and try again." }]);
      } finally {
        setThinking(false);
      }
    },
    [history, thinking, voiceOn, speak],
  );

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const recognition = makeRecognition();
    if (!recognition) return;
    window.speechSynthesis?.cancel();
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;
    let finalText = "";
    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const r = event.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interim += r[0].transcript;
      }
      setInput((finalText + interim).trim());
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
      if (finalText.trim()) {
        setVoiceOn(true);
        void send(finalText, true);
      }
    };
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const runAction = async (entryId: number, index: number) => {
    const entry = chat.find((item) => item.id === entryId);
    if (!entry || entry.role !== "jarvis") return;
    const action = entry.actions[index];
    const patch = (state: "running" | "done" | "pending", error?: string) =>
      setChat((entries) => entries.map((item) => (item.id === entryId && item.role === "jarvis" ? { ...item, actions: item.actions.map((a, i) => (i === index ? { ...a, state, error } : a)) } : item)));
    patch("running");
    const { state: _s, error: _e, ...plain } = action;
    void _s;
    void _e;
    const result = await confirmJarvisAction(plain);
    if (result && result.success) {
      patch("done");
      void load();
    } else patch("pending", (result && "error" in result && result.error) || "That didn't work.");
  };

  const dismissAction = (entryId: number, index: number) =>
    setChat((entries) => entries.map((item) => (item.id === entryId && item.role === "jarvis" ? { ...item, actions: item.actions.map((a, i) => (i === index ? { ...a, state: "dismissed" as const } : a)) } : item)));

  const decide = async (key: string, action: JarvisAction) => {
    setBusyId(key);
    const result = await confirmJarvisAction(action);
    setBusyId("");
    if (result && result.success) void load();
    else setLoadError((result && "error" in result && result.error) || "That didn't work.");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void send(input);
  };

  const b: Briefing | null = data?.briefing ?? null;
  const firstName = (data?.ownerName || "").split(/\s+/)[0] || "there";
  const team = b?.team;
  const loading = !data && !loadError;

  // "Needs you": everything waiting on the owner, most urgent first.
  type Need = { key: string; icon: typeof Phone; title: string; detail: string; warn?: boolean; action?: React.ReactNode };
  const needs: Need[] = [];
  const approveReject = (key: string, approve: JarvisAction, reject: JarvisAction) => (
    <div className="flex shrink-0 gap-2">
      <Button size="sm" variant="outline" disabled={busyId === key} onClick={() => decide(key, reject)}>
        Reject
      </Button>
      <Button size="sm" disabled={busyId === key} onClick={() => decide(key, approve)}>
        {busyId === key ? <Loader2 className="animate-spin" /> : <Check />} Approve
      </Button>
    </div>
  );
  if (b) {
    for (const lead of b.dueFollowUps) {
      needs.push({
        key: `lead-${lead.id}`,
        icon: Phone,
        title: `Follow up with ${lead.contact}`,
        detail: `${lead.school} · ${lead.nextStep || lead.stage} · ${whenDue(lead.followUpAt)}`,
        warn: Boolean(lead.followUpAt && new Date(lead.followUpAt) < startOfToday()),
        action: (
          <div className="flex shrink-0 gap-2">
            {lead.phone && (
              <Button size="sm" variant="outline" asChild>
                <a href={`https://wa.me/${lead.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}`} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => onOpenTab("ads")}>
              Open
            </Button>
          </div>
        ),
      });
    }
    for (const leave of team?.pendingLeave || []) {
      const key = `leave-${leave.id}`;
      needs.push({
        key,
        icon: CalendarDays,
        title: `${leave.employeeName} asked for ${leave.leaveType.toLowerCase()} leave`,
        detail: `${shortDate(leave.startsAt)} – ${shortDate(leave.endsAt)}${leave.reason ? ` · ${leave.reason}` : ""}`,
        action: approveReject(key, { type: "approve_leave", summary: "Approve leave", params: { id: leave.id } }, { type: "reject_leave", summary: "Reject leave", params: { id: leave.id } }),
      });
    }
    for (const claim of team?.pendingExpenses || []) {
      const key = `expense-${claim.id}`;
      needs.push({
        key,
        icon: Receipt,
        title: `${claim.employeeName} claimed ${money(claim.amount)}`,
        detail: `${claim.category} · ${shortDate(claim.claimDate)}${claim.notes ? ` · ${claim.notes}` : ""}`,
        action: approveReject(key, { type: "approve_expense", summary: "Approve expense", params: { id: claim.id } }, { type: "reject_expense", summary: "Reject expense", params: { id: claim.id } }),
      });
    }
    for (const task of team?.overdueTasks || []) {
      needs.push({
        key: `task-${task.id}`,
        icon: ClipboardList,
        title: task.title,
        detail: `${task.assignedName || "Unassigned"} · was due ${task.dueAt ? shortDate(task.dueAt) : "—"}`,
        warn: true,
        action: (
          <Button size="sm" variant="ghost" onClick={() => onOpenTab("ops")}>
            Open
          </Button>
        ),
      });
    }
    if (b.adsNeedPayment) needs.push({ key: "ads-payment", icon: CircleAlert, title: "Your ad account has no payment method", detail: "Ads can't run until you add one in Meta → Billing & payments.", warn: true });
    if (b.numbers?.numbersStale)
      needs.push({
        key: "numbers",
        icon: IndianRupee,
        title: "Update this week's company numbers",
        detail: b.numbers.numbersUpdatedAt ? `Last updated ${shortDate(b.numbers.numbersUpdatedAt)}` : "Cash, revenue and spend aren't entered yet",
        action: (
          <Button size="sm" variant="outline" onClick={() => onOpenTab("company")}>
            Update
          </Button>
        ),
      });
  }

  const n = b?.numbers;
  const working = team?.workingNow.length ?? 0;

  return (
    <div className="space-y-4 pb-6">
      {loadError && (
        <div className="flex flex-col gap-3 rounded-[15px] border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-2">
            <CircleAlert className="h-4 w-4" /> {loadError}
          </span>
          <Button size="sm" variant="outline" onClick={() => { setLoadError(""); void load(); }}>
            <RefreshCw /> Retry
          </Button>
        </div>
      )}

      <div className="gap-8 xl:grid xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="relative min-w-0">
          <Glow />
          <DashHeader
            title={`${mounted ? greeting() : "Welcome"}, ${firstName}!`}
            subtitle="Here's what needs you today."
            actions={
              <>
                <DateChip />
                <BlueSquare label="Company numbers" icon={BarChart3} onClick={() => onOpenTab("company")} />
              </>
            }
          />

          <div className="relative mt-6 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] xl:gap-10">
            {/* Cards column */}
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <FeatureCard
                variant="blue"
                label="Cash in bank"
                value={loading ? null : money(n?.cash)}
                footLeft={n?.runwayMonths != null ? `${n.runwayMonths} months runway` : "Runway not set"}
                footRight={n?.numbersUpdatedAt ? shortDate(n.numbersUpdatedAt) : undefined}
                onClick={() => onOpenTab("company")}
              />
              <FeatureCard
                variant="teal"
                label="Open pipeline"
                value={loading ? null : b?.sales ? money(b.sales.openValue) : "—"}
                footLeft={b?.sales ? `${b.sales.openDeals} open deals` : "Sales not connected"}
                footRight={b?.sales ? `${b.sales.totalLeads} leads` : undefined}
                onClick={() => onOpenTab("ads")}
              />
              <AddCard icon={Plus} onClick={() => onOpenTab("company")}>
                Log this week&apos;s numbers
              </AddCard>
            </div>

            {/* Needs you */}
            <section className="min-w-0">
              <SectionHead title="Needs you">
                <button type="button" onClick={() => onOpenTab("approvals")} className="inline-flex items-center gap-1 text-sm font-semibold text-[#2563eb] hover:text-[#1d4ed8]">
                  All approvals <ArrowRight className="h-4 w-4" />
                </button>
              </SectionHead>
              <p className="mt-2 text-sm font-medium text-[#71717a]">Follow-ups, approvals and anything overdue</p>

              <div className="mt-3 flex flex-wrap items-end gap-x-8 gap-y-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2563eb] text-white">
                    <ClipboardList className="h-4 w-4" />
                  </span>
                  {loading ? (
                    <Skeleton className="h-9 w-40" />
                  ) : (
                    <p className="text-3xl font-bold tracking-tight tabular-nums text-[#0a0a0a] dark:text-foreground">
                      {needs.length}
                      <span className="ml-2 text-base font-semibold text-[#71717a]">waiting</span>
                    </p>
                  )}
                </div>
                {b && (
                  <>
                    <Delta value={String(b.dueFollowUps.length)} label="follow-ups due" tone="up" />
                    <Delta value={String((team?.pendingLeave.length || 0) + (team?.pendingExpenses.length || 0))} label="approvals" tone="down" />
                  </>
                )}
              </div>

              <div className="mt-5 space-y-2">
                {loading ? (
                  Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-[76px] w-full rounded-[15px]" />)
                ) : needs.length === 0 ? (
                  <DashedEmpty icon={PartyPopper}>You&apos;re all caught up. No follow-ups, approvals or overdue tasks waiting.</DashedEmpty>
                ) : (
                  needs.map(({ key, icon: Icon, title, detail, warn, action }, i) => (
                    <ActivityRow
                      key={key}
                      first={i === 0}
                      tile={
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] text-white" style={{ backgroundColor: warn ? "#d97706" : TILE_COLORS[i % 2 ? 1 : 0] }}>
                          <Icon className="h-[18px] w-[18px]" />
                        </span>
                      }
                      title={title}
                      detail={detail}
                      aside={action}
                    />
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Quick summary tiles */}
          <section className="relative mt-8">
            <SectionHead title="Quick summary of the company">
              <button type="button" onClick={() => onOpenTab("reports")} className="text-sm font-semibold text-[#71717a] hover:text-[#0a0a0a] dark:hover:text-foreground">
                View all
              </button>
            </SectionHead>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <SummaryTile title="Money this month" value={money(n?.monthlyRevenue)} unit="revenue" loading={loading} onClick={() => onOpenTab("company")}>
                {n?.monthlyRevenue != null || n?.monthlySpend != null ? (
                  <TileBars
                    rows={[
                      { label: "Revenue", value: n?.monthlyRevenue || 0 },
                      { label: "Spend", value: n?.monthlySpend || 0, color: "#c98500" },
                    ]}
                    format={(v) => money(v)}
                  />
                ) : (
                  <TileEmpty>Add this month&apos;s numbers</TileEmpty>
                )}
              </SummaryTile>

              <SummaryTile title="Ads" value={b?.adSpendThisMonth != null ? money(b.adSpendThisMonth) : "—"} unit={b?.adChatsThisMonth != null ? `spent · ${b.adChatsThisMonth} WhatsApp chats` : "spent this month"} loading={loading} onClick={() => onOpenTab("ads")}>
                {b?.adSpendThisMonth != null ? (
                  <TileBars rows={[{ label: "Cost per chat", value: b.adChatsThisMonth ? Math.round(b.adSpendThisMonth / b.adChatsThisMonth) : 0 }]} format={(v) => (v ? money(v) : "—")} />
                ) : (
                  <TileEmpty>Connect Meta Ads to see spend</TileEmpty>
                )}
              </SummaryTile>

              <SummaryTile title="Team" value={team ? `${team.clockedInToday}/${team.activePeople}` : "—"} unit="clocked in today" loading={loading} onClick={() => onOpenTab("ops")}>
                {team && team.activePeople > 0 ? (
                  <TileRing
                    slices={[
                      { label: `${working} working now`, value: working, color: STATUS_COLORS.good },
                      { label: `${team.onLeaveToday.length} on leave`, value: team.onLeaveToday.length, color: STATUS_COLORS.warning },
                      { label: `${Math.max(team.activePeople - working - team.onLeaveToday.length, 0)} not in`, value: Math.max(team.activePeople - working - team.onLeaveToday.length, 0), color: "#d4d4d8" },
                    ]}
                  />
                ) : (
                  <TileEmpty>No team yet</TileEmpty>
                )}
              </SummaryTile>

              <SummaryTile title="Meetings" value={team ? team.meetingsToday.length : "—"} unit="today" loading={loading} onClick={() => onOpenTab("meetings")}>
                {team && team.meetingsToday.length > 0 ? (
                  <ul className="space-y-1.5 px-4 pb-4">
                    {team.meetingsToday.slice(0, 3).map((m) => (
                      <li key={m.id} className="flex items-center gap-2 text-xs">
                        <span className="w-14 shrink-0 font-semibold tabular-nums text-[#2563eb]">{timeOf(m.startsAt)}</span>
                        <span className="min-w-0 flex-1 truncate font-medium">{m.title}</span>
                        {m.meetUrl && (
                          <a href={m.meetUrl} target="_blank" rel="noopener noreferrer" aria-label="Join" className="text-[#71717a] hover:text-[#2563eb]">
                            <Video className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <TileEmpty>No meetings today</TileEmpty>
                )}
              </SummaryTile>
            </div>
          </section>
        </div>

        {/* Jarvis lives in the lavender side panel */}
        <SidePanel className="mt-10 h-[min(720px,calc(100dvh-7rem))] !p-0 xl:sticky xl:top-0 xl:mt-0">
          <div className="flex items-start justify-between gap-3 p-5 pb-3 sm:p-6 sm:pb-3">
            <div className="min-w-0">
              <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#0a0a0a] dark:text-foreground">
                Jarvis <Sparkles className="h-5 w-5 text-[#c98500]" />
              </h2>
              <p className="mt-1 text-sm font-medium text-[#0a0a0a]/70 dark:text-muted-foreground">
                {listening ? "Listening…" : thinking ? "Thinking…" : data && !data.aiReady ? "Needs setup" : "Ask about sales, team, money or ads"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (voiceOn) window.speechSynthesis?.cancel();
                setVoiceOn(!voiceOn);
              }}
              aria-pressed={voiceOn}
              aria-label={voiceOn ? "Stop reading answers aloud" : "Read answers aloud"}
              title={voiceOn ? "Voice replies on" : "Voice replies off"}
              className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] shadow-sm transition-colors", voiceOn ? "bg-[#2563eb] text-white" : "bg-white text-[#2563eb] hover:bg-[#2563eb] hover:text-white dark:bg-white/10")}
            >
              {voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>

          <div ref={chatRef} className="no-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto px-5 sm:px-6">
            {chat.length === 0 ? (
              <div className="pt-2">
                <p className="text-lg font-semibold leading-snug text-[#0a0a0a] dark:text-foreground">How can I help, {firstName}?</p>
                <p className="mt-1 text-sm text-[#0a0a0a]/70 dark:text-muted-foreground">
                  {data && !data.aiReady ? "Add ANTHROPIC_API_KEY in Vercel to switch me on. The briefing works without it." : "Type, or tap the mic and talk. I'll ask before changing anything."}
                </p>
                <div className="mt-5 space-y-2">
                  {SUGGESTIONS.map((text) => (
                    <button
                      key={text}
                      type="button"
                      onClick={() => void send(text)}
                      disabled={thinking}
                      className="flex w-full items-center justify-between gap-2 rounded-[12px] bg-white px-4 py-3 text-left text-sm font-medium text-[#0a0a0a] shadow-sm transition-colors hover:text-[#2563eb] disabled:opacity-60 dark:bg-white/[0.05] dark:text-foreground"
                    >
                      {text} <ArrowRight className="h-4 w-4 shrink-0 text-[#71717a]" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              chat.map((entry) => (
                <div key={entry.id} className={cn("flex", entry.role === "user" && "justify-end")}>
                  <div
                    className={cn(
                      "max-w-[88%] rounded-[15px] px-3.5 py-2.5 text-sm",
                      entry.role === "user" && "rounded-br-[4px] bg-[#2563eb] text-white",
                      entry.role === "jarvis" && "rounded-bl-[4px] bg-white text-[#0a0a0a] shadow-sm dark:bg-white/[0.06] dark:text-foreground",
                      entry.role === "error" && "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300",
                    )}
                  >
                    <p className="whitespace-pre-wrap break-words">{entry.text}</p>
                    {entry.role === "jarvis" &&
                      entry.actions.map((action, index) => (
                        <div key={index} className="mt-2.5 rounded-[12px] border border-[#bfd3fb] bg-[#f5f8ff] p-3 dark:border-white/10 dark:bg-white/[0.04]">
                          <p className="font-medium">{action.summary}</p>
                          {action.error && <p className="mt-1 text-xs text-red-600">{action.error}</p>}
                          {action.state === "done" ? (
                            <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-emerald-600">
                              <Check className="h-3.5 w-3.5" /> Done
                            </p>
                          ) : action.state === "dismissed" ? (
                            <p className="mt-2 text-xs text-[#71717a]">Skipped</p>
                          ) : (
                            <div className="mt-2.5 flex gap-2">
                              <Button size="sm" disabled={action.state === "running"} onClick={() => runAction(entry.id, index)}>
                                {action.state === "running" ? <Loader2 className="animate-spin" /> : <Check />} Confirm
                              </Button>
                              <Button size="sm" variant="outline" disabled={action.state === "running"} onClick={() => dismissAction(entry.id, index)}>
                                <X /> Skip
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              ))
            )}
            {thinking && (
              <div className="flex">
                <span className="flex gap-1 rounded-[15px] rounded-bl-[4px] bg-white px-4 py-3 shadow-sm dark:bg-white/[0.06]">
                  {[0, 1, 2].map((i) => (
                    <i key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#2563eb]" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </span>
              </div>
            )}
          </div>

          <form onSubmit={submit} className="relative flex items-center gap-2 p-4 sm:p-5">
            <svg aria-hidden className="pointer-events-none absolute -bottom-8 -right-8 h-36 w-48 opacity-70 dark:opacity-10" viewBox="0 0 220 170" fill="none">
              <path d="M40 170C40 90 110 40 220 30V170Z" fill="#fde7b0" />
            </svg>
            {voiceSupported && (
              <button
                type="button"
                onClick={toggleListening}
                disabled={thinking}
                aria-label={listening ? "Stop listening" : "Talk to Jarvis"}
                className={cn(
                  "relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ring-8 transition-colors",
                  listening ? "animate-pulse bg-red-500 ring-red-500/15" : "bg-[#2563eb] ring-[#2563eb]/15 hover:bg-[#1d4ed8]",
                )}
              >
                {listening ? <MicOff className="h-[18px] w-[18px]" /> : <Mic className="h-[18px] w-[18px]" />}
              </button>
            )}
            <div className="relative flex h-11 min-w-0 flex-1 items-center rounded-full bg-white pl-4 pr-1.5 shadow-sm dark:bg-white/[0.06]">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={listening ? "Listening…" : "Ask Jarvis…"}
                aria-label="Message Jarvis"
                disabled={thinking}
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#a1a1aa]"
              />
              {thinking ? (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eef4ff] text-[#2563eb]" aria-hidden>
                  <Square className="h-3.5 w-3.5" />
                </span>
              ) : (
                <button type="submit" disabled={!input.trim()} aria-label="Send" className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2563eb] text-white transition-opacity disabled:opacity-40">
                  <ArrowUp className="h-4 w-4" />
                </button>
              )}
            </div>
          </form>
        </SidePanel>
      </div>

      {team && (team.workingNow.length > 0 || team.onLeaveToday.length > 0) && (
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#71717a]">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" /> Working now: {team.workingNow.join(", ") || "no one"}
          </span>
          {team.onLeaveToday.length > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" /> On leave: {team.onLeaveToday.join(", ")}
            </span>
          )}
        </p>
      )}
    </div>
  );
}

function Delta({ value, label, tone }: { value: string; label: string; tone: "up" | "down" }) {
  return (
    <div className="flex items-center gap-1.5 pb-1 text-sm">
      <span className={cn("h-2 w-2 rounded-full", tone === "up" ? "bg-[#0f9aa6]" : "bg-[#c98500]")} />
      <span className="font-bold tabular-nums text-[#0a0a0a] dark:text-foreground">{value}</span>
      <span className="text-[#71717a]">{label}</span>
    </div>
  );
}
