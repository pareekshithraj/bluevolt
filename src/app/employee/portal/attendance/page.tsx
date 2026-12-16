import { loadPortal, requirePage } from "@/components/portal-ui/load";
import AttendanceClient from "./attendance-client";

export const metadata = { title: "Attendance" };

export default async function Page() {
  const data = await loadPortal("ops");
  requirePage(data, "attendance");
  return <AttendanceClient data={data} />;
}
