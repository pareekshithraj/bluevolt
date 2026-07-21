"use client";

import Reveal from "@/components/Reveal";

export default function GlobalScale() {
  return (
    <section
      style={{
        padding: "160px 24px",
        background: "#030712",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        position: "relative",
      }}
    >
      <div style={{ maxWidth: "1400px", width: "100%" }}>
        <Reveal delay={0.1}>
          <div style={{ marginBottom: "6rem" }}>
            <h2
              style={{
                fontSize: "clamp(3rem, 6vw, 5rem)",
                fontWeight: 800,
                color: "#ffffff",
                lineHeight: 1,
                letterSpacing: "-0.04em",
                maxWidth: "800px",
              }}
            >
              Operating at a<br />
              <span style={{ color: "#3B82F6" }}>global magnitude.</span>
            </h2>
          </div>
        </Reveal>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "2px",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.05)",
            borderRadius: "32px",
            overflow: "hidden",
          }}
        >
          {[
            { label: "Uptime SLA", value: "99.99%", desc: "Guaranteed across all regional clusters." },
            { label: "Data Processed", value: "Peta-scale", desc: "Encrypted, isolated, and highly available." },
            { label: "Global Reach", value: "Tier 1", desc: "Network routing for sub-millisecond latency." },
            { label: "Compliance", value: "ISO 27001", desc: "Rigorous standards for enterprise security." },
          ].map((stat, i) => (
            <div
              key={i}
              style={{
                background: "#0A0F1D", // slightly lighter than background
                padding: "60px 40px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ fontSize: "1.1rem", color: "#9CA3AF", marginBottom: "1rem", fontWeight: 600 }}>{stat.label}</div>
                <div style={{ fontSize: "3.5rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "1.5rem", letterSpacing: "-0.03em" }}>
                  {stat.value}
                </div>
              </div>
              <div style={{ color: "#6B7280", fontSize: "1rem", lineHeight: 1.5 }}>{stat.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
