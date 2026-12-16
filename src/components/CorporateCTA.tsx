"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Mail } from "lucide-react";
import { useLandingTheme } from "@/components/LandingThemeContext";

export default function CorporateCTA() {
  const { isDark } = useLandingTheme();

  return (
    <section
      style={{
        padding: "28px 24px 0",
        background: isDark ? "#0b0c10" : "#ffffff",
        width: "100%",
        position: "relative",
        zIndex: 30,
        overflow: "visible",
        transition: "background 0.35s ease",
      }}
    >
      <div
        style={{
          maxWidth: "840px",
          margin: "0 auto",
          transform: "translateY(50%)",
          borderRadius: "24px",
          overflow: "hidden",
          position: "relative",
          padding: "48px 36px",
          textAlign: "center",
          background: isDark ? "#121528" : "#1e6ec8",
          boxShadow: isDark
            ? "0 28px 64px rgba(0, 0, 0, 0.6)"
            : "0 24px 60px rgba(2, 8, 38, 0.28)",
          border: "1px solid rgba(255, 255, 255, 0.28)",
        }}
      >
        <Image
          src={isDark ? "/Assets/hero-sky-dusk.jpg" : "/Assets/hero-sky-day.jpg"}
          alt="Sky cloud background"
          fill
          unoptimized
          style={{ objectFit: "cover", objectPosition: "center", zIndex: 0 }}
        />

        {/* Subtle fine grid overlay matching hero */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            pointerEvents: "none",
            backgroundImage: isDark
              ? "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)"
              : "linear-gradient(to right, rgba(255,255,255,0.075) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.075) 1px, transparent 1px)",
            backgroundSize: "10px 10px",
          }}
        />

        {/* Subtle readability tint */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 2,
            pointerEvents: "none",
            background: isDark
              ? "linear-gradient(180deg, rgba(15, 23, 42, 0.34) 0%, rgba(11, 12, 16, 0.45) 100%)"
              : "linear-gradient(180deg, rgba(12, 74, 158, 0.25) 0%, rgba(15, 23, 42, 0.32) 100%)",
          }}
        />

        <div style={{ position: "relative", zIndex: 5, maxWidth: "560px", margin: "0 auto" }}>
          <h2
            style={{
              fontFamily: "'Instrument Serif', Georgia, serif",
              fontSize: "clamp(2.2rem, 4vw, 3.1rem)",
              fontWeight: 400,
              color: "#ffffff",
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
              marginBottom: "10px",
            }}
          >
            Ready to deploy <em>at scale?</em>
          </h2>
          <p
            style={{
              fontSize: "0.96rem",
              color: "rgba(255, 255, 255, 0.9)",
              lineHeight: 1.55,
              marginBottom: "24px",
            }}
          >
            Connect with BLUEVOLT GROUPS PRIVATE LIMITED for institutional onboarding and enterprise licensing.
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
            }}
          >
            <Link
              href="/contact"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "7px",
                padding: "11px 26px",
                borderRadius: "9999px",
                background: "#ffffff",
                color: "#0f172a",
                fontWeight: 600,
                fontSize: "0.9rem",
                textDecoration: "none",
                boxShadow: "0 8px 20px rgba(0, 0, 0, 0.16)",
              }}
            >
              Contact us <ArrowRight size={15} />
            </Link>
            <a
              href="mailto:Pareekshithraj@schools24.in"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "7px",
                padding: "11px 22px",
                borderRadius: "9999px",
                background: "rgba(255, 255, 255, 0.14)",
                border: "1px solid rgba(255, 255, 255, 0.35)",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: "0.9rem",
                textDecoration: "none",
              }}
            >
              <Mail size={15} /> Email Leadership
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
