"use client";

export default function EcosystemMarquee() {
  return (
    <section style={{
      width: "100%",
      background: "#02040A", // Even darker than hero
      padding: "4rem 0",
      borderTop: "1px solid rgba(255,255,255,0.05)",
      borderBottom: "1px solid rgba(255,255,255,0.05)",
      overflow: "hidden",
      display: "flex",
      alignItems: "center",
    }}>
      <div style={{
        display: "flex",
        whiteSpace: "nowrap",
        animation: "scrollText 30s linear infinite",
      }}>
        {/* We repeat the text to make it continuous */}
        {[1, 2, 3, 4].map((i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: "4rem", paddingRight: "4rem" }}>
            <span style={{ fontSize: "1.5rem", fontWeight: 700, color: "rgba(255,255,255,0.15)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Schools24</span>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#3B82F6" }}></span>
            <span style={{ fontSize: "1.5rem", fontWeight: 700, color: "rgba(255,255,255,0.15)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Hoscore</span>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#3B82F6" }}></span>
            <span style={{ fontSize: "1.5rem", fontWeight: 700, color: "rgba(255,255,255,0.15)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Adious AI DAW</span>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#3B82F6" }}></span>
            <span style={{ fontSize: "1.5rem", fontWeight: 700, color: "rgba(255,255,255,0.15)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Bluevolt Store</span>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#3B82F6" }}></span>
          </div>
        ))}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scrollText {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}} />
    </section>
  );
}
