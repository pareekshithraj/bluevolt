"use client";

import { Shield, Zap, Cpu } from "lucide-react";
import Reveal from "@/components/Reveal";

const pillars = [
  {
    icon: Shield,
    title: "Governed Architecture",
    description: "Strict data isolation, granular access control, and absolute compliance designed for rigorous enterprise accountability.",
  },
  {
    icon: Zap,
    title: "Distributed Edge",
    description: "Real-time synchronization across web endpoints, mobile applications, and database clusters for unbounded scale.",
  },
  {
    icon: Cpu,
    title: "Unified Identity",
    description: "Shared infrastructure, seamless cross-platform security, and modular APIs that power all ventures securely.",
  },
];

export default function CorporatePillars() {
  return (
    <section
      style={{
        padding: "160px 24px",
        background: "#030712",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        borderTop: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <div style={{ maxWidth: "1400px", width: "100%" }}>
        <div style={{ textAlign: "center", marginBottom: "6rem" }}>
          <Reveal delay={0.1}>
            <span
              style={{
                fontFamily: "var(--font-sans)",
                fontSize: "0.85rem",
                fontWeight: 600,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "#6B7280",
                display: "block",
                marginBottom: "1rem",
              }}
            >
              Technology Stack
            </span>
          </Reveal>
          <Reveal delay={0.2}>
            <h2
              style={{
                fontSize: "clamp(2.5rem, 5vw, 4rem)",
                fontWeight: 800,
                color: "#ffffff",
                lineHeight: 1.1,
                letterSpacing: "-0.04em",
              }}
            >
              Built for critical execution.
            </h2>
          </Reveal>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "24px",
          }}
        >
          {pillars.map((p, index) => {
            const Icon = p.icon;
            return (
              <Reveal key={p.title} delay={0.1 + index * 0.1} width="100%">
                <div
                  style={{
                    padding: "48px",
                    borderRadius: "32px",
                    background: "rgba(255,255,255,0.02)",
                    border: "1px solid rgba(255,255,255,0.05)",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div
                    style={{
                      width: "64px",
                      height: "64px",
                      borderRadius: "16px",
                      background: "linear-gradient(135deg, #1E3A8A 0%, #030712 100%)",
                      border: "1px solid rgba(59,130,246,0.3)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#60A5FA",
                      marginBottom: "2rem",
                      boxShadow: "0 0 20px rgba(59,130,246,0.2)",
                    }}
                  >
                    <Icon size={32} />
                  </div>

                  <h3 style={{ fontSize: "1.75rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "1rem", letterSpacing: "-0.02em" }}>
                    {p.title}
                  </h3>

                  <p style={{ fontSize: "1.1rem", color: "#9CA3AF", lineHeight: 1.6 }}>
                    {p.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
