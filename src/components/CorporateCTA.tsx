"use client";

import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import Reveal from "@/components/Reveal";

export default function CorporateCTA() {
  return (
    <section
      style={{
        padding: "160px 24px",
        background: "#030712",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        borderTop: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <div style={{ maxWidth: "1200px", width: "100%" }}>
        <Reveal delay={0.1} width="100%">
          <div
            style={{
              padding: "8rem 4rem",
              borderRadius: "40px",
              background: "linear-gradient(180deg, #0A0F1D 0%, #030712 100%)",
              border: "1px solid rgba(59,130,246,0.2)",
              textAlign: "center",
              boxShadow: "0 40px 100px rgba(0,0,0,0.5), 0 0 40px rgba(59,130,246,0.1)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Deep electric glow */}
            <div 
              style={{
                position: "absolute",
                top: 0,
                left: "50%",
                transform: "translateX(-50%)",
                width: "100%",
                height: "100%",
                background: "radial-gradient(circle at top, rgba(37, 99, 235, 0.2) 0%, transparent 70%)",
                zIndex: 0,
                pointerEvents: "none",
              }}
            />
            
            <div style={{ position: "relative", zIndex: 10 }}>
                <h2
                style={{
                    fontSize: "clamp(3rem, 6vw, 5rem)",
                    fontWeight: 800,
                    color: "#ffffff",
                    lineHeight: 1,
                    marginBottom: "2rem",
                    letterSpacing: "-0.04em",
                }}
                >
                Ready to deploy<br/>
                at scale.
                </h2>

                <p
                style={{
                    maxWidth: "600px",
                    margin: "0 auto 4rem auto",
                    fontSize: "1.25rem",
                    color: "#9CA3AF",
                    lineHeight: 1.6,
                }}
                >
                Connect with BLUEVOLT GROUPS PRIVATE LIMITED for institutional deployment and strategic inquiries.
                </p>

                <div
                style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "1.5rem",
                }}
                >
                <Link
                    href="/contact"
                    style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "1.25rem 3rem",
                    borderRadius: "9999px",
                    background: "#FFFFFF",
                    color: "#030712",
                    fontWeight: 700,
                    fontSize: "1.1rem",
                    textDecoration: "none",
                    transition: "all 0.2s ease",
                    boxShadow: "0 0 20px rgba(255,255,255,0.2)",
                    }}
                >
                    Inquire Operations <ArrowRight size={20} />
                </Link>
                <a
                    href="mailto:Pareekshithraj@schools24.in"
                    style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "1.25rem 3rem",
                    borderRadius: "9999px",
                    background: "rgba(255,255,255,0.05)",
                    color: "#ffffff",
                    fontWeight: 600,
                    fontSize: "1.1rem",
                    border: "1px solid rgba(255,255,255,0.1)",
                    textDecoration: "none",
                    transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(255,255,255,0.1)";
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                    }}
                >
                    <Mail size={20} /> Email Leadership
                </a>
                </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
