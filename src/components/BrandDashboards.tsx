"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  Settings,
  Users,
  BookOpen,
  Award,
  FileCheck,
  GraduationCap,
  Wallet,
  Calendar,
  BarChart2,
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  Bell,
  Plus,
  Stethoscope,
  BedDouble,
  Activity,
  FlaskConical,
  Pill,
  Receipt,
  ClipboardList,
  Play,
  Pause,
  Volume2,
  Check,
} from "lucide-react";

/* Shared concentric-circle background SVG matching Schools24 gradient KPI cards */
function ConcentricCircles() {
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      style={{
        position: "absolute",
        right: "-18px",
        bottom: "-22px",
        width: "96px",
        height: "96px",
        opacity: 0.18,
        pointerEvents: "none",
      }}
    >
      <circle cx="60" cy="60" r="22" fill="none" stroke="#ffffff" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="36" fill="none" stroke="#ffffff" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="50" fill="none" stroke="#ffffff" strokeWidth="1.2" />
    </svg>
  );
}

/* Reusable Blue Toggle Pill matching Schools24 activity rows */
function StatusToggle({
  initialOn,
  label,
}: {
  initialOn: boolean;
  label: string;
}) {
  const [on, setOn] = useState(initialOn);
  return (
    <button
      type="button"
      onClick={() => setOn((v) => !v)}
      aria-label={`Toggle ${label}`}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "2px",
        background: "transparent",
        border: "none",
        cursor: "pointer",
        padding: 0,
      }}
    >
      <span
        style={{
          width: "30px",
          height: "16px",
          borderRadius: "999px",
          background: on ? "#1d4ed8" : "#cbd5e1",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: on ? "flex-end" : "flex-start",
          padding: "2px",
          transition: "background 0.2s ease",
        }}
      >
        <span
          style={{
            width: "12px",
            height: "12px",
            borderRadius: "50%",
            background: "#ffffff",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#1d4ed8",
          }}
        >
          {on && <Check size={8} strokeWidth={3} />}
        </span>
      </span>
      <span style={{ fontSize: "7.5px", color: "#64748b", fontWeight: 500 }}>
        {on ? label : "Pending"}
      </span>
    </button>
  );
}

export function Schools24Dashboard() {
  return (
    <div
      style={{
        width: "100%",
        background: "#0a0a0c",
        borderRadius: "16px",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        boxShadow: "0 24px 55px rgba(0, 0, 0, 0.42)",
        overflow: "hidden",
      }}
    >
      <img
        src="/Assets/Showcase/schools24-real.jpg"
        alt="Schools24 live application dashboard"
        style={{
          width: "100%",
          height: "auto",
          display: "block",
          objectFit: "cover",
        }}
      />
    </div>
  );
}

export function TitanQuadDashboard() {
  const sidebarItems = [
    { label: "Admission & Quota", icon: Users },
    { label: "Faculty & Deans", icon: GraduationCap },
    { label: "NEP 160-Credits", icon: BookOpen },
    { label: "NBA CO-PO Matrix", icon: Award },
    { label: "NAAC SSR Vault", icon: FileCheck },
    { label: "Exam Controller", icon: ClipboardList },
    { label: "Placements Cell", icon: BarChart2 },
  ];

  const feedRows = [
    { initial: "C", color: "#1e40af", name: "B.Tech CSE — Sem VI", sub: "Semester Fee • 30 Nov", amount: "₹84,500", on: true },
    { initial: "E", color: "#b45309", name: "B.Tech ECE — Sem IV", sub: "Lab & Exam Fee • 29 Nov", amount: "₹42,000", on: true },
    { initial: "M", color: "#1d4ed8", name: "M.Tech AI — Sem II", sub: "Research Grant • 27 Nov", amount: "₹65,000", on: true },
  ];

  return (
    <div
      style={{
        width: "100%",
        background: "#0a0a0c",
        borderRadius: "16px",
        border: "1px solid rgba(255, 255, 255, 0.16)",
        boxShadow: "0 24px 55px rgba(0, 0, 0, 0.48)",
        display: "grid",
        gridTemplateColumns: "126px minmax(0, 1fr)",
        overflow: "hidden",
        color: "#0f172a",
        fontFamily: "var(--font-sans)",
      }}
    >
      {/* Left Dark Sidebar */}
      <aside
        style={{
          background: "#0a0a0c",
          color: "#cbd5e1",
          padding: "12px 9px 10px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "2px 4px 10px" }}>
            <img
              src="/Assets/Logo Icons/TITANQUAD.png"
              alt="TitanQuad"
              style={{ width: "16px", height: "16px", borderRadius: "4px", objectFit: "contain" }}
            />
            <span style={{ fontSize: "10px", fontWeight: 700, color: "#ffffff", letterSpacing: "-0.01em" }}>
              TitanQuad
            </span>
          </div>

          <div style={{ fontSize: "7.5px", color: "#64748b", fontWeight: 700, letterSpacing: "0.06em", padding: "4px 6px 3px" }}>
            OVERVIEW
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "5px 7px",
              borderRadius: "6px",
              background: "#1c1f27",
              color: "#ffffff",
              fontSize: "8.5px",
              fontWeight: 600,
              marginBottom: "2px",
            }}
          >
            <LayoutDashboard size={10} /> Dashboard
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "4px 7px",
              color: "#94a3b8",
              fontSize: "8px",
            }}
          >
            <Settings size={10} /> Campus Settings
          </div>

          <div style={{ fontSize: "7.5px", color: "#64748b", fontWeight: 700, letterSpacing: "0.06em", padding: "8px 6px 3px" }}>
            GOVERNANCE
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "1px" }}>
            {sidebarItems.map((it) => {
              const Icon = it.icon;
              return (
                <div
                  key={it.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "4px 7px",
                    color: "#94a3b8",
                    fontSize: "7.8px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                  }}
                >
                  <Icon size={9} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{it.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Profile */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            paddingTop: "8px",
            borderTop: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <span
            style={{
              width: "20px",
              height: "20px",
              borderRadius: "6px",
              background: "#6366f1",
              color: "#ffffff",
              fontSize: "8px",
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            RG
          </span>
          <div style={{ lineHeight: 1.15 }}>
            <div style={{ fontSize: "8px", fontWeight: 700, color: "#ffffff" }}>Registrar</div>
            <div style={{ fontSize: "7px", color: "#64748b" }}>University Admin</div>
          </div>
        </div>

        {/* Seam Collapse Pill */}
        <span
          style={{
            position: "absolute",
            right: "-9px",
            top: "14px",
            width: "18px",
            height: "18px",
            borderRadius: "50%",
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            color: "#0f172a",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 5,
            boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
          }}
        >
          <ChevronLeft size={10} />
        </span>
      </aside>

      {/* Main White Workspace */}
      <div
        style={{
          background: "#ffffff",
          borderTopLeftRadius: "18px",
          borderBottomLeftRadius: "18px",
          padding: "11px 13px",
          display: "flex",
          flexDirection: "column",
          gap: "9px",
        }}
      >
        {/* Top Bar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "7.8px", fontWeight: 700, color: "#475569", letterSpacing: "0.03em" }}>
            NATIONAL INST. OF TECH
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                padding: "3px 7px",
                borderRadius: "6px",
                border: "1px solid #e2e8f0",
                fontSize: "7.5px",
                color: "#334155",
                fontWeight: 600,
              }}
            >
              <Calendar size={9} /> Mon, 30 Nov
            </span>
            <span
              style={{
                width: "20px",
                height: "20px",
                borderRadius: "6px",
                background: "#2563eb",
                color: "#ffffff",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <BarChart2 size={10} />
            </span>
          </div>
        </div>

        {/* Greeting + Main 3-Column Body */}
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 118px", gap: "10px" }}>
          <div>
            <div style={{ marginBottom: "8px" }}>
              <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", lineHeight: 1.15 }}>
                Good evening, University!
              </div>
              <div style={{ fontSize: "7.8px", color: "#64748b" }}>
                Here&apos;s what&apos;s happening across departments today.
              </div>
            </div>

            {/* Left Gradient Stat Cards + Center Activity */}
            <div style={{ display: "grid", gridTemplateColumns: "110px minmax(0, 1fr)", gap: "10px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                {/* Dark Blue Card */}
                <div
                  style={{
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: "10px",
                    padding: "9px 10px",
                    background: "linear-gradient(135deg, #172554 0%, #1e3a8a 100%)",
                    color: "#ffffff",
                  }}
                >
                  <ConcentricCircles />
                  <div style={{ fontSize: "7.5px", color: "#bfdbfe", fontWeight: 500 }}>Scholars enrolled</div>
                  <div style={{ fontSize: "16px", fontWeight: 800, lineHeight: 1.1, margin: "4px 0 2px" }}>4,820</div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "7px", color: "#93c5fd" }}>
                    <span>32 programs</span>
                    <span>2026</span>
                  </div>
                </div>

                {/* Dark Emerald Card */}
                <div
                  style={{
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: "10px",
                    padding: "9px 10px",
                    background: "linear-gradient(135deg, #064e3b 0%, #047857 100%)",
                    color: "#ffffff",
                  }}
                >
                  <ConcentricCircles />
                  <div style={{ fontSize: "7.5px", color: "#a7f3d0", fontWeight: 500 }}>Faculty &amp; Deans</div>
                  <div style={{ fontSize: "16px", fontWeight: 800, lineHeight: 1.1, margin: "4px 0 2px" }}>214</div>
                  <div style={{ fontSize: "7px", color: "#6ee7b7" }}>Active departments</div>
                </div>

                <div
                  style={{
                    borderRadius: "8px",
                    border: "1px dashed #cbd5e1",
                    padding: "7px 8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "4px",
                    fontSize: "7.5px",
                    color: "#475569",
                    fontWeight: 600,
                  }}
                >
                  <Plus size={10} /> Add a scholar
                </div>
              </div>

              {/* Center Activity Feed */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2px" }}>
                  <span style={{ fontSize: "9.5px", fontWeight: 700, color: "#0f172a" }}>Fee reconciliation</span>
                  <span style={{ fontSize: "7.5px", color: "#2563eb", fontWeight: 600 }}>All fees &rarr;</span>
                </div>
                <div style={{ fontSize: "7.2px", color: "#64748b", marginBottom: "5px" }}>This academic term</div>

                <div style={{ display: "flex", alignItems: "baseline", gap: "6px", flexWrap: "wrap", marginBottom: "7px" }}>
                  <span style={{ fontSize: "13.5px", fontWeight: 800, color: "#0f172a" }}>₹1.84 Cr</span>
                  <span style={{ fontSize: "7.2px", color: "#64748b" }}>collected</span>
                  <span style={{ fontSize: "7.2px", color: "#16a34a", fontWeight: 600 }}>&uarr; ₹14.2L wk</span>
                  <span style={{ fontSize: "7.2px", color: "#dc2626", fontWeight: 600 }}>&darr; ₹22.5L due</span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                  {feedRows.map((row) => (
                    <div
                      key={row.name}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "5px 7px",
                        borderRadius: "8px",
                        background: "#f8fafc",
                        border: "1px solid #e2e8f0",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0 }}>
                        <span
                          style={{
                            width: "18px",
                            height: "18px",
                            borderRadius: "5px",
                            background: row.color,
                            color: "#ffffff",
                            fontSize: "8px",
                            fontWeight: 700,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          {row.initial}
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: "7.8px", fontWeight: 700, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {row.name}
                          </div>
                          <div style={{ fontSize: "6.8px", color: "#64748b" }}>{row.sub}</div>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
                        <span style={{ fontSize: "7.8px", fontWeight: 700, color: "#0f172a" }}>{row.amount}</span>
                        <StatusToggle initialOn={row.on} label="Paid" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom 4 Quick Summary Cards */}
            <div style={{ marginTop: "8px" }}>
              <div style={{ fontSize: "8.2px", fontWeight: 700, color: "#0f172a", marginBottom: "5px" }}>
                Quick summary of your campus
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "6px" }}>
                {[
                  { title: "NEP Credits", val: "160", sub: "CBCS tracked" },
                  { title: "NBA CO-PO", val: "86.4%", sub: "SAR 3.2.1" },
                  { title: "Attendance", val: "94.1%", sub: "30-day avg" },
                  { title: "Fee status", val: "89%", sub: "of fees collected" },
                ].map((c) => (
                  <div
                    key={c.title}
                    style={{
                      padding: "6px 7px",
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      background: "#ffffff",
                      position: "relative",
                    }}
                  >
                    <ArrowUpRight size={9} style={{ position: "absolute", top: "6px", right: "6px", color: "#2563eb" }} />
                    <div style={{ fontSize: "7px", color: "#64748b", fontWeight: 600 }}>{c.title}</div>
                    <div style={{ fontSize: "10.5px", fontWeight: 800, color: "#0f172a", marginTop: "2px" }}>{c.val}</div>
                    <div style={{ fontSize: "6.5px", color: "#94a3b8" }}>{c.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Rail Card */}
          <div
            style={{
              background: "#f1f5fe",
              borderRadius: "12px",
              padding: "9px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              border: "1px solid #e0e7ff",
            }}
          >
            <div>
              <div style={{ fontSize: "9px", fontWeight: 700, color: "#0f172a", marginBottom: "2px" }}>
                Top departments
              </div>
              <div style={{ fontSize: "6.8px", color: "#64748b", marginBottom: "7px" }}>
                Highest NBA CO-PO attainment
              </div>
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "8px",
                  padding: "7px",
                  fontSize: "7px",
                  color: "#475569",
                  lineHeight: 1.4,
                  marginBottom: "6px",
                }}
              >
                CSE &amp; AI averaged 89.2% attainment across Cycle IV.
              </div>
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "8px",
                  padding: "6px 7px",
                  fontSize: "7px",
                  fontWeight: 600,
                  color: "#0f172a",
                }}
              >
                NAAC SSR 100% ready &rarr;
              </div>
            </div>

            <div style={{ marginTop: "10px" }}>
              <Bell size={12} style={{ color: "#d97706", marginBottom: "4px" }} />
              <div style={{ fontSize: "8.2px", fontWeight: 700, color: "#0f172a", lineHeight: 1.25 }}>
                NBA Peer Audit is today
              </div>
              <div style={{ fontSize: "6.8px", color: "#64748b", margin: "2px 0 6px" }}>Hall A &bull; 10:00 AM</div>
              <span
                style={{
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  background: "#2563eb",
                  color: "#ffffff",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ArrowRight size={10} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HoscoreDashboard() {
  const sidebarItems = [
    { label: "OPD & Appointments", icon: Calendar },
    { label: "IPD & Ward Beds", icon: BedDouble },
    { label: "ICU Telemetry", icon: Activity },
    { label: "Doctors & Nurses", icon: Stethoscope },
    { label: "Pathology & Labs", icon: FlaskConical },
    { label: "Pharmacy Stock", icon: Pill },
    { label: "Billing & TPA", icon: Receipt },
  ];

  const feedRows = [
    { initial: "K", color: "#be123c", name: "Karthik N. • Cardiology", sub: "OPD & ECG • 30 Nov", amount: "₹4,800", on: true },
    { initial: "S", color: "#1d4ed8", name: "Sneha R. • ICU Ward B", sub: "Telemetry Care • 30 Nov", amount: "₹28,500", on: true },
    { initial: "A", color: "#047857", name: "Arjun V. • Pathology", sub: "Stat CBC Panel • 29 Nov", amount: "₹2,200", on: true },
  ];

  return (
    <div
      style={{
        width: "100%",
        background: "#0a0a0c",
        borderRadius: "16px",
        border: "1px solid rgba(255, 255, 255, 0.16)",
        boxShadow: "0 24px 55px rgba(0, 0, 0, 0.48)",
        display: "grid",
        gridTemplateColumns: "126px minmax(0, 1fr)",
        overflow: "hidden",
        color: "#0f172a",
        fontFamily: "var(--font-sans)",
      }}
    >
      {/* Left Dark Sidebar */}
      <aside
        style={{
          background: "#0a0a0c",
          color: "#cbd5e1",
          padding: "12px 9px 10px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "2px 4px 10px" }}>
            <img
              src="/Assets/Logo Icons/HOSCORE.png"
              alt="Hoscore"
              style={{ width: "16px", height: "16px", borderRadius: "4px", objectFit: "contain" }}
            />
            <span style={{ fontSize: "10px", fontWeight: 700, color: "#ffffff", letterSpacing: "-0.01em" }}>
              Hoscore
            </span>
          </div>

          <div style={{ fontSize: "7.5px", color: "#64748b", fontWeight: 700, letterSpacing: "0.06em", padding: "4px 6px 3px" }}>
            OVERVIEW
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "5px 7px",
              borderRadius: "6px",
              background: "#1c1f27",
              color: "#ffffff",
              fontSize: "8.5px",
              fontWeight: 600,
              marginBottom: "2px",
            }}
          >
            <LayoutDashboard size={10} /> Command
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "4px 7px",
              color: "#94a3b8",
              fontSize: "8px",
            }}
          >
            <Settings size={10} /> Hospital Settings
          </div>

          <div style={{ fontSize: "7.5px", color: "#64748b", fontWeight: 700, letterSpacing: "0.06em", padding: "8px 6px 3px" }}>
            CLINICAL
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "1px" }}>
            {sidebarItems.map((it) => {
              const Icon = it.icon;
              return (
                <div
                  key={it.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "4px 7px",
                    color: "#94a3b8",
                    fontSize: "7.8px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                  }}
                >
                  <Icon size={9} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{it.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            paddingTop: "8px",
            borderTop: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <span
            style={{
              width: "20px",
              height: "20px",
              borderRadius: "6px",
              background: "#e11d48",
              color: "#ffffff",
              fontSize: "8px",
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            CM
          </span>
          <div style={{ lineHeight: 1.15 }}>
            <div style={{ fontSize: "8px", fontWeight: 700, color: "#ffffff" }}>Chief Medical</div>
            <div style={{ fontSize: "7px", color: "#64748b" }}>Hospital Admin</div>
          </div>
        </div>

        <span
          style={{
            position: "absolute",
            right: "-9px",
            top: "14px",
            width: "18px",
            height: "18px",
            borderRadius: "50%",
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            color: "#0f172a",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 5,
            boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
          }}
        >
          <ChevronLeft size={10} />
        </span>
      </aside>

      {/* Main White Workspace */}
      <div
        style={{
          background: "#ffffff",
          borderTopLeftRadius: "18px",
          borderBottomLeftRadius: "18px",
          padding: "11px 13px",
          display: "flex",
          flexDirection: "column",
          gap: "9px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "7.8px", fontWeight: 700, color: "#475569", letterSpacing: "0.03em" }}>
            CITY CARE SUPER SPECIALTY
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                padding: "3px 7px",
                borderRadius: "6px",
                border: "1px solid #e2e8f0",
                fontSize: "7.5px",
                color: "#334155",
                fontWeight: 600,
              }}
            >
              <Calendar size={9} /> Mon, 30 Nov
            </span>
            <span
              style={{
                width: "20px",
                height: "20px",
                borderRadius: "6px",
                background: "#2563eb",
                color: "#ffffff",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Activity size={10} />
            </span>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 118px", gap: "10px" }}>
          <div>
            <div style={{ marginBottom: "8px" }}>
              <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", lineHeight: 1.15 }}>
                Good evening, Hospital!
              </div>
              <div style={{ fontSize: "7.8px", color: "#64748b" }}>
                Here&apos;s what&apos;s happening across wards today.
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "110px minmax(0, 1fr)", gap: "10px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                <div
                  style={{
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: "10px",
                    padding: "9px 10px",
                    background: "linear-gradient(135deg, #172554 0%, #1e3a8a 100%)",
                    color: "#ffffff",
                  }}
                >
                  <ConcentricCircles />
                  <div style={{ fontSize: "7.5px", color: "#bfdbfe", fontWeight: 500 }}>Active inpatients</div>
                  <div style={{ fontSize: "16px", fontWeight: 800, lineHeight: 1.1, margin: "4px 0 2px" }}>142</div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "7px", color: "#93c5fd" }}>
                    <span>18 ICU beds</span>
                    <span>2026</span>
                  </div>
                </div>

                <div
                  style={{
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: "10px",
                    padding: "9px 10px",
                    background: "linear-gradient(135deg, #064e3b 0%, #047857 100%)",
                    color: "#ffffff",
                  }}
                >
                  <ConcentricCircles />
                  <div style={{ fontSize: "7.5px", color: "#a7f3d0", fontWeight: 500 }}>Clinical staff</div>
                  <div style={{ fontSize: "16px", fontWeight: 800, lineHeight: 1.1, margin: "4px 0 2px" }}>64</div>
                  <div style={{ fontSize: "7px", color: "#6ee7b7" }}>Doctors on duty</div>
                </div>

                <div
                  style={{
                    borderRadius: "8px",
                    border: "1px dashed #cbd5e1",
                    padding: "7px 8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "4px",
                    fontSize: "7.5px",
                    color: "#475569",
                    fontWeight: 600,
                  }}
                >
                  <Plus size={10} /> Admit patient
                </div>
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2px" }}>
                  <span style={{ fontSize: "9.5px", fontWeight: 700, color: "#0f172a" }}>Billing &amp; OPD</span>
                  <span style={{ fontSize: "7.5px", color: "#2563eb", fontWeight: 600 }}>All invoices &rarr;</span>
                </div>
                <div style={{ fontSize: "7.2px", color: "#64748b", marginBottom: "5px" }}>Today&apos;s clinical desk</div>

                <div style={{ display: "flex", alignItems: "baseline", gap: "6px", flexWrap: "wrap", marginBottom: "7px" }}>
                  <span style={{ fontSize: "13.5px", fontWeight: 800, color: "#0f172a" }}>₹4,82,500</span>
                  <span style={{ fontSize: "7.2px", color: "#64748b" }}>settled</span>
                  <span style={{ fontSize: "7.2px", color: "#16a34a", fontWeight: 600 }}>&uarr; ₹68K shift</span>
                  <span style={{ fontSize: "7.2px", color: "#dc2626", fontWeight: 600 }}>&darr; ₹1.1L TPA</span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                  {feedRows.map((row) => (
                    <div
                      key={row.name}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "5px 7px",
                        borderRadius: "8px",
                        background: "#f8fafc",
                        border: "1px solid #e2e8f0",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0 }}>
                        <span
                          style={{
                            width: "18px",
                            height: "18px",
                            borderRadius: "5px",
                            background: row.color,
                            color: "#ffffff",
                            fontSize: "8px",
                            fontWeight: 700,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          {row.initial}
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: "7.8px", fontWeight: 700, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {row.name}
                          </div>
                          <div style={{ fontSize: "6.8px", color: "#64748b" }}>{row.sub}</div>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
                        <span style={{ fontSize: "7.8px", fontWeight: 700, color: "#0f172a" }}>{row.amount}</span>
                        <StatusToggle initialOn={row.on} label="Paid" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ marginTop: "8px" }}>
              <div style={{ fontSize: "8.2px", fontWeight: 700, color: "#0f172a", marginBottom: "5px" }}>
                Quick summary of your hospital
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "6px" }}>
                {[
                  { title: "Occupancy", val: "88%", sub: "142 / 161 beds" },
                  { title: "Lab SLA", val: "22m", sub: "avg turnaround" },
                  { title: "OPD queue", val: "14", sub: "active visits" },
                  { title: "Telemetry", val: "99.9%", sub: "64 monitors live" },
                ].map((c) => (
                  <div
                    key={c.title}
                    style={{
                      padding: "6px 7px",
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      background: "#ffffff",
                      position: "relative",
                    }}
                  >
                    <ArrowUpRight size={9} style={{ position: "absolute", top: "6px", right: "6px", color: "#2563eb" }} />
                    <div style={{ fontSize: "7px", color: "#64748b", fontWeight: 600 }}>{c.title}</div>
                    <div style={{ fontSize: "10.5px", fontWeight: 800, color: "#0f172a", marginTop: "2px" }}>{c.val}</div>
                    <div style={{ fontSize: "6.5px", color: "#94a3b8" }}>{c.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            style={{
              background: "#f1f5fe",
              borderRadius: "12px",
              padding: "9px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              border: "1px solid #e0e7ff",
            }}
          >
            <div>
              <div style={{ fontSize: "9px", fontWeight: 700, color: "#0f172a", marginBottom: "2px" }}>
                Ward telemetry
              </div>
              <div style={{ fontSize: "6.8px", color: "#64748b", marginBottom: "7px" }}>
                Live ICU &amp; ER vitals stream
              </div>
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "8px",
                  padding: "7px",
                  fontSize: "7px",
                  color: "#475569",
                  lineHeight: 1.4,
                  marginBottom: "6px",
                }}
              >
                All 64 bedside monitors synchronized with zero anomalies.
              </div>
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "8px",
                  padding: "6px 7px",
                  fontSize: "7px",
                  fontWeight: 600,
                  color: "#0f172a",
                }}
              >
                3 pharmacy items low &rarr;
              </div>
            </div>

            <div style={{ marginTop: "10px" }}>
              <Bell size={12} style={{ color: "#d97706", marginBottom: "4px" }} />
              <div style={{ fontSize: "8.2px", fontWeight: 700, color: "#0f172a", lineHeight: 1.25 }}>
                Cardiology Rounds at 06:30 PM
              </div>
              <div style={{ fontSize: "6.8px", color: "#64748b", margin: "2px 0 6px" }}>ICU North &bull; Dr. Rao</div>
              <span
                style={{
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  background: "#2563eb",
                  color: "#ffffff",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ArrowRight size={10} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdiousDashboard() {
  const [playing, setPlaying] = useState(false);
  const [mutedTracks, setMutedTracks] = useState<Record<string, boolean>>({});

  const tracks = [
    { id: "synth", name: "Neural Lead Synth", db: "-2.1 dB", color: "#22c55e", bars: [35, 65, 85, 50, 90, 72, 48, 80, 60, 42, 75, 88, 55, 40] },
    { id: "drums", name: "808 Drum Bus", db: "0.0 dB", color: "#38bdf8", bars: [92, 30, 88, 35, 95, 28, 85, 40, 92, 32, 86, 36, 94, 30] },
    { id: "bass", name: "Sub Bass Engine", db: "-3.4 dB", color: "#a78bfa", bars: [60, 62, 58, 70, 68, 54, 65, 62, 72, 60, 58, 66, 64, 52] },
    { id: "vocal", name: "Master Stem Clean", db: "-1.5 dB", color: "#fbbf24", bars: [25, 45, 78, 82, 60, 40, 72, 85, 68, 48, 55, 76, 62, 35] },
  ];

  const toggleMute = (id: string) => {
    setMutedTracks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div
      style={{
        width: "100%",
        background: "#0d1117",
        color: "#f8fafc",
        borderRadius: "16px",
        border: "1px solid rgba(255, 255, 255, 0.14)",
        boxShadow: "0 20px 45px rgba(0, 0, 0, 0.45)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "11px 16px",
          background: "#161b22",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause preview" : "Play preview"}
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "8px",
              border: "none",
              background: "#22c55e",
              color: "#020617",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
          </button>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", fontWeight: 700, color: "#e2e8f0" }}>
            124 BPM &bull; 4/4
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.7rem",
              padding: "3px 8px",
              borderRadius: "6px",
              background: "rgba(34, 197, 94, 0.14)",
              color: "#4ade80",
              fontWeight: 600,
            }}
          >
            AI Mix Active
          </span>
          <Volume2 size={14} style={{ color: "#94a3b8" }} />
        </div>
      </div>

      <div style={{ padding: "12px 14px 14px", display: "flex", flexDirection: "column", gap: "8px" }}>
        {tracks.map((track) => {
          const isMuted = Boolean(mutedTracks[track.id]);
          return (
            <div
              key={track.id}
              style={{
                display: "grid",
                gridTemplateColumns: "145px minmax(0, 1fr) 52px",
                alignItems: "center",
                gap: "10px",
                padding: "8px 10px",
                borderRadius: "10px",
                background: "rgba(255, 255, 255, 0.03)",
                border: "1px solid rgba(255, 255, 255, 0.07)",
                opacity: isMuted ? 0.45 : 1,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6px" }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "#e2e8f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {track.name}
                </span>
                <button
                  type="button"
                  onClick={() => toggleMute(track.id)}
                  style={{
                    border: "1px solid rgba(255,255,255,0.16)",
                    background: isMuted ? "#ef4444" : "transparent",
                    color: "#ffffff",
                    fontSize: "0.62rem",
                    fontWeight: 700,
                    borderRadius: "4px",
                    padding: "1px 5px",
                    cursor: "pointer",
                  }}
                >
                  M
                </button>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "3px", height: "24px" }}>
                {track.bars.map((val, idx) => (
                  <div
                    key={idx}
                    style={{
                      flex: 1,
                      height: `${val}%`,
                      borderRadius: "2px",
                      background: track.color,
                      opacity: playing && idx % 2 === 0 ? 1 : 0.78,
                    }}
                  />
                ))}
              </div>

              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.66rem", color: "#94a3b8", textAlign: "right" }}>
                {track.db}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
