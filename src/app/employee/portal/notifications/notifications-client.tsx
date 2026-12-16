"use client";

import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { markAllNotificationsRead, markNotificationRead } from "@/app/actions/employee-portal";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { fmtDateTime, timeAgo } from "@/components/portal-ui/format";
import { useRunAction } from "@/components/portal-ui/portal-context";
import { PageHeader, QuietState, Segmented } from "@/components/portal-ui/scaffold";
import type { PortalData } from "@/components/portal-ui/types";

export default function NotificationsClient({ data }: { data: PortalData }) {
  const { run } = useRunAction();
  const [view, setView] = useState<"unread" | "all">("unread");
  const unread = data.notifications.filter((n) => !n.readAt);
  const items = view === "unread" ? unread : data.notifications;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle={unread.length ? `${unread.length} unread` : "You're all caught up."}
        actions={
          unread.length > 0 && (
            <Button variant="outline" onClick={() => run(() => markAllNotificationsRead(), { success: "All marked as read." })}>
              <CheckCheck /> Mark all read
            </Button>
          )
        }
      />
      <Segmented value={view} onChange={setView} options={[{ value: "unread", label: `Unread (${unread.length})` }, { value: "all", label: `All (${data.notifications.length})` }]} />
      {items.length === 0 ? (
        <QuietState icon={Bell}>{view === "unread" ? "No unread notifications." : "No notifications yet."}</QuietState>
      ) : (
        <Card>
          <CardContent className="divide-y p-0">
            {items.map((n) => (
              <div key={n.id} className="flex items-start gap-4 px-5 py-4">
                <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.readAt ? "bg-transparent" : "bg-primary")} />
                <div className="min-w-0 flex-1">
                  <p className={cn("text-sm", !n.readAt && "font-semibold")}>{n.title}</p>
                  <p className="mt-0.5 whitespace-pre-wrap text-sm text-muted-foreground">{n.body}</p>
                  <p className="mt-1 text-xs text-muted-foreground" title={fmtDateTime(n.createdAt)}>{timeAgo(n.createdAt)}</p>
                </div>
                {!n.readAt && (
                  <Button variant="ghost" size="sm" onClick={() => run(() => markNotificationRead({ id: String(n.id) }))}>
                    Mark read
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
