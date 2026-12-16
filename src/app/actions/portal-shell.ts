"use server";

import { prisma } from "@/lib/prisma";
import { getEmployeeSession } from "@/lib/employee/session";

const SHIFT_LIMIT_MS = 8 * 60 * 60 * 1000;

/** Whether the signed-in person is clocked in right now (drives the duty switch). */
export async function getMyDutyStatus(): Promise<{ working: boolean; since: string | null }> {
  const session = await getEmployeeSession();
  if (!session) return { working: false, since: null };
  try {
    const entry = await prisma.employeeAttendance.findFirst({
      where: { employeeId: Number(session.userId), logoutAt: null, loginAt: { not: null } },
      orderBy: { loginAt: "desc" },
    });
    if (!entry?.loginAt) return { working: false, since: null };
    if (Date.now() - entry.loginAt.getTime() > SHIFT_LIMIT_MS) return { working: false, since: null };
    return { working: true, since: entry.loginAt.toISOString() };
  } catch {
    return { working: false, since: null };
  }
}

export type ChatMessage = {
  id: number;
  employeeId: number;
  employeeName: string;
  employeeRole: string;
  body: string;
  createdAt: Date;
};

/** Latest team chat messages, oldest first. Cheap enough to poll. */
export async function getChatMessages(): Promise<ChatMessage[]> {
  const session = await getEmployeeSession();
  if (!session) return [];
  try {
    const rows = await prisma.$queryRaw<ChatMessage[]>`
      SELECT "id", "employeeId", "employeeName", "employeeRole", "body", "createdAt"
      FROM "EmployeeChatMessage"
      ORDER BY "createdAt" DESC
      LIMIT 120
    `;
    return rows.reverse();
  } catch {
    return [];
  }
}
