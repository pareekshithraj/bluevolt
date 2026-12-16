// Actions Jarvis may PROPOSE. Jarvis never runs these itself: the chat shows
// each proposal as a card, and only the owner's Confirm click runs it (through
// the existing, permission-checked server actions).

import { AD_LEAD_STAGES, LEAD_SOURCES } from "@/lib/ads/stages";

export const ACTION_TYPES = [
  "approve_leave",
  "reject_leave",
  "approve_expense",
  "reject_expense",
  "add_lead",
  "update_lead",
] as const;

export type JarvisActionType = (typeof ACTION_TYPES)[number];

export type JarvisAction = {
  type: JarvisActionType;
  /** One short line shown on the card, e.g. "Approve Kiran's casual leave (19–20 Dec)". */
  summary: string;
  params: Record<string, string | number>;
};

function text(value: unknown, max = 200) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

/** Validates a proposal coming from the model. Returns null when it is unusable. */
export function parseProposal(input: unknown): JarvisAction | { error: string } {
  if (!input || typeof input !== "object") return { error: "Proposal must be an object." };
  const raw = input as Record<string, unknown>;
  const type = raw.type as JarvisActionType;
  if (!ACTION_TYPES.includes(type)) return { error: `Unknown action type. Use one of: ${ACTION_TYPES.join(", ")}.` };
  const summary = text(raw.summary, 160);
  if (!summary) return { error: "Add a one-line summary for the confirmation card." };
  const p = (raw.params && typeof raw.params === "object" ? raw.params : {}) as Record<string, unknown>;
  const params: Record<string, string | number> = {};

  if (type === "approve_leave" || type === "reject_leave" || type === "approve_expense" || type === "reject_expense") {
    const id = Number(p.id);
    if (!Number.isInteger(id) || id <= 0) return { error: "params.id must be the record id from get_team_today." };
    params.id = id;
  } else if (type === "add_lead") {
    params.contactName = text(p.contactName, 120);
    params.school = text(p.school, 160);
    params.phone = text(p.phone, 40);
    if (!params.contactName || !params.school || !params.phone) return { error: "add_lead needs contactName, school and phone." };
    const source = text(p.source, 60);
    if (source) params.source = LEAD_SOURCES.includes(source as (typeof LEAD_SOURCES)[number]) ? source : "Other";
    if (p.nextAction) params.nextAction = text(p.nextAction, 200);
    if (p.reminderAt) params.reminderAt = text(p.reminderAt, 40);
    if (p.estimatedValue !== undefined && p.estimatedValue !== "") params.estimatedValue = Number(p.estimatedValue) || 0;
  } else if (type === "update_lead") {
    const id = Number(p.id);
    if (!Number.isInteger(id) || id <= 0) return { error: "params.id must be the lead id from list_sales_leads." };
    params.id = id;
    if (p.stage !== undefined) {
      const stage = text(p.stage, 40);
      if (!AD_LEAD_STAGES.includes(stage as (typeof AD_LEAD_STAGES)[number])) return { error: `stage must be one of: ${AD_LEAD_STAGES.join(", ")}.` };
      params.stage = stage;
    }
    if (p.nextAction !== undefined) params.nextAction = text(p.nextAction, 200);
    if (p.reminderAt !== undefined) params.reminderAt = text(p.reminderAt, 40);
    if (p.notes !== undefined) params.notes = String(p.notes ?? "").slice(0, 2000);
    if (p.estimatedValue !== undefined) params.estimatedValue = Number(p.estimatedValue) || 0;
    if (Object.keys(params).length === 1) return { error: "update_lead needs at least one field to change." };
  }
  return { type, summary, params };
}
