import { loadPortal, requirePage } from "@/components/portal-ui/load";
import LeaveClient from "./leave-client";

export const metadata = { title: "Leave" };

export default async function Page() {
  const data = await loadPortal("ops");
  requirePage(data, "leave");
  return <LeaveClient data={data} />;
}
