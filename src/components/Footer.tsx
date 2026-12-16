"use client";

import Link from "next/link";
import { Linkedin, Mail, Globe, ShieldCheck, Layers, Lock } from "lucide-react";
import { useLandingTheme } from "@/components/LandingThemeContext";

export default function Footer() {
  const { isDark } = useLandingTheme();

  const outerFrameBg = isDark ? "#0b0c10" : "#ffffff";

  return (
    <div
      style={{
        width: "100%",
        background: outerFrameBg,
        padding: "0 14px 14px 14px",
        position: "relative",
        zIndex: 10,
        transition: "background 0.35s ease",
      }}
    >
      <footer
        id="contact"
        style={{
          position: "relative",
          width: "100%",
          borderRadius: "26px",
          overflow: "hidden",
          paddingTop: "190px",
          paddingBottom: "36px",
          paddingLeft: "clamp(24px, 5vw, 56px)",
          paddingRight: "clamp(24px, 5vw, 56px)",
          background:
            "linear-gradient(118deg, #020826 0%, #07227a 26%, #0c45d4 47%, #041654 68%, #0931a3 86%, #020929 100%)",
          color: "#ffffff",
          boxShadow: "0 20px 60px rgba(2, 8, 38, 0.25)",
        }}
      >
        {/* Diagonal satin sheen highlight */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              "radial-gradient(ellipse 65% 80% at 32% 30%, rgba(56, 189, 248, 0.16) 0%, transparent 65%), radial-gradient(ellipse 55% 70% at 78% 65%, rgba(59, 130, 246, 0.18) 0%, transparent 65%)",
          }}
        />

        <div style={{ position: "relative", zIndex: 10, maxWidth: "1260px", margin: "0 auto" }}>
          {/* Top Row: Full Logo Left + Clean Nav Links Right */}
          <div
            className="bv-footer-top"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "20px",
              marginBottom: "28px",
            }}
          >
            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                textDecoration: "none",
              }}
            >
              <img
                src="/Assets/Logos/BLUEVOLT-dark.png"
                alt="BLUEVOLT GROUPS"
                style={{ height: "34px", width: "auto", objectFit: "contain" }}
              />
            </Link>

            <nav
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "14px 28px",
              }}
            >
              {[
                { label: "Overview", href: "/" },
                { label: "Services", href: "/services" },
                { label: "Company", href: "/about" },
                { label: "Careers", href: "/careers" },
                { label: "Studio", href: "/studio" },
                { label: "Contact us", href: "/contact" },
              ].map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  style={{
                    color: "rgba(255, 255, 255, 0.88)",
                    fontSize: "0.88rem",
                    fontWeight: 500,
                    textDecoration: "none",
                    transition: "color 0.2s ease",
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Center Giant Faded Watermark Brand Text */}
          <div
            aria-hidden="true"
            style={{
              textAlign: "center",
              userSelect: "none",
              pointerEvents: "none",
              margin: "10px 0 18px",
              lineHeight: 0.9,
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-sans)",
                fontSize: "clamp(2.4rem, 9vw, 8rem)",
                fontWeight: 700,
                letterSpacing: "-0.03em",
                background:
                  "linear-gradient(180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.04) 92%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                display: "inline-block",
                whiteSpace: "nowrap",
              }}
            >
              BLUEVOLT GROUPS
            </span>
          </div>

          {/* Centered Social & Gateway Icon Circles */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
              marginBottom: "28px",
              flexWrap: "wrap",
            }}
          >
            <a
              href="https://www.linkedin.com/company/bluevolt-groups"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="bv-footer-social-btn"
            >
              <Linkedin size={15} />
            </a>
            <a
              href="mailto:Pareekshithraj@schools24.in"
              aria-label="Email Leadership"
              title="Email Leadership"
              className="bv-footer-social-btn"
            >
              <Mail size={15} />
            </a>
            <a
              href="https://titanquad.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TitanQuad"
              title="TitanQuad"
              className="bv-footer-social-btn"
            >
              <Globe size={15} />
            </a>
            <Link
              href="/studio"
              aria-label="BLUEVOLT Studio"
              title="BLUEVOLT Studio"
              className="bv-footer-social-btn"
            >
              <Layers size={15} />
            </Link>
            <Link
              href="/employee/login"
              aria-label="Employee Portal"
              title="Employee Portal"
              className="bv-footer-social-btn"
            >
              <ShieldCheck size={15} />
            </Link>
            <Link
              href="/studio/admin"
              aria-label="System Admin Node"
              title="System Admin Node"
              className="bv-footer-social-btn"
            >
              <Lock size={14} />
            </Link>
          </div>

          {/* Bottom Centered Copyright & Legal Links */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px 24px",
              fontSize: "0.78rem",
              color: "rgba(255, 255, 255, 0.72)",
              textAlign: "center",
            }}
          >
            <span>
              &copy; {new Date().getFullYear()} BLUEVOLT GROUPS PRIVATE LIMITED. All rights reserved.
            </span>
            <Link
              href="/terms"
              style={{ color: "rgba(255, 255, 255, 0.78)", textDecoration: "none" }}
            >
              Terms of service
            </Link>
            <Link
              href="/privacy"
              style={{ color: "rgba(255, 255, 255, 0.78)", textDecoration: "none" }}
            >
              Privacy policy
            </Link>
            <Link
              href="/legal"
              style={{ color: "rgba(255, 255, 255, 0.78)", textDecoration: "none" }}
            >
              Legal disclosure
            </Link>
            <Link
              href="/employee/login"
              style={{ color: "#93c5fd", textDecoration: "none", fontWeight: 600 }}
            >
              Employee Portal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
