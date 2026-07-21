"use client";

import React from "react";
import { ShieldCheck, Lock, Globe, Database, FileCheck, Key } from "lucide-react";
import { motion } from "framer-motion";

const complianceItems = [
  {
    icon: ShieldCheck,
    title: "SOC 2 Type II Certified",
    desc: "Rigorous independent audits confirming our strict security, availability, and confidentiality protocols.",
    color: "#3B82F6"
  },
  {
    icon: Lock,
    title: "Zero Trust Architecture",
    desc: "Continuous authentication and authorization at every network boundary across all subsidiaries.",
    color: "#8B5CF6"
  },
  {
    icon: Globe,
    title: "Global Data Residency",
    desc: "Automated, compliant data localization for APAC, EMEA, and Americas regions.",
    color: "#10B981"
  },
  {
    icon: FileCheck,
    title: "HIPAA & GDPR Ready",
    desc: "Engineered to exceed strict regulatory requirements for healthcare and consumer data processing.",
    color: "#F59E0B"
  }
];

export default function ComplianceHub() {
  return (
    <section style={{
      width: "100%",
      padding: "120px 24px",
      background: "#030712",
      borderTop: "1px solid rgba(255,255,255,0.05)",
      borderBottom: "1px solid rgba(255,255,255,0.05)",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* Background glow */}
      <div style={{
        position: "absolute",
        top: "-20%",
        left: "50%",
        transform: "translateX(-50%)",
        width: "80%",
        height: "500px",
        background: "radial-gradient(ellipse at top, rgba(59,130,246,0.08) 0%, transparent 70%)",
        pointerEvents: "none"
      }} />

      <div style={{ maxWidth: "1200px", margin: "0 auto", position: "relative", zIndex: 10 }}>
        <div style={{ textAlign: "center", marginBottom: "80px" }}>
          <div style={{ 
            display: "inline-flex", 
            alignItems: "center", 
            gap: "8px", 
            padding: "8px 16px", 
            borderRadius: "100px", 
            background: "rgba(59,130,246,0.1)", 
            color: "#3B82F6", 
            fontFamily: "var(--font-mono)", 
            fontSize: "0.85rem",
            marginBottom: "24px",
            border: "1px solid rgba(59,130,246,0.2)"
          }}>
            <Key size={16} /> TRUST & SECURITY
          </div>
          <h2 style={{
            fontSize: "clamp(2.5rem, 4vw, 4rem)",
            fontWeight: 800,
            color: "#FFFFFF",
            letterSpacing: "-0.03em",
            marginBottom: "1.5rem"
          }}>
            Uncompromising Compliance
          </h2>
          <p style={{
            fontSize: "1.1rem",
            color: "#9CA3AF",
            maxWidth: "600px",
            margin: "0 auto",
            lineHeight: 1.6,
          }}>
            Our infrastructure is built for mission-critical enterprise deployment, adhering to the strictest global regulatory frameworks.
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "24px"
        }}>
          {complianceItems.map((item, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.05)",
                borderRadius: "24px",
                padding: "40px",
                transition: "all 0.3s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.02)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)";
              }}
            >
              <div style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                background: `linear-gradient(135deg, ${item.color}30 0%, transparent 100%)`,
                border: `1px solid ${item.color}40`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: item.color,
                marginBottom: "24px"
              }}>
                <item.icon size={24} />
              </div>
              <h3 style={{ color: "#FFFFFF", fontSize: "1.2rem", fontWeight: 700, marginBottom: "12px" }}>
                {item.title}
              </h3>
              <p style={{ color: "#9CA3AF", lineHeight: 1.6, fontSize: "0.95rem" }}>
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
