import { loadPortal, requirePage } from "@/components/portal-ui/load";
import EmployeesClient from "./employees-client";

export const metadata = { title: "Employees" };

export default async function Page() {
  const data = await loadPortal("admin");
  requirePage(data, "employees");
  return <EmployeesClient data={data} />;
}
