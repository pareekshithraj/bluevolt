"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getEmployeeSession } from "@/lib/employee/session";
import { isAdsOwner } from "@/lib/ads/access";
import { ADS_RANGES, fetchAdsPerformance, setCampaignDailyBudget, setCampaignStatus, type AdsRange } from "@/lib/ads/meta";
import { AD_LEAD_STAGES, META_SOURCE_PREFIX, storedSource, type AdLeadStage } from "@/lib/ads/stages";
import { PIPELINE_WHERE, loadPipelineLeads } from "@/lib/ads/pipeline";

async function requireAdsOwner() {
  const session = await getEmployeeSession();
  if (!session) throw new Error("Please sign in again.");
  if (!isAdsOwner(session.email)) throw new Error("Sales is only available to the owner account.");
  return session;
}

function cleanText(value: unknown, max = 200): string {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

function cleanNotes(value: unknown, max = 2000): string {
  return String(value ?? "").replace(/\r\n/g, "\n").trim().slice(0, max);
}

function isRange(value: string): value is AdsRange {
  return ADS_RANGES.some((range) => range.value === value);
}

export async function getAdsDashboard(range: string = "last_7d") {
  try {
    await requireAdsOwner();
    const safeRange: AdsRange = isRange(range) ? range : "last_7d";
    const [performance, leadResult] = await Promise.all([fetchAdsPerformance(safeRange), loadPipelineLeads()]);
    return { ok: true as const, performance, leads: leadResult.leads, leadsError: leadResult.error };
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? error.message : "Could not load sales data." };
  }
}

function optionalDate(value: string | undefined): Date | null | "invalid" {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "invalid" : date;
}

export async function saveAdLead(input: {
  contactName: string;
  school: string;
  phone: string;
  source?: string;
  city?: string;
  students?: string;
  adName?: string;
  estimatedValue?: string;
  nextAction?: string;
  reminderAt?: string;
}) {
  try {
    await requireAdsOwner();
    const contactName = cleanText(input.contactName, 120);
    const school = cleanText(input.school, 160);
    const phone = cleanText(input.phone, 32);
    if (!contactName || !school) return { success: false, error: "Name and school are required." };
    const reminderAt = optionalDate(input.reminderAt);
    if (reminderAt === "invalid") return { success: false, error: "Pick a valid follow-up time." };

    const source = storedSource(input.source || "Meta ads · WhatsApp");
    const details = [
      input.city ? `City: ${cleanText(input.city, 80)}` : "",
      input.students ? `Students: ${cleanText(input.students, 20)}` : "",
      input.adName ? `Ad: ${cleanText(input.adName, 160)}` : "",
    ].filter(Boolean);

    const value = Number(input.estimatedValue);
    await prisma.employeeCrmRecord.create({
      data: {
        company: school,
        contactName,
        phone: phone || null,
        ownerRole: "sales",
        stage: "New",
        source,
        priority: "High",
        leadRating: "Warm",
        estimatedValue: Number.isFinite(value) && value > 0 ? value : 0,
        nextAction: cleanText(input.nextAction, 200) || (source.startsWith(META_SOURCE_PREFIX) ? "Reply on WhatsApp and book a demo" : "Call and book a demo"),
        reminderAt,
        notes: details.join(" · ") || null,
      },
    });
    revalidatePath("/employee/portal");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Could not save the lead." };
  }
}

/** Edit any part of a pipeline lead: stage, follow-up, value, notes. */
export async function updatePipelineLead(input: {
  id: number;
  stage?: string;
  nextAction?: string;
  reminderAt?: string | null;
  estimatedValue?: number;
  notes?: string;
}) {
  try {
    await requireAdsOwner();
    const data: { stage?: string; nextAction?: string | null; reminderAt?: Date | null; estimatedValue?: number; notes?: string | null } = {};
    if (input.stage !== undefined) {
      if (!AD_LEAD_STAGES.includes(input.stage as AdLeadStage)) return { success: false, error: "Unknown stage." };
      data.stage = input.stage;
      // A closed deal needs no follow-up.
      if (input.stage === "Won" || input.stage === "Lost") data.reminderAt = null;
    }
    if (input.nextAction !== undefined) data.nextAction = cleanText(input.nextAction, 200) || null;
    if (input.reminderAt !== undefined) {
      const date = optionalDate(input.reminderAt || undefined);
      if (date === "invalid") return { success: false, error: "Pick a valid follow-up time." };
      data.reminderAt = date;
    }
    if (input.estimatedValue !== undefined) {
      const value = Number(input.estimatedValue);
      if (!Number.isFinite(value) || value < 0) return { success: false, error: "Enter a valid deal value." };
      data.estimatedValue = value;
    }
    if (input.notes !== undefined) data.notes = cleanNotes(input.notes) || null;

    const result = await prisma.employeeCrmRecord.updateMany({ where: { id: Number(input.id), ...PIPELINE_WHERE }, data });
    if (result.count === 0) return { success: false, error: "Lead not found." };
    revalidatePath("/employee/portal");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Could not update the lead." };
  }
}

export async function updateAdLeadStage(input: { id: number; stage: string }) {
  return updatePipelineLead({ id: input.id, stage: input.stage });
}

/** Pause or resume a campaign. Resuming starts spending money again. */
export async function setAdCampaignStatus(input: { campaignId: string; active: boolean }) {
  try {
    await requireAdsOwner();
    await setCampaignStatus(String(input.campaignId), input.active ? "ACTIVE" : "PAUSED");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Could not change the campaign." };
  }
}

/** Change a campaign's daily budget (in rupees). */
export async function setAdCampaignBudget(input: { campaignId: string; dailyBudget: number }) {
  try {
    await requireAdsOwner();
    await setCampaignDailyBudget(String(input.campaignId), Number(input.dailyBudget));
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Could not change the budget." };
  }
}
