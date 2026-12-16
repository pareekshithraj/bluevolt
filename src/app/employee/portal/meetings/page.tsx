import { redirect } from "next/navigation";

// Meetings moved into the Calendar.
export default function Page() {
  redirect("/employee/portal/calendar");
}
