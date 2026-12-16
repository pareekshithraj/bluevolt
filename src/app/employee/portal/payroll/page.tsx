import { loadPortal, requirePage } from "@/components/portal-ui/load";
import PayrollClient from "./payroll-client";

export const metadata = { title: "Payroll" };

export default async function Page() {
  const data = await loadPortal("payroll");
  requirePage(data, "payroll");
  return <PayrollClient data={data} />;
}
