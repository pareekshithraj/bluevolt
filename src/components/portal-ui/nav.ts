import {
  Banknote,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  CalendarCheck,
  CalendarDays,
  CalendarOff,
  CheckCheck,
  ClipboardList,
  FileText,
  Handshake,
  LayoutDashboard,
  Megaphone,
  MessagesSquare,
  Receipt,
  Share2,
  ShieldCheck,
  Star,
  Target,
  TrendingUp,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ShellData } from "./types";

export type NavItem = {
  key: string;
  href: string;
  title: string;
  icon: LucideIcon;
  category: string;
  visible: (shell: ShellData) => boolean;
};

export const BASE = "/employee/portal";
const owner = (s: ShellData) => Boolean(s.adsAccess);

// Sidebar entries, grouped by category like Schools24's nav-catalog.json.
export const NAV_ITEMS: NavItem[] = [
  { key: "dashboard", href: BASE, title: "Dashboard", icon: LayoutDashboard, category: "Home", visible: () => true },
  { key: "approvals", href: `${BASE}/approvals`, title: "Approvals", icon: CheckCheck, category: "Home", visible: (s) => s.capabilities.canUseSuperiorDashboard || s.capabilities.canManage },

  { key: "company", href: `${BASE}/company`, title: "Company", icon: TrendingUp, category: "Business", visible: owner },
  { key: "ads", href: `${BASE}/ads`, title: "Ads & Leads", icon: Target, category: "Business", visible: owner },
  { key: "social", href: `${BASE}/social`, title: "Social", icon: Share2, category: "Business", visible: owner },
  { key: "crm", href: `${BASE}/crm`, title: "CRM Sheets", icon: Handshake, category: "Business", visible: (s) => s.capabilities.canRequestCrmSource || s.capabilities.canUseCrm },

  { key: "employees", href: `${BASE}/employees`, title: "Employees", icon: Users, category: "People", visible: (s) => s.capabilities.canViewEmployees || s.capabilities.canManage },
  { key: "hiring", href: `${BASE}/hiring`, title: "Hiring", icon: Briefcase, category: "People", visible: (s) => s.capabilities.canManageApplicants },
  { key: "attendance", href: `${BASE}/attendance`, title: "Attendance", icon: CalendarCheck, category: "People", visible: (s) => s.capabilities.canManageOps },
  { key: "leave", href: `${BASE}/leave`, title: "Leave", icon: CalendarOff, category: "People", visible: (s) => s.capabilities.canManageOps },
  { key: "tasks", href: `${BASE}/tasks`, title: "Tasks", icon: ClipboardList, category: "People", visible: (s) => s.capabilities.canManageOps },
  { key: "reviews", href: `${BASE}/reviews`, title: "Reviews", icon: Star, category: "People", visible: (s) => s.capabilities.canReviewPerformance },
  { key: "access", href: `${BASE}/access`, title: "Roles & Access", icon: ShieldCheck, category: "People", visible: (s) => s.capabilities.canManageAccess },

  { key: "expenses", href: `${BASE}/expenses`, title: "Expenses", icon: Receipt, category: "Money", visible: (s) => s.capabilities.canManageExpenses },
  { key: "payroll", href: `${BASE}/payroll`, title: "Payroll", icon: Banknote, category: "Money", visible: (s) => s.capabilities.canManagePayroll },
  { key: "reports", href: `${BASE}/reports`, title: "Reports", icon: BarChart3, category: "Money", visible: (s) => s.capabilities.canUseSuperiorDashboard && (s.capabilities.canManage || s.capabilities.canManagePayroll || s.capabilities.canManageApplicants) },

  { key: "announcements", href: `${BASE}/announcements`, title: "Announcements", icon: Megaphone, category: "Workspace", visible: (s) => s.capabilities.canViewAnnouncements || s.capabilities.canPublishAnnouncements },
  { key: "meetings", href: `${BASE}/calendar`, title: "Calendar", icon: CalendarDays, category: "Workspace", visible: (s) => s.capabilities.canViewMeetings || s.capabilities.canScheduleMeetings },
  { key: "documents", href: `${BASE}/documents`, title: "Documents", icon: FileText, category: "Workspace", visible: (s) => s.capabilities.canViewDocuments || s.capabilities.canManageDocuments },
  { key: "resources", href: `${BASE}/resources`, title: "Resources", icon: BookOpen, category: "Workspace", visible: (s) => s.capabilities.canViewResources || s.capabilities.canManageResources },
  { key: "chat", href: `${BASE}/chat`, title: "Team Chat", icon: MessagesSquare, category: "Workspace", visible: (s) => s.capabilities.canUseChat },

  { key: "notifications", href: `${BASE}/notifications`, title: "Notifications", icon: Bell, category: "Account", visible: () => true },
  { key: "profile", href: `${BASE}/profile`, title: "My profile", icon: UserRound, category: "Account", visible: () => true },
];

export function navItemFor(key: string) {
  return NAV_ITEMS.find((item) => item.key === key);
}

/** Old `?tab=` deep links → new routes. */
export const LEGACY_TAB_ROUTES: Record<string, string> = {
  jarvis: BASE,
  dashboard: BASE,
  today: BASE,
  notifications: `${BASE}/notifications`,
  approvals: `${BASE}/approvals`,
  crm: `${BASE}/crm`,
  ads: `${BASE}/ads`,
  company: `${BASE}/company`,
  social: `${BASE}/social`,
  applicants: `${BASE}/hiring`,
  ops: `${BASE}/attendance`,
  expenses: `${BASE}/expenses`,
  payroll: `${BASE}/payroll`,
  reports: `${BASE}/reports`,
  profile: `${BASE}/profile`,
  reviews: `${BASE}/reviews`,
  documents: `${BASE}/documents`,
  announcements: `${BASE}/announcements`,
  meetings: `${BASE}/calendar`,
  calendar: `${BASE}/calendar`,
  resources: `${BASE}/resources`,
  chat: `${BASE}/chat`,
  access: `${BASE}/access`,
  admin: `${BASE}/employees`,
};
