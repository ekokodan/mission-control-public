/**
 * Sessions.tsx — Teaching session management view
 * Mission Control v2 — TEACHING domain
 */

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import Layout from "../components/Layout";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays,
  Clock,
  User,
  CheckCircle2,
  XCircle,
  Circle,
  AlertTriangle,
  BookOpen,
  FileText,
  Cpu,
  Package,
} from "lucide-react";

const easing = [0.16, 1, 0.3, 1] as const;

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS_STYLES: Record<
  string,
  { bg: string; text: string; border: string; label: string }
> = {
  scheduled: {
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    border: "border-blue-500/30",
    label: "Scheduled",
  },
  prep_needed: {
    bg: "bg-orange-500/10",
    text: "text-orange-400",
    border: "border-orange-500/30",
    label: "Prep Needed",
  },
  prep_ready: {
    bg: "bg-green-500/10",
    text: "text-green-400",
    border: "border-green-500/30",
    label: "Prep Ready",
  },
  in_progress: {
    bg: "bg-yellow-500/10",
    text: "text-yellow-400",
    border: "border-yellow-500/30",
    label: "In Progress",
  },
  completed: {
    bg: "bg-white/10",
    text: "text-white/50",
    border: "border-white/10",
    label: "Completed",
  },
  cancelled: {
    bg: "bg-red-500/10",
    text: "text-red-400",
    border: "border-red-500/30",
    label: "Cancelled",
  },
};

function getStatusStyle(status: string) {
  return (
    STATUS_STYLES[status] || {
      bg: "bg-white/5",
      text: "text-white/40",
      border: "border-white/10",
      label: status,
    }
  );
}

// ── Subject color ─────────────────────────────────────────────────────────────
const SUBJECT_COLORS: Record<string, string> = {
  Math: "text-blue-400",
  French: "text-purple-400",
  Python: "text-green-400",
  ACT: "text-orange-400",
  "Pre-Calculus": "text-cyan-400",
  "Advanced Functions": "text-pink-400",
  Calculus: "text-indigo-400",
  Physics: "text-teal-400",
  Chemistry: "text-emerald-400",
};

function getSubjectColor(subject: string) {
  return SUBJECT_COLORS[subject] || "text-white/50";
}

// ── Prep checklist item ───────────────────────────────────────────────────────
function PrepItem({
  done,
  label,
  icon,
}: {
  done: boolean;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <div
      className={`flex items-center gap-2 text-xs font-mono ${
        done ? "text-green-400" : "text-white/30"
      }`}
    >
      {done ? (
        <CheckCircle2 size={13} className="text-green-400 shrink-0" />
      ) : (
        <Circle size={13} className="text-white/20 shrink-0" />
      )}
      <span className="text-white/20 shrink-0">{icon}</span>
      {label}
    </div>
  );
}

// ── Status badge ──────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const s = getStatusStyle(status);
  return (
    <span
      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium ${s.bg} ${s.text} border ${s.border}`}
    >
      {s.label}
    </span>
  );
}

// ── Session card ──────────────────────────────────────────────────────────────
function SessionCard({
  session,
  index,
  compact = false,
}: {
  session: {
    _id: string;
    studentName: string;
    subject: string;
    scheduledAt: number;
    duration: number;
    status: string;
    prepStatus: {
      transcriptFound: boolean;
      promptGenerated: boolean;
      artifactsReady: boolean;
    };
    notes?: string;
  };
  index: number;
  compact?: boolean;
}) {
  const time = new Date(session.scheduledAt);
  const timeStr = time.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  const isNow =
    Date.now() >= session.scheduledAt &&
    Date.now() < session.scheduledAt + session.duration * 60_000;
  const allReady =
    session.prepStatus.transcriptFound &&
    session.prepStatus.promptGenerated &&
    session.prepStatus.artifactsReady;

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: easing }}
      className={`relative flex gap-4 p-4 bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl transition-all hover:bg-white/[0.05] ${
        isNow ? "border-yellow-500/30 bg-yellow-500/[0.04]" : ""
      }`}
    >
      {/* Live pulse */}
      {isNow && (
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
          <span className="text-xs text-yellow-400 font-mono">LIVE</span>
        </div>
      )}

      {/* Time column */}
      <div className="shrink-0 w-16 text-center pt-0.5">
        <p className="text-base font-bold text-white/80 font-mono leading-none">
          {timeStr}
        </p>
        <p className="text-xs text-white/30 font-mono mt-1 flex items-center gap-0.5 justify-center">
          <Clock size={10} />
          {session.duration}m
        </p>
      </div>

      {/* Divider */}
      <div className="w-px bg-white/[0.06] self-stretch shrink-0" />

      {/* Main content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <User size={13} className="text-white/30 shrink-0" />
              <h3 className="text-sm font-semibold text-white/90 truncate">
                {session.studentName}
              </h3>
            </div>
            <p
              className={`text-xs font-mono ${getSubjectColor(session.subject)}`}
            >
              {session.subject}
            </p>
          </div>
          <StatusBadge status={session.status} />
        </div>

        {/* Prep checklist — hidden in compact mode */}
        {!compact && (
          <div className="flex flex-col xs:flex-row flex-wrap gap-x-4 gap-y-1 mt-3 pt-3 border-t border-white/[0.04]">
            <PrepItem
              done={session.prepStatus.transcriptFound}
              label="Transcript found"
              icon={<FileText size={11} />}
            />
            <PrepItem
              done={session.prepStatus.promptGenerated}
              label="Prompt generated"
              icon={<Cpu size={11} />}
            />
            <PrepItem
              done={session.prepStatus.artifactsReady}
              label="Artifacts ready"
              icon={<Package size={11} />}
            />
          </div>
        )}

        {/* Notes snippet */}
        {session.notes && (
          <p className="mt-2 text-xs text-white/30 italic truncate">
            {session.notes}
          </p>
        )}
      </div>
    </motion.div>
  );
}

// ── Skeleton row ──────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <div className="flex gap-4 p-4 bg-white/[0.03] border border-white/[0.06] rounded-2xl animate-pulse">
      <div className="w-16 space-y-2">
        <div className="h-5 bg-white/10 rounded-lg" />
        <div className="h-3 bg-white/5 rounded w-10 mx-auto" />
      </div>
      <div className="w-px bg-white/[0.06]" />
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-white/10 rounded w-1/3" />
        <div className="h-3 bg-white/5 rounded w-1/4" />
        <div className="flex gap-4 mt-3 pt-3 border-t border-white/[0.04]">
          <div className="h-3 bg-white/5 rounded w-24" />
          <div className="h-3 bg-white/5 rounded w-28" />
          <div className="h-3 bg-white/5 rounded w-20" />
        </div>
      </div>
    </div>
  );
}

// ── Stats bar ─────────────────────────────────────────────────────────────────
function StatsBar({
  stats,
}: {
  stats:
    | {
        todayTotal: number;
        needingPrep: number;
        ready: number;
        completed: number;
        totalMinutes: number;
      }
    | undefined;
}) {
  if (!stats) return null;
  return (
    <div className="flex flex-wrap gap-3">
      <div className="px-4 py-2 bg-white/[0.03] border border-white/[0.06] rounded-xl">
        <p className="text-xs text-white/30 font-mono mb-0.5">Total Today</p>
        <p className="text-xl font-bold text-white/80">{stats.todayTotal}</p>
      </div>
      <div className="px-4 py-2 bg-orange-500/[0.05] border border-orange-500/20 rounded-xl">
        <p className="text-xs text-orange-400/70 font-mono mb-0.5">Need Prep</p>
        <p className="text-xl font-bold text-orange-400">{stats.needingPrep}</p>
      </div>
      <div className="px-4 py-2 bg-green-500/[0.05] border border-green-500/20 rounded-xl">
        <p className="text-xs text-green-400/70 font-mono mb-0.5">Ready</p>
        <p className="text-xl font-bold text-green-400">{stats.ready}</p>
      </div>
      <div className="px-4 py-2 bg-white/[0.03] border border-white/[0.06] rounded-xl">
        <p className="text-xs text-white/30 font-mono mb-0.5">Completed</p>
        <p className="text-xl font-bold text-white/60">{stats.completed}</p>
      </div>
      <div className="px-4 py-2 bg-purple-500/[0.05] border border-purple-500/20 rounded-xl">
        <p className="text-xs text-purple-400/70 font-mono mb-0.5">Minutes</p>
        <p className="text-xl font-bold text-purple-400">{stats.totalMinutes}</p>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function Sessions() {
  const todaySessions = useQuery(api.tutoringSessions.listToday);
  const recentSessions = useQuery(api.tutoringSessions.list);
  const stats = useQuery(api.tutoringSessions.stats);

  const loadingToday = todaySessions === undefined;
  const loadingRecent = recentSessions === undefined;

  const today = new Date();
  const todayLabel = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  // Past sessions = all sessions not in todaySessions (completed or past)
  const todayIds = new Set(todaySessions?.map((s) => s._id) ?? []);
  const pastSessions = recentSessions
    ?.filter((s) => !todayIds.has(s._id) && s.status === "completed")
    .slice(0, 10);

  return (
    <Layout>
      <div className="min-h-screen bg-[#0a0a0a]">
        {/* Ambient glows */}
        <div className="fixed top-0 left-1/4 w-[700px] h-[400px] bg-blue-500/[0.02] rounded-full blur-[200px] pointer-events-none" />
        <div className="fixed bottom-0 right-1/4 w-[500px] h-[300px] bg-purple-500/[0.015] rounded-full blur-[200px] pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
          {/* ── Header ──────────────────────────────────────────────────────── */}
          <motion.header
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easing }}
            className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
          >
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                  <CalendarDays size={18} className="text-purple-400" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white/90 tracking-tight">
                  Teaching Sessions
                </h1>
                {!loadingToday && (
                  <span className="px-3 py-1 bg-white/[0.06] border border-white/[0.08] rounded-xl text-sm font-mono text-white/60">
                    {todaySessions?.length ?? 0} today
                  </span>
                )}
              </div>
              <p className="text-white/40 text-sm font-mono tracking-wide">
                {todayLabel}
              </p>
            </div>

            {/* Stats bar */}
            <StatsBar stats={stats} />
          </motion.header>

          {/* ── Today's Timeline ─────────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: easing }}
          >
            <div className="flex items-center gap-2 mb-4">
              <CalendarDays size={15} className="text-blue-400" />
              <h2 className="text-xs font-mono uppercase tracking-widest text-white/40">
                Today's Schedule
              </h2>
            </div>

            {loadingToday ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <SkeletonRow key={i} />
                ))}
              </div>
            ) : todaySessions.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 text-center bg-white/[0.02] border border-white/[0.04] rounded-2xl"
              >
                <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4">
                  <BookOpen size={22} className="text-white/20" />
                </div>
                <h3 className="text-base font-semibold text-white/40 mb-1">
                  No sessions today
                </h3>
                <p className="text-sm text-white/25">
                  Sessions scheduled for today will appear here.
                </p>
              </motion.div>
            ) : (
              <div className="relative">
                {/* Timeline spine */}
                <div className="absolute left-[4.5rem] top-6 bottom-6 w-px bg-white/[0.04]" />
                <div className="space-y-3">
                  {todaySessions.map((session, idx) => (
                    <SessionCard
                      key={session._id}
                      session={session}
                      index={idx}
                    />
                  ))}
                </div>
              </div>
            )}
          </motion.section>

          {/* ── Past Sessions ──────────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: easing }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Clock size={15} className="text-white/30" />
              <h2 className="text-xs font-mono uppercase tracking-widest text-white/40">
                Recent Completed Sessions
              </h2>
            </div>

            {loadingRecent ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <SkeletonRow key={i} />
                ))}
              </div>
            ) : !pastSessions || pastSessions.length === 0 ? (
              <div className="text-center py-12 text-white/25 text-sm font-mono">
                No completed sessions yet.
              </div>
            ) : (
              <div className="space-y-2">
                {pastSessions.map((session, idx) => (
                  <SessionCard
                    key={session._id}
                    session={session}
                    index={idx}
                    compact
                  />
                ))}
              </div>
            )}
          </motion.section>
        </div>
      </div>
    </Layout>
  );
}
