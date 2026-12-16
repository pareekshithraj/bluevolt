import { loadPortal, requirePage } from "@/components/portal-ui/load";
import SocialTab from "@/components/portal/SocialTab";

export const metadata = { title: "Social" };

export default async function Page() {
  const data = await loadPortal("shell");
  requirePage(data, "social");
  return <SocialTab />;
}
