import { loadPortal, requirePage } from "@/components/portal-ui/load";
import ProfileClient from "./profile-client";

export const metadata = { title: "My profile" };

export default async function Page() {
  const data = await loadPortal("profile");
  requirePage(data, "profile");
  return <ProfileClient data={data} />;
}
