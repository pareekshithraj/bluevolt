"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Sun, Moon, Menu, X, Zap } from "lucide-react";
import { useLandingTheme } from "@/components/LandingThemeContext";

const ventureMenuItems = [
  {
    id: "schools24",
    name: "Schools24",
    url: "https://schools24.in",
    lightLogo: "/Assets/Logos/SCHOOLS24-full.png",
    darkLogo: "/Assets/Logos/SCHOOLS24-dark.png",
    logoHeight: 20,
  },
  {
    id: "titanquad",
    name: "TitanQuad",
    url: "https://titanquad.com",
    lightLogo: "/Assets/Logos/TITANQUAD-light.png",
    darkLogo: "/Assets/Logos/TITANQUAD.png",
    logoHeight: 11,
  },
  {
    id: "hoscore",
    name: "Hoscore",
    url: "https://hoscore.in",
    lightLogo: "/Assets/Logos/HOSCORE-full.png",
    darkLogo: "/Assets/Logos/HOSCORE-dark.png",
    logoHeight: 20,
  },
  {
    id: "adious",
    name: "Adious",
    url: "https://adious.bluevolt.group",
    lightLogo: "/Assets/Logos/ADIOUS-light.svg",
    darkLogo: "/Assets/Logos/ADIOUS.svg",
    logoHeight: 20,
  },
];

export default function FramedNotchHeader() {
  const pathname = usePathname();
  const { isDark, toggleSkyMode } = useLandingTheme();
  const [venturesOpen, setVenturesOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const frameBg = isDark ? "#0b0c10" : "#ffffff";
  const notchText = isDark ? "#f8fafc" : "#0f172a";
  const notchMuted = isDark ? "#94a3b8" : "#475569";
  const dashBorder = isDark ? "rgba(255,255,255,0.1)" : "rgba(15,23,42,0.08)";

  return (
    <>
      <header
        style={{
          position: "relative",
          zIndex: 40,
          width: "100%",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          className="hero-notch-bar"
          style={{
            position: "relative",
            background: frameBg,
            height: "58px",
            padding: "0 14px 0 22px",
            borderBottomLeftRadius: "20px",
            borderBottomRightRadius: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "28px",
            transition: "background 0.35s ease",
            maxWidth: "calc(100% - 32px)",
          }}
        >
          {/* Left Concave Ear SVG */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            aria-hidden="true"
            style={{
              position: "absolute",
              top: 0,
              left: "-20px",
              pointerEvents: "none",
            }}
          >
            <path d="M0 0 H20 V20 C20 8.954 11.046 0 0 0 Z" fill={frameBg} />
          </svg>

          {/* Right Concave Ear SVG */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            aria-hidden="true"
            style={{
              position: "absolute",
              top: 0,
              right: "-20px",
              pointerEvents: "none",
            }}
          >
            <path d="M20 0 H0 V20 C0 8.954 8.954 0 20 0 Z" fill={frameBg} />
          </svg>

          {/* Left Full Logo + Nav Links */}
          <div style={{ display: "flex", alignItems: "center", gap: "26px" }}>
            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                textDecoration: "none",
                flexShrink: 0,
              }}
            >
              <Image
                src={isDark ? "/Assets/Logos/BLUEVOLT-dark.png" : "/Assets/Logos/BLUEVOLT-full.png"}
                alt="BLUEVOLT GROUPS"
                width={120}
                height={32}
                style={{ height: "28px", width: "auto", objectFit: "contain" }}
                priority
                unoptimized
              />
            </Link>

            <nav className="hero-notch-links" style={{ display: "flex", alignItems: "center", gap: "18px" }}>
              <div
                style={{ position: "relative" }}
                onMouseEnter={() => setVenturesOpen(true)}
                onMouseLeave={() => setVenturesOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setVenturesOpen((v) => !v)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    background: "transparent",
                    border: "none",
                    color: notchMuted,
                    fontSize: "0.86rem",
                    fontWeight: 500,
                    cursor: "pointer",
                    padding: "6px 2px",
                  }}
                >
                  Ventures <ChevronDown size={13} />
                </button>

                {venturesOpen && (
                  <div
                    style={{
                      position: "absolute",
                      top: "100%",
                      left: 0,
                      marginTop: "8px",
                      width: "260px",
                      background: isDark ? "#14161e" : "#ffffff",
                      border: `1px solid ${dashBorder}`,
                      borderRadius: "16px",
                      padding: "10px",
                      boxShadow: "0 20px 48px rgba(15, 23, 42, 0.16)",
                      zIndex: 60,
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                    }}
                  >
                    {ventureMenuItems.map((item) => (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "10px 12px",
                          borderRadius: "10px",
                          textDecoration: "none",
                          color: notchText,
                          background: isDark ? "rgba(255,255,255,0.02)" : "#f8fafc",
                        }}
                      >
                        <img
                          src={isDark ? item.darkLogo : item.lightLogo}
                          alt={item.name}
                          style={{
                            height: `${item.logoHeight}px`,
                            width: "auto",
                            maxWidth: "160px",
                            objectFit: "contain",
                          }}
                        />
                        <ArrowUpRight size={14} style={{ color: notchMuted, flexShrink: 0 }} />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href="/services"
                style={{
                  color: pathname === "/services" ? notchText : notchMuted,
                  fontSize: "0.86rem",
                  fontWeight: pathname === "/services" ? 700 : 500,
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                }}
              >
                Services
              </Link>
              <Link
                href="/about"
                style={{
                  color: pathname === "/about" ? notchText : notchMuted,
                  fontSize: "0.86rem",
                  fontWeight: pathname === "/about" ? 700 : 500,
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                }}
              >
                Company
              </Link>
              <Link
                href="/careers"
                style={{
                  color: pathname === "/careers" ? notchText : notchMuted,
                  fontSize: "0.86rem",
                  fontWeight: pathname === "/careers" ? 700 : 500,
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                }}
              >
                Careers
              </Link>
            </nav>
          </div>

          {/* Right Action Pills */}
          <div className="hero-notch-actions" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              type="button"
              onClick={toggleSkyMode}
              aria-label={`Switch to ${isDark ? "day" : "dusk"} mode`}
              title={isDark ? "Switch to Day Mode" : "Switch to Dark Mode"}
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "9999px",
                border: `1px solid ${dashBorder}`,
                background: "transparent",
                color: notchMuted,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>

            <Link
              href="/employee/login"
              className="hero-notch-portal-btn"
              style={{
                padding: "6px 14px",
                borderRadius: "9999px",
                border: `1px solid ${dashBorder}`,
                color: notchText,
                fontSize: "0.82rem",
                fontWeight: 600,
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              Portal
            </Link>

            <Link
              href="/contact"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "7px 15px",
                borderRadius: "9999px",
                background: isDark ? "#ffffff" : "#0f172a",
                color: isDark ? "#0f172a" : "#ffffff",
                fontSize: "0.82rem",
                fontWeight: 600,
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              Contact us <Zap size={12} />
            </Link>

            <button
              type="button"
              className="hero-notch-mobile-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              style={{
                display: "none",
                width: "34px",
                height: "34px",
                borderRadius: "9999px",
                border: `1px solid ${dashBorder}`,
                background: "transparent",
                color: notchText,
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            position: "absolute",
            top: "68px",
            left: "16px",
            right: "16px",
            zIndex: 55,
            background: isDark ? "rgba(15, 17, 24, 0.96)" : "rgba(255, 255, 255, 0.96)",
            backdropFilter: "blur(16px)",
            borderRadius: "18px",
            border: `1px solid ${dashBorder}`,
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
          }}
        >
          <Link href="/services" onClick={() => setMobileMenuOpen(false)} style={{ color: notchText, textDecoration: "none", fontWeight: 600, padding: "8px 4px" }}>
            Services
          </Link>
          <Link href="/about" onClick={() => setMobileMenuOpen(false)} style={{ color: notchText, textDecoration: "none", fontWeight: 600, padding: "8px 4px" }}>
            Company
          </Link>
          <Link href="/careers" onClick={() => setMobileMenuOpen(false)} style={{ color: notchText, textDecoration: "none", fontWeight: 600, padding: "8px 4px" }}>
            Careers
          </Link>
          <a href="https://schools24.in" target="_blank" rel="noopener noreferrer" style={{ color: notchText, textDecoration: "none", fontWeight: 600, padding: "8px 4px" }}>
            Schools24
          </a>
          <a href="https://titanquad.com" target="_blank" rel="noopener noreferrer" style={{ color: notchText, textDecoration: "none", fontWeight: 600, padding: "8px 4px" }}>
            TitanQuad
          </a>
          <a href="https://hoscore.in" target="_blank" rel="noopener noreferrer" style={{ color: notchText, textDecoration: "none", fontWeight: 600, padding: "8px 4px" }}>
            Hoscore
          </a>
          <Link href="/employee/login" onClick={() => setMobileMenuOpen(false)} style={{ color: notchText, textDecoration: "none", fontWeight: 600, padding: "8px 4px" }}>
            Employee Portal
          </Link>
        </div>
      )}
    </>
  );
}
