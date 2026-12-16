import { loadPortal, requirePage } from "@/components/portal-ui/load";
import NotificationsClient from "./notifications-client";

export const metadata = { title: "Notifications" };

export default async function Page() {
  const data = await loadPortal("notifications");
  requirePage(data, "notifications");
  return <NotificationsClient data={data} />;
}
