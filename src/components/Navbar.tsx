"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu, X, ChevronDown, Activity, Box, Shield, Zap } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 30) {
                setScrolled(true);
            } else {
                setScrolled(false);
            }
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const handleMouseEnter = (menu: string) => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setActiveDropdown(menu);
    };

    const handleMouseLeave = () => {
        timeoutRef.current = setTimeout(() => {
            setActiveDropdown(null);
        }, 150);
    };

    return (
        <header className={`navbar-fixed ${scrolled ? "scrolled" : ""}`}>
            <div className="navbar-container-inner" style={{ position: "relative" }}>
                <Link href="/" className="navbar-logo" style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>
                    <Image 
                        src="/Assets/Logos/BLUEVOLT.png" 
                        alt="BLUEVOLT GROUPS Logo" 
                        width={220} 
                        height={48} 
                        style={{ objectFit: "contain", height: "44px", width: "auto", borderRadius: "10px" }} 
                        priority 
                        unoptimized 
                    />
                </Link>

                {/* Mobile Menu Toggle Button */}
                <button
                    className="mobile-menu-toggle"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    aria-label="Toggle menu"
                >
                    {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>

                <div className={`nav-links-wrapper ${mobileMenuOpen ? "open" : ""}`}>
                    <nav className="nav-links">
                        <Link href="/" className="nav-link-corporate" onClick={() => setMobileMenuOpen(false)}>
                            Overview
                        </Link>
                        
                        {/* Ventures Mega Menu Trigger */}
                        <div 
                            className="nav-link-corporate"
                            style={{ display: "flex", alignItems: "center", gap: "4px", cursor: "pointer", height: "100%" }}
                            onMouseEnter={() => handleMouseEnter("ventures")}
                            onMouseLeave={handleMouseLeave}
                        >
                            Ventures <ChevronDown size={14} style={{ opacity: 0.6 }} />
                            
                            <AnimatePresence>
                                {activeDropdown === "ventures" && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 5 }}
                                        transition={{ duration: 0.2 }}
                                        style={{
                                            position: "absolute",
                                            top: "100%",
                                            left: "50%",
                                            transform: "translateX(-50%)",
                                            width: "600px",
                                            background: "rgba(10, 15, 29, 0.95)",
                                            backdropFilter: "blur(20px)",
                                            border: "1px solid rgba(255,255,255,0.1)",
                                            borderRadius: "16px",
                                            padding: "32px",
                                            boxShadow: "0 40px 80px rgba(0,0,0,0.8)",
                                            display: "grid",
                                            gridTemplateColumns: "1fr 1fr",
                                            gap: "24px",
                                            cursor: "default"
                                        }}
                                    >
                                        <a href="https://schools24.in" target="_blank" rel="noreferrer" style={{ display: "flex", gap: "16px", textDecoration: "none", color: "#FFF" }}>
                                            <div style={{ width: "40px", height: "40px", borderRadius: "8px", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                                                <Image src="/Assets/Logo Icons/SCHOOLS24.png" alt="Schools24" width={24} height={24} style={{ objectFit: "contain" }} unoptimized />
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>Schools24</div>
                                                <div style={{ fontSize: "0.8rem", color: "#9CA3AF", marginTop: "4px" }}>Educational Administration</div>
                                            </div>
                                        </a>
                                        <a href="https://hoscore.in" target="_blank" rel="noreferrer" style={{ display: "flex", gap: "16px", textDecoration: "none", color: "#FFF" }}>
                                            <div style={{ width: "40px", height: "40px", borderRadius: "8px", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                                                <Image src="/Assets/Logo Icons/HOSCORE.png" alt="Hoscore" width={24} height={24} style={{ objectFit: "contain" }} unoptimized />
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>Hoscore</div>
                                                <div style={{ fontSize: "0.8rem", color: "#9CA3AF", marginTop: "4px" }}>Healthcare Telemetry</div>
                                            </div>
                                        </a>
                                        <a href="https://adious.bluevolt.group" target="_blank" rel="noreferrer" style={{ display: "flex", gap: "16px", textDecoration: "none", color: "#FFF" }}>
                                            <div style={{ width: "40px", height: "40px", borderRadius: "8px", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                                                <Image src="/Assets/Logo Icons/ADIOUS.png" alt="Adious" width={24} height={24} style={{ objectFit: "contain" }} unoptimized />
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>Adious</div>
                                                <div style={{ fontSize: "0.8rem", color: "#9CA3AF", marginTop: "4px" }}>AI Native DAW</div>
                                            </div>
                                        </a>
                                        <a href="https://store.bluevolt.group" target="_blank" rel="noreferrer" style={{ display: "flex", gap: "16px", textDecoration: "none", color: "#FFF" }}>
                                            <div style={{ width: "40px", height: "40px", borderRadius: "8px", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                                                <Image src="/Assets/Logo Icons/BLUEVOLT.png" alt="Bluevolt Store" width={24} height={24} style={{ objectFit: "contain" }} unoptimized />
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>Bluevolt Store</div>
                                                <div style={{ fontSize: "0.8rem", color: "#9CA3AF", marginTop: "4px" }}>Premium Publishing</div>
                                            </div>
                                        </a>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <Link href="/services" className="nav-link-corporate" onClick={() => setMobileMenuOpen(false)}>
                            Services
                        </Link>
                        <Link href="/about" className="nav-link-corporate" onClick={() => setMobileMenuOpen(false)}>
                            Company
                        </Link>
                        <Link href="https://store.bluevolt.group" target="_blank" rel="noreferrer" className="nav-link-corporate" onClick={() => setMobileMenuOpen(false)}>
                            Store
                        </Link>
                    </nav>

                    <div>
                        <Link href="/contact" className="btn-launch" onClick={() => setMobileMenuOpen(false)}>
                            Contact Us
                        </Link>
                    </div>
                </div>
            </div>
        </header>
    );
}
