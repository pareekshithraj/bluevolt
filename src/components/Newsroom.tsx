"use client";

import React from "react";
import { ArrowRight, Calendar } from "lucide-react";
import { motion } from "framer-motion";

const pressReleases = [
  {
    date: "July 12, 2026",
    title: "BLUEVOLT expands Tier-1 data routing capabilities to APAC region, ensuring ultra-low latency for healthcare partners.",
    category: "Infrastructure",
    link: "#"
  },
  {
    date: "June 28, 2026",
    title: "Hoscore announces new unified telemetry standard adopted by over 200 global healthcare institutions.",
    category: "Ventures",
    link: "#"
  },
  {
    date: "May 15, 2026",
    title: "Adious AI-native Digital Audio Workstation achieves SOC 2 Type II compliance, setting new security standards in AI audio production.",
    category: "Compliance",
    link: "#"
  },
  {
    date: "April 02, 2026",
    title: "Schools24 ecosystem surpasses 10 million daily active student records managed across cloud infrastructure.",
    category: "Milestone",
    link: "#"
  }
];

export default function Newsroom() {
  return (
    <section style={{
      width: "100%",
      padding: "120px 24px",
      background: "#030712",
      position: "relative"
    }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 2fr", gap: "60px", alignItems: "start" }}>
        
        {/* Left Column */}
        <div style={{ position: "sticky", top: "120px" }}>
          <h2 style={{
            fontSize: "clamp(2rem, 3vw, 3rem)",
            fontWeight: 800,
            color: "#FFFFFF",
            letterSpacing: "-0.03em",
            marginBottom: "1rem"
          }}>
            Corporate Newsroom
          </h2>
          <p style={{
            fontSize: "1.1rem",
            color: "#9CA3AF",
            lineHeight: 1.6,
            marginBottom: "2rem"
          }}>
            Latest press releases, architectural updates, and milestone announcements from BLUEVOLT GROUPS.
          </p>
          <a href="#" style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            color: "#3B82F6",
            textDecoration: "none",
            fontWeight: 600,
            fontSize: "0.95rem"
          }}>
            View All Press Releases <ArrowRight size={16} />
          </a>
        </div>

        {/* Right Column (List) */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1px", background: "rgba(255,255,255,0.05)" }}>
          {pressReleases.map((press, index) => (
            <motion.a 
              href={press.link}
              key={index}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              style={{
                display: "block",
                padding: "40px",
                background: "#030712",
                textDecoration: "none",
                transition: "background 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.02)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#030712";
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "16px" }}>
                <span style={{ 
                  color: "#3B82F6", 
                  fontFamily: "var(--font-mono)", 
                  fontSize: "0.75rem", 
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em"
                }}>
                  {press.category}
                </span>
                <span style={{ 
                  color: "#6B7280", 
                  fontSize: "0.85rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px"
                }}>
                  <Calendar size={14} /> {press.date}
                </span>
              </div>
              <h3 style={{ 
                color: "#F3F4F6", 
                fontSize: "1.4rem", 
                fontWeight: 600, 
                lineHeight: 1.4,
                margin: 0
              }}>
                {press.title}
              </h3>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
