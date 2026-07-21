"use client";

import Link from "next/link";
import { ArrowRight, Activity, ShieldCheck, ExternalLink } from "lucide-react";
import Reveal from "@/components/Reveal";

export default function PortalClosingCTA() {
  return (
    <section
      style={{
        padding: "80px 24px 120px 24px",
        background: "#080c18",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
      }}
    >
      <div style={{ maxWidth: "1100px", width: "100%" }}>
        <Reveal delay={0.1}>
          <div
            className="portal-glass-card"
            style={{
              padding: "4rem 3rem",
              textAlign: "center",
              background: "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(14, 165, 233, 0.25), rgba(15, 23, 42, 0.8))",
              border: "1px solid rgba(56, 189, 248, 0.3)",
              boxShadow: "0 30px 80px -20px rgba(14, 165, 233, 0.25)",
            }}
          >
            {/* Live Status Tag */}
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "1.75rem" }}>
              <span
                className="font-mono-tag"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  padding: "0.4rem 1rem",
                  borderRadius: "9999px",
                  background: "rgba(34, 197, 94, 0.1)",
                  border: "1px solid rgba(34, 197, 94, 0.3)",
                  color: "#4ade80",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                }}
              >
                <Activity size={14} />
                ALL SYSTEMS OPERATIONAL • 99.98% AUDIT SLA
              </span>
            </div>

            {/* Editorial Heading */}
            <h2
              style={{
                fontSize: "clamp(2.2rem, 5vw, 3.8rem)",
                fontWeight: 800,
                color: "#f8fafc",
                lineHeight: 1.1,
                marginBottom: "1.5rem",
                letterSpacing: "-0.03em",
              }}
            >
              Bring <span className="editorial-serif-italic">BLUEVOLT</span> into your core operating layer.
            </h2>

            {/* Subtext */}
            <p
              style={{
                maxWidth: "680px",
                margin: "0 auto 2.5rem auto",
                fontSize: "1.1rem",
                color: "#cbd5e1",
                lineHeight: 1.6,
              }}
            >
              Whether you are governing an educational institution, running multi-store retail, or managing field operations, BLUEVOLT delivers structured rollout and total control.
            </p>

            {/* Action Buttons */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "center",
                gap: "1.25rem",
              }}
            >
              <Link href="/studio" className="portal-btn-primary" style={{ padding: "1rem 2.5rem", fontSize: "1rem" }}>
                Open BLUEVOLT Studio <ArrowRight size={18} />
              </Link>
              <Link href="/contact" className="portal-btn-secondary" style={{ padding: "1rem 2.5rem", fontSize: "1rem" }}>
                Plan Custom Rollout
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
