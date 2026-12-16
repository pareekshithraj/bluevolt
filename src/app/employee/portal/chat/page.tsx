import { getChatMessages } from "@/app/actions/portal-shell";
import { loadPortal, requirePage } from "@/components/portal-ui/load";
import ChatClient from "./chat-client";

export const metadata = { title: "Team chat" };

export default async function Page() {
  const data = await loadPortal("shell");
  requirePage(data, "chat");
  return <ChatClient initial={await getChatMessages()} />;
}
