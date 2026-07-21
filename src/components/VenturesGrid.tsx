"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import Image from "next/image";

const ventures = [
  {
    title: "Schools24",
    domain: "schools24.in",
    url: "https://schools24.in",
    category: "Education",
    description: "Enterprise lifecycle management and unified administration for modern institutions.",
    bgGradient: "linear-gradient(135deg, rgba(59,130,246,0.15) 0%, rgba(3,7,18,0) 100%)",
    accent: "#60A5FA",
    glow: "rgba(59,130,246,0.4)",
    logoUrl: "/Assets/Logo Icons/SCHOOLS24.png"
  },
  {
    title: "Hoscore",
    domain: "hoscore.in",
    url: "https://hoscore.in",
    category: "Healthcare",
    description: "Advanced hospital management systems that synchronize telemetry and clinical workflows.",
    bgGradient: "linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(3,7,18,0) 100%)",
    accent: "#34D399",
    glow: "rgba(16,185,129,0.4)",
    logoUrl: "/Assets/Logo Icons/HOSCORE.png"
  },
  {
    title: "Adious",
    domain: "adious.bluevolt.group",
    url: "https://adious.bluevolt.group",
    category: "AI NATIVE DAW",
    description: "AI-native Digital Audio Workstation empowering intelligent audio synthesis and studio production.",
    bgGradient: "linear-gradient(135deg, rgba(217,70,239,0.15) 0%, rgba(3,7,18,0) 100%)",
    accent: "#E879F9",
    glow: "rgba(217,70,239,0.4)",
    logoUrl: "/Assets/Logo Icons/ADIOUS.png"
  },
  {
    title: "Bluevolt Store",
    domain: "store.bluevolt.group",
    url: "https://store.bluevolt.group",
    category: "Commerce",
    description: "Curated digital bookstore, publishing platform, and global author distribution network.",
    bgGradient: "linear-gradient(135deg, rgba(245,158,11,0.15) 0%, rgba(3,7,18,0) 100%)",
    accent: "#FBBF24",
    glow: "rgba(245,158,11,0.4)",
    logoUrl: "/Assets/Logo Icons/BLUEVOLT.png"
  },
];

export default function VenturesGrid() {
  return (
    <section
      id="ventures"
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
      {/* Central connecting line */}
      <div style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: "1px",
        background: "rgba(255,255,255,0.05)",
        zIndex: 0,
      }} />

      <div style={{ maxWidth: "1400px", width: "100%", position: "relative", zIndex: 10 }}>
        <div style={{ marginBottom: "8rem", display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "2rem" }}>
          <div>
            <Reveal delay={0.1}>
              <h2
                style={{
                  fontSize: "clamp(3.5rem, 6vw, 6rem)",
                  fontWeight: 800,
                  color: "#ffffff",
                  lineHeight: 1,
                  letterSpacing: "-0.04em",
                  maxWidth: "800px",
                }}
              >
                Our core<br/>
                subsidiaries.
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.2}>
            <p style={{ color: "#9CA3AF", fontSize: "1.35rem", maxWidth: "450px", lineHeight: 1.6 }}>
              Independent ventures engineered with a unified architectural standard, serving diverse global sectors.
            </p>
          </Reveal>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
            gap: "40px",
            width: "100%",
          }}
        >
          {ventures.map((v, index) => (
            <Reveal key={v.title} delay={0.1 + index * 0.1} width="100%">
              <a
                href={v.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  padding: "56px",
                  borderRadius: "40px",
                  background: "rgba(10, 15, 29, 0.6)", // Glassmorphism base
                  backdropFilter: "blur(24px)",
                  WebkitBackdropFilter: "blur(24px)",
                  backgroundImage: v.bgGradient,
                  border: "1px solid rgba(255,255,255,0.08)",
                  textDecoration: "none",
                  height: "100%",
                  minHeight: "450px",
                  position: "relative",
                  overflow: "hidden",
                  transition: "all 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
                  boxShadow: "0 20px 40px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-12px) scale(1.02)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                  e.currentTarget.style.boxShadow = `0 40px 80px rgba(0,0,0,0.6), 0 0 60px ${v.glow}, inset 0 1px 0 rgba(255,255,255,0.2)`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0px) scale(1)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                  e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)";
                }}
              >
                {/* Noise overlay for glass effect */}
                <div style={{
                  position: "absolute",
                  inset: 0,
                  opacity: 0.03,
                  backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E')",
                  pointerEvents: "none",
                  zIndex: 0,
                }} />

                <div style={{ position: "relative", zIndex: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
                    <div style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "12px",
                      background: v.logoUrl ? "rgba(255,255,255,0.05)" : `linear-gradient(135deg, ${v.accent}20 0%, transparent 100%)`,
                      border: `1px solid ${v.accent}30`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: v.accent,
                      overflow: "hidden"
                    }}>
                      {v.logoUrl ? (
                          <Image src={v.logoUrl} alt={v.title} width={36} height={36} style={{ objectFit: "contain" }} unoptimized />
                      ) : (
                          <ArrowUpRight size={24} />
                      )}
                    </div>
                    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                        <div style={{
                        padding: "10px 20px",
                        borderRadius: "100px",
                        background: "rgba(0,0,0,0.4)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "#FFFFFF",
                        fontSize: "0.9rem",
                        fontWeight: 700,
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        backdropFilter: "blur(10px)",
                        }}>
                        {v.category}
                        </div>
                        <div style={{
                        width: "64px",
                        height: "64px",
                        borderRadius: "50%",
                        background: "rgba(0,0,0,0.4)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#FFFFFF",
                        backdropFilter: "blur(10px)",
                        }}>
                        <ArrowUpRight size={28} />
                        </div>
                    </div>
                  </div>

                  <h3 style={{ fontSize: "3rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "1rem", letterSpacing: "-0.04em" }}>
                    {v.title}
                  </h3>
                  
                  <p style={{ fontSize: "1.2rem", color: "#9CA3AF", lineHeight: 1.6, maxWidth: "90%" }}>
                    {v.description}
                  </p>
                </div>

                <div style={{
                    marginTop: "3rem",
                    paddingTop: "2.5rem",
                    borderTop: "1px solid rgba(255,255,255,0.1)",
                    color: v.accent,
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    position: "relative",
                    zIndex: 10,
                }}>
                  {v.domain}
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
