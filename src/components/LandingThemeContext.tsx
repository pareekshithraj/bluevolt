"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type SkyMode = "day" | "dusk";

type LandingThemeContextValue = {
  skyMode: SkyMode;
  isDark: boolean;
  setSkyMode: (mode: SkyMode) => void;
  toggleSkyMode: () => void;
};

const STORAGE_KEY = "bluevolt-landing-sky";

const LandingThemeContext = createContext<LandingThemeContextValue>({
  skyMode: "day",
  isDark: false,
  setSkyMode: () => {},
  toggleSkyMode: () => {},
});

export function LandingThemeProvider({ children }: { children: React.ReactNode }) {
  const [skyMode, setSkyModeState] = useState<SkyMode>("day");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "day" || saved === "dusk") {
        setSkyModeState(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setSkyMode = (mode: SkyMode) => {
    setSkyModeState(mode);
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  };

  const toggleSkyMode = () => {
    setSkyMode(skyMode === "day" ? "dusk" : "day");
  };

  return (
    <LandingThemeContext.Provider
      value={{
        skyMode,
        isDark: skyMode === "dusk",
        setSkyMode,
        toggleSkyMode,
      }}
    >
      {children}
    </LandingThemeContext.Provider>
  );
}

export function useLandingTheme() {
  return useContext(LandingThemeContext);
}
