"use client";

import { useRouter } from "next/navigation";
import CompanyTab from "@/components/portal/CompanyTab";
import { BASE, LEGACY_TAB_ROUTES } from "@/components/portal-ui/nav";

export default function CompanyClient() {
  const router = useRouter();
  return <CompanyTab onOpenTab={(tab) => router.push(LEGACY_TAB_ROUTES[tab] || BASE)} />;
}
