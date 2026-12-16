"use client";

import React from "react";
import { ShieldCheck, Lock, Globe, FileCheck } from "lucide-react";
import { useLandingTheme } from "@/components/LandingThemeContext";

const complianceItems = [
  {
    icon: ShieldCheck,
    title: "SOC 2 Type II Certified",
    desc: "Independent audits verifying strict security, availability, and confidentiality controls across every node.",
    accent: "#38bdf8",
    lightAccent: "#0176d3",
    bg: "rgba(1, 118, 211, 0.08)",
    darkBg: "rgba(56, 189, 248, 0.12)",
  },
  {
    icon: Lock,
    title: "Zero Trust Architecture",
    desc: "Continuous identity verification and tenant-isolated access boundaries across all subsidiaries.",
    accent: "#818cf8",
    lightAccent: "#4f46e5",
    bg: "rgba(79, 70, 229, 0.08)",
    darkBg: "rgba(129, 140, 248, 0.12)",
  },
  {
    icon: Globe,
    title: "Global Data Residency",
    desc: "Compliant regional localization engineered for APAC, EMEA, and Americas institutional workloads.",
    accent: "#34d399",
    lightAccent: "#0d9488",
    bg: "rgba(13, 148, 136, 0.08)",
    darkBg: "rgba(52, 211, 153, 0.12)",
  },
  {
    icon: FileCheck,
    title: "HIPAA & GDPR Ready",
    desc: "Built to exceed regulatory standards for healthcare telemetry, academic records, and consumer data.",
    accent: "#fbbf24",
    lightAccent: "#d97706",
    bg: "rgba(217, 119, 6, 0.08)",
    darkBg: "rgba(251, 191, 36, 0.12)",
  },
];

export default function ComplianceHub() {
  const { isDark } = useLandingTheme();

  return (
    <section
      style={{
        width: "100%",
        padding: "88px 24px",
        background: isDark ? "#0b0c10" : "#ffffff",
        borderTop: isDark
          ? "1px solid rgba(255, 255, 255, 0.07)"
          : "1px solid rgba(15, 23, 42, 0.06)",
        transition: "background 0.35s ease",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", maxWidth: "660px", margin: "0 auto 52px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "6px 14px",
              borderRadius: "9999px",
              background: isDark ? "rgba(255, 255, 255, 0.06)" : "#f1f5f9",
              color: isDark ? "#cbd5e1" : "#334155",
              fontSize: "0.78rem",
              fontWeight: 600,
              letterSpacing: "0.02em",
              marginBottom: "16px",
              border: isDark ? "1px solid rgba(255, 255, 255, 0.08)" : "none",
            }}
          >
            Trust &amp; Enterprise Security
          </div>
          <h2
            style={{
              fontFamily: "var(--font-sans)",
              fontSize: "clamp(1.9rem, 3.4vw, 2.7rem)",
              fontWeight: 700,
              color: isDark ? "#f8fafc" : "#0f172a",
              letterSpacing: "-0.025em",
              lineHeight: 1.15,
              marginBottom: "12px",
            }}
          >
            Uncompromising compliance by design
          </h2>
          <p style={{ fontSize: "1rem", color: isDark ? "#94a3b8" : "#475569", lineHeight: 1.6 }}>
            Engineered for mission-critical institutions with strict regulatory governance baked into every layer.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "20px",
          }}
        >
          {complianceItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                style={{
                  background: isDark ? "#11141d" : "#f8fafc",
                  border: isDark
                    ? "1px solid rgba(255, 255, 255, 0.08)"
                    : "1px solid rgba(15, 23, 42, 0.07)",
                  borderRadius: "18px",
                  padding: "28px",
                  transition: "background 0.35s ease, border-color 0.35s ease",
                }}
              >
                <div
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "10px",
                    background: isDark ? item.darkBg : item.bg,
                    color: isDark ? item.accent : item.lightAccent,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "18px",
                  }}
                >
                  <Icon size={20} />
                </div>
                <h3
                  style={{
                    fontFamily: "var(--font-sans)",
                    fontSize: "1.08rem",
                    fontWeight: 700,
                    color: isDark ? "#f8fafc" : "#0f172a",
                    marginBottom: "8px",
                  }}
                >
                  {item.title}
                </h3>
                <p style={{ fontSize: "0.9rem", color: isDark ? "#94a3b8" : "#475569", lineHeight: 1.55 }}>
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
