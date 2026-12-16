import { notFound } from "next/navigation";
import { loadPortal, requirePage } from "@/components/portal-ui/load";
import SheetClient from "./sheet-client";

export const metadata = { title: "CRM sheet" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await loadPortal("crm");
  requirePage(data, "crm");
  const sheet = data.crmSheets.find((s) => s.id === Number(id));
  if (!sheet) notFound();
  return <SheetClient data={data} sheet={sheet} />;
}
