"use server";

import type Anthropic from "@anthropic-ai/sdk";
import { getEmployeeSession } from "@/lib/employee/session";
import { isAdsOwner } from "@/lib/ads/access";
import { briefing } from "@/lib/jarvis/data";
import { jarvisConfigured, runJarvis } from "@/lib/jarvis/agent";
import { parseProposal, type JarvisAction } from "@/lib/jarvis/actions";
import { saveAdLead, updatePipelineLead } from "@/app/actions/ads";
import { updateEmployeeRecordStatus } from "@/app/actions/employee-portal";

async function requireOwner() {
  const session = await getEmployeeSession();
  if (!session) throw new Error("Please sign in again.");
  if (!isAdsOwner(session.email)) throw new Error("Jarvis is only available to the owner account.");
  return session;
}

function message(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export async function getJarvisBriefing() {
  try {
    const session = await requireOwner();
    return { ok: true as const, ownerName: session.name, aiReady: jarvisConfigured(), briefing: await briefing() };
  } catch (error) {
    return { ok: false as const, error: message(error, "Could not load your briefing.") };
  }
}

// Server actions accept about 1 MB; keep the replayed conversation well under that.
const MAX_HISTORY_BYTES = 600_000;

export async function askJarvis(input: { history: Anthropic.Beta.BetaMessageParam[]; text: string }) {
  try {
    const session = await requireOwner();
    if (!jarvisConfigured()) {
      return { ok: false as const, error: "Jarvis needs an Anthropic API key. Add ANTHROPIC_API_KEY in Vercel → Settings → Environment Variables, then redeploy." };
    }
    const text = String(input.text || "").trim().slice(0, 4000);
    if (!text) return { ok: false as const, error: "Ask me something first." };
    const history = Array.isArray(input.history) ? input.history : [];
    const fresh = JSON.stringify(history).length > MAX_HISTORY_BYTES;
    const turn = await runJarvis(fresh ? [] : history, text, session.name || "the owner");
    return { ok: true as const, ...turn, restarted: fresh };
  } catch (error) {
    return { ok: false as const, error: message(error, "Jarvis couldn't answer just now. Try again in a moment.") };
  }
}

/** Runs a proposal only after the owner pressed Confirm. Re-validated here. */
export async function confirmJarvisAction(action: JarvisAction) {
  try {
    await requireOwner();
    const parsed = parseProposal(action);
    if ("error" in parsed) return { success: false, error: parsed.error };
    const p = parsed.params;
    switch (parsed.type) {
      case "approve_leave":
        return await updateEmployeeRecordStatus({ entityType: "leave", id: String(p.id), status: "Approved" });
      case "reject_leave":
        return await updateEmployeeRecordStatus({ entityType: "leave", id: String(p.id), status: "Rejected" });
      case "approve_expense":
        return await updateEmployeeRecordStatus({ entityType: "expense", id: String(p.id), status: "Approved" });
      case "reject_expense":
        return await updateEmployeeRecordStatus({ entityType: "expense", id: String(p.id), status: "Rejected" });
      case "add_lead":
        return await saveAdLead({
          contactName: String(p.contactName),
          school: String(p.school),
          phone: String(p.phone),
          source: p.source ? String(p.source) : undefined,
          nextAction: p.nextAction ? String(p.nextAction) : undefined,
          reminderAt: p.reminderAt ? String(p.reminderAt) : undefined,
          estimatedValue: p.estimatedValue !== undefined ? String(p.estimatedValue) : undefined,
        });
      case "update_lead":
        return await updatePipelineLead({
          id: Number(p.id),
          stage: p.stage !== undefined ? String(p.stage) : undefined,
          nextAction: p.nextAction !== undefined ? String(p.nextAction) : undefined,
          reminderAt: p.reminderAt !== undefined ? String(p.reminderAt) || null : undefined,
          notes: p.notes !== undefined ? String(p.notes) : undefined,
          estimatedValue: p.estimatedValue !== undefined ? Number(p.estimatedValue) : undefined,
        });
    }
  } catch (error) {
    return { success: false, error: message(error, "Could not do that.") };
  }
}
