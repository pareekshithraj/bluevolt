import { loadPortal, requirePage } from "@/components/portal-ui/load";
import AdsTab from "@/components/portal/AdsTab";

export const metadata = { title: "Ads & leads" };

export default async function Page() {
  const data = await loadPortal("shell");
  requirePage(data, "ads");
  return <AdsTab />;
}
