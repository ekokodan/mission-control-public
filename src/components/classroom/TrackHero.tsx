import { motion } from "framer-motion";
import { getTrackStyle } from "../../lib/classroom-types";
import { useClassroomTheme } from "../../lib/classroom-theme";

interface TrackHeroProps {
  name: string;
  slug: string;
  description: string;
  icon: string;
  order: number;
  index: number;
  lessonsCount: number;
  completedCount: number;
}

export function TrackHero({ name, slug, description, icon, order, index, lessonsCount, completedCount }: TrackHeroProps) {
  const { isDark: isGlobalDark } = useClassroomTheme();
  const style = getTrackStyle(slug, index);
  const progressPercent = lessonsCount > 0 ? Math.round((completedCount / lessonsCount) * 100) : 0;

  // Track heroes always use their own atmosphere (dark track stays dark, etc.)
  // But in global dark mode, light-styled tracks get darkened
  const forceHeroDark = isGlobalDark || style.isDark;

  return (
    <section className={`relative min-h-[70vh] flex flex-col justify-end overflow-hidden rounded-b-[40px] md:rounded-b-[56px] ${style.bg} learn-grain`}
      style={isGlobalDark && !style.isDark ? { background: "#0F0F0C" } : {}}
    >
      <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full blur-[120px] pointer-events-none"
        style={{ backgroundColor: style.glowColor }} />

      <div className="absolute top-20 right-8 md:right-16 pointer-events-none">
        <span className={`font-learn-display text-[min(20vw,200px)] leading-none ${forceHeroDark ? "text-white/[0.04]" : "text-[var(--learn-text-primary)]/[0.04]"}`}>
          {String(order).padStart(2, "0")}
        </span>
      </div>

      <div className="relative z-10 container mx-auto max-w-5xl px-8 md:px-16 pb-16 md:pb-24">
        <motion.span
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className={`font-learn-mono text-[10px] tracking-[0.25em] uppercase ${style.accent} block mb-6`}
        >
          Track {String(order).padStart(2, "0")}
        </motion.span>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-end gap-6 mb-8"
        >
          <span className="text-6xl md:text-7xl">{icon}</span>
          <h1 className={`font-learn-display text-6xl md:text-8xl lg:text-9xl tracking-[-0.03em] leading-[0.9] ${forceHeroDark ? "text-[#FAF8F5]" : style.text}`}>
            {name}
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className={`font-learn-body text-lg md:text-xl max-w-xl leading-relaxed font-light ${forceHeroDark ? "text-white/50" : "text-[var(--learn-text-secondary)]"}`}
        >
          {description}
        </motion.p>

        {lessonsCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 max-w-md"
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className={`font-learn-mono text-[9px] tracking-[0.2em] uppercase ${forceHeroDark ? "text-white/30" : style.muted}`}>
                Progress
              </span>
              <span className={`font-learn-mono text-[9px] tracking-[0.15em] ${forceHeroDark ? "text-white/30" : style.muted}`}>
                {completedCount}/{lessonsCount} completed
              </span>
            </div>
            <div className={`h-1 rounded-full overflow-hidden ${forceHeroDark ? "bg-white/[0.08]" : "bg-[var(--learn-text-primary)]/[0.06]"}`}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ delay: 0.5, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-[#E8440A]"
              />
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
