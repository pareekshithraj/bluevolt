import { loadPortal, requirePage } from "@/components/portal-ui/load";
import DocumentsClient from "./documents-client";

export const metadata = { title: "Documents" };

export default async function Page() {
  const data = await loadPortal("documents");
  requirePage(data, "documents");
  return <DocumentsClient data={data} />;
}
