import { loadPortal, requirePage } from "@/components/portal-ui/load";
import AnnouncementsClient from "./announcements-client";

export const metadata = { title: "Announcements" };

export default async function Page() {
  const data = await loadPortal("announcements");
  requirePage(data, "announcements");
  return <AnnouncementsClient data={data} />;
}
