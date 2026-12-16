"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown, Sun, Moon } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLandingTheme } from "@/components/LandingThemeContext";

export default function Navbar() {
    const pathname = usePathname();
    const isHome = pathname === "/";
    const { isDark, toggleSkyMode } = useLandingTheme();
    const homeDark = isDark;
    const homeLight = !isDark;
    const [scrolled, setScrolled] = useState(false);
    const [pastHero, setPastHero] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const threshold = isHome ? 620 : 240;
        const handleScroll = () => {
            if (window.scrollY > 30) {
                setScrolled(true);
            } else {
                setScrolled(false);
            }
            setPastHero(window.scrollY > threshold);
        };
        handleScroll();
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [isHome]);

    if (!pastHero) {
        return null;
    }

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
                        src={homeLight ? "/Assets/Logos/BLUEVOLT-full.png" : "/Assets/Logos/BLUEVOLT-dark.png"}
                        alt="BLUEVOLT GROUPS Logo" 
                        width={220} 
                        height={48} 
                        style={{ objectFit: "contain", height: "32px", width: "auto" }} 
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
                                            background: homeLight ? "rgba(255, 255, 255, 0.98)" : "rgba(10, 15, 29, 0.96)",
                                            backdropFilter: "blur(20px)",
                                            border: homeLight ? "1px solid rgba(15,23,42,0.1)" : "1px solid rgba(255,255,255,0.1)",
                                            borderRadius: "16px",
                                            padding: "24px",
                                            boxShadow: homeLight ? "0 30px 60px rgba(15,23,42,0.15)" : "0 40px 80px rgba(0,0,0,0.8)",
                                            display: "grid",
                                            gridTemplateColumns: "1fr 1fr",
                                            gap: "16px",
                                            cursor: "default"
                                        }}
                                    >
                                        <a href="https://schools24.in" target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderRadius: "12px", background: homeLight ? "#f8fafc" : "rgba(255,255,255,0.04)", textDecoration: "none" }}>
                                            <img src={homeLight ? "/Assets/Logos/SCHOOLS24-full.png" : "/Assets/Logos/SCHOOLS24-dark.png"} alt="Schools24" style={{ height: "24px", width: "auto", objectFit: "contain" }} />
                                        </a>
                                        <a href="https://titanquad.com" target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderRadius: "12px", background: homeLight ? "#f8fafc" : "rgba(255,255,255,0.04)", textDecoration: "none" }}>
                                            <img src={homeLight ? "/Assets/Logos/TITANQUAD-light.png" : "/Assets/Logos/TITANQUAD.png"} alt="TitanQuad" style={{ height: "13px", width: "auto", objectFit: "contain" }} />
                                        </a>
                                        <a href="https://hoscore.in" target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderRadius: "12px", background: homeLight ? "#f8fafc" : "rgba(255,255,255,0.04)", textDecoration: "none" }}>
                                            <img src={homeLight ? "/Assets/Logos/HOSCORE-full.png" : "/Assets/Logos/HOSCORE-dark.png"} alt="Hoscore" style={{ height: "24px", width: "auto", objectFit: "contain" }} />
                                        </a>
                                        <a href="https://adious.bluevolt.group" target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderRadius: "12px", background: homeLight ? "#f8fafc" : "rgba(255,255,255,0.04)", textDecoration: "none" }}>
                                            <img src={homeLight ? "/Assets/Logos/ADIOUS-light.svg" : "/Assets/Logos/ADIOUS.svg"} alt="Adious" style={{ height: "24px", width: "auto", objectFit: "contain" }} />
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
                    </nav>

                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <button
                            type="button"
                            onClick={toggleSkyMode}
                            aria-label={`Switch to ${homeDark ? "day" : "dusk"} mode`}
                            style={{
                                width: "34px",
                                height: "34px",
                                borderRadius: "9999px",
                                border: homeDark ? "1px solid rgba(255,255,255,0.16)" : "1px solid rgba(15,23,42,0.12)",
                                background: "transparent",
                                color: homeDark ? "#e2e8f0" : "#475569",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                            }}
                        >
                            {homeDark ? <Sun size={15} /> : <Moon size={15} />}
                        </button>
                        <Link href="/contact" className="btn-launch" onClick={() => setMobileMenuOpen(false)}>
                            Contact Us
                        </Link>
                    </div>
                </div>
            </div>
        </header>
    );
}
