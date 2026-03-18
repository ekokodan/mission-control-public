/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0a0a0a",
        surface: "#111111",
        "surface-light": "#1a1a1a",
        "surface-hover": "#222222",
        border: "rgba(255, 255, 255, 0.08)",
        "border-light": "rgba(255, 255, 255, 0.12)",
        muted: "#888888",
        blue: "#4f7df3",
        purple: "#9f7aea",
        pink: "#ed64a6",
        cyan: "#38b2ac",
        orange: "#f6ad55",
        green: "#48bb78",
        red: "#f56565",
      },
      fontFamily: {
        sans: ["Space Grotesk", "system-ui", "sans-serif"],
        display: ["Syne", "system-ui", "sans-serif"],
        "learn-display": ["Instrument Serif", "Georgia", "serif"],
        "learn-body": ["DM Sans", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        "learn-mono": ["JetBrains Mono", "Courier New", "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
        "pulse-slow": "pulse 3s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
