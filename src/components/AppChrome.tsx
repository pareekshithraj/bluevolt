"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FramedNotchHeader from "@/components/FramedNotchHeader";
import CorporateCTA from "@/components/CorporateCTA";
import ScrollProgress from "@/components/ScrollProgress";
import BackToTop from "@/components/BackToTop";
import CookieConsentBanner from "@/components/CookieConsentBanner";
import ConsentAnalytics from "@/components/ConsentAnalytics";
import { LandingThemeProvider, useLandingTheme } from "@/components/LandingThemeContext";

function AppChromeInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isInternal = pathname.startsWith("/employee") || pathname.startsWith("/studio/admin");
  const isHome = pathname === "/";
  const isAbout = pathname === "/about";
  const { isDark } = useLandingTheme();

  if (isInternal) {
    return <>{children}</>;
  }

  const chromeClass = isDark ? "home-dark-chrome" : "home-light-chrome";
  const frameBg = isDark ? "#0b0c10" : "#ffffff";

  return (
    <div
      className={chromeClass}
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: frameBg,
        transition: "background 0.35s ease",
      }}
    >
      <Navbar />
      <ScrollProgress />

      {/* Subpage Top Page-Frame Header (About renders its own full Dotted World Map frame) */}
      {!isHome && !isAbout && (
        <div style={{ width: "100%", background: frameBg, padding: "14px 14px 0 14px" }}>
          <div
            style={{
              position: "relative",
              width: "100%",
              borderRadius: "26px",
              paddingBottom: "22px",
              background: isDark
                ? "linear-gradient(180deg, #121728 0%, #0b0c10 100%)"
                : "linear-gradient(180deg, #e7f0ff 0%, #f6f9ff 100%)",
              border: isDark
                ? "1px solid rgba(255, 255, 255, 0.08)"
                : "1px solid rgba(15, 23, 42, 0.06)",
            }}
          >
            <FramedNotchHeader />
          </div>
        </div>
      )}

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          position: "relative",
          zIndex: 20,
        }}
      >
        {children}
        {!isHome && <CorporateCTA />}
      </div>

      <Footer />
      <CookieConsentBanner />
      <ConsentAnalytics />
      <BackToTop />
    </div>
  );
}

export default function AppChrome({ children }: { children: ReactNode }) {
  return (
    <LandingThemeProvider>
      <AppChromeInner>{children}</AppChromeInner>
    </LandingThemeProvider>
  );
}
