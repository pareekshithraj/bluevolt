import { prisma } from "@/lib/prisma";
import { META_SOURCE_PREFIX, PIPELINE_SOURCE_PREFIX, displaySource, type AdLead } from "./stages";

// Pipeline leads live in the existing CRM table, tagged by source ("Meta ads…"
// or "Pipeline · …"), so they also show in the CRM tab. No new table.
// Server-only: callers must check the owner session first.
export const PIPELINE_WHERE = {
  OR: [{ source: { startsWith: META_SOURCE_PREFIX } }, { source: { startsWith: PIPELINE_SOURCE_PREFIX } }],
};

export async function loadPipelineLeads(): Promise<{ leads: AdLead[]; error?: string }> {
  try {
    const records = await prisma.employeeCrmRecord.findMany({
      where: PIPELINE_WHERE,
      orderBy: [{ createdAt: "desc" }],
      take: 1000,
    });
    return {
      leads: records.map((record) => ({
        id: record.id,
        contactName: record.contactName,
        school: record.company,
        phone: record.phone || "",
        source: displaySource(record.source),
        stage: record.stage,
        notes: record.notes || "",
        nextAction: record.nextAction || "",
        reminderAt: record.reminderAt ? record.reminderAt.toISOString() : "",
        estimatedValue: record.estimatedValue,
        createdAt: record.createdAt.toISOString(),
        updatedAt: record.updatedAt.toISOString(),
      })),
    };
  } catch {
    return { leads: [], error: "Could not load leads from the database." };
  }
}
