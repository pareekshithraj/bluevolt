import { loadPortal, requirePage } from "@/components/portal-ui/load";
import ResourcesClient from "./resources-client";

export const metadata = { title: "Resources" };

export default async function Page() {
  const data = await loadPortal("resources");
  requirePage(data, "resources");
  return <ResourcesClient data={data} />;
}
