"use client";

// Team chat, full-height like Schools24's Messages page: the thread fills
// the canvas, the composer stays at the bottom, and new messages poll in.

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Loader2, MessagesSquare, Send } from "lucide-react";
import { toast } from "sonner";
import { saveGroupChatMessage } from "@/app/actions/employee-portal";
import { getChatMessages, type ChatMessage } from "@/app/actions/portal-shell";
import { cn, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { dayKey, fmtTime, isToday } from "@/components/portal-ui/format";
import { usePortal } from "@/components/portal-ui/portal-context";
import { PageHeader } from "@/components/portal-ui/scaffold";

const COLORS = ["bg-indigo-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500", "bg-sky-500", "bg-violet-500", "bg-teal-500"];
const colorFor = (id: number) => COLORS[id % COLORS.length];

function dayDivider(d: Date | string) {
  if (isToday(d)) return "Today";
  if (dayKey(d) === dayKey(new Date(Date.now() - 86400000))) return "Yesterday";
  return new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(new Date(d));
}

export default function ChatClient({ initial }: { initial: ChatMessage[] }) {
  const { shell, displayRole } = usePortal();
  const me = Number(shell.session.userId);
  const [messages, setMessages] = useState<ChatMessage[]>(initial);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const lastId = messages[messages.length - 1]?.id;

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [lastId]);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      if (document.hidden) return;
      const next = await getChatMessages();
      if (alive && next.length) setMessages(next);
    };
    const id = window.setInterval(tick, 4000);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, []);

  const send = async (e?: FormEvent) => {
    e?.preventDefault();
    const text = body.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      const result = await saveGroupChatMessage({ body: text });
      if (!result.success) {
        toast.error(result.error || "Message not sent.");
      } else {
        setBody("");
        setMessages(await getChatMessages());
      }
    } catch {
      toast.error("Message not sent. Check your connection.");
    } finally {
      setSending(false);
    }
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <PageHeader title="Team chat" subtitle="One room for the whole company. Messages are kept for 90 days." />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[15px] border bg-card shadow-[0_10px_40px_-15px_rgba(0,0,0,0.09)]">
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
              <MessagesSquare className="mb-3 h-8 w-8 opacity-60" />
              <p className="text-sm">No messages yet. Say hello to the team.</p>
            </div>
          ) : (
            <div className="space-y-1">
              {messages.map((m, i) => {
                const prev = messages[i - 1];
                const newDay = !prev || dayKey(prev.createdAt) !== dayKey(m.createdAt);
                const grouped = !newDay && prev && prev.employeeId === m.employeeId && new Date(m.createdAt).getTime() - new Date(prev.createdAt).getTime() < 5 * 60000;
                const mine = m.employeeId === me;
                return (
                  <div key={m.id}>
                    {newDay && (
                      <div className="my-4 flex items-center gap-3 text-xs font-medium text-muted-foreground">
                        <span className="h-px flex-1 bg-border" />
                        {dayDivider(m.createdAt)}
                        <span className="h-px flex-1 bg-border" />
                      </div>
                    )}
                    <div className={cn("flex gap-3", mine && "flex-row-reverse", grouped ? "mt-0.5" : "mt-3")}>
                      {grouped ? (
                        <span className="w-8 shrink-0" />
                      ) : (
                        <Avatar className="h-8 w-8 shrink-0">
                          <AvatarFallback className={cn("text-[11px] font-semibold text-white", colorFor(m.employeeId))}>{getInitials(m.employeeName)}</AvatarFallback>
                        </Avatar>
                      )}
                      <div className={cn("flex max-w-[78%] flex-col", mine && "items-end")}>
                        {!grouped && (
                          <div className={cn("mb-1 flex items-baseline gap-2 text-xs", mine && "flex-row-reverse")}>
                            <span className="font-semibold">{mine ? "You" : m.employeeName}</span>
                            <span className="text-muted-foreground">{displayRole(m.employeeRole)}</span>
                            <span className="text-muted-foreground">{fmtTime(m.createdAt)}</span>
                          </div>
                        )}
                        <div className={cn("whitespace-pre-wrap break-words rounded-[14px] px-3.5 py-2 text-sm", mine ? "rounded-tr-[4px] bg-primary text-primary-foreground" : "rounded-tl-[4px] bg-muted")}>{m.body}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={endRef} />
            </div>
          )}
        </div>
        <form onSubmit={send} className="flex items-end gap-2 border-t bg-card p-3 sm:p-4">
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onKeyDown={onKey}
            rows={1}
            maxLength={1000}
            placeholder="Message the team"
            title="Enter to send, Shift+Enter for a new line"
            className="no-scrollbar max-h-32 min-h-10 resize-none"
          />
          <Button type="submit" size="icon" disabled={!body.trim() || sending} aria-label="Send">
            {sending ? <Loader2 className="animate-spin" /> : <Send />}
          </Button>
        </form>
      </div>
    </div>
  );
}
