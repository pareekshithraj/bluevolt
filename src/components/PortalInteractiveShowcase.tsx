"use client";

import { useState } from "react";
import {
  Building2,
  FileText,
  Smartphone,
  ShieldCheck,
  CheckCircle,
  Clock,
  UserCheck,
  Plus,
  Trash2,
  Download,
  Send,
  Eye,
  Lock,
  ChevronRight,
  Filter,
} from "lucide-react";

export default function PortalInteractiveShowcase() {
  const [activeTab, setActiveTab] = useState<"erp" | "invoicing" | "field" | "rbac">("erp");

  // State for ERP Tab
  const [erpRecords, setErpRecords] = useState([
    { id: "REC-9401", name: "Aarav Sharma", type: "Student Profile", dept: "Science & Tech", status: "Verified" },
    { id: "REC-9402", name: "Dr. Meera Nair", type: "Faculty Staff", dept: "Higher Education", status: "Active" },
    { id: "REC-9403", name: "Rohan Varma", type: "Admission File", dept: "Enrollment", status: "Pending Audit" },
  ]);

  // State for Invoicing Tab
  const [invoiceItems, setInvoiceItems] = useState([
    { id: 1, name: "Institutional Software License (Annual)", qty: 1, rate: 250000 },
    { id: 2, name: "Field Mobile App Sync Module", qty: 1, rate: 45000 },
    { id: 3, name: "RBAC & Security Audit Pass", qty: 1, rate: 20000 },
  ]);

  // State for RBAC Tab
  const [rbacRoles, setRbacRoles] = useState([
    { role: "Executive Administrator", accessLevel: "Full System Access", auditLog: true, writePrivileges: true },
    { role: "Department Manager", accessLevel: "Departmental Scope", auditLog: true, writePrivileges: true },
    { role: "Field Operations Officer", accessLevel: "Mobile Sync Only", auditLog: true, writePrivileges: false },
    { role: "External Auditor", accessLevel: "Read-Only Ledger", auditLog: true, writePrivileges: false },
  ]);

  const toggleStatus = (id: string) => {
    setErpRecords((prev) =>
      prev.map((rec) =>
        rec.id === id
          ? {
              ...rec,
              status: rec.status === "Verified" ? "Pending Audit" : rec.status === "Pending Audit" ? "Active" : "Verified",
            }
          : rec
      )
    );
  };

  const toggleRbac = (index: number) => {
    setRbacRoles((prev) =>
      prev.map((r, i) => (i === index ? { ...r, writePrivileges: !r.writePrivileges } : r))
    );
  };

  const calculateSubtotal = () => {
    return invoiceItems.reduce((acc, item) => acc + item.qty * item.rate, 0);
  };

  return (
    <section
      style={{
        padding: "0 24px 100px 24px",
        background: "#080c18",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
      }}
    >
      <div style={{ maxWidth: "1240px", width: "100%" }}>
        {/* Outer Portal Window Wrapper */}
        <div
          className="portal-glass-card"
          style={{
            overflow: "hidden",
            border: "1px solid rgba(255, 255, 255, 0.12)",
          }}
        >
          {/* Top Window Chrome Bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "1rem 1.5rem",
              background: "rgba(30, 41, 59, 0.5)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
              flexWrap: "wrap",
              gap: "1rem",
            }}
          >
            {/* Window Dots */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#ef4444" }} />
              <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#eab308" }} />
              <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#22c55e" }} />
              <span className="font-mono-tag" style={{ marginLeft: "0.75rem", fontSize: "0.75rem", color: "#64748b" }}>
                bluevolt-workspace-v3.0.live
              </span>
            </div>

            {/* Interactive Module Tabs */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                background: "rgba(15, 23, 42, 0.8)",
                padding: "0.3rem",
                borderRadius: "9999px",
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <button
                className={`portal-tab-btn ${activeTab === "erp" ? "active" : ""}`}
                onClick={() => setActiveTab("erp")}
              >
                <Building2 size={15} style={{ display: "inline", marginRight: "6px" }} />
                Institutional ERP
              </button>
              <button
                className={`portal-tab-btn ${activeTab === "invoicing" ? "active" : ""}`}
                onClick={() => setActiveTab("invoicing")}
              >
                <FileText size={15} style={{ display: "inline", marginRight: "6px" }} />
                Commercial Billing
              </button>
              <button
                className={`portal-tab-btn ${activeTab === "field" ? "active" : ""}`}
                onClick={() => setActiveTab("field")}
              >
                <Smartphone size={15} style={{ display: "inline", marginRight: "6px" }} />
                Field Mobile App
              </button>
              <button
                className={`portal-tab-btn ${activeTab === "rbac" ? "active" : ""}`}
                onClick={() => setActiveTab("rbac")}
              >
                <ShieldCheck size={15} style={{ display: "inline", marginRight: "6px" }} />
                Security & RBAC
              </button>
            </div>
          </div>

          {/* Interactive Workspace Body */}
          <div style={{ padding: "2rem", minHeight: "440px" }}>
            {/* TAB 1: INSTITUTIONAL ERP */}
            {activeTab === "erp" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
                  <div>
                    <h3 style={{ fontSize: "1.25rem", color: "#f8fafc", fontWeight: 700 }}>Unified Institutional Directory</h3>
                    <p style={{ fontSize: "0.875rem", color: "#94a3b8" }}>Real-time synchronization across admissions, faculty, and student records.</p>
                  </div>
                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <button className="portal-btn-secondary" style={{ padding: "0.5rem 1rem", fontSize: "0.85rem" }}>
                      <Filter size={14} /> Filter Stream
                    </button>
                    <button className="portal-btn-primary" style={{ padding: "0.5rem 1.25rem", fontSize: "0.85rem" }}>
                      <Plus size={14} /> Add Record
                    </button>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {erpRecords.map((rec) => (
                    <div
                      key={rec.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "1rem 1.25rem",
                        background: "rgba(30, 41, 59, 0.4)",
                        borderRadius: "14px",
                        border: "1px solid rgba(255, 255, 255, 0.06)",
                        transition: "all 0.2s ease",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                        <div
                          style={{
                            width: "40px",
                            height: "40px",
                            borderRadius: "10px",
                            background: "rgba(14, 165, 233, 0.15)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#38bdf8",
                            fontWeight: 700,
                          }}
                        >
                          {rec.name.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: "#f8fafc", fontSize: "0.95rem" }}>{rec.name}</div>
                          <div style={{ fontSize: "0.8rem", color: "#64748b" }}>
                            {rec.id} • {rec.type} • {rec.dept}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                        <span
                          onClick={() => toggleStatus(rec.id)}
                          style={{
                            cursor: "pointer",
                            padding: "0.35rem 0.85rem",
                            borderRadius: "9999px",
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            background:
                              rec.status === "Verified"
                                ? "rgba(34, 197, 94, 0.15)"
                                : rec.status === "Active"
                                ? "rgba(14, 165, 233, 0.15)"
                                : "rgba(234, 179, 8, 0.15)",
                            color:
                              rec.status === "Verified"
                                ? "#4ade80"
                                : rec.status === "Active"
                                ? "#38bdf8"
                                : "#fde047",
                            border: `1px solid ${
                              rec.status === "Verified"
                                ? "rgba(34, 197, 94, 0.3)"
                                : rec.status === "Active"
                                ? "rgba(14, 165, 233, 0.3)"
                                : "rgba(234, 179, 8, 0.3)"
                            }`,
                          }}
                        >
                          ● {rec.status} (Click to Switch)
                        </span>
                        <button
                          style={{
                            background: "transparent",
                            border: "none",
                            color: "#94a3b8",
                            cursor: "pointer",
                          }}
                        >
                          <ChevronRight size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: COMMERCIAL INVOICING */}
            {activeTab === "invoicing" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
                  <div>
                    <h3 style={{ fontSize: "1.25rem", color: "#f8fafc", fontWeight: 700 }}>Interactive Commercial Ledger</h3>
                    <p style={{ fontSize: "0.875rem", color: "#94a3b8" }}>Generate automated invoices, proposals, and retainer schedules.</p>
                  </div>
                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <button className="portal-btn-primary" style={{ padding: "0.5rem 1.25rem", fontSize: "0.85rem" }}>
                      <Send size={14} /> Send Proposal
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    background: "rgba(15, 23, 42, 0.5)",
                    borderRadius: "16px",
                    padding: "1.5rem",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                  }}
                >
                  <table style={{ width: "100%", borderCollapse: "collapse", color: "#cbd5e1" }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.08)", textAlign: "left", fontSize: "0.8rem", color: "#64748b" }}>
                        <th style={{ padding: "0.75rem 0" }}>LINE ITEM DESCRIPTION</th>
                        <th style={{ padding: "0.75rem 0", width: "80px" }}>QTY</th>
                        <th style={{ padding: "0.75rem 0", width: "140px" }}>RATE (INR)</th>
                        <th style={{ padding: "0.75rem 0", width: "140px", textAlign: "right" }}>AMOUNT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoiceItems.map((item) => (
                        <tr key={item.id} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.04)" }}>
                          <td style={{ padding: "1rem 0", fontWeight: 500, color: "#f8fafc" }}>{item.name}</td>
                          <td style={{ padding: "1rem 0" }}>{item.qty}</td>
                          <td style={{ padding: "1rem 0" }}>₹{item.rate.toLocaleString("en-IN")}</td>
                          <td style={{ padding: "1rem 0", textAlign: "right", fontWeight: 600, color: "#38bdf8" }}>
                            ₹{(item.qty * item.rate).toLocaleString("en-IN")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: "1.5rem",
                      paddingTop: "1rem",
                      borderTop: "1px solid rgba(255, 255, 255, 0.12)",
                    }}
                  >
                    <span className="font-mono-tag" style={{ fontSize: "0.8rem", color: "#22c55e" }}>
                      ✓ GST & Tax Audit Compliant (18% Excl.)
                    </span>
                    <div style={{ textAlign: "right" }}>
                      <span style={{ fontSize: "0.85rem", color: "#94a3b8" }}>ESTIMATED TOTAL: </span>
                      <span style={{ fontSize: "1.35rem", fontWeight: 800, color: "#f8fafc", marginLeft: "8px" }}>
                        ₹{calculateSubtotal().toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: FIELD MOBILE APP */}
            {activeTab === "field" && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem", alignItems: "center" }}>
                <div>
                  <h3 style={{ fontSize: "1.25rem", color: "#f8fafc", fontWeight: 700, marginBottom: "0.5rem" }}>
                    Field-Ready Execution
                  </h3>
                  <p style={{ fontSize: "0.9rem", color: "#94a3b8", lineHeight: 1.6, marginBottom: "1.5rem" }}>
                    Equip field officers, campus managers, and supervisors with the official BLUEVOLT Android App. Sync offline inspections, GPS attendance, and document verifications directly with central servers.
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", color: "#cbd5e1", fontSize: "0.9rem" }}>
                      <CheckCircle size={16} style={{ color: "#38bdf8" }} /> Offline-First Storage Engine
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", color: "#cbd5e1", fontSize: "0.9rem" }}>
                      <CheckCircle size={16} style={{ color: "#38bdf8" }} /> Encrypted Biometric & Location Ping
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", color: "#cbd5e1", fontSize: "0.9rem" }}>
                      <CheckCircle size={16} style={{ color: "#38bdf8" }} /> Instant APK One-Tap Deployment
                    </div>
                  </div>
                </div>

                {/* Simulated Smartphone Screen */}
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <div
                    style={{
                      width: "280px",
                      height: "380px",
                      borderRadius: "32px",
                      border: "4px solid rgba(255, 255, 255, 0.15)",
                      background: "#020617",
                      boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
                      padding: "1.25rem",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      position: "relative",
                    }}
                  >
                    {/* Phone Notch */}
                    <div
                      style={{
                        position: "absolute",
                        top: "10px",
                        left: "50%",
                        transform: "translateX(-50%)",
                        width: "80px",
                        height: "12px",
                        borderRadius: "10px",
                        background: "#0f172a",
                      }}
                    />

                    <div style={{ marginTop: "1.5rem" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                        <span className="font-mono-tag" style={{ fontSize: "0.7rem", color: "#38bdf8" }}>
                          BLUEVOLT FIELD APP
                        </span>
                        <span style={{ fontSize: "0.7rem", color: "#22c55e", background: "rgba(34,197,94,0.1)", padding: "2px 6px", borderRadius: "4px" }}>
                          ONLINE
                        </span>
                      </div>
                      <div style={{ background: "rgba(30, 41, 59, 0.6)", padding: "1rem", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.08)", marginBottom: "0.75rem" }}>
                        <div style={{ fontSize: "0.8rem", color: "#64748b" }}>CURRENT LOCATION</div>
                        <div style={{ fontSize: "0.9rem", color: "#f8fafc", fontWeight: 600 }}>Main Campus - Bldg B</div>
                        <div style={{ fontSize: "0.75rem", color: "#38bdf8", marginTop: "4px" }}>GPS Accuracy: 2.1m</div>
                      </div>

                      <div style={{ background: "rgba(34, 197, 94, 0.1)", padding: "0.85rem", borderRadius: "14px", border: "1px solid rgba(34, 197, 94, 0.2)" }}>
                        <div style={{ fontSize: "0.8rem", color: "#4ade80", fontWeight: 600 }}>Shift Checked-In</div>
                        <div style={{ fontSize: "0.75rem", color: "#cbd5e1", marginTop: "2px" }}>Time: 09:14 AM IST</div>
                      </div>
                    </div>

                    <a
                      href="/bluevolt-app-debug.apk"
                      download
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        background: "#0ea5e9",
                        color: "#fff",
                        padding: "0.65rem",
                        borderRadius: "9999px",
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        textDecoration: "none",
                      }}
                    >
                      <Download size={14} /> Download APK (v3.0)
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: RBAC SECURITY */}
            {activeTab === "rbac" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
                  <div>
                    <h3 style={{ fontSize: "1.25rem", color: "#f8fafc", fontWeight: 700 }}>Role-Based Access Control (RBAC)</h3>
                    <p style={{ fontSize: "0.875rem", color: "#94a3b8" }}>Granular permission enforcement across modules, APIs, and mobile endpoints.</p>
                  </div>
                  <span className="font-mono-tag" style={{ fontSize: "0.8rem", color: "#4ade80", background: "rgba(34,197,94,0.1)", padding: "0.4rem 0.85rem", borderRadius: "9999px", border: "1px solid rgba(34,197,94,0.2)" }}>
                    <Lock size={12} style={{ display: "inline", marginRight: "4px" }} /> ISO/IEC 27001 Standard
                  </span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {rbacRoles.map((r, i) => (
                    <div
                      key={r.role}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "1rem 1.25rem",
                        background: "rgba(30, 41, 59, 0.4)",
                        borderRadius: "14px",
                        border: "1px solid rgba(255, 255, 255, 0.06)",
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, color: "#f8fafc", fontSize: "0.95rem" }}>{r.role}</div>
                        <div style={{ fontSize: "0.8rem", color: "#64748b" }}>{r.accessLevel}</div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                        <span style={{ fontSize: "0.8rem", color: "#cbd5e1" }}>Write Privileges:</span>
                        <button
                          onClick={() => toggleRbac(i)}
                          style={{
                            padding: "0.35rem 0.85rem",
                            borderRadius: "9999px",
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            cursor: "pointer",
                            background: r.writePrivileges ? "rgba(34, 197, 94, 0.15)" : "rgba(239, 68, 68, 0.15)",
                            color: r.writePrivileges ? "#4ade80" : "#f87171",
                            border: `1px solid ${r.writePrivileges ? "rgba(34, 197, 94, 0.3)" : "rgba(239, 68, 68, 0.3)"}`,
                          }}
                        >
                          {r.writePrivileges ? "ENABLED" : "READ ONLY"} (Toggle)
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
