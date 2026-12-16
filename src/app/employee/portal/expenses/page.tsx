import { loadPortal, requirePage } from "@/components/portal-ui/load";
import ExpensesClient from "./expenses-client";

export const metadata = { title: "Expenses" };

export default async function Page() {
  const data = await loadPortal("expenses");
  requirePage(data, "expenses");
  return <ExpensesClient data={data} />;
}
