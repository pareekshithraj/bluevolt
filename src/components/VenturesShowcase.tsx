"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

const showcaseItems = [
  {
    id: "adious",
    title: "Adious",
    image: "/Assets/Showcase/adious-screenshot.png",
  },
  {
    id: "schools24",
    title: "Schools24",
    image: "/Assets/Showcase/schools24-screenshot.png",
  },
  {
    id: "core",
    title: "Core Governance",
    image: "/Assets/Showcase/core_img_1784628756549.png",
  },
  {
    id: "hoscore",
    title: "Hoscore",
    image: "/Assets/Showcase/hoscore-screenshot.png",
  },
  {
    id: "store",
    title: "Bluevolt Store",
    image: "/Assets/Showcase/store-screenshot.png",
  }
];

export default function VenturesShowcase() {
  const [activeIndex, setActiveIndex] = useState(2);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <section style={{
      width: "100%",
      padding: "200px 0",
      background: "#030712",
      position: "relative",
      overflow: "hidden",
      perspective: "2500px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center"
    }}>
      
      {/* Background radial glow */}
      <div style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: "100vw",
        height: "600px",
        background: "radial-gradient(ellipse at center, rgba(37, 99, 235, 0.05) 0%, transparent 70%)",
        zIndex: 0,
        pointerEvents: "none"
      }} />

      <div style={{ position: "relative", zIndex: 10, textAlign: "center", marginBottom: "120px" }}>
        <h2 style={{
          fontSize: "clamp(2.5rem, 4vw, 4rem)",
          fontWeight: 800,
          color: "#FFFFFF",
          letterSpacing: "-0.03em",
          marginBottom: "1rem"
        }}>
          The Ecosystem
        </h2>
        <p style={{ color: "#9CA3AF", fontSize: "1.1rem", maxWidth: "600px", margin: "0 auto" }}>
          Explore our portfolio of independent ventures, engineered with a unified architectural standard and deployed at global scale.
        </p>
      </div>

      {/* 3D Carousel Container */}
      <div 
        style={{ 
          position: "relative",
          width: "100%",
          height: "550px",
          transformStyle: "preserve-3d"
        }}
      >
        {showcaseItems.map((item, index) => {
          // Calculate wrapped offset
          let offset = index - activeIndex;
          if (offset > 2) offset -= 5;
          if (offset < -2) offset += 5;
          
          const rotateY = offset * -20; 
          const translateZ = Math.abs(offset) * -250; 
          const translateX = offset * 450; 
          const rotateX = 5; 

          const isHovered = hoveredIndex === index;
          
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 100 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              onHoverStart={() => setHoveredIndex(index)}
              onHoverEnd={() => setHoveredIndex(null)}
              onClick={() => setActiveIndex(index)}
              animate={{
                transform: isHovered 
                  ? `translateX(${translateX}px) translateZ(${translateZ}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`
                  : `translateX(${translateX}px) translateZ(${translateZ}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1)`,
                zIndex: isHovered ? 50 : 10 - Math.abs(offset)
              }}
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                marginTop: "-250px",
                marginLeft: "-425px",
                width: "850px",
                height: "500px",
                borderRadius: "32px",
                border: "1px solid rgba(255,255,255,0.1)",
                boxShadow: `
                  0 40px 80px rgba(0,0,0,0.8),
                  inset 0 1px 0 rgba(255,255,255,0.3)
                `,
                overflow: "hidden",
                transformStyle: "preserve-3d",
                cursor: "pointer",
                transition: "box-shadow 0.4s ease" 
              }}
            >
              {/* Full Bleed Background Image ONLY */}
              <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
                <Image src={item.image} alt={item.title} fill style={{ objectFit: "cover" }} unoptimized />
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
