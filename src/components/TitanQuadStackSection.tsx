"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLandingTheme } from "@/components/LandingThemeContext";
import {
  Schools24Dashboard,
  TitanQuadDashboard,
  HoscoreDashboard,
  AdiousDashboard,
} from "@/components/BrandDashboards";
import {
  ArrowRight,
  GraduationCap,
  Users,
  Wallet,
  BarChart3,
  Award,
  Layers,
  ShieldCheck,
  BookOpen,
  Activity,
  Stethoscope,
  Database,
  AudioWaveform,
  Sparkles,
  Sliders,
} from "lucide-react";

type BrandLogoStripItem = {
  name: string;
  logo: string;
  darkLogo: string;
  height: number;
};

const fullLogoStrip: BrandLogoStripItem[] = [
  { name: "BLUEVOLT GROUPS", logo: "/Assets/Logos/BLUEVOLT-full.png", darkLogo: "/Assets/Logos/BLUEVOLT-dark.png", height: 32 },
  { name: "TitanQuad", logo: "/Assets/Logos/TITANQUAD-light.png", darkLogo: "/Assets/Logos/TITANQUAD.png", height: 15 },
  { name: "Schools24", logo: "/Assets/Logos/SCHOOLS24-full.png", darkLogo: "/Assets/Logos/SCHOOLS24-dark.png", height: 32 },
  { name: "Hoscore", logo: "/Assets/Logos/HOSCORE-full.png", darkLogo: "/Assets/Logos/HOSCORE-dark.png", height: 32 },
  { name: "Adious", logo: "/Assets/Logos/ADIOUS-light.svg", darkLogo: "/Assets/Logos/ADIOUS.svg", height: 30 },
];

type StackCard = {
  id: string;
  name: string;
  tabLogoLight: string;
  tabLogoDark: string;
  tabLogoHeight: number;
  cardLogo: string;
  cardLogoHeight: number;
  whiteLogoBadge: boolean;
  headline: string;
  pills: { icon: React.ComponentType<{ size?: number }>; text: string }[];
  href: string;
  ctaText: string;
  bgGradient: string;
  radialGlow: string;
  pillAccent: string;
  renderDashboard: () => React.ReactNode;
};

const stackCards: StackCard[] = [
  {
    id: "schools24",
    name: "Schools24",
    tabLogoLight: "/Assets/Logos/SCHOOLS24-full.png",
    tabLogoDark: "/Assets/Logos/SCHOOLS24-dark.png",
    tabLogoHeight: 24,
    cardLogo: "/Assets/Logos/SCHOOLS24-full.png",
    cardLogoHeight: 28,
    whiteLogoBadge: true,
    headline: "Bring Structure, Clarity, and Control to School Operations",
    pills: [
      { icon: GraduationCap, text: "STUDENT & FACULTY LIFECYCLE" },
      { icon: Users, text: "MULTI-CAMPUS COHORT SYSTEM" },
      { icon: Wallet, text: "AUTOMATED FEE & PAYROLL LEDGER" },
      { icon: BarChart3, text: "REAL-TIME INSTITUTIONAL ANALYTICS" },
    ],
    href: "https://schools24.in",
    ctaText: "Explore Schools24",
    bgGradient: "linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 52%, #0f172a 100%)",
    radialGlow: "radial-gradient(circle at 75% 30%, rgba(59, 130, 246, 0.45) 0%, transparent 60%)",
    pillAccent: "#93c5fd",
    renderDashboard: () => <Schools24Dashboard />,
  },
  {
    id: "titanquad",
    name: "TitanQuad",
    tabLogoLight: "/Assets/Logos/TITANQUAD-light.png",
    tabLogoDark: "/Assets/Logos/TITANQUAD.png",
    tabLogoHeight: 12,
    cardLogo: "/Assets/Logos/TITANQUAD.png",
    cardLogoHeight: 16,
    whiteLogoBadge: false,
    headline: "Autonomous University ERP Built for NEP 2020 & NBA OBE",
    pills: [
      { icon: Layers, text: "NEP 2020 160-CREDIT TRACKING" },
      { icon: Award, text: "AUTOMATED NBA CO-PO ATTAINMENT" },
      { icon: BookOpen, text: "NAAC SSR & EXAM GOVERNANCE" },
      { icon: ShieldCheck, text: "ROLE-BASED REGISTRAR & DEAN PORTALS" },
    ],
    href: "https://titanquad.com",
    ctaText: "Explore TitanQuad",
    bgGradient: "linear-gradient(135deg, #3730a3 0%, #1e1b4b 52%, #090d16 100%)",
    radialGlow: "radial-gradient(circle at 75% 30%, rgba(99, 102, 241, 0.45) 0%, transparent 60%)",
    pillAccent: "#a5b4fc",
    renderDashboard: () => <TitanQuadDashboard />,
  },
  {
    id: "hoscore",
    name: "Hoscore",
    tabLogoLight: "/Assets/Logos/HOSCORE-full.png",
    tabLogoDark: "/Assets/Logos/HOSCORE-dark.png",
    tabLogoHeight: 24,
    cardLogo: "/Assets/Logos/HOSCORE-full.png",
    cardLogoHeight: 28,
    whiteLogoBadge: true,
    headline: "Synchronize Patient Telemetry and Clinical Workflows in Real Time",
    pills: [
      { icon: Activity, text: "LIVE PATIENT TELEMETRY STREAMS" },
      { icon: Stethoscope, text: "WARD & DIAGNOSTIC COORDINATION" },
      { icon: ShieldCheck, text: "HIPAA-READY ENCRYPTED RECORDS" },
      { icon: Database, text: "UNIFIED HOSPITAL OPERATIONS" },
    ],
    href: "https://hoscore.in",
    ctaText: "Explore Hoscore",
    bgGradient: "linear-gradient(135deg, #e11d48 0%, #9f1239 48%, #2e0713 100%)",
    radialGlow: "radial-gradient(circle at 75% 30%, rgba(244, 63, 94, 0.42) 0%, transparent 60%)",
    pillAccent: "#fda4af",
    renderDashboard: () => <HoscoreDashboard />,
  },
  {
    id: "adious",
    name: "Adious",
    tabLogoLight: "/Assets/Logos/ADIOUS-light.svg",
    tabLogoDark: "/Assets/Logos/ADIOUS.svg",
    tabLogoHeight: 22,
    cardLogo: "/Assets/Logos/ADIOUS-light.svg",
    cardLogoHeight: 24,
    whiteLogoBadge: true,
    headline: "AI-Native Audio Workstation for Sound Synthesis & Studio Production",
    pills: [
      { icon: AudioWaveform, text: "MULTI-TRACK WAVEFORM ENGINE" },
      { icon: Sparkles, text: "GENERATIVE NEURAL SOUND DESIGN" },
      { icon: Sliders, text: "INTELLIGENT MIXING & MASTERING" },
      { icon: Layers, text: "CLOUD COLLABORATIVE STEMS" },
    ],
    href: "https://adious.bluevolt.group",
    ctaText: "Explore Adious",
    bgGradient: "linear-gradient(135deg, #059669 0%, #065f46 48%, #022c22 100%)",
    radialGlow: "radial-gradient(circle at 75% 30%, rgba(16, 185, 129, 0.45) 0%, transparent 60%)",
    pillAccent: "#6ee7b7",
    renderDashboard: () => <AdiousDashboard />,
  },
];

type LockMode = "before" | "fixed" | "after";

export default function TitanQuadStackSection() {
  const { isDark } = useLandingTheme();
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [lockMode, setLockMode] = useState<LockMode>("before");

  const pageBg = isDark ? "#0b0c10" : "#ffffff";
  const textPrimary = isDark ? "#f8fafc" : "#0f172a";
  const textMuted = isDark ? "#94a3b8" : "#64748b";
  const borderSubtle = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(15, 23, 42, 0.06)";

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        if (sectionRef.current) {
          const rect = sectionRef.current.getBoundingClientRect();
          const topOffset = 64;
          const scrollable = sectionRef.current.offsetHeight - window.innerHeight;
          const scrolled = topOffset - rect.top;

          if (rect.top > topOffset) {
            setLockMode("before");
            setProgress(0);
          } else if (rect.bottom < window.innerHeight) {
            setLockMode("after");
            setProgress(1);
          } else {
            setLockMode("fixed");
            if (scrollable > 0) {
              setProgress(Math.max(0, Math.min(1, scrolled / scrollable)));
            }
          }
        }
        ticking = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const activeTabIndex =
    progress < 0.24 ? 0 : progress < 0.54 ? 1 : progress < 0.84 ? 2 : 3;

  const scrollToCard = (idx: number) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const sectionTop = window.scrollY + rect.top;
    const scrollable = sectionRef.current.offsetHeight - window.innerHeight;
    const targetStops = [0.02, 0.34, 0.64, 0.94];
    const targetProgress = targetStops[idx] ?? 0;
    const targetY = sectionTop - 64 + targetProgress * scrollable;
    window.scrollTo({ top: Math.max(0, targetY), behavior: "smooth" });
  };

  const getCardStyle = (index: number): React.CSSProperties => {
    if (index === 0) {
      const p1 = Math.max(0, Math.min(1, (progress - 0.06) / 0.24));
      const p2 = Math.max(0, Math.min(1, (progress - 0.36) / 0.24));
      const scale = 1 - p1 * 0.04 - p2 * 0.03;
      const opacity = 1 - p2 * 0.18;
      return {
        background: stackCards[0].bgGradient,
        transform: `scale(${scale}) translateZ(0)`,
        zIndex: 10,
        opacity,
      };
    }

    const enterStarts = [0, 0.06, 0.36, 0.66];
    const nextStarts = [0.06, 0.36, 0.66, 1.0];
    const enterStart = enterStarts[index];
    const enterProgress = Math.max(0, Math.min(1, (progress - enterStart) / 0.24));
    const translateY = (1 - enterProgress) * 115;

    const nextProgress =
      index < 3
        ? Math.max(0, Math.min(1, (progress - nextStarts[index]) / 0.24))
        : 0;
    const scale = 1 - nextProgress * 0.04;

    return {
      background: stackCards[index].bgGradient,
      transform: `translate3d(0, ${translateY}%, 0) scale(${scale})`,
      zIndex: 10 + index * 10,
      opacity: enterProgress > 0.01 ? 1 : 0,
    };
  };

  const lockedContainerStyle: React.CSSProperties =
    lockMode === "before"
      ? { position: "absolute", top: 0, left: 0, right: 0, background: pageBg }
      : lockMode === "fixed"
        ? { position: "fixed", top: "64px", left: 0, right: 0, zIndex: 35, background: pageBg }
        : { position: "absolute", bottom: 0, left: 0, right: 0, background: pageBg };

  return (
    <div style={{ background: pageBg, color: textPrimary, transition: "background 0.35s ease, color 0.35s ease" }}>
      {/* Full-Logo Ecosystem Strip */}
      <section
        style={{
          width: "100%",
          padding: "56px 24px 44px",
          borderBottom: `1px solid ${borderSubtle}`,
          background: pageBg,
          transition: "background 0.35s ease",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto", textAlign: "center" }}>
          <p
            style={{
              fontSize: "0.92rem",
              fontWeight: 500,
              color: textMuted,
              marginBottom: "28px",
              letterSpacing: "-0.01em",
            }}
          >
            Unified infrastructure powering the BLUEVOLT ecosystem
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "center",
              gap: "24px 52px",
            }}
          >
            {fullLogoStrip.map((brand) => (
              <div
                key={brand.name}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "6px 8px",
                }}
              >
                <img
                  src={isDark ? brand.darkLogo : brand.logo}
                  alt={brand.name}
                  style={{
                    height: `${brand.height}px`,
                    width: "auto",
                    maxWidth: "180px",
                    objectFit: "contain",
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TitanQuad-Style Second Section: Scroll-Locked Stacking Feature Cards */}
      <section
        id="ecosystem"
        ref={sectionRef}
        className="tq-stack-section"
        style={{
          position: "relative",
          width: "100%",
          height: "380vh",
          background: pageBg,
          borderBottom: `1px solid ${borderSubtle}`,
          transition: "background 0.35s ease",
        }}
      >
        <div className="tq-stack-sticky" style={lockedContainerStyle}>
          {/* Section Title */}
          <div style={{ textAlign: "center", marginBottom: "18px" }}>
            <h2
              style={{
                fontFamily: "var(--font-sans)",
                fontSize: "clamp(1.75rem, 3.2vw, 2.55rem)",
                fontWeight: 700,
                lineHeight: 1.15,
                letterSpacing: "-0.03em",
                color: textPrimary,
              }}
            >
              <span style={{ color: textMuted, fontWeight: 500 }}>One Foundation. </span>
              Every Platform Engineered to Scale.
            </h2>
          </div>

          {/* Horizontal Full-Logo Tabs */}
          <div className="tq-stack-tabs" style={{ borderBottomColor: isDark ? "#1e293b" : "#e2e8f0" }}>
            {stackCards.map((card, idx) => {
              const isActive = activeTabIndex === idx;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => scrollToCard(idx)}
                  className={`tq-stack-tab-btn ${isActive ? "active" : ""}`}
                >
                  <img
                    src={isDark ? card.tabLogoDark : card.tabLogoLight}
                    alt={card.name}
                    style={{
                      height: `${card.tabLogoHeight}px`,
                      width: "auto",
                      maxWidth: "130px",
                      objectFit: "contain",
                      opacity: isActive ? 1 : 0.55,
                      transition: "opacity 0.2s ease",
                    }}
                  />
                  {isActive && <span className="tq-stack-tab-bar" />}
                </button>
              );
            })}
          </div>

          {/* Stacking Card Viewport */}
          <div className="tq-stack-viewport">
            {stackCards.map((card, idx) => (
              <div
                key={card.id}
                className="tq-stack-card"
                style={getCardStyle(idx)}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    background: card.radialGlow,
                  }}
                />

                {/* Left Side: White Rounded Logo Badge (for Schools24/Hoscore/Adious) + Headline + Monospace Pills + CTA */}
                <div className="tq-stack-left">
                  <div
                    style={
                      card.whiteLogoBadge
                        ? {
                            display: "inline-flex",
                            alignItems: "center",
                            width: "fit-content",
                            background: "#ffffff",
                            borderRadius: "12px",
                            padding: "8px 14px",
                            boxShadow: "0 6px 18px rgba(0, 0, 0, 0.16)",
                          }
                        : {
                            display: "inline-flex",
                            alignItems: "center",
                            width: "fit-content",
                          }
                    }
                  >
                    <img
                      src={card.cardLogo}
                      alt={card.name}
                      style={{
                        height: `${card.cardLogoHeight}px`,
                        width: "auto",
                        maxWidth: "180px",
                        objectFit: "contain",
                      }}
                    />
                  </div>

                  <h3
                    style={{
                      fontFamily: "var(--font-sans)",
                      fontSize: "clamp(1.4rem, 2.2vw, 2.05rem)",
                      fontWeight: 800,
                      lineHeight: 1.2,
                      letterSpacing: "-0.02em",
                      color: "#ffffff",
                      margin: 0,
                    }}
                  >
                    {card.headline}
                  </h3>

                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {card.pills.map((pill) => {
                      const Icon = pill.icon;
                      return (
                        <div
                          key={pill.text}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            padding: "8px 14px",
                            borderRadius: "9999px",
                            fontSize: "0.7rem",
                            fontWeight: 700,
                            letterSpacing: "0.05em",
                            fontFamily: "var(--font-mono)",
                            background: "rgba(0, 0, 0, 0.28)",
                            color: "rgba(255, 255, 255, 0.94)",
                            border: "1px solid rgba(255, 255, 255, 0.14)",
                            backdropFilter: "blur(6px)",
                          }}
                        >
                          <span style={{ color: card.pillAccent, display: "inline-flex", flexShrink: 0 }}>
                            <Icon size={13} />
                          </span>
                          <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {pill.text}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div>
                    <a
                      href={card.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "10px 22px",
                        borderRadius: "12px",
                        fontSize: "0.84rem",
                        fontWeight: 700,
                        backgroundColor: "#0066ff",
                        color: "#ffffff",
                        textDecoration: "none",
                        boxShadow: "0 8px 20px rgba(0, 102, 255, 0.38)",
                      }}
                    >
                      <span>{card.ctaText}</span>
                      <ArrowRight size={15} />
                    </a>
                  </div>
                </div>

                {/* Right Side: Real Interactive Product Dashboard */}
                <div className="tq-stack-right">{card.renderDashboard()}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
