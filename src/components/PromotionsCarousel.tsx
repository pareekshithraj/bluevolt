"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Cpu } from "lucide-react";
import Image from "next/image";

const promotions = [
  {
    id: "schools24",
    title: "Schools24 Ecosystem",
    subtitle: "Educational Administration",
    description: "The complete student lifecycle management system, engineered for next-generation institutions.",
    color: "#3B82F6",
    gradient1: "rgba(59,130,246,0.2)",
    gradient2: "rgba(29,78,216,0.1)",
    link: "https://schools24.in",
    logoUrl: "/Assets/Logo Icons/SCHOOLS24.png"
  },
  {
    id: "hoscore",
    title: "Hoscore Intelligence",
    subtitle: "Healthcare Telemetry",
    description: "Advanced hospital management systems that synchronize patient data with clinical workflows.",
    color: "#10B981",
    gradient1: "rgba(16,185,129,0.2)",
    gradient2: "rgba(4,120,87,0.1)",
    link: "https://hoscore.in",
    logoUrl: "/Assets/Logo Icons/HOSCORE.png"
  },
  {
    id: "adious",
    title: "Adious Audio Studio",
    subtitle: "AI NATIVE DAW",
    description: "The premier AI-native Digital Audio Workstation for real-time generative music creation, multi-track audio synthesis, intelligent sound design, and studio production.",
    color: "#D946EF",
    gradient1: "rgba(217,70,239,0.2)",
    gradient2: "rgba(162,28,175,0.1)",
    link: "https://adious.bluevolt.group",
    logoUrl: "/Assets/Logo Icons/ADIOUS.png"
  },
  {
    id: "store",
    title: "Bluevolt Store",
    subtitle: "Book Publishing & Commerce",
    description: "Curated publication and global distribution of high-impact literature and academic texts.",
    color: "#F59E0B",
    gradient1: "rgba(245,158,11,0.2)",
    gradient2: "rgba(180,83,9,0.1)",
    link: "https://store.bluevolt.group",
    logoUrl: "/Assets/Logo Icons/BLUEVOLT.png"
  }
];

const AUTOPLAY_INTERVAL = 8000;

export default function PromotionsCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const lastTimeRef = useRef(0);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const animate = (time: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = time;
      const deltaTime = time - lastTimeRef.current;
      
      progressRef.current += (deltaTime / AUTOPLAY_INTERVAL) * 100;
      
      if (progressRef.current >= 100) {
        progressRef.current = 0;
        setCurrentIndex((prev) => (prev + 1) % promotions.length);
      }
      
      setProgress(progressRef.current);
      lastTimeRef.current = time;
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [currentIndex]);

  const setSlide = (index: number) => {
    setCurrentIndex(index);
    progressRef.current = 0;
    setProgress(0);
  };

  const currentPromo = promotions[currentIndex];

  return (
    <section style={{
      width: "100%",
      padding: "80px 24px",
      display: "flex",
      justifyContent: "center",
      background: "#030712",
      position: "relative",
    }}>
      {/* Central connecting line continuing */}
      <div style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: "1px",
        background: "rgba(255,255,255,0.05)",
        zIndex: 0,
      }} />

      <div style={{
        width: "100%",
        maxWidth: "1600px",
        height: "85vh",
        minHeight: "700px",
        borderRadius: "64px",
        overflow: "hidden",
        position: "relative",
        boxShadow: "0 40px 100px rgba(0,0,0,0.8)",
        border: "1px solid rgba(255,255,255,0.08)",
        zIndex: 10,
        background: "#0A0F1D",
      }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPromo.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Massive Ambient Gradient Orbs */}
            <motion.div
              initial={{ scale: 0.8, x: -100, y: 100 }}
              animate={{ scale: 1.2, x: 100, y: -100 }}
              transition={{ duration: AUTOPLAY_INTERVAL / 1000, ease: "linear" }}
              style={{
                position: "absolute",
                width: "80vw",
                height: "80vw",
                maxWidth: "1200px",
                maxHeight: "1200px",
                borderRadius: "50%",
                background: `radial-gradient(circle, ${currentPromo.gradient1} 0%, transparent 70%)`,
                filter: "blur(100px)",
                opacity: 0.7,
                pointerEvents: "none",
              }}
            />
            <motion.div
              initial={{ scale: 1.2, x: 100, y: -100 }}
              animate={{ scale: 0.8, x: -100, y: 100 }}
              transition={{ duration: AUTOPLAY_INTERVAL / 1000, ease: "linear" }}
              style={{
                position: "absolute",
                width: "60vw",
                height: "60vw",
                maxWidth: "900px",
                maxHeight: "900px",
                borderRadius: "50%",
                background: `radial-gradient(circle, ${currentPromo.gradient2} 0%, transparent 70%)`,
                filter: "blur(80px)",
                opacity: 0.6,
                pointerEvents: "none",
              }}
            />

            {/* Split Content Layout */}
            <div style={{
              position: "relative",
              zIndex: 10,
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10%",
              gap: "4rem"
            }}>
              {/* Text Side */}
              <div style={{ flex: "1 1 50%", maxWidth: "650px" }}>
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "10px 24px",
                    borderRadius: "100px",
                    border: `1px solid ${currentPromo.color}40`,
                    color: currentPromo.color,
                    fontSize: "0.95rem",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    marginBottom: "2.5rem",
                    background: "rgba(0,0,0,0.4)",
                    backdropFilter: "blur(12px)",
                  }}
                >
                   {currentPromo.subtitle}
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    fontSize: "clamp(4rem, 7vw, 6.5rem)",
                    fontWeight: 800,
                    color: "#FFFFFF",
                    lineHeight: 1,
                    letterSpacing: "-0.04em",
                    marginBottom: "2rem",
                  }}
                >
                  {currentPromo.title.split(' ').map((word, i) => (
                    <span key={i} style={{ display: "block" }}>{word}</span>
                  ))}
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    fontSize: "clamp(1.25rem, 2vw, 1.5rem)",
                    color: "rgba(255,255,255,0.7)",
                    lineHeight: 1.6,
                    marginBottom: "3.5rem",
                    maxWidth: "500px",
                  }}
                >
                  {currentPromo.description}
                </motion.p>

                <motion.a
                  href={currentPromo.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "1rem",
                    padding: "1.25rem 3rem",
                    borderRadius: "100px",
                    background: "#FFFFFF",
                    color: "#030712",
                    fontWeight: 800,
                    fontSize: "1.15rem",
                    textDecoration: "none",
                    transition: "all 0.3s ease",
                    boxShadow: `0 10px 30px ${currentPromo.color}30`
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = `0 20px 40px ${currentPromo.color}50`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = `0 10px 30px ${currentPromo.color}30`;
                  }}
                >
                  Explore Platform <ArrowUpRight size={22} />
                </motion.a>
              </div>

              {/* Graphic Side */}
              <motion.div 
                initial={{ opacity: 0, x: 100, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ duration: 1.2, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                style={{ 
                  flex: "1 1 50%", 
                  height: "100%", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "flex-end" 
                }}
              >
                <div style={{
                  width: "100%",
                  maxWidth: "500px",
                  aspectRatio: "4/5",
                  borderRadius: "40px",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  backdropFilter: "blur(20px)",
                  padding: "40px",
                  position: "relative",
                  boxShadow: "0 40px 80px rgba(0,0,0,0.5)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between"
                }}>
                   <div style={{
                      width: "80px",
                      height: "80px",
                      borderRadius: "24px",
                      background: currentPromo.logoUrl ? "rgba(255,255,255,0.05)" : `linear-gradient(135deg, ${currentPromo.color}40 0%, rgba(0,0,0,0) 100%)`,
                      border: `1px solid ${currentPromo.color}50`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: currentPromo.color
                   }}>
                      {currentPromo.logoUrl && (
                          <Image src={currentPromo.logoUrl} alt={currentPromo.title} width={48} height={48} style={{ objectFit: "contain" }} unoptimized />
                      )}
                   </div>
                   
                   <div>
                      <div style={{ width: "60%", height: "8px", background: "rgba(255,255,255,0.1)", borderRadius: "4px", marginBottom: "16px" }} />
                      <div style={{ width: "80%", height: "8px", background: "rgba(255,255,255,0.1)", borderRadius: "4px", marginBottom: "16px" }} />
                      <div style={{ width: "40%", height: "8px", background: "rgba(255,255,255,0.1)", borderRadius: "4px", marginBottom: "40px" }} />
                      
                      <div style={{ width: "100%", height: "120px", background: `linear-gradient(180deg, ${currentPromo.color}20 0%, transparent 100%)`, borderRadius: "16px", border: `1px solid ${currentPromo.color}20` }} />
                   </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Premium Progress Indicators */}
        <div style={{
          position: "absolute",
          bottom: "40px",
          left: "10%",
          display: "flex",
          gap: "16px",
          zIndex: 20,
        }}>
          {promotions.map((p, index) => (
            <div 
              key={index} 
              onClick={() => setSlide(index)}
              style={{
                width: "60px",
                height: "4px",
                background: "rgba(255,255,255,0.1)",
                borderRadius: "4px",
                overflow: "hidden",
                cursor: "pointer",
                position: "relative"
              }}
            >
              {index === currentIndex && (
                <div style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  height: "100%",
                  width: `${progress}%`,
                  background: "#FFFFFF",
                  borderRadius: "4px",
                }} />
              )}
              {index < currentIndex && (
                <div style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  height: "100%",
                  width: "100%",
                  background: "#FFFFFF",
                  borderRadius: "4px",
                }} />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
