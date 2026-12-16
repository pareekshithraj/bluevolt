import type { getEmployeePortalData } from "@/app/actions/employee-portal";

export type PortalData = Awaited<ReturnType<typeof getEmployeePortalData>>;
export type Employee = PortalData["users"][number];
export type ActionResult = { success: boolean; error?: string };

/** What the shell (sidebar, profile card, bell) needs on every page. */
export type ShellData = Pick<
  PortalData,
  "session" | "capabilities" | "adsAccess" | "mustChangePassword" | "notifications" | "roleDefinitions"
> & {
  me: Employee | null;
  duty: { working: boolean; since: string | null };
};
