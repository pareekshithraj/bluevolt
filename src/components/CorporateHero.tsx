"use client";

import React, { useEffect, useRef } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import Reveal from "@/components/Reveal";

export default function CorporateHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    const particles: { x: number; y: number; radius: number; vx: number; vy: number; alpha: number }[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);
    resize();

    for (let i = 0; i < 200; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.5,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        alpha: Math.random() * 0.5 + 0.1
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // We don't fill the background here so the CSS grid shows through
      // ctx.fillStyle = "#030712"; 
      // ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(96, 165, 250, ${p.alpha})`; // Brighter blue
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <section
      style={{
        position: "relative",
        height: "100vh",
        minHeight: "900px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        overflow: "hidden",
        backgroundColor: "#030712",
        perspective: "1000px",
      }}
    >
      {/* 3D Moving Perspective Grid */}
      <div 
        style={{
          position: "absolute",
          top: "0",
          left: 0,
          width: "100%",
          height: "100%",
          overflow: "hidden",
          zIndex: 0,
        }}
      >
      </div>

      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          zIndex: 1,
        }}
      />
      
      {/* Massive radial glow to give it a premium tech feel */}
      <div 
        style={{
          position: "absolute",
          top: "40%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "1000px",
          height: "1000px",
          background: "radial-gradient(circle, rgba(29, 78, 216, 0.25) 0%, rgba(3, 7, 18, 0) 60%)",
          zIndex: 2,
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          maxWidth: "1400px",
          width: "100%",
          padding: "0 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          position: "relative",
          zIndex: 10,
        }}
      >
        <Reveal delay={0.2} width="100%">
          <div
            style={{
              display: "inline-block",
              marginBottom: "3rem",
              padding: "1px",
              background: "linear-gradient(90deg, rgba(59,130,246,0) 0%, rgba(96,165,250,0.8) 50%, rgba(59,130,246,0) 100%)",
              borderRadius: "100px",
            }}
          >
            <div style={{
              background: "rgba(3,7,18,0.8)",
              backdropFilter: "blur(12px)",
              padding: "10px 28px",
              borderRadius: "100px",
              display: "inline-flex",
              alignItems: "center",
              gap: "12px",
              boxShadow: "0 0 40px rgba(59,130,246,0.2)"
            }}>
              <span style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: "#60A5FA",
                boxShadow: "0 0 15px #60A5FA, 0 0 30px #60A5FA"
              }}></span>
              <span style={{ color: "#E0E7FF", fontSize: "0.9rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase" }}>
                Next-Gen Digital Infrastructure
              </span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.4} width="100%">
          <h1
            style={{
              fontFamily: "var(--font-sans)",
              fontSize: "clamp(4.5rem, 12vw, 10rem)",
              fontWeight: 800,
              lineHeight: 0.9,
              letterSpacing: "-0.05em",
              color: "#FFFFFF",
              marginBottom: "1.5rem",
              textShadow: "0 20px 60px rgba(0,0,0,0.5)"
            }}
          >
            Scale <br/>
            <span style={{
              background: "linear-gradient(135deg, #FFFFFF 0%, #60A5FA 50%, #2563EB 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 0 40px rgba(59, 130, 246, 0.4))"
            }}>
              Unbounded.
            </span>
          </h1>
        </Reveal>

        <Reveal delay={0.6} width="100%">
          <p
            style={{
              fontFamily: "var(--font-sans)",
              fontSize: "clamp(1.25rem, 3vw, 2rem)",
              lineHeight: 1.5,
              color: "#9CA3AF",
              maxWidth: "900px",
              margin: "0 auto 4rem auto",
              fontWeight: 400,
              textShadow: "0 4px 10px rgba(0,0,0,0.5)"
            }}
          >
            The foundational digital architecture powering the next generation of education, healthcare, and digital ecosystems.
          </p>
        </Reveal>
      </div>

      <div style={{
        position: "absolute",
        bottom: "0",
        left: "50%",
        transform: "translateX(-50%)",
        height: "150px",
        width: "1px",
        background: "linear-gradient(to bottom, transparent, rgba(96,165,250,0.8))",
        zIndex: 10,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
      }}>
        <div style={{ 
          marginTop: "-30px", 
          padding: "10px", 
          borderRadius: "50%", 
          background: "rgba(3,7,18,0.8)", 
          border: "1px solid rgba(59,130,246,0.3)",
          color: "#60A5FA",
          backdropFilter: "blur(10px)"
        }}>
            <ChevronDown size={20} style={{ animation: "bounce 2s infinite" }} />
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }
        @keyframes gridMove {
          0% { background-position: 0 0; }
          100% { background-position: 0 60px; }
        }
        .moving-grid {
          animation: gridMove 2s linear infinite;
        }
      `}} />
    </section>
  );
}
