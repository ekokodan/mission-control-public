import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Play, BookOpen, X, Clock, Zap } from "lucide-react";
import { DIFFICULTY_STYLES } from "../../lib/classroom-types";
import { useClassroomTheme } from "../../lib/classroom-theme";

interface TrackData {
  _id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  order: number;
  estimatedHours: number;
  lessonsCount: number;
  completedCount: number;
  progressPercent: number;
}

interface LessonSummary {
  _id: string;
  slug: string;
  title: string;
  subtitle?: string;
  estimatedMinutes: number;
  difficulty: string;
  order: number;
  progress?: { status: string };
}

interface TrackCardProps {
  track: TrackData;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
  onOpenTrack: (slug: string) => void;
  onOpenLesson: (slug: string) => void;
  lessons?: LessonSummary[];
}

export function TrackCard({ track, index, isExpanded, onToggle, onOpenTrack, onOpenLesson, lessons }: TrackCardProps) {
  const { isDark } = useClassroomTheme();
  const isEven = index % 2 === 0;

  return (
    <motion.div
      layout
      className={`flex md:items-center justify-between gap-8 mb-24 md:mb-32 relative ${
        isEven ? "md:flex-row" : "md:flex-row-reverse"
      }`}
    >
      {/* Connector Dot */}
      <div className="absolute left-1/2 top-8 -translate-x-1/2 w-4 h-4 rounded-full z-10 hidden md:block"
        style={{ background: "var(--cl-bg)", border: `2px solid var(--cl-text)` }}
      >
        <div className={`absolute inset-0 m-1 rounded-full ${
          track.progressPercent === 100 ? "bg-[#E8440A]" : "bg-transparent"
        }`} />
      </div>

      {/* Card */}
      <motion.div
        layout
        onClick={!isExpanded ? onToggle : undefined}
        className={`w-full ${isExpanded ? "md:w-[85%]" : "md:w-[45%]"} relative rounded-3xl border backdrop-blur-sm transition-all duration-500`}
        style={{
          background: "var(--cl-card-bg)",
          borderColor: "var(--cl-card-border)",
          boxShadow: isExpanded || !isDark ? "var(--cl-card-shadow)" : "none",
          cursor: isExpanded ? "default" : "pointer",
        }}
      >
        <motion.div layout="position" className="p-8">
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-3">
              <span className="font-learn-mono text-[10px] tracking-widest uppercase" style={{ color: "var(--cl-text-muted)" }}>
                Track {String(track.order).padStart(2, "0")}
              </span>
              {track.completedCount > 0 && (
                <span className="inline-flex items-center gap-1 font-learn-mono text-[9px] tracking-[0.1em] uppercase px-2.5 py-1 rounded-full border border-[#E8440A]/20 text-[#E8440A] bg-[#E8440A]/[0.06]">
                  <Zap className="w-2.5 h-2.5" />
                  {track.progressPercent}%
                </span>
              )}
            </div>
            {isExpanded && (
              <button
                onClick={(e) => { e.stopPropagation(); onToggle(); }}
                className="p-1.5 rounded-lg transition-colors"
                style={{ color: "var(--cl-text-muted)" }}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-start gap-4 mb-4">
            <span className="text-4xl">{track.icon}</span>
            <div>
              <h2 className="font-learn-display text-3xl md:text-4xl leading-tight" style={{ color: "var(--cl-text)" }}>
                {track.name}
              </h2>
              <p className="font-learn-mono text-[10px] tracking-[0.1em] text-[#E8440A] uppercase mt-1">
                {track.lessonsCount} lessons &middot; ~{track.estimatedHours}h
              </p>
            </div>
          </div>

          <p className="font-learn-body font-light leading-relaxed" style={{ color: "var(--cl-text-secondary)" }}>
            {track.description}
          </p>

          {track.lessonsCount > 0 && (
            <div className="mt-5">
              <div className="h-1 rounded-full overflow-hidden" style={{ background: isDark ? "rgba(255,255,255,0.06)" : "rgba(30,39,45,0.06)" }}>
                <div className="h-full rounded-full bg-[#E8440A] transition-all duration-700" style={{ width: `${track.progressPercent}%` }} />
              </div>
              <div className="flex justify-between mt-1.5">
                <span className="font-learn-mono text-[8px] tracking-[0.15em]" style={{ color: "var(--cl-text-muted)" }}>
                  {track.completedCount}/{track.lessonsCount} completed
                </span>
              </div>
            </div>
          )}

          {!isExpanded && (
            <div className="flex items-center gap-2 mt-6 text-xs font-learn-mono font-bold uppercase tracking-widest opacity-60" style={{ color: "var(--cl-text)" }}>
              Explore Track <ArrowRight className="w-3 h-3" />
            </div>
          )}
        </motion.div>

        {/* Expanded: Lesson List */}
        <AnimatePresence>
          {isExpanded && lessons && lessons.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="mx-8" style={{ borderTop: "1px solid var(--cl-border)" }} />

              <div className="px-8 py-6 space-y-3">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-learn-mono text-[9px] tracking-[0.2em] uppercase" style={{ color: "var(--cl-text-muted)" }}>
                    {lessons.length} Lessons
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3 h-3" style={{ color: "var(--cl-text-muted)" }} />
                    <span className="font-learn-mono text-[9px] tracking-[0.1em]" style={{ color: "var(--cl-text-muted)" }}>
                      {lessons.reduce((sum, l) => sum + l.estimatedMinutes, 0)} min total
                    </span>
                  </div>
                </div>

                {lessons.map((lesson, idx) => {
                  const isCompleted = lesson.progress?.status === "completed";
                  const diffStyle = DIFFICULTY_STYLES[lesson.difficulty] || DIFFICULTY_STYLES.beginner;

                  return (
                    <motion.div
                      key={lesson._id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.06, duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div
                        onClick={(e) => { e.stopPropagation(); onOpenLesson(lesson.slug); }}
                        className="flex items-center gap-4 p-4 rounded-2xl transition-colors group cursor-pointer"
                        style={{ background: "transparent" }}
                        onMouseEnter={(e) => e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)"}
                        onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors font-learn-mono text-sm ${
                          isCompleted ? "bg-[#E8440A]/[0.08] text-[#E8440A]" : ""
                        }`}
                          style={!isCompleted ? { background: isDark ? "rgba(255,255,255,0.03)" : "rgba(30,39,45,0.03)", color: "var(--cl-text-muted)" } : {}}
                        >
                          {isCompleted ? "✓" : String(lesson.order).padStart(2, "0")}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate transition-colors group-hover:text-[#E8440A]"
                            style={{ color: isCompleted ? "rgba(232,68,10,0.7)" : "var(--cl-text)" }}>
                            {lesson.title}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className={`font-learn-mono text-[8px] tracking-[0.1em] uppercase px-1.5 py-0.5 rounded border ${diffStyle.bg} ${diffStyle.text} ${diffStyle.border}`}>
                              {lesson.difficulty}
                            </span>
                            <span className="font-learn-mono text-[9px] tracking-[0.1em]" style={{ color: "var(--cl-text-muted)" }}>
                              {lesson.estimatedMinutes} min
                            </span>
                          </div>
                        </div>

                        <Play className="w-3.5 h-3.5 shrink-0 group-hover:text-[#E8440A] transition-colors" style={{ color: "var(--cl-text-muted)" }} />
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="px-8 pb-8">
                <button
                  onClick={(e) => { e.stopPropagation(); onOpenTrack(track.slug); }}
                  className="block w-full text-center py-3.5 text-white rounded-2xl font-learn-mono text-[10px] tracking-[0.15em] uppercase hover:bg-[#E8440A] transition-colors duration-500"
                  style={{ background: isDark ? "#FAF8F5" : "var(--learn-charcoal)", color: isDark ? "#0F0F0C" : "#FFFFFF" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#E8440A"; e.currentTarget.style.color = "#FFFFFF"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = isDark ? "#FAF8F5" : "#1A1A1A"; e.currentTarget.style.color = isDark ? "#0F0F0C" : "#FFFFFF"; }}
                >
                  Enter Full Track
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* No lessons */}
        <AnimatePresence>
          {isExpanded && (!lessons || lessons.length === 0) && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <div className="mx-8" style={{ borderTop: "1px solid var(--cl-border)" }} />
              <div className="px-8 py-12 text-center">
                <BookOpen className="w-8 h-8 mx-auto mb-3" style={{ color: "var(--cl-text-muted)" }} />
                <p className="font-learn-body text-sm" style={{ color: "var(--cl-text-secondary)" }}>
                  Lessons are being prepared for this track.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {!isExpanded && <div className="w-full md:w-[45%] hidden md:block" />}
    </motion.div>
  );
}
