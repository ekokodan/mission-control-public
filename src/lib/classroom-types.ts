// Classroom types — Daniel's personal technical learning space
// Content: Python, LLMs, AI, ecosystem understanding, software engineering

// Hero style per track — each track gets its own visual atmosphere
export const TRACK_HERO_STYLES: Record<string, {
  bg: string;
  text: string;
  muted: string;
  accent: string;
  glowColor: string;
  isDark: boolean;
}> = {
  python: {
    bg: "bg-[#0A1628]",
    text: "text-[#FAF8F5]",
    muted: "text-[#FAF8F5]/35",
    accent: "text-[#4DD9AC]",
    glowColor: "rgba(77, 217, 172, 0.06)",
    isDark: true,
  },
  llm: {
    bg: "bg-[var(--learn-charcoal)]",
    text: "text-[#FAF8F5]",
    muted: "text-[#FAF8F5]/35",
    accent: "text-[#E8440A]",
    glowColor: "rgba(232, 68, 10, 0.06)",
    isDark: true,
  },
  ecosystem: {
    bg: "bg-[#034F46]",
    text: "text-[#FAF8F5]",
    muted: "text-[#FAF8F5]/35",
    accent: "text-[#FFD4A0]",
    glowColor: "rgba(255, 212, 160, 0.06)",
    isDark: true,
  },
  engineering: {
    bg: "bg-[#F5F2ED]",
    text: "text-[var(--learn-text-primary)]",
    muted: "text-[var(--learn-text-muted)]",
    accent: "text-[#E8440A]",
    glowColor: "rgba(232, 68, 10, 0.04)",
    isDark: false,
  },
  ai: {
    bg: "bg-[#1E3A5F]",
    text: "text-[#FAF8F5]",
    muted: "text-[#FAF8F5]/35",
    accent: "text-[#7EB8FF]",
    glowColor: "rgba(126, 184, 255, 0.06)",
    isDark: true,
  },
};

// Fallback style cycle for tracks without a specific slug match
export const STYLE_CYCLE = ["python", "llm", "ecosystem", "engineering", "ai"];

export function getTrackStyle(slug: string, index: number) {
  return TRACK_HERO_STYLES[slug] || TRACK_HERO_STYLES[STYLE_CYCLE[index % STYLE_CYCLE.length]];
}

// Difficulty badge colors
export const DIFFICULTY_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  beginner: { bg: "bg-emerald-500/10", text: "text-emerald-600", border: "border-emerald-500/20" },
  intermediate: { bg: "bg-amber-500/10", text: "text-amber-600", border: "border-amber-500/20" },
  advanced: { bg: "bg-red-500/10", text: "text-red-600", border: "border-red-500/20" },
};
