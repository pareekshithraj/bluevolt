// Sales pipeline shared by the server actions and the Sales tab.
// Leads live in EmployeeCrmRecord, tagged by source, so they also show in CRM.

export const AD_LEAD_STAGES = ["New", "Contacted", "Demo booked", "Proposal sent", "Won", "Lost"] as const;
export type AdLeadStage = (typeof AD_LEAD_STAGES)[number];

/** Stages that still need work. Won and Lost are closed. */
export const OPEN_STAGES: readonly string[] = ["New", "Contacted", "Demo booked", "Proposal sent"];

/** Where a lead came from. Non-Meta sources are stored as "Pipeline · <label>". */
export const LEAD_SOURCES = ["Meta ads · WhatsApp", "Referral", "Website", "Call / walk-in", "Event", "Other"] as const;

export const META_SOURCE_PREFIX = "Meta ads";
export const PIPELINE_SOURCE_PREFIX = "Pipeline · ";

export function storedSource(source: string): string {
  if (source.startsWith(META_SOURCE_PREFIX)) return "Meta ads · WhatsApp";
  const known = (LEAD_SOURCES as readonly string[]).includes(source) ? source : "Other";
  return `${PIPELINE_SOURCE_PREFIX}${known}`;
}

export function displaySource(stored: string): string {
  return stored.startsWith(PIPELINE_SOURCE_PREFIX) ? stored.slice(PIPELINE_SOURCE_PREFIX.length) : stored;
}

export type AdLead = {
  id: number;
  contactName: string;
  school: string;
  phone: string;
  /** Display label, e.g. "Referral" or "Meta ads · WhatsApp" */
  source: string;
  stage: string;
  notes: string;
  nextAction: string;
  /** ISO time of the next follow-up, or "" */
  reminderAt: string;
  estimatedValue: number;
  createdAt: string;
  updatedAt: string;
};
