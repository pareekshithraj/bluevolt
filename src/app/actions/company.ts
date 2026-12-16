"use server";

import { prisma } from "@/lib/prisma";
import { getEmployeeSession } from "@/lib/employee/session";
import { isAdsOwner } from "@/lib/ads/access";
import { fetchAdsPerformance } from "@/lib/ads/meta";
import { loadPipelineLeads } from "@/lib/ads/pipeline";
import { OPEN_STAGES } from "@/lib/ads/stages";
import { MANUAL_METRICS, readMetricSeries, recordMetrics, type MetricKey } from "@/lib/company/metrics";
import { listMetaPages } from "@/lib/social/meta";

async function requireOwner() {
  const session = await getEmployeeSession();
  if (!session) throw new Error("Please sign in again.");
  if (!isAdsOwner(session.email)) throw new Error("The company dashboard is only available to the owner account.");
  return session;
}

function startOfMonth(offset = 0) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + offset, 1);
}

async function salesSummary() {
  const { leads, error } = await loadPipelineLeads();
  if (error) return { available: false as const, error };
  const now = new Date();
  const monthStart = startOfMonth();
  const open = leads.filter((lead) => OPEN_STAGES.includes(lead.stage));
  const wonThisMonth = leads.filter((lead) => lead.stage === "Won" && new Date(lead.updatedAt) >= monthStart);
  return {
    available: true as const,
    openDeals: open.length,
    openValue: open.reduce((sum, lead) => sum + lead.estimatedValue, 0),
    newThisMonth: leads.filter((lead) => new Date(lead.createdAt) >= monthStart).length,
    wonThisMonth: wonThisMonth.length,
    wonValueThisMonth: wonThisMonth.reduce((sum, lead) => sum + lead.estimatedValue, 0),
    overdueFollowUps: open.filter((lead) => lead.reminderAt && new Date(lead.reminderAt) < now).length,
  };
}

async function marketingSummary() {
  const performance = await fetchAdsPerformance("this_month").catch(() => null);
  if (!performance || !performance.connected) return { connected: false as const };
  const spend = performance.accounts.reduce((sum, account) => sum + account.totals.spend, 0);
  const chats = performance.accounts.reduce((sum, account) => sum + account.totals.conversations, 0);
  const pages = await listMetaPages().catch(() => []);
  const followers = pages.reduce((sum, page) => sum + page.followers + (page.instagram?.followers || 0), 0);
  return { connected: true as const, spend, chats, followers: pages.length ? followers : null };
}

async function teamSummary() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today.getTime() + 24 * 3600_000);
  const [active, present, leaves, expenses] = await Promise.allSettled([
    prisma.employeeUser.count({ where: { status: "Active" } }),
    prisma.employeeAttendance.count({ where: { workDate: { gte: today, lt: tomorrow }, loginAt: { not: null } } }),
    prisma.employeeLeaveRequest.count({ where: { status: "Pending" } }),
    prisma.employeeExpenseClaim.aggregate({ where: { status: "Pending" }, _sum: { amount: true }, _count: true }),
  ]);
  const value = <T,>(result: PromiseSettledResult<T>) => (result.status === "fulfilled" ? result.value : null);
  const expense = value(expenses);
  return {
    activePeople: value(active),
    presentToday: value(present),
    pendingLeave: value(leaves),
    pendingExpenseCount: expense ? expense._count : null,
    pendingExpenseAmount: expense ? expense._sum.amount || 0 : null,
  };
}

export async function getCompanyDashboard() {
  try {
    await requireOwner();
    const [metrics, sales, marketing, team] = await Promise.all([
      readMetricSeries().catch(() => null),
      salesSummary(),
      marketingSummary(),
      teamSummary(),
    ]);
    return { ok: true as const, metrics, sales, marketing, team, generatedAt: new Date().toISOString() };
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? error.message : "Could not load the company dashboard." };
  }
}

export async function saveCompanyNumbers(input: Partial<Record<string, string>>) {
  try {
    const session = await requireOwner();
    const values: Partial<Record<MetricKey, number>> = {};
    for (const metric of MANUAL_METRICS) {
      const raw = (input[metric.key] || "").replace(/[,₹\s]/g, "");
      if (!raw) continue;
      const value = Number(raw);
      if (!Number.isFinite(value) || value < 0) return { success: false, error: `${metric.label}: enter a number.` };
      values[metric.key] = value;
    }
    if (Object.keys(values).length === 0) return { success: false, error: "Enter at least one number." };
    await recordMetrics(values, session.email);
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Could not save." };
  }
}
