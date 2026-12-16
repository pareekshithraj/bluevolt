import { loadPortal, requirePage } from "@/components/portal-ui/load";
import AccessClient from "./access-client";

export const metadata = { title: "Roles & access" };

export default async function Page() {
  const data = await loadPortal("access");
  requirePage(data, "access");
  return <AccessClient data={data} />;
}
