import { loadPortal, requirePage } from "@/components/portal-ui/load";
import ApprovalsClient from "./approvals-client";

export const metadata = { title: "Approvals" };

export default async function Page() {
  const data = await loadPortal("approvals");
  requirePage(data, "approvals");
  return <ApprovalsClient data={data} />;
}
