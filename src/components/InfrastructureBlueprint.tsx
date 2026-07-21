"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Shield, Database, Server, Zap } from "lucide-react";
import Image from "next/image";

const nodes = [
  { id: "core", icon: Shield, label: "Core Governance", x: 50, y: 15, size: 64 },
  { id: "identity", icon: Database, label: "Unified Identity", x: 30, y: 40, size: 56 },
  { id: "edge", icon: Server, label: "Distributed Edge", x: 70, y: 40, size: 56 },
  
  // Ventures
  { id: "v1", icon: null, logoUrl: "/Assets/Logo Icons/SCHOOLS24.png", label: "Schools24", x: 15, y: 75, size: 48 },
  { id: "v2", icon: null, logoUrl: "/Assets/Logo Icons/HOSCORE.png", label: "Hoscore", x: 38, y: 75, size: 48 },
  { id: "v3", icon: null, logoUrl: "/Assets/Logo Icons/ADIOUS.png", label: "Adious (AI DAW)", x: 62, y: 75, size: 48 },
  { id: "v4", icon: null, logoUrl: "/Assets/Logo Icons/BLUEVOLT.png", label: "Bluevolt Store", x: 85, y: 75, size: 48 },
];

const connections = [
  { from: "core", to: "identity" },
  { from: "core", to: "edge" },
  { from: "identity", to: "v1" },
  { from: "identity", to: "v2" },
  { from: "edge", to: "v3" },
  { from: "edge", to: "v4" },
  { from: "identity", to: "edge" },
];

export default function InfrastructureBlueprint() {
  const [latency, setLatency] = useState(3.4);

  useEffect(() => {
    const interval = setInterval(() => {
      setLatency(3 + Math.random() * 0.8);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section style={{
      width: "100%",
      padding: "160px 24px",
      background: "#030712",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      position: "relative",
    }}>
      {/* Very subtle, minimal grid */}
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundImage: `
          linear-gradient(rgba(255,255,255, 0.02) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255, 0.02) 1px, transparent 1px)
        `,
        backgroundSize: "40px 40px",
        maskImage: "radial-gradient(circle at center, black 40%, transparent 100%)",
        WebkitMaskImage: "radial-gradient(circle at center, black 40%, transparent 100%)",
        pointerEvents: "none"
      }} />

      <div style={{ position: "relative", zIndex: 10, textAlign: "center", marginBottom: "100px", width: "100%", maxWidth: "1000px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "2rem" }}>
          <div style={{ textAlign: "left" }}>
            <h2 style={{
              fontSize: "clamp(2rem, 3vw, 3rem)",
              fontWeight: 500, // Thinner, elegant weight
              color: "#FFFFFF",
              letterSpacing: "-0.02em",
              marginBottom: "1rem"
            }}>
              Global Infrastructure Topology
            </h2>
            <p style={{
              fontSize: "1rem",
              color: "#6B7280",
              maxWidth: "500px",
              lineHeight: 1.6,
              fontWeight: 400
            }}>
              A highly redundant, active-active architecture powering real-time execution across our enterprise portfolio.
            </p>
          </div>

          {/* Minimal Telemetry */}
          <div style={{
            display: "flex",
            gap: "32px",
            padding: "16px 32px",
            borderRadius: "8px",
            border: "1px solid rgba(255,255,255,0.05)",
            background: "rgba(255,255,255,0.01)",
          }}>
             <div>
               <div style={{ color: "#4B5563", fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.1em", marginBottom: "4px" }}>SYS_STATUS</div>
               <div style={{ color: "#D1D5DB", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "6px" }}>
                 <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10B981" }} /> Operational
               </div>
             </div>
             <div style={{ width: "1px", background: "rgba(255,255,255,0.05)" }} />
             <div>
               <div style={{ color: "#4B5563", fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.1em", marginBottom: "4px" }}>GLOBAL_LATENCY</div>
               <div style={{ color: "#D1D5DB", fontSize: "0.9rem", fontFamily: "var(--font-mono)" }}>
                 {latency.toFixed(2)}ms
               </div>
             </div>
          </div>
        </div>
      </div>

      {/* Flat, Minimal Blueprint Canvas */}
      <div style={{
        position: "relative",
        width: "100%",
        maxWidth: "1000px",
        height: "600px",
        zIndex: 10,
      }}>
        {/* SVG Connections Layer */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
          {connections.map((conn, idx) => {
            const fromNode = nodes.find(n => n.id === conn.from);
            const toNode = nodes.find(n => n.id === conn.to);
            if (!fromNode || !toNode) return null;

            return (
              <g key={idx}>
                {/* Thin, elegant static line */}
                <line 
                  x1={`${fromNode.x}%`} y1={`${fromNode.y}%`} 
                  x2={`${toNode.x}%`} y2={`${toNode.y}%`} 
                  stroke="rgba(255,255,255,0.1)" 
                  strokeWidth="1"
                />
                
                {/* Very subtle pulse along the line */}
                <motion.line
                  x1={`${fromNode.x}%`} y1={`${fromNode.y}%`} 
                  x2={`${toNode.x}%`} y2={`${toNode.y}%`} 
                  stroke="rgba(255,255,255,0.4)"
                  strokeWidth="1"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ 
                    pathLength: [0, 1, 1], 
                    opacity: [0, 1, 0] 
                  }}
                  transition={{ 
                    duration: 4, 
                    repeat: Infinity, 
                    ease: "linear",
                    delay: idx * 0.8
                  }}
                />
              </g>
            );
          })}
        </svg>

        {/* Nodes */}
        {nodes.map((node) => (
          <div
            key={node.id}
            style={{
              position: "absolute",
              top: `${node.y}%`,
              left: `${node.x}%`,
              transform: "translate(-50%, -50%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div style={{
              position: "relative",
              width: `${node.size}px`,
              height: `${node.size}px`,
              background: "#030712",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#9CA3AF",
              transition: "all 0.3s ease",
              cursor: "pointer"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.3)";
              e.currentTarget.style.color = "#FFFFFF";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
              e.currentTarget.style.color = "#9CA3AF";
            }}
            >
              {node.logoUrl ? (
                  <Image src={node.logoUrl} alt={node.label} width={node.size * 0.5} height={node.size * 0.5} style={{ objectFit: "contain", opacity: 0.8 }} unoptimized />
              ) : (
                  node.icon && <node.icon size={node.size * 0.4} strokeWidth={1.5} />
              )}
            </div>
            
            <div style={{
              color: "#9CA3AF",
              fontSize: "0.8rem",
              fontWeight: 500,
              letterSpacing: "0.02em",
              whiteSpace: "nowrap"
            }}>
              {node.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
