import CorporateHero from "@/components/CorporateHero";
import EcosystemMarquee from "@/components/EcosystemMarquee";
import VenturesGrid from "@/components/VenturesGrid";
import VenturesShowcase from "@/components/VenturesShowcase";
import PromotionsCarousel from "@/components/PromotionsCarousel";
import ComplianceHub from "@/components/ComplianceHub";
import CorporateCTA from "@/components/CorporateCTA";
import PageGlow from "@/components/PageGlow";

export default function Home() {
  return (
    <main style={{ width: "100%", overflowX: "hidden", background: "#030712", position: "relative" }}>
      <PageGlow />
      <CorporateHero />
      <EcosystemMarquee />
      <VenturesShowcase />
      <VenturesGrid />
      <PromotionsCarousel />
      <ComplianceHub />
      <CorporateCTA />
    </main>
  );
}
