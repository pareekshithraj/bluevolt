import { redirect } from "next/navigation";
import { loadPortal } from "@/components/portal-ui/load";
import { LEGACY_TAB_ROUTES } from "@/components/portal-ui/nav";
import DashboardClient from "./dashboard-client";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  // Old links used /employee/portal?tab=<name>; send them to the new pages.
  const params = await searchParams;
  const tab = typeof params.tab === "string" ? params.tab : "";
  const target = tab ? LEGACY_TAB_ROUTES[tab] : undefined;
  if (target && target !== "/employee/portal") {
    const rest = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) if (key !== "tab" && typeof value === "string") rest.set(key, value);
    redirect(rest.size ? `${target}?${rest}` : target);
  }

  const data = await loadPortal("today");
  return <DashboardClient data={data} />;
}
