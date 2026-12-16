"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useLandingTheme } from "@/components/LandingThemeContext";
import FramedNotchHeader from "@/components/FramedNotchHeader";
import {
  ArrowUpRight,
  ChevronRight,
  LayoutDashboard,
  Activity,
} from "lucide-react";

type SubsidiaryRow = {
  id: string;
  name: string;
  url: string;
  lightLogo: string;
  darkLogo: string;
  logoHeight: number;
  status: string;
};

const dashboardSubsidiaries: SubsidiaryRow[] = [
  {
    id: "schools24",
    name: "Schools24",
    url: "https://schools24.in",
    lightLogo: "/Assets/Logos/SCHOOLS24-full.png",
    darkLogo: "/Assets/Logos/SCHOOLS24-dark.png",
    logoHeight: 20,
    status: "Multi-campus academic ledger & attendance synced across 420+ institutions.",
  },
  {
    id: "titanquad",
    name: "TitanQuad",
    url: "https://titanquad.com",
    lightLogo: "/Assets/Logos/TITANQUAD-light.png",
    darkLogo: "/Assets/Logos/TITANQUAD.png",
    logoHeight: 11,
    status: "NEP 2020 160-credit governance & NBA CO-PO attainment active across autonomous universities.",
  },
  {
    id: "hoscore",
    name: "Hoscore",
    url: "https://hoscore.in",
    lightLogo: "/Assets/Logos/HOSCORE-full.png",
    darkLogo: "/Assets/Logos/HOSCORE-dark.png",
    logoHeight: 20,
    status: "Real-time clinical telemetry pipeline operating at 99.99% uptime SLA.",
  },
  {
    id: "adious",
    name: "Adious",
    url: "https://adious.bluevolt.group",
    lightLogo: "/Assets/Logos/ADIOUS-light.svg",
    darkLogo: "/Assets/Logos/ADIOUS.svg",
    logoHeight: 20,
    status: "Neural audio synthesis & multi-track studio engine ready for deployment.",
  },
];

export default function FramedHero() {
  const { isDark: isDusk } = useLandingTheme();
  const [selectedRow, setSelectedRow] = useState<string>("schools24");
  const frameBg = isDusk ? "#0b0c10" : "#ffffff";
  const dashBg = isDusk ? "#111216" : "#ffffff";
  const dashSidebarBg = isDusk ? "#15161c" : "#f8fafc";
  const dashBorder = isDusk ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)";
  const dashText = isDusk ? "#f8fafc" : "#0f172a";
  const dashMuted = isDusk ? "#94a3b8" : "#64748b";

  return (
    <div
      style={{
        width: "100%",
        background: frameBg,
        padding: "14px 14px 0 14px",
        transition: "background 0.35s ease",
      }}
    >
      {/* Rounded Page Frame Hero */}
      <section
        style={{
          position: "relative",
          width: "100%",
          minHeight: "860px",
          borderRadius: "26px",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          background: isDusk ? "#121528" : "#1e6ec8",
          boxShadow: isDusk
            ? "0 24px 60px rgba(0, 0, 0, 0.5)"
            : "0 20px 50px rgba(15, 23, 42, 0.08)",
        }}
      >
        {/* Photorealistic Sky & Cloud Background */}
        <Image
          src={isDusk ? "/Assets/hero-sky-dusk.jpg" : "/Assets/hero-sky-day.jpg"}
          alt="Atmospheric sky background"
          fill
          priority
          unoptimized
          style={{
            objectFit: "cover",
            objectPosition: "center",
            zIndex: 0,
            transition: "opacity 0.35s ease",
          }}
        />

        {/* Subtle Fine Grid Overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            pointerEvents: "none",
            backgroundImage: isDusk
              ? "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)"
              : "linear-gradient(to right, rgba(255,255,255,0.075) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.075) 1px, transparent 1px)",
            backgroundSize: "10px 10px",
          }}
        />

        {/* Gentle center legibility tint */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 2,
            pointerEvents: "none",
            background: isDusk
              ? "radial-gradient(ellipse 70% 55% at 50% 34%, rgba(15, 23, 42, 0.34) 0%, rgba(15, 23, 42, 0.08) 70%)"
              : "radial-gradient(ellipse 70% 55% at 50% 34%, rgba(12, 74, 158, 0.22) 0%, rgba(12, 74, 158, 0) 75%)",
          }}
        />

        {/* NOTCHED INTEGRATED NAVBAR */}
        <FramedNotchHeader />

        {/* CENTER HERO COPY */}
        <div
          style={{
            position: "relative",
            zIndex: 10,
            maxWidth: "780px",
            padding: "54px 24px 0",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* Top Glass Pill Badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "7px 18px",
              borderRadius: "9999px",
              background: "rgba(255, 255, 255, 0.13)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              border: "1px solid rgba(255, 255, 255, 0.28)",
              color: "#ffffff",
              fontSize: "0.82rem",
              fontWeight: 500,
              letterSpacing: "-0.01em",
              marginBottom: "26px",
            }}
          >
            Unified architecture across TitanQuad, Schools24, Hoscore &amp; Adious
          </div>

          {/* Editorial Serif Headline */}
          <h1
            style={{
              fontFamily: "'Instrument Serif', Georgia, serif",
              fontSize: "clamp(3.3rem, 6.4vw, 5.35rem)",
              fontWeight: 400,
              lineHeight: 0.98,
              letterSpacing: "-0.025em",
              color: "#ffffff",
              marginBottom: "20px",
              textShadow: "0 2px 24px rgba(0, 0, 0, 0.12)",
            }}
          >
            Digital infrastructure
            <br />
            built to scale <em>itself</em>
          </h1>

          {/* Concise Subtitle */}
          <p
            style={{
              fontFamily: "var(--font-sans)",
              fontSize: "clamp(0.98rem, 1.35vw, 1.08rem)",
              lineHeight: 1.55,
              color: "rgba(255, 255, 255, 0.92)",
              maxWidth: "560px",
              marginBottom: "28px",
              fontWeight: 400,
            }}
          >
            BLUEVOLT builds connected platforms for universities, schools, hospitals, and audio creators—running on one resilient architecture.
          </p>

          {/* Primary High-Contrast Pill CTA */}
          <a
            href="#ecosystem"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "14px 32px",
              borderRadius: "9999px",
              background: "#ffffff",
              color: "#0f172a",
              fontSize: "0.95rem",
              fontWeight: 600,
              textDecoration: "none",
              boxShadow: "0 14px 36px rgba(15, 23, 42, 0.18)",
              transition: "transform 0.2s ease, box-shadow 0.2s ease",
              marginBottom: "12px",
            }}
          >
            Explore ecosystem <ArrowUpRight size={16} />
          </a>

          <span
            style={{
              fontSize: "0.78rem",
              color: "rgba(255, 255, 255, 0.86)",
              fontWeight: 400,
            }}
          >
            Enterprise SLA • Multi-tenant core • Built in India
          </span>
        </div>

        {/* DOCKED PRODUCT UI PREVIEW RISING FROM BOTTOM EDGE */}
        <div
          style={{
            position: "relative",
            zIndex: 12,
            width: "min(960px, 92%)",
            marginTop: "44px",
            padding: "8px 8px 0 8px",
            borderTopLeftRadius: "24px",
            borderTopRightRadius: "24px",
            background: isDusk ? "rgba(255, 255, 255, 0.08)" : "rgba(255, 255, 255, 0.34)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            borderTop: isDusk
              ? "1px solid rgba(255, 255, 255, 0.14)"
              : "1px solid rgba(255, 255, 255, 0.55)",
            borderLeft: isDusk
              ? "1px solid rgba(255, 255, 255, 0.14)"
              : "1px solid rgba(255, 255, 255, 0.55)",
            borderRight: isDusk
              ? "1px solid rgba(255, 255, 255, 0.14)"
              : "1px solid rgba(255, 255, 255, 0.55)",
            borderBottom: "none",
            boxShadow: "0 -10px 40px rgba(15, 23, 42, 0.12)",
          }}
        >
          <div
            className="hero-dashboard-frame"
            style={{
              background: dashBg,
              borderTopLeftRadius: "18px",
              borderTopRightRadius: "18px",
              display: "grid",
              gridTemplateColumns: "215px minmax(0, 1fr)",
              overflow: "hidden",
              minHeight: "310px",
              transition: "background 0.35s ease",
            }}
          >
            {/* Mockup Sidebar */}
            <aside
              className="hero-dashboard-sidebar"
              style={{
                background: dashSidebarBg,
                borderRight: `1px solid ${dashBorder}`,
                padding: "18px 14px",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              <div style={{ paddingLeft: "4px" }}>
                <img
                  src={isDusk ? "/Assets/Logos/BLUEVOLT-dark.png" : "/Assets/Logos/BLUEVOLT-full.png"}
                  alt="BLUEVOLT GROUPS"
                  style={{ height: "24px", width: "auto", objectFit: "contain" }}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "7px 10px",
                  borderRadius: "10px",
                  border: `1px solid ${dashBorder}`,
                  background: isDusk ? "rgba(255,255,255,0.03)" : "#ffffff",
                  fontSize: "0.78rem",
                  color: dashText,
                  fontWeight: 600,
                }}
              >
                <span>Core Ops</span>
                <span
                  style={{
                    fontSize: "0.66rem",
                    padding: "2px 7px",
                    borderRadius: "6px",
                    background: isDusk ? "rgba(255,255,255,0.09)" : "#e2e8f0",
                    color: dashMuted,
                  }}
                >
                  Admin
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "7px 10px",
                    borderRadius: "8px",
                    background: isDusk ? "rgba(255,255,255,0.08)" : "#e2e8f0",
                    color: dashText,
                    fontSize: "0.78rem",
                    fontWeight: 600,
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}>
                    <LayoutDashboard size={13} /> Overview
                  </span>
                  <span style={{ fontSize: "0.7rem", color: dashMuted }}>4</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "7px",
                    padding: "7px 10px",
                    color: dashMuted,
                    fontSize: "0.78rem",
                  }}
                >
                  <Activity size={13} /> Telemetry
                </div>
              </div>

              <div style={{ marginTop: "2px" }}>
                <div
                  style={{
                    fontSize: "0.68rem",
                    color: dashMuted,
                    paddingLeft: "8px",
                    marginBottom: "6px",
                    fontWeight: 500,
                  }}
                >
                  Platforms
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                  {dashboardSubsidiaries.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSelectedRow(sub.id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        padding: "6px 10px",
                        borderRadius: "8px",
                        border: "none",
                        background:
                          selectedRow === sub.id
                            ? isDusk
                              ? "rgba(255,255,255,0.08)"
                              : "rgba(15,23,42,0.06)"
                            : "transparent",
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                    >
                      <img
                        src={isDusk ? sub.darkLogo : sub.lightLogo}
                        alt={sub.name}
                        style={{
                          height: `${Math.max(9, sub.logoHeight - 3)}px`,
                          width: "auto",
                          maxWidth: "140px",
                          objectFit: "contain",
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* Mockup Main Area */}
            <div style={{ padding: "24px 28px 18px" }}>
              {/* Greeting Header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  marginBottom: "18px",
                }}
              >
                <div
                  style={{
                    fontFamily: "'Instrument Serif', Georgia, serif",
                    fontSize: "1.9rem",
                    lineHeight: 1.1,
                    color: dashText,
                    letterSpacing: "-0.02em",
                  }}
                >
                  Welcome, <em>BLUEVOLT GROUPS!</em>
                </div>
                <div
                  style={{
                    width: "30px",
                    height: "30px",
                    borderRadius: "8px",
                    overflow: "hidden",
                    position: "relative",
                    border: `1px solid ${dashBorder}`,
                  }}
                >
                  <Image
                    src="/Assets/pareekshith.jpg"
                    alt="Executive profile"
                    fill
                    style={{ objectFit: "cover" }}
                    unoptimized
                  />
                </div>
              </div>

              {/* 4 KPI Strip */}
              <div
                className="hero-dashboard-kpis"
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                  border: `1px solid ${dashBorder}`,
                  borderRadius: "12px",
                  overflow: "hidden",
                  marginBottom: "18px",
                }}
              >
                {[
                  { label: "Active platforms", value: "4" },
                  { label: "Institutions served", value: "1,240+" },
                  { label: "System uptime", value: "99.98%" },
                  { label: "Monthly requests", value: "42.8M" },
                ].map((kpi, idx) => (
                  <div
                    key={kpi.label}
                    style={{
                      padding: "12px 14px",
                      borderRight: idx < 3 ? `1px solid ${dashBorder}` : "none",
                      background: isDusk ? "rgba(255,255,255,0.015)" : "#ffffff",
                    }}
                  >
                    <div style={{ fontSize: "0.7rem", color: dashMuted, marginBottom: "4px" }}>
                      {kpi.label}
                    </div>
                    <div
                      style={{
                        fontSize: "1.12rem",
                        fontWeight: 600,
                        color: dashText,
                        letterSpacing: "-0.02em",
                      }}
                    >
                      {kpi.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Action / Telemetry Feed */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  color: dashText,
                  marginBottom: "10px",
                }}
              >
                <span>Live platform status</span>
                <span
                  style={{
                    fontSize: "0.7rem",
                    padding: "1px 7px",
                    borderRadius: "6px",
                    background: isDusk ? "rgba(255,255,255,0.08)" : "#f1f5f9",
                    color: dashMuted,
                  }}
                >
                  4
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {dashboardSubsidiaries.slice(0, 2).map((row) => (
                  <div
                    key={row.id}
                    onClick={() => setSelectedRow(row.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: `1px solid ${dashBorder}`,
                      background: isDusk ? "rgba(255,255,255,0.02)" : "#f8fafc",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                      <img
                        src={isDusk ? row.darkLogo : row.lightLogo}
                        alt={row.name}
                        style={{
                          height: `${row.logoHeight - 2}px`,
                          width: "auto",
                          maxWidth: "110px",
                          objectFit: "contain",
                          flexShrink: 0,
                        }}
                      />
                      <span
                        style={{
                          fontSize: "0.76rem",
                          color: dashMuted,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {row.status}
                      </span>
                    </div>
                    <ChevronRight size={14} style={{ color: dashMuted, flexShrink: 0 }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
