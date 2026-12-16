import { redirect } from "next/navigation";
import { getEmployeePortalData } from "@/app/actions/employee-portal";
import { getEmployeeSession } from "@/lib/employee/session";
import { navItemFor } from "./nav";
import type { ShellData } from "./types";

/**
 * Loads the data a portal page needs (`tab` picks which tables are read).
 * Signed-out visitors go to the login page; any other failure is rethrown
 * so the portal's error page can offer a retry.
 */
export async function loadPortal(tab: string, sort = "newest") {
  try {
    return await getEmployeePortalData(sort, tab);
  } catch (error) {
    const session = await getEmployeeSession();
    if (!session) redirect("/employee/login");
    throw error;
  }
}

/** Sends the visitor to the dashboard when their role can't open this page. */
export function requirePage(data: Pick<Awaited<ReturnType<typeof getEmployeePortalData>>, "capabilities" | "adsAccess">, key: string) {
  const item = navItemFor(key);
  if (item && !item.visible(data as unknown as ShellData)) redirect("/employee/portal");
}
