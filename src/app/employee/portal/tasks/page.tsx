import { loadPortal, requirePage } from "@/components/portal-ui/load";
import TasksClient from "./tasks-client";

export const metadata = { title: "Tasks" };

export default async function Page() {
  const data = await loadPortal("ops");
  requirePage(data, "tasks");
  return <TasksClient data={data} />;
}
