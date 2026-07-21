"use client";

import Reveal from "@/components/Reveal";
import HoverCard from "@/components/HoverCard";
import { UnifiedRecordsWidget, SecurityWidget, InvoicingWidget } from "@/components/BentoWidgets";
import { Layers, ShieldCheck, CreditCard, Cpu } from "lucide-react";

export default function PortalBentoShowcase() {
  return (
    <section
      id="capabilities"
      style={{
        padding: "100px 24px",
        background: "#030712",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
      }}
    >
      <div style={{ maxWidth: "1240px", width: "100%" }}>
        {/* Section Title */}
        <div style={{ textAlign: "center", marginBottom: "4rem" }}>
          <Reveal delay={0.1}>
            <span className="portal-pill-badge" style={{ marginBottom: "1rem" }}>
              <Cpu size={14} style={{ color: "#38bdf8" }} />
              WORKFLOW PRIMITIVES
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
              Building blocks designed to{" "}
              <span className="editorial-serif-italic">scale without friction</span>.
            </h2>
          </Reveal>

          <Reveal delay={0.3}>
            <p
              style={{
                maxWidth: "640px",
                margin: "0 auto",
                color: "#94a3b8",
                fontSize: "1.05rem",
                lineHeight: 1.6,
              }}
            >
              BLUEVOLT provides governed primitives that serve schools, enterprise businesses, internal teams, and field operations under one roof.
            </p>
          </Reveal>
        </div>

        {/* Bento Grid Layout */}
        <div className="portal-bento-container">
          {/* Card 1: Unified Records */}
          <div style={{ gridColumn: "span 8" }}>
            <Reveal delay={0.1} width="100%">
              <HoverCard
                index="[ 01 ]"
                title="Unified Records & Institutional ERP"
                description="Keep student profiles, transactions, faculty documents, and status updates synchronized across departments with one single source of truth."
                delay={0.1}
              >
                <UnifiedRecordsWidget />
              </HoverCard>
            </Reveal>
          </div>

          {/* Card 2: Security & RBAC */}
          <div style={{ gridColumn: "span 4" }}>
            <Reveal delay={0.2} width="100%">
              <HoverCard
                index="[ 02 ]"
                title="Granular Security & RBAC"
                description="Role-scoped access controls, approval boundaries, and sub-second auditability prevent unauthorized data access."
                delay={0.2}
              >
                <SecurityWidget />
              </HoverCard>
            </Reveal>
          </div>

          {/* Card 3: Automated Invoicing */}
          <div style={{ gridColumn: "span 4" }}>
            <Reveal delay={0.3} width="100%">
              <HoverCard
                index="[ 03 ]"
                title="Automated Invoicing & Subscriptions"
                description="Automate billing schedules, instant GST invoices, receipts, and payment follow-through without spreadsheet hassle."
                delay={0.3}
              >
                <InvoicingWidget />
              </HoverCard>
            </Reveal>
          </div>

          {/* Card 4: Multi-Tenant Ecosystem */}
          <div style={{ gridColumn: "span 8" }}>
            <Reveal delay={0.4} width="100%">
              <div
                className="portal-glass-card"
                style={{
                  padding: "2rem",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div className="font-mono-tag" style={{ fontSize: "0.8rem", color: "#38bdf8", marginBottom: "0.5rem" }}>
                    [ 04 ] ECOSYSTEM SYNC
                  </div>
                  <h3 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#f8fafc", marginBottom: "0.75rem" }}>
                    Connected Ecosystem Deployment
                  </h3>
                  <p style={{ color: "#94a3b8", fontSize: "0.95rem", lineHeight: 1.6, marginBottom: "1.5rem" }}>
                    Connect Schools24, Hoscore, and Employee Store into one central operational dashboard. Shared user profiles, single sign-on (SSO), and real-time inventory tracking.
                  </p>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: "1rem",
                    paddingTop: "1.5rem",
                    borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                  }}
                >
                  <div
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      padding: "1rem",
                      borderRadius: "14px",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#f8fafc" }}>Schools24 ERP</div>
                    <div style={{ fontSize: "0.75rem", color: "#22c55e", marginTop: "4px" }}>● Live Production</div>
                  </div>
                  <div
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      padding: "1rem",
                      borderRadius: "14px",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#f8fafc" }}>Hoscore Portal</div>
                    <div style={{ fontSize: "0.75rem", color: "#22c55e", marginTop: "4px" }}>● Live Production</div>
                  </div>
                  <div
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      padding: "1rem",
                      borderRadius: "14px",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#f8fafc" }}>Employee Store</div>
                    <div style={{ fontSize: "0.75rem", color: "#22c55e", marginTop: "4px" }}>● Integrated Auth</div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
