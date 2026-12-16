"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";
import { useLandingTheme } from "@/components/LandingThemeContext";

type ConnectedVenture = {
  id: string;
  name: string;
  tag: string;
  headline: string;
  summary: string;
  metricLabel: string;
  metricValue: string;
  accent: string;
  softBg: string;
  darkSoftBg: string;
  logo: string;
  darkLogo: string;
  whiteLogoBadgeInDark?: boolean;
  logoHeight: number;
  href: string;
  external?: boolean;
};

const ventures: ConnectedVenture[] = [
  {
    id: "bluevolt",
    name: "BLUEVOLT GROUPS",
    tag: "Core Platform",
    headline: "One data and governance layer underneath.",
    summary:
      "Shared identity, zero-trust boundaries, and telemetry observability connecting every subsidiary.",
    metricLabel: "Availability",
    metricValue: "99.98% Uptime",
    accent: "#38bdf8",
    softBg: "rgba(2, 132, 199, 0.08)",
    darkSoftBg: "rgba(56, 189, 248, 0.14)",
    logo: "/Assets/Logos/BLUEVOLT-full.png",
    darkLogo: "/Assets/Logos/BLUEVOLT-dark.png",
    logoHeight: 26,
    href: "/about",
    external: false,
  },
  {
    id: "titanquad",
    name: "TitanQuad",
    tag: "University ERP",
    headline: "Autonomous campus governance built for NEP 2020.",
    summary:
      "Unifies academic governance, 160-credit tracking, NBA CO-PO attainment, and NAAC SSR workflows.",
    metricLabel: "Accreditation",
    metricValue: "OBE & NEP Ready",
    accent: "#818cf8",
    softBg: "rgba(79, 70, 229, 0.08)",
    darkSoftBg: "rgba(129, 140, 248, 0.14)",
    logo: "/Assets/Logos/TITANQUAD-light.png",
    darkLogo: "/Assets/Logos/TITANQUAD.png",
    logoHeight: 13,
    href: "https://titanquad.com",
    external: true,
  },
  {
    id: "schools24",
    name: "Schools24",
    tag: "Education OS",
    headline: "Campus operations that run themselves.",
    summary:
      "Unify admissions, attendance, academics, and fee ledgers across multi-branch institutions.",
    metricLabel: "Deployment",
    metricValue: "Multi-tenant SLA",
    accent: "#60a5fa",
    softBg: "rgba(1, 118, 211, 0.08)",
    darkSoftBg: "rgba(96, 165, 250, 0.14)",
    logo: "/Assets/Logos/SCHOOLS24-full.png",
    darkLogo: "/Assets/Logos/SCHOOLS24-full.png",
    whiteLogoBadgeInDark: true,
    logoHeight: 24,
    href: "https://schools24.in",
    external: true,
  },
  {
    id: "hoscore",
    name: "Hoscore",
    tag: "Healthcare",
    headline: "Clinical telemetry, always synchronized.",
    summary:
      "Connect hospital departments, diagnostic streams, and patient care records in real time.",
    metricLabel: "Compliance",
    metricValue: "Encrypted Sync",
    accent: "#fb7185",
    softBg: "rgba(225, 29, 72, 0.08)",
    darkSoftBg: "rgba(251, 113, 133, 0.14)",
    logo: "/Assets/Logos/HOSCORE-full.png",
    darkLogo: "/Assets/Logos/HOSCORE-full.png",
    whiteLogoBadgeInDark: true,
    logoHeight: 24,
    href: "https://hoscore.in",
    external: true,
  },
  {
    id: "adious",
    name: "Adious",
    tag: "AI Audio",
    headline: "Creative audio production with native AI.",
    summary:
      "Browser-native DAW built for generative synthesis, multi-track editing, and studio mastering.",
    metricLabel: "Engine",
    metricValue: "Neural Audio",
    accent: "#34d399",
    softBg: "rgba(5, 150, 105, 0.08)",
    darkSoftBg: "rgba(52, 211, 153, 0.14)",
    logo: "/Assets/Logos/ADIOUS-light.svg",
    darkLogo: "/Assets/Logos/ADIOUS-light.svg",
    whiteLogoBadgeInDark: true,
    logoHeight: 22,
    href: "https://adious.bluevolt.group",
    external: true,
  },
  {
    id: "studio",
    name: "BLUEVOLT Studio",
    tag: "Venture Studio",
    headline: "Incubating high-velocity digital ventures.",
    summary:
      "Full-stack product engineering, brand architecture, and global cloud deployment for new initiatives.",
    metricLabel: "Pipeline",
    metricValue: "Core Incubator",
    accent: "#fbbf24",
    softBg: "rgba(217, 119, 6, 0.08)",
    darkSoftBg: "rgba(251, 191, 36, 0.14)",
    logo: "/Assets/Logos/BLUEVOLT-full.png",
    darkLogo: "/Assets/Logos/BLUEVOLT-dark.png",
    logoHeight: 26,
    href: "/studio",
    external: false,
  },
];

export default function SalesforceConnectedSection() {
  const { isDark } = useLandingTheme();

  const sectionBg = isDark
    ? "linear-gradient(180deg, #0b0c10 0%, #0f172a 48%, #0b0c10 100%)"
    : "linear-gradient(180deg, #ffffff 0%, #f1f7ff 28%, #eaf3ff 68%, #ffffff 100%)";
  const headingColor = isDark ? "#f8fafc" : "#032d60";
  const cardBg = isDark ? "#11141d" : "#ffffff";
  const cardBorder = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(3, 45, 96, 0.08)";
  const cardTitle = isDark ? "#f8fafc" : "#032d60";
  const cardDesc = isDark ? "#94a3b8" : "#475569";
  const cardMetricLabel = isDark ? "#64748b" : "#64748b";
  const cardMetricVal = isDark ? "#e2e8f0" : "#0f172a";
  const dividerColor = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(3, 45, 96, 0.08)";

  return (
    <section
      id="ventures"
      style={{
        width: "100%",
        padding: "104px 24px 112px",
        background: sectionBg,
        position: "relative",
        overflow: "hidden",
        transition: "background 0.35s ease",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Salesforce Section 2 Centered Header */}
        <div
          style={{
            maxWidth: "740px",
            margin: "0 auto 56px",
            textAlign: "center",
          }}
        >
          <h2
            style={{
              fontFamily: "var(--font-sans)",
              fontSize: "clamp(2.1rem, 4vw, 3.15rem)",
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              color: headingColor,
              marginBottom: "24px",
            }}
          >
            See what&apos;s possible when every part of your ecosystem works together
          </h2>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "12px",
            }}
          >
            <Link
              href="/services"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "13px 26px",
                borderRadius: "8px",
                background: isDark ? "#2563eb" : "#0176d3",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: "0.95rem",
                textDecoration: "none",
                boxShadow: "0 8px 20px rgba(1, 118, 211, 0.25)",
              }}
            >
              <PlayCircle size={17} /> Explore all platforms
            </Link>
            <Link
              href="/contact"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "13px 26px",
                borderRadius: "8px",
                background: isDark ? "rgba(255, 255, 255, 0.04)" : "#ffffff",
                color: isDark ? "#e2e8f0" : "#0176d3",
                border: isDark ? "1.5px solid rgba(255, 255, 255, 0.2)" : "1.5px solid #0176d3",
                fontWeight: 600,
                fontSize: "0.95rem",
                textDecoration: "none",
              }}
            >
              Request enterprise brief
            </Link>
          </div>
        </div>

        {/* Salesforce-style Connected Cards Grid */}
        <div
          className="salesforce-cards-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: "24px",
          }}
        >
          {ventures.map((item) => {
            const cardContent = (
              <div
                className="sf-venture-card"
                style={{
                  height: "100%",
                  background: cardBg,
                  borderRadius: "18px",
                  border: `1px solid ${cardBorder}`,
                  boxShadow: isDark
                    ? "0 14px 36px rgba(0, 0, 0, 0.35)"
                    : "0 10px 30px rgba(3, 45, 96, 0.05)",
                  padding: "28px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease, background 0.35s ease",
                }}
              >
                <div>
                  {/* Card Top Full Logo + Tag */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                      marginBottom: "22px",
                      minHeight: "30px",
                    }}
                  >
                    <div
                      style={
                        isDark && item.whiteLogoBadgeInDark
                          ? {
                              display: "inline-flex",
                              alignItems: "center",
                              background: "#ffffff",
                              borderRadius: "10px",
                              padding: "6px 12px",
                            }
                          : {
                              display: "inline-flex",
                              alignItems: "center",
                            }
                      }
                    >
                      <img
                        src={isDark ? item.darkLogo : item.logo}
                        alt={item.name}
                        style={{
                          height: `${item.logoHeight}px`,
                          width: "auto",
                          maxWidth: "155px",
                          objectFit: "contain",
                        }}
                      />
                    </div>

                    <span
                      style={{
                        fontSize: "0.72rem",
                        fontWeight: 600,
                        color: isDark ? item.accent : "#032d60",
                        background: isDark ? item.darkSoftBg : item.softBg,
                        padding: "4px 10px",
                        borderRadius: "999px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.tag}
                    </span>
                  </div>

                  {/* Card Headline */}
                  <h3
                    style={{
                      fontFamily: "var(--font-sans)",
                      fontSize: "1.35rem",
                      fontWeight: 700,
                      lineHeight: 1.25,
                      letterSpacing: "-0.02em",
                      color: cardTitle,
                      marginBottom: "10px",
                    }}
                  >
                    {item.headline}
                  </h3>

                  <p
                    style={{
                      fontSize: "0.92rem",
                      lineHeight: 1.55,
                      color: cardDesc,
                      marginBottom: "24px",
                    }}
                  >
                    {item.summary}
                  </p>
                </div>

                {/* Card Footer Metric + Action Link */}
                <div
                  style={{
                    borderTop: `1px solid ${dividerColor}`,
                    paddingTop: "16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: "0.68rem",
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                        color: cardMetricLabel,
                        fontWeight: 600,
                      }}
                    >
                      {item.metricLabel}
                    </div>
                    <div
                      style={{
                        fontSize: "0.85rem",
                        fontWeight: 700,
                        color: cardMetricVal,
                      }}
                    >
                      {item.metricValue}
                    </div>
                  </div>

                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      fontSize: "0.88rem",
                      fontWeight: 600,
                      color: isDark ? "#60a5fa" : "#0176d3",
                    }}
                  >
                    Learn more <ArrowRight size={15} />
                  </span>
                </div>
              </div>
            );

            if (item.external) {
              return (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: "none", display: "block" }}
                >
                  {cardContent}
                </a>
              );
            }

            return (
              <Link
                key={item.name}
                href={item.href}
                style={{ textDecoration: "none", display: "block" }}
              >
                {cardContent}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
