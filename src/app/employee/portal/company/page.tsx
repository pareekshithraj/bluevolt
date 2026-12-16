import { loadPortal, requirePage } from "@/components/portal-ui/load";
import CompanyClient from "./company-client";

export const metadata = { title: "Company" };

export default async function Page() {
  const data = await loadPortal("shell");
  requirePage(data, "company");
  return <CompanyClient />;
}
