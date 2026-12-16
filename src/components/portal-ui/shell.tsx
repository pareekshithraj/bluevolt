"use client";

// The framed app shell, copied from Schools24 (app/admin/layout.tsx,
// components/layout/Sidebar.tsx and ShellParts.tsx): a black frame, a dark
// sidebar with grouped links and a profile card, and a rounded white canvas
// for the page. No visible scrollbars anywhere.

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Loader2,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Settings,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { clockInEmployee, clockOutEmployee, logoutEmployee, markAllNotificationsRead, markNotificationRead } from "@/app/actions/employee-portal";
import { cn, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { NAV_ITEMS, type NavItem } from "./nav";
import { usePortal, useRunAction } from "./portal-context";
import { fmtTime, timeAgo } from "./format";

const LOGO = "/Assets/Logo Icons/BLUEVOLT.png";
const BASE = "/employee/portal";

/* ── Theme: kept in a cookie so the server renders the right one ───────── */

type ThemePref = "light" | "dark" | "system";

function applyTheme(pref: ThemePref) {
  const root = document.querySelector(".portal-root");
  if (!root) return;
  const dark = pref === "dark" || (pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  root.classList.toggle("portal-dark", dark);
}

export function usePortalTheme(initial: ThemePref) {
  const [theme, setThemeState] = useState<ThemePref>(initial);
  useEffect(() => {
    applyTheme(theme);
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);
  const setTheme = useCallback((next: ThemePref) => {
    document.cookie = `bv_portal_theme=${next}; path=/employee; max-age=31536000; samesite=lax`;
    setThemeState(next);
  }, []);
  return { theme, setTheme };
}

/* ── Nav ──────────────────────────────────────────────────────────────── */

function useNavGroups() {
  const { shell } = usePortal();
  return useMemo(() => {
    const groups: { category: string; items: NavItem[] }[] = [];
    for (const item of NAV_ITEMS) {
      if (!item.visible(shell)) continue;
      const group = groups.find((g) => g.category === item.category);
      if (group) group.items.push(item);
      else groups.push({ category: item.category, items: [item] });
    }
    return groups;
  }, [shell]);
}

function isActive(pathname: string, href: string) {
  if (href === BASE) return pathname === BASE;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavList({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const groups = useNavGroups();
  const { shell } = usePortal();
  const unread = shell.notifications.filter((n) => !n.readAt).length;

  return (
    <nav className="space-y-6">
      {groups.map(({ category, items }) => (
        <div key={category} className="space-y-1">
          {!collapsed && <h4 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{category}</h4>}
          {collapsed && <Separator className="my-2 bg-white/10" />}
          {items.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            const badge = item.key === "notifications" && unread > 0 ? unread : null;
            if (collapsed) {
              return (
                <Tooltip key={item.key}>
                  <TooltipTrigger asChild>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        "relative mx-auto flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-200",
                        active ? "bg-white/[0.08] text-white ring-1 ring-inset ring-white/10" : "text-muted-foreground hover:bg-accent/70 hover:text-foreground",
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      {badge && <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">{badge > 9 ? "9+" : badge}</span>}
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="font-medium">{item.title}</TooltipContent>
                </Tooltip>
              );
            }
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "relative flex items-center gap-3 overflow-hidden rounded-xl px-3 py-2.5 transition-colors duration-150",
                  active ? "bg-white/[0.08] font-medium text-white ring-1 ring-inset ring-white/10" : "text-muted-foreground hover:bg-accent/70 hover:text-foreground",
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="flex-1 text-sm font-medium">{item.title}</span>
                {badge && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">{badge > 99 ? "99+" : badge}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

/* ── Notification bell (popover, lives in the profile card) ─────────────── */

export function NotificationBell() {
  const { shell } = usePortal();
  const { run } = useRunAction();
  const [open, setOpen] = useState(false);
  const items = shell.notifications.slice(0, 12);
  const unread = shell.notifications.filter((n) => !n.readAt).length;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" aria-label={unread ? `${unread} unread notifications` : "Notifications"} className="relative flex h-9 w-9 items-center justify-center rounded-[9px] transition-colors">
          <Bell className="h-[18px] w-[18px]" />
          {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-[#18181b]" />}
        </button>
      </PopoverTrigger>
      <PopoverContent side="top" align="start" sideOffset={10} className="w-[22rem] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Notifications</p>
            <p className="text-xs text-muted-foreground">{unread ? `${unread} unread` : "You're all caught up"}</p>
          </div>
          {unread > 0 && (
            <button type="button" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline" onClick={() => run(() => markAllNotificationsRead())}>
              <CheckCheck className="h-3.5 w-3.5" /> Mark all read
            </button>
          )}
        </div>
        <div className="no-scrollbar max-h-[22rem] overflow-y-auto">
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">No notifications yet.</p>
          ) : (
            items.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => !n.readAt && run(() => markNotificationRead({ id: String(n.id) }))}
                className="flex w-full gap-3 border-b px-4 py-3 text-left last:border-0 hover:bg-muted/60"
              >
                <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.readAt ? "bg-transparent" : "bg-primary")} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{n.title}</span>
                  <span className="line-clamp-2 block text-xs text-muted-foreground">{n.body}</span>
                  <span className="mt-1 block text-[11px] text-muted-foreground">{timeAgo(n.createdAt)}</span>
                </span>
              </button>
            ))
          )}
        </div>
        <Link href={`${BASE}/notifications`} onClick={() => setOpen(false)} className="block border-t px-4 py-2.5 text-center text-sm font-medium text-primary hover:bg-muted/60">
          View all
        </Link>
      </PopoverContent>
    </Popover>
  );
}

/* ── Profile card ─────────────────────────────────────────────────────── */

export function SidebarProfileCard({ collapsed = false, theme, setTheme }: { collapsed?: boolean; theme: ThemePref; setTheme: (t: ThemePref) => void }) {
  const router = useRouter();
  const { shell, displayRole } = usePortal();
  const name = shell.session.name || shell.me?.name || "Account";

  const logout = async () => {
    try {
      await logoutEmployee();
    } catch {
      // logoutEmployee redirects; a thrown redirect is expected.
    }
    window.location.href = "/employee/login";
  };

  return (
    <div className={cn("flex w-full items-center rounded-[12px] border border-white/10 bg-white/[0.06] text-white", collapsed ? "justify-center p-1.5" : "gap-1 p-1.5")}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Account menu"
            className={cn("flex min-w-0 flex-1 items-center gap-3 rounded-[9px] p-1 text-left transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40", collapsed && "flex-none justify-center")}
          >
            <Avatar className="h-9 w-9 shrink-0 rounded-[10px]">
              <AvatarFallback className="rounded-[10px] bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-semibold text-white">{getInitials(name)}</AvatarFallback>
            </Avatar>
            {!collapsed && (
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{name}</span>
                <span className="block truncate text-xs text-white/55">{shell.me?.title && shell.me.title !== "Team Member" ? shell.me.title : displayRole(shell.session.role)}</span>
              </span>
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" sideOffset={8} className="w-60">
          <DropdownMenuLabel className="font-normal">
            <p className="truncate text-sm font-medium">{name}</p>
            <p className="truncate text-xs text-muted-foreground">{shell.session.email}</p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => router.push(`${BASE}/profile`)}>
            <UserRound className="mr-2 h-4 w-4" />
            <span>My profile</span>
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Settings className="mr-2 h-4 w-4" />
              <span>Theme</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent>
                {([["light", Sun, "Light"], ["dark", Moon, "Dark"], ["system", Monitor, "System"]] as const).map(([value, Icon, label]) => (
                  <DropdownMenuItem key={value} onClick={() => setTheme(value)}>
                    <Icon className="mr-2 h-4 w-4" />
                    <span>{label}</span>
                    {theme === value && <Check className="ml-auto h-4 w-4" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={logout} className="text-destructive">
            <LogOut className="mr-2 h-4 w-4" />
            <span>Log out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {!collapsed && (
        <div className="shrink-0 text-white [&_button:hover]:bg-white/10 [&_button]:text-white">
          <NotificationBell />
        </div>
      )}
    </div>
  );
}

/* ── Sidebar ──────────────────────────────────────────────────────────── */

function Brand({ collapsed }: { collapsed: boolean }) {
  return collapsed ? (
    <div className="mx-auto flex items-center justify-center">
      <Image src={LOGO} alt="BLUEVOLT" width={40} height={40} className="h-10 w-10 object-contain" priority />
    </div>
  ) : (
    <Link href={BASE} className="flex items-center gap-2">
      <Image src={LOGO} alt="BLUEVOLT" width={44} height={44} className="h-11 w-11 object-contain" priority />
      <span className="text-xl font-bold tracking-tight text-foreground">BLUEVOLT</span>
    </Link>
  );
}

export function Sidebar({ theme, setTheme }: { theme: ThemePref; setTheme: (t: ThemePref) => void }) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem("bv_portal_sidebar") === "collapsed") setCollapsed(true);
  }, []);

  const toggle = () => {
    setCollapsed((value) => {
      window.localStorage.setItem("bv_portal_sidebar", value ? "open" : "collapsed");
      return !value;
    });
  };

  return (
    <TooltipProvider delayDuration={0}>
      <aside className={cn("portal-force-dark relative z-30 hidden h-[100dvh] flex-col bg-transparent text-foreground transition-all duration-300 ease-in-out md:flex", collapsed ? "w-[5rem]" : "w-[17.5rem]")}>
        <div className="relative flex h-20 items-center justify-between px-4">
          <Brand collapsed={collapsed} />
        </div>
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-3 py-4">
          <NavList collapsed={collapsed} />
        </div>
        <div className="relative p-3">
          <SidebarProfileCard collapsed={collapsed} theme={theme} setTheme={setTheme} />
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3.5 top-7 z-20 flex aspect-square h-7 w-7 items-center justify-center rounded-full bg-white text-black shadow-[0_2px_8px_rgba(0,0,0,0.35)] ring-4 ring-[#09090f] transition-transform hover:scale-105 focus-visible:outline-none"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" strokeWidth={2.5} /> : <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />}
        </button>
      </aside>
    </TooltipProvider>
  );
}

/** Phones: the same sidebar as a drawer. */
function MobileNav({ open, onOpenChange, theme, setTheme }: { open: boolean; onOpenChange: (v: boolean) => void; theme: ThemePref; setTheme: (t: ThemePref) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        fullscreen
        hideClose
        className="portal-force-dark !h-[100dvh] !w-[17.5rem] !max-w-[85vw] !bg-black p-0 text-foreground data-[state=open]:animate-in data-[state=open]:slide-in-from-left"
      >
        <DialogTitle className="sr-only">Menu</DialogTitle>
        <div className="flex h-full flex-col">
          <div className="flex h-20 items-center justify-between px-4">
            <Brand collapsed={false} />
            <button type="button" aria-label="Close menu" onClick={() => onOpenChange(false)} className="rounded-lg p-2 text-muted-foreground hover:bg-white/10 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-3 py-2">
            <TooltipProvider>
              <NavList collapsed={false} onNavigate={() => onOpenChange(false)} />
            </TooltipProvider>
          </div>
          <div className="p-3">
            <SidebarProfileCard theme={theme} setTheme={setTheme} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ── Page top bar: menu (phones), company name, duty switch ───────────── */

function DutySwitch() {
  const { shell } = usePortal();
  const router = useRouter();
  const [working, setWorking] = useState(shell.duty.working);
  const [since, setSince] = useState(shell.duty.since);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setWorking(shell.duty.working);
    setSince(shell.duty.since);
  }, [shell.duty.working, shell.duty.since]);

  const toggle = async () => {
    setBusy(true);
    const next = !working;
    try {
      const result = next ? await clockInEmployee() : await clockOutEmployee();
      if (result && "success" in result && result.success === false) {
        toast.error(result.error || "Couldn't update your status.");
      } else {
        setWorking(next);
        setSince(next ? new Date().toISOString() : null);
        toast.success(next ? "Clocked in. Have a good day." : "Clocked out.");
        router.refresh();
      }
    } catch {
      toast.error("Couldn't update your status. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={working}
      aria-label={working ? "On duty. Turn off to clock out." : "Off duty. Turn on to clock in."}
      onClick={toggle}
      disabled={busy}
      className="group inline-flex h-9 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full py-1 pl-3 pr-1 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-60"
    >
      <span className={cn(working ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground")}>
        {working ? (
          <>
            On duty{since && <span className="hidden text-muted-foreground sm:inline"> · {fmtTime(since)}</span>}
          </>
        ) : (
          "Off duty"
        )}
      </span>
      <span
        aria-hidden
        className={cn(
          "relative h-7 w-12 rounded-full shadow-inner transition-colors duration-200",
          working ? "bg-emerald-500" : "bg-zinc-300 dark:bg-zinc-600",
        )}
      >
        <span
          className={cn(
            "absolute left-[3px] top-[3px] flex h-[22px] w-[22px] items-center justify-center rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.3)] transition-transform duration-200 ease-out",
            working && "translate-x-5",
          )}
        >
          {busy && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
        </span>
      </span>
    </button>
  );
}

export function PageTopBar({ onMenu }: { onMenu: () => void }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <button type="button" onClick={onMenu} aria-label="Open menu" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-muted text-foreground md:hidden">
          <Menu className="h-4 w-4" />
        </button>
        <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-muted text-foreground/70 md:flex">
          <Building2 className="h-4 w-4" />
        </span>
        <span className="truncate text-sm font-semibold text-foreground">BLUEVOLT GROUPS</span>
      </div>
      <DutySwitch />
    </div>
  );
}

/* ── Frame ────────────────────────────────────────────────────────────── */

const FULL_BLEED = [`${BASE}/chat`];

export function PortalFrame({ initialTheme, children }: { initialTheme: ThemePref; children: ReactNode }) {
  const pathname = usePathname();
  const { theme, setTheme } = usePortalTheme(initialTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const fullBleed = FULL_BLEED.some((p) => pathname.startsWith(p)) || /\/crm\/\d+/.test(pathname);

  return (
    <div className="fixed inset-0 flex h-[100dvh] overflow-hidden bg-black">
      <Sidebar theme={theme} setTheme={setTheme} />
      <MobileNav open={menuOpen} onOpenChange={setMenuOpen} theme={theme} setTheme={setTheme} />
      <div className="flex min-w-0 flex-1 flex-col p-2 sm:p-3 md:py-3 md:pl-0 md:pr-3">
        <main
          className={cn(
            "app-scroll no-scrollbar min-h-0 flex-1 rounded-[16px] bg-white text-foreground shadow-sm dark:bg-background sm:rounded-[24px]",
            fullBleed ? "flex flex-col overflow-hidden p-3.5 sm:p-5 md:p-6" : "overflow-y-auto p-3.5 sm:p-5 md:p-6 lg:p-8",
          )}
        >
          <div className={cn("mx-auto w-full max-w-[1600px]", fullBleed && "flex min-h-0 flex-1 flex-col")}>
            <PageTopBar onMenu={() => setMenuOpen(true)} />
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
