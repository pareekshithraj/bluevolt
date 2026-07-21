"use client";

import Image from "next/image";

const marqueeItems = [
  { name: "BLUEVOLT STUDIO", tag: "Enterprise Platform" },
  { name: "SCHOOLS24", tag: "EdTech Infrastructure" },
  { name: "HOSCORE", tag: "Healthcare & Operations" },
  { name: "EMPLOYEE STORE", tag: "Internal Procurement" },
  { name: "ROLE-BASED GOVERNANCE", tag: "ISO Standard" },
  { name: "FIELD MOBILE APP", tag: "Android Sync" },
  { name: "AUTOMATED INVOICING", tag: "Financial Ledger" },
];

export default function PortalMarquee() {
  // Double array to create seamless loop
  const doubleMarquee = [...marqueeItems, ...marqueeItems, ...marqueeItems];

  return (
    <section
      style={{
        width: "100%",
        padding: "1.75rem 0",
        background: "linear-gradient(to bottom, #080c18 0%, #030712 100%)",
        borderTop: "1px solid rgba(255, 255, 255, 0.08)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Left/Right Fading Vignettes */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "120px",
          height: "100%",
          background: "linear-gradient(to right, #030712, transparent)",
          zIndex: 5,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: "120px",
          height: "100%",
          background: "linear-gradient(to left, #030712, transparent)",
          zIndex: 5,
          pointerEvents: "none",
        }}
      />

      <div className="portal-marquee-track">
        {doubleMarquee.map((item, index) => (
          <div
            key={`${item.name}-${index}`}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.85rem",
              padding: "0 2rem",
              color: "#cbd5e1",
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: "#0ea5e9",
                boxShadow: "0 0 10px #0ea5e9",
              }}
            />
            <span style={{ fontWeight: 700, letterSpacing: "0.02em", fontSize: "0.9rem", color: "#f8fafc" }}>
              {item.name}
            </span>
            <span
              className="font-mono-tag"
              style={{
                fontSize: "0.75rem",
                color: "#64748b",
                background: "rgba(255, 255, 255, 0.04)",
                padding: "0.2rem 0.6rem",
                borderRadius: "9999px",
                border: "1px solid rgba(255, 255, 255, 0.06)",
              }}
            >
              {item.tag}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
