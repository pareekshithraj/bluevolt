"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Zap, Sparkles, ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";

export default function PortalPricing() {
  const [annual, setAnnual] = useState(true);

  const plans = [
    {
      name: "Starter Operational",
      badge: "For Small Institutions",
      priceMonthly: "₹9,999",
      priceAnnual: "₹7,999",
      period: "/ month",
      description: "Ideal for single-campus institutions or growing teams needing core digital records & invoicing.",
      features: [
        "Up to 1,000 Active Records",
        "Standard Role-Based Access",
        "Automated Invoicing & GST Receipts",
        "Mobile App Field Read-Only Access",
        "Standard Email & Ticket Support",
      ],
      ctaText: "Start Deployment",
      ctaLink: "/contact",
      popular: false,
    },
    {
      name: "Enterprise Studio",
      badge: "✦ MOST POPULAR",
      priceMonthly: "₹24,999",
      priceAnnual: "₹19,999",
      period: "/ month",
      description: "Complete workflow engine for multi-dept enterprises requiring real-time mobile sync & RBAC.",
      features: [
        "Unlimited Active Records",
        "Granular RBAC Security Matrix",
        "Android App Full Execution & Offline Sync",
        "Multi-Tenant Ecosystem (Schools24 + Hoscore)",
        "Audit Trail & ISO 27001 Log Export",
        "Dedicated Account Engineer",
      ],
      ctaText: "Launch Studio",
      ctaLink: "/studio",
      popular: true,
    },
    {
      name: "Custom Infrastructure",
      badge: "Government & Large Scale",
      priceMonthly: "Custom",
      priceAnnual: "Custom",
      period: "",
      description: "Tailored deployment architecture for large educational boards, healthcare networks, and enterprises.",
      features: [
        "Dedicated Private Cloud / On-Premise option",
        "Custom API & ERP Integrations",
        "24/7 SLA Guarantee (99.99% Uptime)",
        "Custom Security Audits & Compliance",
        "Priority On-Site Technical Staffing",
      ],
      ctaText: "Contact Leadership",
      ctaLink: "/contact",
      popular: false,
    },
  ];

  return (
    <section
      id="pricing"
      style={{
        padding: "100px 24px",
        background: "linear-gradient(to bottom, #030712 0%, #080c18 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
      }}
    >
      <div style={{ maxWidth: "1240px", width: "100%" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
          <Reveal delay={0.1}>
            <span className="portal-pill-badge" style={{ marginBottom: "1rem" }}>
              <Zap size={14} style={{ color: "#38bdf8" }} />
              TRANSPARENT DEPLOYMENT TIERS
            </span>
          </Reveal>

          <Reveal delay={0.2}>
            <h2
              style={{
                fontSize: "clamp(2rem, 4vw, 3.25rem)",
                fontWeight: 800,
                color: "#f8fafc",
                lineHeight: 1.15,
                margin: "1rem 0",
              }}
            >
              Simple, predictable <span className="editorial-serif-italic">operational plans</span>.
            </h2>
          </Reveal>

          <Reveal delay={0.3}>
            <p
              style={{
                maxWidth: "600px",
                margin: "0 auto 2rem auto",
                color: "#94a3b8",
                fontSize: "1.05rem",
              }}
            >
              Choose the right tier for your organization. Upgrade or customize at any time.
            </p>
          </Reveal>

          {/* Billing Switcher */}
          <Reveal delay={0.4}>
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "1rem" }}>
              <span style={{ fontSize: "0.9rem", color: !annual ? "#f8fafc" : "#64748b", fontWeight: 600 }}>Monthly</span>
              <button
                onClick={() => setAnnual(!annual)}
                style={{
                  width: "56px",
                  height: "30px",
                  borderRadius: "9999px",
                  background: annual ? "#0ea5e9" : "rgba(255, 255, 255, 0.12)",
                  border: "none",
                  padding: "3px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: annual ? "flex-end" : "flex-start",
                  transition: "all 0.3s ease",
                }}
              >
                <div
                  style={{
                    width: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    background: "#ffffff",
                    boxShadow: "0 2px 5px rgba(0,0,0,0.3)",
                  }}
                />
              </button>
              <span style={{ fontSize: "0.9rem", color: annual ? "#f8fafc" : "#64748b", fontWeight: 600 }}>
                Annual <span style={{ color: "#38bdf8", fontSize: "0.8rem", background: "rgba(14,165,233,0.15)", padding: "2px 8px", borderRadius: "9999px" }}>SAVE 20%</span>
              </span>
            </div>
          </Reveal>
        </div>

        {/* Pricing Cards Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
            gap: "2rem",
            alignItems: "stretch",
          }}
        >
          {plans.map((plan, index) => (
            <Reveal key={plan.name} delay={0.1 + index * 0.1}>
              <div
                className="portal-glass-card"
                style={{
                  padding: "2.5rem 2rem",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  position: "relative",
                  border: plan.popular ? "1px solid rgba(56, 189, 248, 0.4)" : "1px solid rgba(255, 255, 255, 0.08)",
                  boxShadow: plan.popular ? "0 20px 50px rgba(14, 165, 233, 0.15)" : "none",
                }}
              >
                {plan.popular && (
                  <div
                    style={{
                      position: "absolute",
                      top: "-14px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      background: "linear-gradient(90deg, #0ea5e9, #38bdf8)",
                      color: "#030712",
                      fontSize: "0.75rem",
                      fontWeight: 800,
                      padding: "4px 14px",
                      borderRadius: "9999px",
                      letterSpacing: "0.05em",
                    }}
                  >
                    ✦ RECOMMENDED FOR ENTERPRISE
                  </div>
                )}

                <div>
                  <div style={{ fontSize: "0.8rem", color: plan.popular ? "#38bdf8" : "#64748b", fontWeight: 600, marginBottom: "0.5rem" }}>
                    {plan.badge}
                  </div>
                  <h3 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#f8fafc", marginBottom: "1rem" }}>{plan.name}</h3>

                  <div style={{ marginBottom: "1.25rem", display: "flex", alignItems: "baseline" }}>
                    <span style={{ fontSize: "2.5rem", fontWeight: 800, color: "#f8fafc" }}>
                      {annual ? plan.priceAnnual : plan.priceMonthly}
                    </span>
                    <span style={{ fontSize: "0.9rem", color: "#94a3b8", marginLeft: "6px" }}>{plan.period}</span>
                  </div>

                  <p style={{ fontSize: "0.9rem", color: "#94a3b8", lineHeight: 1.5, marginBottom: "2rem" }}>{plan.description}</p>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem", marginBottom: "2.5rem" }}>
                    {plan.features.map((feat) => (
                      <div key={feat} style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontSize: "0.9rem", color: "#cbd5e1" }}>
                        <div
                          style={{
                            width: "18px",
                            height: "18px",
                            borderRadius: "50%",
                            background: "rgba(14, 165, 233, 0.15)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#38bdf8",
                            flexShrink: 0,
                          }}
                        >
                          <Check size={12} />
                        </div>
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  href={plan.ctaLink}
                  className={plan.popular ? "portal-btn-primary" : "portal-btn-secondary"}
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  {plan.ctaText} <ArrowRight size={16} />
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
