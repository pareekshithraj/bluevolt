import { loadPortal, requirePage } from "@/components/portal-ui/load";
import HiringClient from "./hiring-client";

export const metadata = { title: "Hiring" };

export default async function Page() {
  const data = await loadPortal("applicants");
  requirePage(data, "hiring");
  return <HiringClient data={data} />;
}
