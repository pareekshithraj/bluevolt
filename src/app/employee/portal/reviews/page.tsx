import { loadPortal, requirePage } from "@/components/portal-ui/load";
import ReviewsClient from "./reviews-client";

export const metadata = { title: "Reviews" };

export default async function Page() {
  const data = await loadPortal("reviews");
  requirePage(data, "reviews");
  return <ReviewsClient data={data} />;
}
