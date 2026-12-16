import type { Metadata } from "next";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { Plus_Jakarta_Sans } from "next/font/google";
import { getMyDutyStatus } from "@/app/actions/portal-shell";
import { PortalProvider } from "@/components/portal-ui/portal-context";
import { PortalFrame } from "@/components/portal-ui/shell";
import { loadPortal } from "@/components/portal-ui/load";
import { Toaster } from "@/components/ui/sonner";
import "./portal.css";

// Same UI font as Schools24.
const uiSans = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap", variable: "--font-portal" });

export const metadata: Metadata = {
  title: "Portal",
  robots: { index: false, follow: false },
};

export default async function PortalLayout({ children }: { children: ReactNode }) {
  const [data, duty, cookieStore] = await Promise.all([loadPortal("shell"), getMyDutyStatus(), cookies()]);
  const pref = cookieStore.get("bv_portal_theme")?.value;
  const theme = pref === "dark" || pref === "system" ? pref : "light";
  const me = data.users.find((user) => String(user.id) === String(data.session.userId)) || null;

  const shell = {
    session: data.session,
    capabilities: data.capabilities,
    adsAccess: data.adsAccess,
    mustChangePassword: data.mustChangePassword,
    notifications: data.notifications,
    roleDefinitions: data.roleDefinitions,
    me,
    duty,
  };

  return (
    <div className={`portal-root ${uiSans.variable} ${theme === "dark" ? "portal-dark" : ""}`}>
      {/* Font for the page and for dialogs/menus rendered outside this element;
          also neutralises the public site's serif headings inside the portal. */}
      <style>{`
        html:has(.portal-root) { --font-sans: ${uiSans.style.fontFamily}; }
        :where(html:has(.portal-root)) :is(h1, h2, h3, h4, h5, h6, p) {
          font-family: inherit; color: inherit; font-weight: inherit; font-size: inherit; letter-spacing: inherit; line-height: inherit;
        }
      `}</style>
      <PortalProvider shell={shell}>
        <PortalFrame initialTheme={theme}>{children}</PortalFrame>
      </PortalProvider>
      <Toaster position="top-right" richColors />
    </div>
  );
}
