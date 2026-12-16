import { prisma } from "@/lib/prisma";

// Numbers the portal can't read from anywhere else (bank balance, revenue,
// customers in other products). The owner enters them, usually weekly; every
// entry is kept so the dashboard can show change and history.

export const MANUAL_METRICS = [
  { key: "cash", label: "Cash in bank", unit: "inr", hint: "All business accounts together" },
  { key: "revenue", label: "Revenue this month", unit: "inr", hint: "Money received this month" },
  { key: "spend", label: "Spending this month", unit: "inr", hint: "Salaries, tools, ads, rent" },
  { key: "s24_schools", label: "Active Schools24 schools", unit: "count", hint: "Paying schools using it" },
  { key: "tq_campuses", label: "Active TitanQuad campuses", unit: "count", hint: "Paying campuses" },
  { key: "support_open", label: "Open support issues", unit: "count", hint: "Customer problems not yet solved" },
] as const;

export type MetricKey = (typeof MANUAL_METRICS)[number]["key"];

export type MetricPoint = { value: number; recordedAt: string };
export type MetricSeries = { key: MetricKey; label: string; unit: "inr" | "count"; hint: string; history: MetricPoint[] };

let ensured = false;

async function ensureTable() {
  if (ensured) return;
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "CompanyMetric" (
      "id" SERIAL PRIMARY KEY,
      "metric" TEXT NOT NULL,
      "value" DOUBLE PRECISION NOT NULL,
      "recordedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "recordedBy" TEXT NOT NULL DEFAULT ''
    )`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "CompanyMetric_metric_idx" ON "CompanyMetric"("metric", "recordedAt")`);
  ensured = true;
}

/** Latest 12 entries per metric, oldest first. */
export async function readMetricSeries(): Promise<MetricSeries[]> {
  await ensureTable();
  const rows = await prisma.$queryRaw<{ metric: string; value: number; recordedAt: Date }[]>`
    SELECT "metric", "value", "recordedAt" FROM (
      SELECT "metric", "value", "recordedAt",
             ROW_NUMBER() OVER (PARTITION BY "metric" ORDER BY "recordedAt" DESC) AS rn
      FROM "CompanyMetric"
    ) ranked
    WHERE rn <= 12
    ORDER BY "recordedAt" ASC`;
  return MANUAL_METRICS.map((metric) => ({
    key: metric.key,
    label: metric.label,
    unit: metric.unit,
    hint: metric.hint,
    history: rows
      .filter((row) => row.metric === metric.key)
      .map((row) => ({ value: Number(row.value), recordedAt: row.recordedAt.toISOString() })),
  }));
}

export async function recordMetrics(values: Partial<Record<MetricKey, number>>, recordedBy: string) {
  await ensureTable();
  const now = new Date();
  for (const metric of MANUAL_METRICS) {
    const value = values[metric.key];
    if (value === undefined) continue;
    await prisma.$executeRaw`
      INSERT INTO "CompanyMetric" ("metric", "value", "recordedAt", "recordedBy")
      VALUES (${metric.key}, ${value}, ${now}, ${recordedBy})`;
  }
}
