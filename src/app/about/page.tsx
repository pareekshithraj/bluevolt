"use client";

import React from "react";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import FramedNotchHeader from "@/components/FramedNotchHeader";
import DottedWorldMap from "@/components/DottedWorldMap";
import { useLandingTheme } from "@/components/LandingThemeContext";
import { Target, Globe, Linkedin, Twitter, Instagram, Facebook } from "lucide-react";

export default function AboutPage() {
  const { isDark } = useLandingTheme();
  const frameBg = isDark ? "#0b0c10" : "#ffffff";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg-base)",
        color: "var(--text-primary)",
        display: "flex",
        flexDirection: "column",
        transition: "background 0.35s ease, color 0.35s ease",
      }}
    >
      {/* Company First Section: Framed Dotted World Map Hero (matching reference) */}
      <div style={{ width: "100%", background: frameBg, padding: "14px 14px 0 14px" }}>
        <section
          style={{
            position: "relative",
            width: "100%",
            borderRadius: "26px",
            overflow: "hidden",
            background: isDark
              ? "radial-gradient(ellipse 85% 65% at 50% 100%, #121c33 0%, #0d1220 55%, #0b0c10 100%)"
              : "radial-gradient(ellipse 85% 65% at 50% 100%, #e4ecfc 0%, #f5f8ff 58%, #ebf1fd 100%)",
            border: isDark
              ? "1px solid rgba(255, 255, 255, 0.08)"
              : "1px solid rgba(15, 23, 42, 0.06)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <FramedNotchHeader />

          <div
            style={{
              maxWidth: "820px",
              margin: "0 auto",
              padding: "42px 24px 16px",
              textAlign: "center",
              position: "relative",
              zIndex: 5,
            }}
          >
            <h1
              style={{
                fontFamily: "var(--font-sans)",
                fontSize: "clamp(2.35rem, 4.6vw, 3.6rem)",
                fontWeight: 600,
                lineHeight: 1.08,
                letterSpacing: "-0.03em",
                color: isDark ? "#f8fafc" : "#0f172a",
                marginBottom: "14px",
              }}
            >
              About BLUEVOLT GROUPS
            </h1>
            <p
              style={{
                fontSize: "clamp(0.98rem, 1.5vw, 1.12rem)",
                color: isDark ? "#94a3b8" : "#475569",
                maxWidth: "580px",
                margin: "0 auto",
                lineHeight: 1.55,
              }}
            >
              Engineering connected digital infrastructure across education, healthcare &amp; AI — wherever you are.
            </p>
          </div>

          <div
            style={{
              width: "100%",
              padding: "0",
              marginTop: "-8px",
              position: "relative",
              zIndex: 4,
            }}
          >
            <DottedWorldMap />
          </div>
        </section>
      </div>

      {/* Mission & Vision */}
      <section
        style={{
          padding: "5.5rem 2rem",
          background: "var(--bg-base)",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "3rem",
          }}
        >
          <Reveal delay={0.1}>
            <div
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-main)",
                borderRadius: "20px",
                padding: "2.5rem",
                height: "100%",
              }}
            >
              <div
                style={{
                  marginBottom: "1.25rem",
                  display: "inline-flex",
                  padding: "0.75rem",
                  borderRadius: "12px",
                  background: "var(--accent-light)",
                  color: "var(--accent)",
                }}
              >
                <Target size={26} />
              </div>
              <h2
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 700,
                  marginBottom: "0.9rem",
                  color: "var(--text-primary)",
                }}
              >
                Our Mission
              </h2>
              <p
                style={{
                  fontSize: "1.02rem",
                  color: "var(--text-secondary)",
                  lineHeight: 1.68,
                }}
              >
                To seamlessly orchestrate institutional administration, bridging fragmented campus, hospital, and studio tools into a single, high-performance, interconnected ecosystem.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-main)",
                borderRadius: "20px",
                padding: "2.5rem",
                height: "100%",
              }}
            >
              <div
                style={{
                  marginBottom: "1.25rem",
                  display: "inline-flex",
                  padding: "0.75rem",
                  borderRadius: "12px",
                  background: "var(--accent-light)",
                  color: "var(--accent)",
                }}
              >
                <Globe size={26} />
              </div>
              <h2
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 700,
                  marginBottom: "0.9rem",
                  color: "var(--text-primary)",
                }}
              >
                The Problem We Solve
              </h2>
              <p
                style={{
                  fontSize: "1.02rem",
                  color: "var(--text-secondary)",
                  lineHeight: 1.68,
                }}
              >
                Modern organizations rely on dozens of disconnected systems for admissions, finance, telemetry, and learning. That fragmentation limits scale—our unified core removes it.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Leadership Gallery */}
      <section style={{ padding: "5.5rem 2rem 3rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <Reveal delay={0.1}>
            <div style={{ textAlign: "center", marginBottom: "4rem" }}>
              <h2
                style={{
                  fontSize: "clamp(2rem, 3.6vw, 2.75rem)",
                  fontWeight: 700,
                  marginBottom: "0.9rem",
                  color: "var(--text-primary)",
                  letterSpacing: "-0.025em",
                }}
              >
                Executive Leadership
              </h2>
              <p
                style={{
                  fontSize: "1.05rem",
                  color: "var(--text-secondary)",
                  maxWidth: "560px",
                  margin: "0 auto",
                }}
              >
                The team engineering the future of institutional and enterprise digital infrastructure.
              </p>
            </div>
          </Reveal>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "2.5rem",
            }}
          >
            {/* Executive 1 */}
            <Reveal delay={0.15}>
              <div
                style={{
                  textAlign: "center",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-main)",
                  borderRadius: "22px",
                  padding: "2rem",
                  height: "100%",
                }}
              >
                <div
                  style={{
                    width: "190px",
                    height: "260px",
                    borderRadius: "16px",
                    background: "var(--border-main)",
                    margin: "0 auto 1.4rem",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <Image src="/Assets/pareekshith.jpg" alt="Pareekshith Raj" fill style={{ objectFit: "cover" }} />
                </div>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.25rem" }}>
                  Pareekshith Raj
                </h3>
                <p style={{ color: "var(--accent)", fontWeight: 600, fontSize: "0.9rem", marginBottom: "0.6rem" }}>
                  Founder and CEO
                </p>
                <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                  Driving BLUEVOLT&apos;s vision to revolutionize digital infrastructure, blending strategic leadership with transformative software engineering.
                </p>
                <div style={{ display: "flex", justifyContent: "center", gap: "1rem", marginTop: "1.2rem" }}>
                  <a href="https://www.linkedin.com/in/pareekshith-raj/" target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-secondary)" }}>
                    <Linkedin size={18} />
                  </a>
                  <a href="https://x.com/pareekshithraj0" target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-secondary)" }}>
                    <Twitter size={18} />
                  </a>
                  <a href="https://www.instagram.com/pareekshith_raj_official/" target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-secondary)" }}>
                    <Instagram size={18} />
                  </a>
                  <a href="https://www.facebook.com/PareekshithrRaj.Official/" target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-secondary)" }}>
                    <Facebook size={18} />
                  </a>
                </div>
              </div>
            </Reveal>

            {/* Executive 2 */}
            <Reveal delay={0.25}>
              <div
                style={{
                  textAlign: "center",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-main)",
                  borderRadius: "22px",
                  padding: "2rem",
                  height: "100%",
                }}
              >
                <div
                  style={{
                    width: "190px",
                    height: "260px",
                    borderRadius: "16px",
                    background: "var(--border-main)",
                    margin: "0 auto 1.4rem",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <Image src="/Assets/swathi.jpg" alt="Swathi K N" fill style={{ objectFit: "cover" }} />
                </div>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.25rem" }}>
                  Swathi K N
                </h3>
                <p style={{ color: "var(--accent)", fontWeight: 600, fontSize: "0.9rem", marginBottom: "0.6rem" }}>
                  Director
                </p>
                <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                  Spearheading operational excellence and strategic growth initiatives, ensuring robust scaling of BLUEVOLT&apos;s enterprise solutions globally.
                </p>
                <div style={{ display: "flex", justifyContent: "center", gap: "1rem", marginTop: "1.2rem" }}>
                  <a href="https://www.linkedin.com/in/swathi-raj-08a7873b3/" target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-secondary)" }}>
                    <Linkedin size={18} />
                  </a>
                </div>
              </div>
            </Reveal>

            {/* Executive 3 */}
            <Reveal delay={0.35}>
              <div
                style={{
                  textAlign: "center",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-main)",
                  borderRadius: "22px",
                  padding: "2rem",
                  height: "100%",
                }}
              >
                <div
                  style={{
                    width: "190px",
                    height: "260px",
                    borderRadius: "16px",
                    background: "var(--border-main)",
                    margin: "0 auto 1.4rem",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <Image src="/Assets/rahul.png" alt="Rahul H R" fill style={{ objectFit: "cover" }} />
                </div>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.25rem" }}>
                  Rahul H R
                </h3>
                <p style={{ color: "var(--accent)", fontWeight: 600, fontSize: "0.9rem", marginBottom: "0.6rem" }}>
                  Director
                </p>
                <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                  Orchestrating product innovation and user-centric design, bridging complex technological challenges with intuitive platform experiences.
                </p>
                <div style={{ display: "flex", justifyContent: "center", gap: "1rem", marginTop: "1.2rem" }}>
                  <a href="https://www.linkedin.com/in/rahul-h-r-286576286/" target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-secondary)" }}>
                    <Linkedin size={18} />
                  </a>
                  <a href="https://www.instagram.com/iamrahulwalker/" target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-secondary)" }}>
                    <Instagram size={18} />
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
