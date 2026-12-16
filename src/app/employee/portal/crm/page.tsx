import { loadPortal, requirePage } from "@/components/portal-ui/load";
import CrmClient from "./crm-client";

export const metadata = { title: "CRM sheets" };

export default async function Page() {
  const data = await loadPortal("crm");
  requirePage(data, "crm");
  return <CrmClient data={data} />;
}
