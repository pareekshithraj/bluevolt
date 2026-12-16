import { loadPortal, requirePage } from "@/components/portal-ui/load";
import ReportsClient from "./reports-client";

export const metadata = { title: "Reports" };

export default async function Page() {
  const data = await loadPortal("reports");
  requirePage(data, "reports");
  return <ReportsClient data={data} />;
}
