import { useState, useCallback, useMemo, useEffect, useRef, lazy, Suspense } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { LessonBlocks } from "../components/classroom/LessonBlocks";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  X,
  BookOpen,
  Play,
  Check,
} from "lucide-react";
import OrbButton from "../components/orb/OrbButton";
import { useClassroomOrb } from "../components/orb/use-classroom-orb";
import type { OrbContext } from "../components/orb/types";

const OrbOverlay = lazy(() => import("../components/orb/OrbOverlay"));
import { OrbPip } from "../components/orb/OrbOverlay";

import { DashboardHero } from "../components/classroom/DashboardHero";
import { TrackCard } from "../components/classroom/TrackCard";
import { TrackHero } from "../components/classroom/TrackHero";
import { ThemeToggle } from "../components/classroom/ThemeToggle";
import { DIFFICULTY_STYLES } from "../lib/classroom-types";
import { ClassroomThemeProvider, useClassroomTheme, classroomThemeVars } from "../lib/classroom-theme";

type View =
  | { type: "dashboard" }
  | { type: "track"; slug: string }
  | { type: "lesson"; slug: string; trackSlug: string };

// Default orb context when no lesson is active
const EMPTY_ORB_CONTEXT: OrbContext = {
  lessonTitle: "",
  trackName: "",
  blockContent: "",
  blockType: "text",
  difficulty: "beginner",
  blockIndex: 0,
  totalBlocks: 0,
};

export default function Classroom() {
  return (
    <ClassroomThemeProvider>
      <ClassroomInner />
    </ClassroomThemeProvider>
  );
}

function ClassroomInner() {
  const [view, setView] = useState<View>({ type: "dashboard" });
  const [expandedTrack, setExpandedTrack] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<"technical" | "tutoring" | "health">("technical");
  const { isDark } = useClassroomTheme();
  const themeVars = classroomThemeVars(isDark);

  // ── Orb state (lives here so it survives lesson navigation) ──────────────
  const [showOrb, setShowOrb] = useState(false);
  const [orbKeepAlive, setOrbKeepAlive] = useState(true);
  const [orbContext, setOrbContext] = useState<OrbContext>(EMPTY_ORB_CONTEXT);

  // Orb hook — persists across lesson changes since ClassroomInner never unmounts
  const orb = useClassroomOrb(orbContext);
  const orbIsActive = orb.state !== 'idle' && orb.state !== 'error';
  const isInLesson = view.type === "lesson";

  // Convex queries with category filtering
  const stats = useQuery(api.classroom.getStats, { category: selectedCategory });
  const tracks = useQuery(api.classroom.listTracks, { category: selectedCategory });
  const nextLesson = useQuery(api.classroom.getNextLesson);

  // Track detail query — only when viewing a track
  const selectedTrack = useQuery(
    api.classroom.getTrack,
    view.type === "track" ? { slug: view.slug } : "skip"
  );

  // Expanded track lessons (dashboard card expand)
  const expandedTrackData = useQuery(
    api.classroom.getTrack,
    expandedTrack ? { slug: expandedTrack } : "skip"
  );

  // Lesson detail query — only when viewing a lesson
  const selectedLesson = useQuery(
    api.classroom.getLesson,
    view.type === "lesson" ? { slug: view.slug } : "skip"
  );

  // Mutations
  const startLesson = useMutation(api.classroom.startLesson);
  const completeLesson = useMutation(api.classroom.completeLesson);

  const openTrack = useCallback((slug: string) => {
    setView({ type: "track", slug });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const openLesson = useCallback((slug: string, trackSlug?: string) => {
    setView({ type: "lesson", slug, trackSlug: trackSlug || "" });
  }, []);

  // Shared markdown components for lesson content
  const mdComponents: Record<string, any> = {
    h1: ({ children }: any) => <h1 className="font-learn-display text-3xl md:text-4xl text-white/90 mt-10 mb-4 first:mt-0">{children}</h1>,
    h2: ({ children }: any) => <h2 className="font-learn-display text-2xl md:text-[1.7rem] text-white/85 mt-10 mb-3 pb-2 border-b border-white/[0.06]">{children}</h2>,
    h3: ({ children }: any) => <h3 className="font-learn-body text-lg font-semibold text-white/80 mt-8 mb-2">{children}</h3>,
    p: ({ children }: any) => <p className="mb-4 leading-[1.8] text-white/65">{children}</p>,
    strong: ({ children }: any) => <strong className="text-white/90 font-semibold">{children}</strong>,
    em: ({ children }: any) => <em className="text-[#E8440A]/80 not-italic font-medium">{children}</em>,
    ul: ({ children }: any) => <ul className="mb-5 ml-1 space-y-1.5">{children}</ul>,
    ol: ({ children }: any) => <ol className="mb-5 ml-1 space-y-1.5 list-decimal list-inside">{children}</ol>,
    li: ({ children }: any) => <li className="flex items-start gap-2 text-white/60"><span className="text-[#E8440A]/60 mt-[0.35rem] text-xs shrink-0">▸</span><span>{children}</span></li>,
    code: ({ className, children, ...props }: any) => {
      const isBlock = className?.includes("language-");
      if (isBlock) return <code className="text-sm text-emerald-400/90 font-learn-mono" {...props}>{children}</code>;
      return <code className="px-1.5 py-0.5 rounded-md bg-white/[0.06] border border-white/[0.04] text-[#E8440A]/80 text-[13px] font-learn-mono" {...props}>{children}</code>;
    },
    pre: ({ children }: any) => <pre className="bg-black/50 rounded-2xl p-5 overflow-x-auto border border-white/[0.04] mb-5 mt-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">{children}</pre>,
    blockquote: ({ children }: any) => <blockquote className="border-l-2 border-[#E8440A]/30 pl-4 my-5 text-white/50 italic">{children}</blockquote>,
    hr: () => <hr className="border-white/[0.06] my-8" />,
    table: ({ children }: any) => <div className="overflow-x-auto my-5 rounded-xl border border-white/[0.06]"><table className="w-full text-sm">{children}</table></div>,
    thead: ({ children }: any) => <thead className="bg-white/[0.04] border-b border-white/[0.06]">{children}</thead>,
    th: ({ children }: any) => <th className="px-4 py-2.5 text-left font-learn-mono text-[10px] tracking-[0.15em] uppercase text-white/40">{children}</th>,
    td: ({ children }: any) => <td className="px-4 py-2.5 text-white/55 border-b border-white/[0.03]">{children}</td>,
    a: ({ href, children }: any) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#E8440A]/80 hover:text-[#E8440A] underline underline-offset-2 decoration-[#E8440A]/20 hover:decoration-[#E8440A]/50 transition-colors">{children}</a>,
  };

  // ==================== LESSON VIEW ====================
  if (view.type === "lesson" && selectedLesson) {
    return (
      <>
        <LessonView
          lesson={selectedLesson}
          view={view}
          themeVars={themeVars}
          mdComponents={mdComponents}
          onBack={() => setView(view.trackSlug ? { type: "track", slug: view.trackSlug } : { type: "dashboard" })}
          onOpenLesson={openLesson}
          onComplete={async (lessonId, timeSpent) => {
            await completeLesson({ lessonId, timeSpentMs: timeSpent, rating: 4 });
          }}
          setView={setView}
          onOrbContextChange={setOrbContext}
          orbControls={{
            orb,
            orbIsActive,
            showOrb,
            setShowOrb,
            orbKeepAlive,
            setOrbKeepAlive,
          }}
        />
      </>
    );
  }

  // Loading state for lesson
  if (view.type === "lesson" && !selectedLesson) {
    return (
      <div className="fixed inset-0 z-50 bg-[#0F0F0C] flex items-center justify-center">
        <div className="font-learn-mono text-[10px] tracking-[0.2em] text-white/30 uppercase">Loading lesson...</div>
      </div>
    );
  }

  // ==================== TRACK VIEW ====================
  if (view.type === "track") {
    const track = selectedTrack;

    if (!track) {
      return (
        <div className="min-h-screen bg-[var(--learn-warm-cream)] flex items-center justify-center">
          <div className="font-learn-mono text-[10px] tracking-[0.2em] text-[var(--learn-text-muted)] uppercase">Loading track...</div>
        </div>
      );
    }

    const trackIndex = tracks?.findIndex(t => t.slug === track.slug) ?? 0;
    const completedCount = track.lessons.filter((l: any) => l.progress?.status === "completed").length;

    return (
      <div className="min-h-screen transition-colors duration-500" style={{ ...themeVars, background: "var(--cl-bg)" }}>
        <ThemeToggle />
        {/* Back button */}
        <button
          onClick={() => setView({ type: "dashboard" })}
          className="fixed top-6 left-6 z-30 px-4 py-2 rounded-full backdrop-blur-sm border font-learn-mono text-[10px] tracking-[0.1em] uppercase transition-colors shadow-sm"
          style={{ background: isDark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.8)", borderColor: "var(--cl-border)", color: "var(--cl-text-secondary)" }}
        >
          ← All Tracks
        </button>

        <TrackHero
          name={track.name}
          slug={track.slug}
          description={track.description}
          icon={track.icon}
          order={track.order}
          index={trackIndex}
          lessonsCount={track.lessons.length}
          completedCount={completedCount}
        />

        {/* Lesson Stream */}
        <section className="relative z-10" style={{ background: "var(--cl-bg)" }}>
          <div className="container mx-auto max-w-5xl px-6 md:px-8 py-16 md:py-24">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="flex items-center justify-between mb-12"
            >
              <span className="font-learn-mono text-[9px] tracking-[0.25em] uppercase" style={{ color: "var(--cl-text-muted)" }}>
                Lessons
              </span>
              <span className="font-learn-mono text-[9px] tracking-[0.15em] uppercase" style={{ color: "var(--cl-text-muted)" }}>
                {track.lessons.length} total
              </span>
            </motion.div>

            <div style={{ borderColor: "var(--cl-border)" }} className="divide-y">
              {track.lessons.map((lesson: any, index: number) => {
                const isCompleted = lesson.progress?.status === "completed";
                const isInProgress = lesson.progress?.status === "in_progress";
                const diffStyle = DIFFICULTY_STYLES[lesson.difficulty] || DIFFICULTY_STYLES.beginner;

                return (
                  <motion.div
                    key={lesson._id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => openLesson(lesson.slug, track.slug)}
                    className="group flex items-center gap-6 md:gap-10 py-8 md:py-10 cursor-pointer"
                  >
                    <span className="font-learn-mono text-lg md:text-xl w-8 shrink-0 tabular-nums transition-colors duration-500 group-hover:text-[#E8440A]/60"
                      style={{ color: isCompleted ? "rgba(232,68,10,0.6)" : isDark ? "rgba(255,255,255,0.1)" : "rgba(30,39,45,0.1)" }}>
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors duration-500 group-hover:bg-[#E8440A]/[0.06]"
                      style={{ background: isCompleted ? "rgba(232,68,10,0.08)" : isDark ? "rgba(255,255,255,0.03)" : "rgba(30,39,45,0.03)" }}>
                      <BookOpen className="w-4 h-4 md:w-5 md:h-5 transition-colors duration-500 group-hover:text-[#E8440A]"
                        style={{ color: isCompleted ? "#E8440A" : "var(--cl-text-muted)" }} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1.5">
                        <span className={`font-learn-mono text-[8px] tracking-[0.1em] uppercase px-1.5 py-0.5 rounded border ${diffStyle.bg} ${diffStyle.text} ${diffStyle.border}`}>
                          {lesson.difficulty}
                        </span>
                        <span className="font-learn-mono text-[9px] tracking-[0.15em] uppercase" style={{ color: "var(--cl-text-muted)" }}>
                          {lesson.estimatedMinutes} min
                        </span>
                        {isCompleted && (
                          <span className="inline-flex items-center gap-1 font-learn-mono text-[8px] tracking-[0.15em] uppercase text-[#E8440A] bg-[#E8440A]/[0.06] px-2 py-0.5 rounded-full">
                            <Check className="w-2.5 h-2.5" />
                            Done
                          </span>
                        )}
                        {isInProgress && (
                          <span className="inline-flex items-center gap-1 font-learn-mono text-[8px] tracking-[0.15em] uppercase text-[#E8440A] bg-[#E8440A]/[0.06] px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#E8440A] animate-pulse" />
                            In Progress
                          </span>
                        )}
                      </div>
                      <h3 className="font-learn-display text-xl md:text-2xl tracking-[-0.01em] transition-transform duration-500 group-hover:translate-x-1"
                        style={{ color: "var(--cl-text)" }}>
                        {lesson.title}
                      </h3>
                      {lesson.subtitle && (
                        <p className="font-learn-body text-sm font-light mt-1 max-w-lg truncate" style={{ color: "var(--cl-text-secondary)" }}>
                          {lesson.subtitle}
                        </p>
                      )}
                    </div>

                    <div className="shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all duration-500 group-hover:border-[#E8440A] group-hover:bg-[#E8440A]"
                      style={{
                        background: isCompleted ? "#E8440A" : "transparent",
                        border: isCompleted ? "1px solid #E8440A" : `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(30,39,45,0.08)"}`,
                      }}>
                      {isCompleted ? (
                        <Check className="w-4 h-4 text-white" />
                      ) : (
                        <Play className="w-3.5 h-3.5 ml-0.5 group-hover:text-white transition-colors duration-500" style={{ color: "var(--cl-text-muted)" }} />
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ==================== DASHBOARD VIEW ====================
  return (
    <div className="min-h-screen transition-colors duration-500" style={{ ...themeVars, background: "var(--cl-bg)" }}>
      <ThemeToggle />
      {/* Back to Mission Control */}
      <button
        onClick={() => window.history.back()}
        className="fixed top-6 left-6 z-30 px-4 py-2 rounded-full backdrop-blur-sm border font-learn-mono text-[10px] tracking-[0.1em] uppercase transition-colors shadow-sm"
        style={{ background: isDark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.8)", borderColor: "var(--cl-border)", color: "var(--cl-text-secondary)" }}
      >
        ← Mission Control
      </button>

      <DashboardHero
        stats={stats || undefined}
        nextLabel={nextLesson ? `Resume: ${nextLesson.lesson.title}` : "Explore Tracks"}
        onResumeClick={() => {
          if (nextLesson) {
            openLesson(nextLesson.lesson.slug, nextLesson.lesson.trackSlug);
          }
        }}
        category={selectedCategory}
      />

      {/* Track Timeline */}
      <section className="relative" style={{ background: "var(--cl-bg)" }}>
        <div className="container mx-auto max-w-6xl px-6 md:px-8 py-16 md:py-24">
          {/* Tab Toggle */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex justify-center mb-12"
          >
            <div className="inline-flex p-1 rounded-full border" style={{ borderColor: "var(--cl-border)", background: isDark ? "rgba(255,255,255,0.02)" : "rgba(30,39,45,0.02)" }}>
              <button
                onClick={() => setSelectedCategory("technical")}
                className="relative px-6 py-2.5 rounded-full font-learn-mono text-[9px] tracking-[0.15em] uppercase transition-all duration-300"
                style={{
                  color: selectedCategory === "technical" ? "#E8440A" : "var(--cl-text-muted)",
                  background: selectedCategory === "technical" ? (isDark ? "rgba(232,68,10,0.08)" : "rgba(232,68,10,0.06)") : "transparent",
                }}
              >
                🧠 Technical
                {selectedCategory === "technical" && (
                  <motion.div
                    layoutId="tab-indicator"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-[#E8440A] rounded-full"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
              </button>
              <button
                onClick={() => setSelectedCategory("tutoring")}
                className="relative px-6 py-2.5 rounded-full font-learn-mono text-[9px] tracking-[0.15em] uppercase transition-all duration-300"
                style={{
                  color: selectedCategory === "tutoring" ? "#E8440A" : "var(--cl-text-muted)",
                  background: selectedCategory === "tutoring" ? (isDark ? "rgba(232,68,10,0.08)" : "rgba(232,68,10,0.06)") : "transparent",
                }}
              >
                📚 Tutoring Growth
                {selectedCategory === "tutoring" && (
                  <motion.div
                    layoutId="tab-indicator"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-[#E8440A] rounded-full"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
              </button>
              <button
                onClick={() => setSelectedCategory("health")}
                className="relative px-6 py-2.5 rounded-full font-learn-mono text-[9px] tracking-[0.15em] uppercase transition-all duration-300"
                style={{
                  color: selectedCategory === "health" ? "#E8440A" : "var(--cl-text-muted)",
                  background: selectedCategory === "health" ? (isDark ? "rgba(232,68,10,0.08)" : "rgba(232,68,10,0.06)") : "transparent",
                }}
              >
                💪 Health & Performance
                {selectedCategory === "health" && (
                  <motion.div
                    layoutId="tab-indicator"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-[#E8440A] rounded-full"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-16"
          >
            <span className="font-learn-mono text-[9px] tracking-[0.25em] uppercase" style={{ color: "var(--cl-text-muted)" }}>
              Learning Tracks
            </span>
            <span className="font-learn-mono text-[9px] tracking-[0.15em] uppercase" style={{ color: "var(--cl-text-muted)" }}>
              {tracks?.length || 0} tracks
            </span>
          </motion.div>

          {!tracks || tracks.length === 0 ? (
            <div className="text-center py-24">
              <BookOpen className="w-12 h-12 mx-auto mb-4" style={{ color: "var(--cl-text-muted)" }} />
              <h3 className="font-learn-display text-2xl mb-2" style={{ color: "var(--cl-text)" }}>Curriculum Loading...</h3>
              <p className="font-learn-body font-light" style={{ color: "var(--cl-text-secondary)" }}>
                Your learning tracks are being prepared. New content drops daily.
              </p>
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-1/2 top-0 bottom-0 w-px hidden md:block" style={{ background: "var(--cl-border)" }} />
              {tracks.map((track: any, index: number) => (
                <TrackCard
                  key={track._id}
                  track={track}
                  index={index}
                  isExpanded={expandedTrack === track.slug}
                  onToggle={() => setExpandedTrack(expandedTrack === track.slug ? null : track.slug)}
                  onOpenTrack={openTrack}
                  onOpenLesson={(slug) => openLesson(slug, track.slug)}
                  lessons={expandedTrack === track.slug ? expandedTrackData?.lessons : undefined}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

// ==================== LESSON VIEW (isolated component) ====================

interface OrbControls {
  orb: ReturnType<typeof useClassroomOrb>;
  orbIsActive: boolean;
  showOrb: boolean;
  setShowOrb: (v: boolean) => void;
  orbKeepAlive: boolean;
  setOrbKeepAlive: (v: boolean | ((prev: boolean) => boolean)) => void;
}

interface LessonViewProps {
  lesson: any;
  view: { type: "lesson"; slug: string; trackSlug: string };
  themeVars: React.CSSProperties;
  mdComponents: Record<string, any>;
  onBack: () => void;
  onOpenLesson: (slug: string, trackSlug?: string) => void;
  onComplete: (lessonId: any, timeSpent: number) => Promise<void>;
  setView: (v: View) => void;
  onOrbContextChange: (ctx: OrbContext) => void;
  orbControls: OrbControls;
}

function LessonView({ lesson, view, themeVars, mdComponents, onBack, onOpenLesson, onComplete, setView, onOrbContextChange, orbControls }: LessonViewProps) {
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [lessonStartTime] = useState(Date.now());

  const { orb, orbIsActive, showOrb, setShowOrb, orbKeepAlive, setOrbKeepAlive } = orbControls;

  // Reset block index when lesson changes
  useEffect(() => {
    setCurrentBlockIndex(0);
  }, [lesson._id]);

  // Build orb context and push it up to ClassroomInner
  const orbContext = useMemo<OrbContext>(() => {
    const blocks = lesson.blocks || [];
    const currentBlock = blocks[currentBlockIndex];

    const allBlocksSummary = blocks.map((b: any, i: number) => {
      const prefix = i === currentBlockIndex ? '>>> CURRENTLY VIEWING: ' : '';
      if (b.markdown) return `${prefix}[Block ${i + 1} - text] ${b.markdown.slice(0, 300)}`;
      if (b.question) return `${prefix}[Block ${i + 1} - quiz] Q: ${b.question} | Options: ${(b.options || []).join(", ")}`;
      if (b.code) return `${prefix}[Block ${i + 1} - code] (${b.language || ""}) ${b.code.slice(0, 200)}`;
      if (b.prompt) return `${prefix}[Block ${i + 1} - reflection] ${b.prompt.slice(0, 200)}`;
      return `${prefix}[Block ${i + 1} - ${b.type}]`;
    }).join('\n\n');

    let blockContent = "";
    if (currentBlock) {
      if (currentBlock.markdown) blockContent = currentBlock.markdown;
      else if (currentBlock.question) blockContent = `Question: ${currentBlock.question}\nOptions: ${(currentBlock.options || []).join(", ")}`;
      else if (currentBlock.code) blockContent = `Code (${currentBlock.language || ""}): ${currentBlock.code}`;
      else if (currentBlock.prompt) blockContent = currentBlock.prompt;
    } else {
      blockContent = (lesson.content || "").slice(0, 500);
    }

    const fullContent = `CURRENT SECTION:\n${blockContent}\n\nFULL LESSON OUTLINE:\n${allBlocksSummary}`.slice(0, 2000);

    return {
      lessonTitle: lesson.title,
      trackName: view.trackSlug,
      blockContent: fullContent,
      blockType: currentBlock?.type || "text",
      difficulty: lesson.difficulty || "beginner",
      blockIndex: currentBlockIndex,
      totalBlocks: blocks.length || 1,
    };
  }, [lesson, currentBlockIndex, view.trackSlug]);

  // Push context up to the parent-owned orb hook
  useEffect(() => {
    onOrbContextChange(orbContext);
  }, [orbContext, onOrbContextChange]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="fixed inset-0 z-50 bg-[#0F0F0C] text-white flex flex-col"
        style={themeVars}
      >
        <ThemeToggle />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#E8440A]/[0.03] rounded-full blur-[150px] pointer-events-none" />

        {/* Header */}
        <header className="relative z-10 flex items-center justify-between px-6 md:px-10 py-5">
          <div className="flex items-center gap-5">
            <button
              onClick={onBack}
              className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/[0.06] flex items-center justify-center hover:bg-white/[0.1] transition-colors duration-300"
            >
              <X className="w-4 h-4 text-white/60" />
            </button>
            <div>
              <span className="font-learn-mono text-[8px] tracking-[0.25em] text-white/30 uppercase block mb-0.5">Lesson</span>
              <h1 className="font-learn-body text-sm font-medium text-white/80">{lesson.title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {lesson.difficulty && (
              <div className="px-3.5 py-1 rounded-full border border-white/[0.08] bg-white/[0.03]">
                <span className="font-learn-mono text-[8px] tracking-[0.2em] text-white/40 uppercase">{lesson.difficulty}</span>
              </div>
            )}
            <div className="px-3.5 py-1 rounded-full border border-white/[0.08] bg-white/[0.03]">
              <span className="font-learn-mono text-[8px] tracking-[0.2em] text-white/40 uppercase">{lesson.estimatedMinutes} min</span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex items-center justify-center px-4 md:px-10 overflow-hidden">
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-5xl h-full max-h-[78vh] bg-[#1A1A1A] rounded-[28px] md:rounded-[36px] border border-white/[0.04] shadow-[0_16px_80px_rgba(0,0,0,0.5)] overflow-y-auto"
          >
            <div className="p-8 md:p-12">
              <h2 className="font-learn-display text-4xl md:text-5xl text-white/90 mb-3">{lesson.title}</h2>
              {lesson.subtitle && <p className="font-learn-body text-lg text-white/40 mb-8">{lesson.subtitle}</p>}

              <div className="font-learn-body text-white/70 leading-relaxed text-[15px]">
                {lesson.blocks && lesson.blocks.length > 0 ? (
                  <LessonBlocks blocks={lesson.blocks} markdownComponents={mdComponents} onBlockVisible={setCurrentBlockIndex} />
                ) : (
                  <div className="lesson-prose">
                    <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]} components={mdComponents}>
                      {lesson.content || ""}
                    </ReactMarkdown>
                  </div>
                )}
              </div>

              {lesson.codeExamples && lesson.codeExamples.length > 0 && (
                <div className="mt-10">
                  <h3 className="font-learn-mono text-[10px] tracking-[0.2em] text-white/30 uppercase mb-4">Code Examples</h3>
                  {lesson.codeExamples.map((example: any, i: number) => (
                    <div key={i} className="mb-4">
                      {example.description && <p className="text-sm text-white/40 mb-2">{example.description}</p>}
                      <pre className="bg-black/40 rounded-2xl p-5 overflow-x-auto border border-white/[0.04]">
                        <code className="text-sm text-emerald-400 font-learn-mono">{example.code}</code>
                      </pre>
                    </div>
                  ))}
                </div>
              )}

              {lesson.keyTakeaways && lesson.keyTakeaways.length > 0 && (
                <div className="mt-10 bg-[#E8440A]/[0.06] border border-[#E8440A]/10 rounded-2xl p-6">
                  <h3 className="font-learn-mono text-[10px] tracking-[0.2em] text-[#E8440A] uppercase mb-4">Key Takeaways</h3>
                  <ul className="space-y-2">
                    {lesson.keyTakeaways.map((t: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-white/60 text-sm">
                        <span className="text-[#E8440A] mt-0.5">•</span>{t}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {lesson.practicePrompt && (
                <div className="mt-8 bg-blue-500/[0.06] border border-blue-500/10 rounded-2xl p-6">
                  <h3 className="font-learn-mono text-[10px] tracking-[0.2em] text-blue-400 uppercase mb-2">Try It Yourself</h3>
                  <p className="text-white/60 text-sm">{lesson.practicePrompt}</p>
                </div>
              )}
            </div>
          </motion.div>
        </main>

        {/* Orb Button — always bottom-right */}
        {!(orbIsActive && !showOrb) && (
          <div className="fixed bottom-6 right-6 z-[60]">
            <OrbButton onClick={() => setShowOrb(true)} />
          </div>
        )}

        {/* Orb Pip */}
        <AnimatePresence>
          {orbIsActive && !showOrb && (
            <OrbPip state={orb.state} onClick={() => setShowOrb(true)} />
          )}
        </AnimatePresence>

        {/* Orb Overlay */}
        <Suspense fallback={null}>
          <OrbOverlay
            isOpen={showOrb}
            onClose={() => setShowOrb(false)}
            state={orb.state}
            startConversation={orb.startConversation}
            stopConversation={orb.stopConversation}
            sendTextMessage={orb.sendTextMessage}
            chatHistory={orb.chatHistory}
            inputLevel={orb.inputLevel}
            outputLevel={orb.outputLevel}
            error={orb.error}
            clearError={orb.clearError}
            keepAlive={orbKeepAlive}
            onToggleKeepAlive={() => setOrbKeepAlive((k: boolean) => !k)}
          />
        </Suspense>

        {/* Footer Controls */}
        <footer className="relative z-10 px-6 md:px-10 py-5 flex justify-center">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-2 p-1.5 rounded-full bg-[#1A1A1A] border border-white/[0.06]"
          >
            <button
              disabled={!lesson.prevLesson}
              onClick={() => lesson.prevLesson && onOpenLesson(lesson.prevLesson.slug, view.trackSlug)}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/[0.06] disabled:opacity-20 transition-colors duration-300"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            {lesson.progress?.status !== "completed" ? (
              <button
                onClick={async () => {
                  const timeSpent = Date.now() - lessonStartTime;
                  await onComplete(lesson._id, timeSpent);
                  if (lesson.nextLesson) {
                    onOpenLesson(lesson.nextLesson.slug, view.trackSlug);
                  } else {
                    setView(view.trackSlug ? { type: "track", slug: view.trackSlug } : { type: "dashboard" });
                  }
                }}
                className="px-8 py-2.5 bg-[#E8440A] rounded-full font-learn-mono text-[10px] tracking-[0.1em] uppercase font-medium hover:bg-[#ff5515] transition-colors duration-300 flex items-center gap-2"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                Complete
              </button>
            ) : (
              <div className="px-8 py-2.5 rounded-full font-learn-mono text-[10px] tracking-[0.1em] uppercase text-white/40 flex items-center gap-2">
                <Check className="w-3.5 h-3.5" />
                Completed
              </div>
            )}

            <button
              disabled={!lesson.nextLesson}
              onClick={() => lesson.nextLesson && onOpenLesson(lesson.nextLesson.slug, view.trackSlug)}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/[0.06] disabled:opacity-20 transition-colors duration-300"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </footer>
      </motion.div>
    </AnimatePresence>
  );
}