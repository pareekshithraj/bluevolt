"use client";

import FramedHero from "@/components/FramedHero";
import TitanQuadStackSection from "@/components/TitanQuadStackSection";
import SalesforceConnectedSection from "@/components/SalesforceConnectedSection";
import ComplianceHub from "@/components/ComplianceHub";
import CorporateCTA from "@/components/CorporateCTA";
import { useLandingTheme } from "@/components/LandingThemeContext";

export default function Home() {
  const { isDark } = useLandingTheme();

  return (
    <main
      style={{
        width: "100%",
        overflowX: "clip",
        background: isDark ? "#0b0c10" : "#ffffff",
        position: "relative",
        transition: "background 0.35s ease",
      }}
    >
      <FramedHero />
      <TitanQuadStackSection />
      <SalesforceConnectedSection />
      <ComplianceHub />
      <CorporateCTA />
    </main>
  );
}
