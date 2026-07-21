"use client";

import Link from "next/link";
import { ArrowRight, Smartphone, Sparkles, ShieldCheck, CheckCircle2 } from "lucide-react";
import Reveal from "@/components/Reveal";

export default function PortalHero() {
  return (
    <section
      style={{
        position: "relative",
        padding: "120px 24px 70px 24px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(14, 165, 233, 0.18), transparent 70%), linear-gradient(to bottom, #020617 0%, #080c18 100%)",
        overflow: "hidden",
        width: "100%",
      }}
    >
      {/* Ambient Grid Backdrop */}
      <div className="premium-grid-bg" style={{ opacity: 0.3 }} />

      <div
        style={{
          maxWidth: "1000px",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          position: "relative",
          zIndex: 10,
        }}
      >
        {/* Announcement Pill */}
        <Reveal delay={0.1}>
          <div style={{ marginBottom: "1.75rem" }}>
            <span className="portal-pill-badge">
              <Sparkles size={14} style={{ color: "#38bdf8" }} />
              <span>INTRODUCING BLUEVOLT 3.0</span>
              <span
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  backgroundColor: "#22c55e",
                  boxShadow: "0 0 8px #22c55e",
                }}
              />
            </span>
          </div>
        </Reveal>

        {/* Editorial Headline */}
        <Reveal delay={0.2}>
          <h1
            className="portal-hero-title"
            style={{
              marginBottom: "1.75rem",
              maxWidth: "920px",
            }}
          >
            The{" "}
            <span className="editorial-serif-italic">all-in-one</span>{" "}
            operating layer for high-accountability enterprises.
          </h1>
        </Reveal>

        {/* Sub-headline */}
        <Reveal delay={0.3}>
          <p
            style={{
              fontSize: "clamp(1.05rem, 2vw, 1.25rem)",
              lineHeight: 1.6,
              color: "#94a3b8",
              maxWidth: "740px",
              margin: "0 auto 2.5rem auto",
              fontWeight: 400,
            }}
          >
            BLUEVOLT brings institutional administration, commercial workflows, employee operations, and field execution into one governed system. Designed for teams that demand absolute clarity and control.
          </p>
        </Reveal>

        {/* Action Buttons */}
        <Reveal delay={0.4} width="100%">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "center",
              gap: "1rem",
              marginBottom: "3.5rem",
            }}
          >
            <Link href="/studio" className="portal-btn-primary">
              Open BLUEVOLT Studio <ArrowRight size={18} />
            </Link>
            <a
              href="/bluevolt-app-debug.apk"
              download
              className="portal-btn-secondary"
            >
              <Smartphone size={18} style={{ color: "#38bdf8" }} />
              Download Android App
            </a>
            <Link href="/contact" className="portal-btn-secondary">
              Plan Rollout
            </Link>
          </div>
        </Reveal>

        {/* Trust & Capability Signals */}
        <Reveal delay={0.5} width="100%">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "1.25rem",
              width: "100%",
              maxWidth: "860px",
              paddingTop: "1.5rem",
              borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.65rem",
                color: "#cbd5e1",
                fontSize: "0.9rem",
                fontWeight: 500,
              }}
            >
              <CheckCircle2 size={16} style={{ color: "#38bdf8" }} />
              <span>Role-Scoped Security</span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.65rem",
                color: "#cbd5e1",
                fontSize: "0.9rem",
                fontWeight: 500,
              }}
            >
              <CheckCircle2 size={16} style={{ color: "#38bdf8" }} />
              <span>Real-Time Mobile Sync</span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.65rem",
                color: "#cbd5e1",
                fontSize: "0.9rem",
                fontWeight: 500,
              }}
            >
              <ShieldCheck size={16} style={{ color: "#22c55e" }} />
              <span>Auditable Workflows</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
