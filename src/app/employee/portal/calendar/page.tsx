import { loadPortal, requirePage } from "@/components/portal-ui/load";
import CalendarClient from "./calendar-client";

export const metadata = { title: "Calendar" };

export default async function Page() {
  // Events live in the meetings table, so this page loads the "meetings" data.
  const data = await loadPortal("meetings");
  requirePage(data, "meetings");
  return <CalendarClient data={data} />;
}
