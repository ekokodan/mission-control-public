import { motion } from "framer-motion";
import { Play, ChevronDown } from "lucide-react";
import { useClassroomTheme } from "../../lib/classroom-theme";

interface DashboardHeroProps {
  onResumeClick?: () => void;
  nextLabel?: string;
  stats?: {
    completedLessons: number;
    totalLessons: number;
    streak: number;
    totalTimeHours: number;
  };
  category?: "technical" | "tutoring";
}

export function DashboardHero({ onResumeClick, nextLabel, stats, category = "technical" }: DashboardHeroProps) {
  const { isDark } = useClassroomTheme();

  const subtitles = {
    technical: "Python, LLMs, your ecosystem, AI engineering — bite-sized sessions to deepen your technical foundation.",
    tutoring: "Pedagogy, cognitive science, teaching techniques — research-backed insights to level up your instruction.",
  };

  return (
    <section className="relative min-h-[100dvh] flex flex-col items-center justify-center overflow-hidden learn-grain">
      {/* Atmospheric background */}
      <div className="absolute inset-0" style={{
        background: isDark
          ? `radial-gradient(ellipse 80% 60% at 50% 40%, rgba(232, 68, 10, 0.08) 0%, transparent 70%), linear-gradient(180deg, var(--cl-bg) 0%, var(--cl-bg-deep) 100%)`
          : `radial-gradient(ellipse 80% 60% at 50% 40%, rgba(232, 68, 10, 0.06) 0%, transparent 70%), linear-gradient(180deg, var(--cl-bg) 0%, var(--cl-bg-deep) 100%)`
      }} />

      {/* Decorative — top left */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 1 }}
        className="absolute top-28 left-8 md:left-16 hidden md:block"
      >
        <span className="font-learn-mono text-[10px] tracking-[0.2em] uppercase block mb-1" style={{ color: "var(--cl-text-muted)" }}>
          Level Up
        </span>
        <span className="font-learn-display text-5xl opacity-10" style={{ color: "var(--cl-text)" }}>
          DE
        </span>
      </motion.div>

      {/* Stats — top right */}
      {stats && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 1 }}
          className="absolute top-28 right-16 hidden md:block text-right"
        >
          <div className="font-learn-mono text-[9px] tracking-[0.2em] uppercase mb-3" style={{ color: "var(--cl-text-muted)" }}>Progress</div>
          <div className="space-y-1.5">
            <div className="font-learn-mono text-[11px]" style={{ color: "var(--cl-text-secondary)" }}>
              {stats.completedLessons}/{stats.totalLessons} lessons
            </div>
            {stats.streak > 0 && (
              <div className="font-learn-mono text-[11px] text-[#E8440A]">
                🔥 {stats.streak} day streak
              </div>
            )}
            {stats.totalTimeHours > 0 && (
              <div className="font-learn-mono text-[11px]" style={{ color: "var(--cl-text-secondary)" }}>
                {stats.totalTimeHours}h invested
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Main hero content */}
      <div className="relative z-10 text-center max-w-4xl px-6">
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="font-learn-mono text-[9px] tracking-[0.25em] text-[#E8440A] uppercase mb-8 block"
        >
          The Classroom
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="font-learn-display text-[clamp(2.5rem,7vw,6rem)] leading-[1.05] tracking-[-0.02em] mb-10"
          style={{ color: "var(--cl-text)" }}
        >
          <span style={{ opacity: 0.3 }}>Understand it.</span>
          <br />
          <span className="italic">Own it.</span>
        </motion.h1>

        <motion.p
          key={category}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.7 }}
          className="font-learn-body text-base md:text-lg max-w-md mx-auto mb-12 leading-relaxed font-light"
          style={{ color: "var(--cl-text-secondary)" }}
        >
          {subtitles[category]}
        </motion.p>

        {onResumeClick && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.65, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <button
              onClick={onResumeClick}
              className="group relative px-10 py-4 text-white rounded-full overflow-hidden transition-all duration-500 hover:shadow-[0_8px_30px_rgba(26,26,26,0.3)] hover:scale-[1.02]"
              style={{ background: isDark ? "#FAF8F5" : "var(--learn-charcoal)", color: isDark ? "#0F0F0C" : "#FFFFFF" }}
            >
              <div className="absolute inset-0 bg-[#E8440A] translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />
              <div className="relative flex items-center gap-3">
                <span className="font-learn-mono text-[10px] tracking-[0.15em] uppercase font-medium group-hover:text-white">
                  {nextLabel || "Continue Learning"}
                </span>
                <Play className="w-3 h-3 fill-current group-hover:text-white" />
              </div>
            </button>
          </motion.div>
        )}
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="font-learn-mono text-[8px] tracking-[0.3em] uppercase" style={{ color: "var(--cl-text-muted)" }}>
          Explore Tracks
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown className="w-4 h-4" style={{ color: "var(--cl-text-muted)" }} />
        </motion.div>
      </motion.div>
    </section>
  );
}
