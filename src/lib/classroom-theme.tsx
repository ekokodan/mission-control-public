import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Theme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  toggle: () => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: "light",
  toggle: () => {},
  isDark: false,
});

export function useClassroomTheme() {
  return useContext(ThemeContext);
}

export function ClassroomThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("classroom-theme") as Theme) || "light";
    }
    return "light";
  });

  useEffect(() => {
    localStorage.setItem("classroom-theme", theme);
  }, [theme]);

  const toggle = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  return (
    <ThemeContext.Provider value={{ theme, toggle, isDark: theme === "dark" }}>
      {children}
    </ThemeContext.Provider>
  );
}

// ─── Theme tokens ───
// Returns CSS variable overrides for the classroom based on current theme
export function classroomThemeVars(isDark: boolean): React.CSSProperties {
  if (isDark) {
    return {
      "--cl-bg": "#0F0F0C",
      "--cl-bg-deep": "#0A0A08",
      "--cl-surface": "#1A1A1A",
      "--cl-surface-hover": "#222222",
      "--cl-text": "#FAF8F5",
      "--cl-text-secondary": "rgba(250, 248, 245, 0.6)",
      "--cl-text-muted": "rgba(250, 248, 245, 0.30)",
      "--cl-border": "rgba(255, 255, 255, 0.06)",
      "--cl-card-bg": "#1A1A1A",
      "--cl-card-border": "rgba(255, 255, 255, 0.06)",
      "--cl-card-shadow": "0 24px 80px -12px rgba(0,0,0,0.4)",
      "--cl-accent": "#E8440A",
      "--cl-glow": "rgba(232, 68, 10, 0.08)",
    } as React.CSSProperties;
  }
  return {
    "--cl-bg": "#FAF8F5",
    "--cl-bg-deep": "#F5F2ED",
    "--cl-surface": "#FFFFFF",
    "--cl-surface-hover": "#F9F9F7",
    "--cl-text": "#1E272D",
    "--cl-text-secondary": "rgba(30, 39, 45, 0.6)",
    "--cl-text-muted": "rgba(30, 39, 45, 0.35)",
    "--cl-border": "rgba(0, 0, 0, 0.06)",
    "--cl-card-bg": "#FFFFFF",
    "--cl-card-border": "rgba(255, 255, 255, 0.5)",
    "--cl-card-shadow": "0 24px 80px -12px rgba(0,0,0,0.08), 0 4px 24px -4px rgba(0,0,0,0.04)",
    "--cl-accent": "#E8440A",
    "--cl-glow": "rgba(232, 68, 10, 0.06)",
  } as React.CSSProperties;
}
