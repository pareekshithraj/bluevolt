// Read-only data Jarvis can look at, shared by the morning briefing and the
// chat tools. Plain server module (not "use server"): these must never be
// callable from the browser directly. Callers check the owner session first.

import { prisma } from "@/lib/prisma";
import { loadPipelineLeads } from "@/lib/ads/pipeline";
import { OPEN_STAGES, type AdLead } from "@/lib/ads/stages";
import { fetchAdsPerformance, type AdsRange } from "@/lib/ads/meta";
import { readMetricSeries } from "@/lib/company/metrics";

const DAY = 24 * 3600_000;

function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

function latest(series: Awaited<ReturnType<typeof readMetricSeries>>, key: string) {
  const found = series.find((item) => item.key === key);
  const point = found?.history[found.history.length - 1];
  return point ? { value: point.value, recordedAt: point.recordedAt } : null;
}

export async function companyNumbers() {
  const series = await readMetricSeries().catch(() => []);
  const cash = latest(series, "cash");
  const spend = latest(series, "spend");
  const revenue = latest(series, "revenue");
  const runwayMonths = cash && spend && spend.value > 0 ? Math.round((cash.value / spend.value) * 10) / 10 : null;
  const newest = [cash, spend, revenue].filter(Boolean).map((point) => new Date(point!.recordedAt).getTime());
  const updatedAt = newest.length ? new Date(Math.max(...newest)).toISOString() : null;
  return {
    cash: cash?.value ?? null,
    monthlySpend: spend?.value ?? null,
    monthlyRevenue: revenue?.value ?? null,
    runwayMonths,
    schools24Schools: latest(series, "s24_schools")?.value ?? null,
    titanquadCampuses: latest(series, "tq_campuses")?.value ?? null,
    openSupportIssues: latest(series, "support_open")?.value ?? null,
    numbersUpdatedAt: updatedAt,
    numbersStale: updatedAt ? Date.now() - new Date(updatedAt).getTime() > 8 * DAY : true,
  };
}

function leadView(lead: AdLead) {
  return {
    id: lead.id,
    contact: lead.contactName,
    school: lead.school,
    phone: lead.phone,
    stage: lead.stage,
    source: lead.source,
    nextStep: lead.nextAction || null,
    followUpAt: lead.reminderAt || null,
    value: lead.estimatedValue,
    notes: lead.notes ? lead.notes.slice(0, 300) : null,
  };
}

export async function salesLeads(filter: { stage?: string; query?: string; dueOnly?: boolean; limit?: number } = {}) {
  const { leads, error } = await loadPipelineLeads();
  if (error) return { available: false as const, error };
  const endOfToday = startOfToday().getTime() + DAY;
  const query = (filter.query || "").trim().toLowerCase();
  const rows = leads.filter((lead) => {
    if (filter.stage && lead.stage.toLowerCase() !== filter.stage.toLowerCase()) return false;
    if (filter.dueOnly && !(OPEN_STAGES.includes(lead.stage) && lead.reminderAt && new Date(lead.reminderAt).getTime() < endOfToday)) return false;
    if (query && !`${lead.contactName} ${lead.school} ${lead.phone} ${lead.notes}`.toLowerCase().includes(query)) return false;
    return true;
  });
  const open = leads.filter((lead) => OPEN_STAGES.includes(lead.stage));
  return {
    available: true as const,
    totalLeads: leads.length,
    openDeals: open.length,
    openValue: open.reduce((sum, lead) => sum + lead.estimatedValue, 0),
    matching: rows.length,
    leads: rows.slice(0, Math.min(filter.limit || 25, 50)).map(leadView),
  };
}

export async function adsSummary(range: AdsRange = "last_7d") {
  const result = await fetchAdsPerformance(range).catch((error) => ({ connected: false as const, reason: String(error) }));
  if (!result.connected) return { connected: false as const, reason: result.reason };
  return {
    connected: true as const,
    range,
    accounts: result.accounts.map((account) => ({
      name: account.name,
      currency: account.currency,
      hasPaymentMethod: account.hasPaymentMethod,
      spend: account.totals.spend,
      reach: account.totals.reach,
      clicks: account.totals.clicks,
      conversations: account.totals.conversations,
      leads: account.totals.leads,
      campaigns: account.campaigns.map((campaign) => ({
        id: campaign.id,
        name: campaign.name,
        status: campaign.status,
        dailyBudget: campaign.dailyBudget,
        spend: campaign.spend,
        conversations: campaign.conversations,
        leads: campaign.leads,
      })),
    })),
    errors: result.errors,
  };
}

export async function teamToday() {
  const today = startOfToday();
  const tomorrow = new Date(today.getTime() + DAY);
  const [people, attendance, onLeave, pendingLeave, pendingExpenses, overdueTasks, meetings] = await Promise.all([
    prisma.employeeUser.findMany({ where: { status: "Active" }, select: { id: true, name: true, title: true, department: true } }),
    prisma.employeeAttendance.findMany({ where: { workDate: { gte: today, lt: tomorrow } }, select: { employeeName: true, loginAt: true, logoutAt: true, totalHours: true } }),
    prisma.employeeLeaveRequest.findMany({ where: { status: "Approved", startsAt: { lt: tomorrow }, endsAt: { gte: today } }, select: { employeeName: true, leaveType: true } }),
    prisma.employeeLeaveRequest.findMany({ where: { status: "Pending" }, orderBy: { startsAt: "asc" }, take: 20, select: { id: true, employeeName: true, leaveType: true, startsAt: true, endsAt: true, reason: true } }),
    prisma.employeeExpenseClaim.findMany({ where: { status: "Pending" }, orderBy: { claimDate: "asc" }, take: 20, select: { id: true, employeeName: true, category: true, amount: true, claimDate: true, notes: true } }),
    prisma.employeeTask.findMany({ where: { status: { notIn: ["Done", "Completed", "Closed"] }, dueAt: { lt: today } }, orderBy: { dueAt: "asc" }, take: 15, select: { id: true, title: true, assignedName: true, dueAt: true, priority: true } }),
    prisma.employeeMeeting.findMany({ where: { startsAt: { gte: today, lt: tomorrow } }, orderBy: { startsAt: "asc" }, select: { id: true, title: true, startsAt: true, endsAt: true, meetUrl: true } }),
  ]);
  const working = attendance.filter((row) => row.loginAt && !row.logoutAt).map((row) => row.employeeName);
  return {
    activePeople: people.length,
    workingNow: working,
    clockedInToday: attendance.filter((row) => row.loginAt).length,
    onLeaveToday: onLeave.map((row) => `${row.employeeName} (${row.leaveType})`),
    pendingLeave: pendingLeave.map((row) => ({ ...row, startsAt: row.startsAt.toISOString(), endsAt: row.endsAt.toISOString() })),
    pendingExpenses: pendingExpenses.map((row) => ({ ...row, claimDate: row.claimDate.toISOString() })),
    overdueTasks: overdueTasks.map((row) => ({ ...row, dueAt: row.dueAt ? row.dueAt.toISOString() : null })),
    meetingsToday: meetings.map((row) => ({ ...row, startsAt: row.startsAt.toISOString(), endsAt: row.endsAt.toISOString() })),
  };
}

/** Everything the morning briefing shows, in one call. Each part fails on its own. */
export async function briefing() {
  const [numbers, sales, due, team, ads] = await Promise.allSettled([
    companyNumbers(),
    salesLeads(),
    salesLeads({ dueOnly: true, limit: 8 }),
    teamToday(),
    adsSummary("this_month"),
  ]);
  const value = <T,>(result: PromiseSettledResult<T>) => (result.status === "fulfilled" ? result.value : null);
  const adsValue = value(ads);
  const salesValue = value(sales);
  const dueValue = value(due);
  return {
    numbers: value(numbers),
    sales: salesValue && salesValue.available ? { openDeals: salesValue.openDeals, openValue: salesValue.openValue, totalLeads: salesValue.totalLeads } : null,
    dueFollowUps: dueValue && dueValue.available ? dueValue.leads : [],
    team: value(team),
    adSpendThisMonth: adsValue && adsValue.connected ? adsValue.accounts.reduce((sum, account) => sum + account.spend, 0) : null,
    adChatsThisMonth: adsValue && adsValue.connected ? adsValue.accounts.reduce((sum, account) => sum + account.conversations, 0) : null,
    adsNeedPayment: adsValue && adsValue.connected ? adsValue.accounts.some((account) => account.hasPaymentMethod === false) : false,
    generatedAt: new Date().toISOString(),
  };
}

export type Briefing = Awaited<ReturnType<typeof briefing>>;
