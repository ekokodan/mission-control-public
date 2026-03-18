/**
 * Students.tsx — Full student roster for the TEACHING domain
 * Mission Control v2 — with enhanced Student Detail View
 */

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import Layout from "../components/Layout";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  ChevronDown,
  ChevronUp,
  BookOpen,
  MapPin,
  User,
  Mail,
  Save,
  Calendar,
  Clock,
  TrendingUp,
  BarChart2,
  X,
  ChevronRight,
  Star,
  Activity,
  Brain,
  FileText,
  ArrowLeft,
} from "lucide-react";
import { format } from "date-fns";

const easing = [0.16, 1, 0.3, 1] as const;

// ── Subject color config ──────────────────────────────────────────────────────
const SUBJECT_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  Math: {
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    dot: "bg-blue-400",
  },
  French: {
    bg: "bg-purple-500/10",
    text: "text-purple-400",
    dot: "bg-purple-400",
  },
  Python: {
    bg: "bg-green-500/10",
    text: "text-green-400",
    dot: "bg-green-400",
  },
  ACT: {
    bg: "bg-orange-500/10",
    text: "text-orange-400",
    dot: "bg-orange-400",
  },
  "Pre-Calculus": {
    bg: "bg-cyan-500/10",
    text: "text-cyan-400",
    dot: "bg-cyan-400",
  },
  "Advanced Functions": {
    bg: "bg-pink-500/10",
    text: "text-pink-400",
    dot: "bg-pink-400",
  },
  Calculus: {
    bg: "bg-indigo-500/10",
    text: "text-indigo-400",
    dot: "bg-indigo-400",
  },
  Physics: {
    bg: "bg-teal-500/10",
    text: "text-teal-400",
    dot: "bg-teal-400",
  },
  Chemistry: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    dot: "bg-emerald-400",
  },
};

function getSubjectStyle(subject: string) {
  return (
    SUBJECT_STYLES[subject] || {
      bg: "bg-white/5",
      text: "text-white/50",
      dot: "bg-white/30",
    }
  );
}

// ── Student color accent → border & bg ───────────────────────────────────────
const COLOR_ACCENT: Record<string, { border: string; glow: string; bg: string }> = {
  blue:   { border: "border-blue-500",   glow: "bg-blue-500/[0.025]",   bg: "bg-blue-500/10"   },
  purple: { border: "border-purple-500", glow: "bg-purple-500/[0.025]", bg: "bg-purple-500/10" },
  pink:   { border: "border-pink-500",   glow: "bg-pink-500/[0.025]",   bg: "bg-pink-500/10"   },
  green:  { border: "border-green-500",  glow: "bg-green-500/[0.025]",  bg: "bg-green-500/10"  },
  orange: { border: "border-orange-500", glow: "bg-orange-500/[0.025]", bg: "bg-orange-500/10" },
  cyan:   { border: "border-cyan-500",   glow: "bg-cyan-500/[0.025]",   bg: "bg-cyan-500/10"   },
  teal:   { border: "border-teal-500",   glow: "bg-teal-500/[0.025]",   bg: "bg-teal-500/10"   },
  indigo: { border: "border-indigo-500", glow: "bg-indigo-500/[0.025]", bg: "bg-indigo-500/10" },
  red:    { border: "border-red-500",    glow: "bg-red-500/[0.025]",    bg: "bg-red-500/10"    },
  yellow: { border: "border-yellow-500", glow: "bg-yellow-500/[0.025]", bg: "bg-yellow-500/10" },
};

function getAccent(color: string) {
  return COLOR_ACCENT[color] || COLOR_ACCENT["blue"];
}

// ── Skeleton ─────────────────────────────────────────────────────────────────
function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`bg-white/[0.04] rounded animate-pulse ${className}`} />;
}

// ── Score bar (CSS-based chart) ───────────────────────────────────────────────
function ScoreBar({ score, label }: { score: number; label: string }) {
  const pct = Math.round(Math.min(100, Math.max(0, score)));
  const color =
    pct >= 80 ? "bg-green-500" :
    pct >= 60 ? "bg-yellow-500" :
    pct >= 40 ? "bg-orange-500" :
    "bg-red-500";

  return (
    <div className="flex items-center gap-3 group">
      <span className="text-xs text-white/40 font-mono w-28 shrink-0 truncate">{label}</span>
      <div className="flex-1 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
      <span className="text-xs font-mono text-white/50 w-8 text-right shrink-0">{pct}</span>
    </div>
  );
}

// ── Sparkline SVG ─────────────────────────────────────────────────────────────
function Sparkline({ values, color = "#22d3ee" }: { values: number[]; color?: string }) {
  if (values.length < 2) return null;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const W = 120;
  const H = 36;
  const pad = 4;

  const points = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (W - pad * 2);
    const y = pad + (1 - (v - min) / range) * (H - pad * 2);
    return `${x},${y}`;
  });

  const polyline = points.join(" ");
  const lastPt = points[points.length - 1].split(",");

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} fill="none">
      <polyline
        points={polyline}
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.7}
      />
      <circle
        cx={parseFloat(lastPt[0])}
        cy={parseFloat(lastPt[1])}
        r="2.5"
        fill={color}
        opacity={0.9}
      />
    </svg>
  );
}

// ── Student type ──────────────────────────────────────────────────────────────
type Student = {
  _id: Id<"students">;
  name: string;
  subjects: string[];
  grade?: string;
  region?: string;
  parentName?: string;
  parentEmail?: string;
  notes?: string;
  color: string;
};

// ── Session Record type ───────────────────────────────────────────────────────
type SessionRecord = {
  _id: Id<"sessionRecords">;
  studentName: string;
  date: number;
  subject: string;
  topicsCovered: string[];
  evaluationScore?: number;
  engagementScore?: number;
  gapsIdentified?: Array<{ topic: string; type: string; severity: string }>;
  breakthroughs?: string[];
  duration?: number;
  createdAt: number;
};

// ── Skeleton card ─────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl p-5 animate-pulse">
      <div className="h-5 bg-white/10 rounded-lg w-2/3 mb-3" />
      <div className="flex gap-2 mb-3">
        <div className="h-6 bg-white/5 rounded-lg w-16" />
        <div className="h-6 bg-white/5 rounded-lg w-20" />
      </div>
      <div className="h-4 bg-white/5 rounded w-1/2" />
    </div>
  );
}

// ── Full Student Detail Panel ─────────────────────────────────────────────────
function StudentDetailPanel({
  student,
  onClose,
}: {
  student: Student;
  onClose: () => void;
}) {
  const [notes, setNotes] = useState(student.notes || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<"sessions" | "trends" | "notes">("sessions");

  const updateStudent = useMutation(api.students.update);
  const sessionRecords = useQuery(api.knowledgeGraph.listSessionRecords, {
    studentName: student.name,
    limit: 50,
  });

  const accent = getAccent(student.color);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateStudent({ id: student._id, notes });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  // Compute trend data from session records
  const evalScores = (sessionRecords ?? [])
    .filter((r) => r.evaluationScore !== undefined)
    .map((r) => ({ date: r.date, score: r.evaluationScore as number, subject: r.subject }))
    .sort((a, b) => a.date - b.date);

  const avgScore =
    evalScores.length > 0
      ? Math.round(evalScores.reduce((s, r) => s + r.score, 0) / evalScores.length)
      : null;

  // Per-subject averages for bar chart
  const subjectScores: Record<string, number[]> = {};
  for (const r of evalScores) {
    if (!subjectScores[r.subject]) subjectScores[r.subject] = [];
    subjectScores[r.subject].push(r.score);
  }
  const subjectAvgs = Object.entries(subjectScores).map(([subject, scores]) => ({
    subject,
    avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
  }));

  const sparklineValues = evalScores.map((r) => r.score);

  const tabs = [
    { id: "sessions", label: "Sessions", count: sessionRecords?.length },
    { id: "trends", label: "Trends" },
    { id: "notes", label: "Notes" },
  ] as const;

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.35, ease: easing }}
      className="fixed inset-y-0 right-0 z-30 w-full sm:w-[580px] lg:w-[640px] flex flex-col bg-[#0d0d0f] border-l border-white/[0.08] shadow-2xl overflow-hidden"
    >
      {/* Ambient glow */}
      <div className={`absolute top-0 right-0 w-[400px] h-[300px] ${accent.glow} rounded-full blur-[150px] pointer-events-none`} />

      {/* Header */}
      <div className="relative z-10 flex items-start gap-4 px-6 py-5 border-b border-white/[0.06]">
        <button
          onClick={onClose}
          className="mt-0.5 w-8 h-8 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center hover:bg-white/[0.08] transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4 text-white/50" />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-xl ${accent.bg} border border-white/[0.06] flex items-center justify-center shrink-0`}>
              <span className="text-lg font-bold text-white/80">
                {student.name[0]}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold text-white/95 tracking-tight truncate">{student.name}</h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                {student.grade && (
                  <span className="text-xs text-white/40">{student.grade}</span>
                )}
                {student.region && (
                  <span className="text-xs text-white/40 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {student.region}
                  </span>
                )}
                {student.parentName && (
                  <span className="text-xs text-white/40 flex items-center gap-1">
                    <User className="w-3 h-3" /> {student.parentName}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Subject badges */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {student.subjects.map((subject) => {
              const style = getSubjectStyle(subject);
              return (
                <span
                  key={subject}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-medium ${style.bg} ${style.text}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                  {subject}
                </span>
              );
            })}
          </div>
        </div>

        {/* Score badge */}
        {avgScore !== null && (
          <div className="shrink-0 flex flex-col items-center px-3 py-2 bg-white/[0.04] border border-white/[0.06] rounded-xl">
            <span className="text-[10px] text-white/30 font-mono uppercase tracking-wider">Avg</span>
            <span className={`text-2xl font-bold font-mono ${avgScore >= 80 ? "text-green-400" : avgScore >= 60 ? "text-yellow-400" : "text-red-400"}`}>
              {avgScore}
            </span>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="relative z-10 flex items-center gap-2 px-6 py-3 border-b border-white/[0.06]">
        <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.06] text-xs text-white/60 hover:text-white/80 rounded-xl transition-all">
          <Brain className="w-3.5 h-3.5" />
          Generate Prep
        </button>
        <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.06] text-xs text-white/60 hover:text-white/80 rounded-xl transition-all">
          <BookOpen className="w-3.5 h-3.5" />
          View Curriculum
        </button>
        {student.parentEmail && (
          <a
            href={`mailto:${student.parentEmail}`}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.06] text-xs text-white/60 hover:text-white/80 rounded-xl transition-all"
          >
            <Mail className="w-3.5 h-3.5" />
            Email Parent
          </a>
        )}
      </div>

      {/* Tabs */}
      <div className="relative z-10 flex items-center gap-1 px-6 py-3 border-b border-white/[0.06]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              activeTab === tab.id
                ? "bg-white/[0.08] text-white/90 border border-white/[0.1]"
                : "text-white/40 hover:text-white/60"
            }`}
          >
            {tab.label}
            {"count" in tab && tab.count !== undefined && tab.count > 0 && (
              <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${activeTab === tab.id ? "bg-white/10 text-white/60" : "bg-white/[0.04] text-white/30"}`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="relative z-10 flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === "sessions" && (
            <motion.div
              key="sessions"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="p-6"
            >
              {sessionRecords === undefined ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-14 w-full rounded-xl" />
                  ))}
                </div>
              ) : sessionRecords.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Activity className="w-10 h-10 text-white/20 mb-3" />
                  <p className="text-white/40 text-sm font-medium">No session records</p>
                  <p className="text-white/25 text-xs mt-1">Sessions will appear here after evaluations run</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {/* Table header */}
                  <div className="grid grid-cols-[1fr_100px_60px_1fr] gap-3 px-3 py-2 text-[10px] font-mono uppercase tracking-wider text-white/25">
                    <span>Date</span>
                    <span>Subject</span>
                    <span className="text-right">Score</span>
                    <span>Topics</span>
                  </div>
                  {sessionRecords.map((record) => (
                    <SessionRow key={record._id} record={record} />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "trends" && (
            <motion.div
              key="trends"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="p-6 space-y-6"
            >
              {evalScores.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <TrendingUp className="w-10 h-10 text-white/20 mb-3" />
                  <p className="text-white/40 text-sm font-medium">No evaluation scores yet</p>
                  <p className="text-white/25 text-xs mt-1">Scores will appear after sessions are evaluated</p>
                </div>
              ) : (
                <>
                  {/* Overall trend sparkline */}
                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-xs text-white/30 font-mono uppercase tracking-wider mb-1">Score Trend</p>
                        <p className="text-2xl font-bold text-white font-mono">{avgScore}</p>
                        <p className="text-xs text-white/40 mt-0.5">Average across {evalScores.length} sessions</p>
                      </div>
                      <Sparkline values={sparklineValues} />
                    </div>
                    <div className="flex items-center gap-4 text-xs text-white/30">
                      <span>Min: <span className="text-white/50 font-mono">{Math.min(...sparklineValues)}</span></span>
                      <span>Max: <span className="text-white/50 font-mono">{Math.max(...sparklineValues)}</span></span>
                      <span>Sessions: <span className="text-white/50 font-mono">{evalScores.length}</span></span>
                    </div>
                  </div>

                  {/* Per-subject bars */}
                  {subjectAvgs.length > 0 && (
                    <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5">
                      <p className="text-xs text-white/30 font-mono uppercase tracking-wider mb-4">By Subject</p>
                      <div className="space-y-3">
                        {subjectAvgs.map(({ subject, avg }) => (
                          <ScoreBar key={subject} score={avg} label={subject} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recent scores timeline */}
                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5">
                    <p className="text-xs text-white/30 font-mono uppercase tracking-wider mb-4">Score Timeline</p>
                    <div className="space-y-2">
                      {evalScores.slice().reverse().slice(0, 10).map((r, i) => (
                        <div key={i} className="flex items-center gap-3">
                          <span className="text-xs text-white/30 font-mono w-20 shrink-0">
                            {format(new Date(r.date), "MMM d")}
                          </span>
                          <span className="text-xs text-white/50 w-24 shrink-0 truncate">{r.subject}</span>
                          <div className="flex-1 h-1 bg-white/[0.05] rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${r.score >= 80 ? "bg-green-500" : r.score >= 60 ? "bg-yellow-500" : "bg-red-500"}`}
                              style={{ width: `${r.score}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono text-white/50 w-6 text-right shrink-0">{r.score}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {activeTab === "notes" && (
            <motion.div
              key="notes"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="p-6 space-y-4"
            >
              {/* Student info grid */}
              <div className="grid grid-cols-2 gap-4">
                {student.grade && (
                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
                    <p className="text-[10px] text-white/30 font-mono uppercase tracking-wider mb-1">Grade</p>
                    <p className="text-sm text-white/80">{student.grade}</p>
                  </div>
                )}
                {student.region && (
                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
                    <p className="text-[10px] text-white/30 font-mono uppercase tracking-wider mb-1">Region</p>
                    <p className="text-sm text-white/80 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-white/40" /> {student.region}
                    </p>
                  </div>
                )}
                {student.parentName && (
                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
                    <p className="text-[10px] text-white/30 font-mono uppercase tracking-wider mb-1">Parent</p>
                    <p className="text-sm text-white/80 flex items-center gap-1">
                      <User className="w-3 h-3 text-white/40" /> {student.parentName}
                    </p>
                  </div>
                )}
                {student.parentEmail && (
                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
                    <p className="text-[10px] text-white/30 font-mono uppercase tracking-wider mb-1">Email</p>
                    <a href={`mailto:${student.parentEmail}`} className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1 truncate transition-colors">
                      <Mail className="w-3 h-3 shrink-0" /> {student.parentEmail}
                    </a>
                  </div>
                )}
              </div>

              {/* Notes editor */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-white/30 font-mono uppercase tracking-wider">Notes</p>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all ${
                      saved
                        ? "bg-green-500/20 text-green-400"
                        : "bg-white/[0.06] text-white/60 hover:bg-white/[0.1] hover:text-white/80"
                    }`}
                  >
                    <Save className="w-3 h-3" />
                    {saving ? "Saving..." : saved ? "Saved!" : "Save"}
                  </button>
                </div>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add notes about this student..."
                  rows={8}
                  className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-4 py-3 text-sm text-white/70 placeholder-white/20 resize-none focus:outline-none focus:border-blue-500/50 focus:bg-white/[0.05] transition-all"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ── Session Row ───────────────────────────────────────────────────────────────
function SessionRow({ record }: { record: SessionRecord }) {
  const [expanded, setExpanded] = useState(false);
  const style = getSubjectStyle(record.subject);
  const scoreColor =
    record.evaluationScore === undefined ? "text-white/30" :
    record.evaluationScore >= 80 ? "text-green-400" :
    record.evaluationScore >= 60 ? "text-yellow-400" :
    "text-red-400";

  return (
    <div className="group">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full grid grid-cols-[1fr_100px_60px_1fr] gap-3 px-3 py-3 rounded-xl hover:bg-white/[0.04] transition-colors text-left items-center"
      >
        <span className="text-xs text-white/60 font-mono">
          {format(new Date(record.date), "MMM d, yyyy")}
        </span>
        <span className={`text-xs font-mono ${style.text}`}>{record.subject}</span>
        <span className={`text-xs font-mono font-bold text-right ${scoreColor}`}>
          {record.evaluationScore !== undefined ? record.evaluationScore : "—"}
        </span>
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs text-white/40 truncate">
            {record.topicsCovered.slice(0, 2).join(", ")}
            {record.topicsCovered.length > 2 && ` +${record.topicsCovered.length - 2}`}
          </span>
          {(record.gapsIdentified?.length || record.breakthroughs?.length) && (
            <ChevronRight className={`w-3 h-3 text-white/20 shrink-0 transition-transform ${expanded ? "rotate-90" : ""}`} />
          )}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mx-3 mb-2 p-4 bg-white/[0.02] border border-white/[0.05] rounded-xl space-y-3">
              {record.topicsCovered.length > 0 && (
                <div>
                  <p className="text-[10px] text-white/25 font-mono uppercase tracking-wider mb-1.5">Topics Covered</p>
                  <div className="flex flex-wrap gap-1.5">
                    {record.topicsCovered.map((t) => (
                      <span key={t} className="px-2 py-0.5 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs text-white/50">{t}</span>
                    ))}
                  </div>
                </div>
              )}
              {record.breakthroughs && record.breakthroughs.length > 0 && (
                <div>
                  <p className="text-[10px] text-green-400/60 font-mono uppercase tracking-wider mb-1.5">Breakthroughs</p>
                  <ul className="space-y-1">
                    {record.breakthroughs.map((b, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-xs text-white/50">
                        <Star className="w-3 h-3 text-green-400/60 shrink-0 mt-0.5" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {record.gapsIdentified && record.gapsIdentified.length > 0 && (
                <div>
                  <p className="text-[10px] text-orange-400/60 font-mono uppercase tracking-wider mb-1.5">Gaps Identified</p>
                  <ul className="space-y-1">
                    {record.gapsIdentified.map((g, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-xs text-white/50">
                        <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                          g.severity === "high" ? "bg-red-500" :
                          g.severity === "medium" ? "bg-orange-500" :
                          "bg-yellow-500"
                        }`} />
                        {g.topic} <span className="text-white/30">({g.type})</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {record.engagementScore !== undefined && (
                <div className="flex items-center gap-3 pt-1 border-t border-white/[0.04]">
                  <span className="text-[10px] text-white/25 font-mono uppercase tracking-wider">Engagement</span>
                  <ScoreBar score={record.engagementScore} label="" />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Student card ──────────────────────────────────────────────────────────────
function StudentCard({
  student,
  index,
  onSelect,
}: {
  student: Student;
  index: number;
  onSelect: () => void;
}) {
  const accent = getAccent(student.color);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.04, ease: easing }}
    >
      <div
        onClick={onSelect}
        className={`relative bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl p-5 cursor-pointer transition-all hover:bg-white/[0.05] hover:border-white/[0.1] hover:shadow-lg group`}
      >
        {/* Left accent bar */}
        <div
          className={`absolute left-0 top-4 bottom-4 w-0.5 rounded-full ${accent.border}`}
        />

        <div className="pl-3">
          {/* Name + arrow */}
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-lg font-semibold text-white/90 leading-tight">
              {student.name}
            </h3>
            <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/50 group-hover:translate-x-0.5 transition-all mt-0.5 shrink-0" />
          </div>

          {/* Subject pills */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {student.subjects.map((subject) => {
              const style = getSubjectStyle(subject);
              return (
                <span
                  key={subject}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-medium ${style.bg} ${style.text}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                  {subject}
                </span>
              );
            })}
          </div>

          {/* Grade + Region */}
          {(student.grade || student.region) && (
            <p className="text-sm text-white/40 mb-1.5 flex items-center gap-2">
              {student.grade && <span>{student.grade}</span>}
              {student.grade && student.region && (
                <span className="text-white/20">·</span>
              )}
              {student.region && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {student.region}
                </span>
              )}
            </p>
          )}

          {/* Parent name */}
          {student.parentName && (
            <p className="text-xs text-white/30 flex items-center gap-1">
              <User className="w-3 h-3" />
              {student.parentName}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function Students() {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const students = useQuery(api.students.list);
  const stats = useQuery(api.students.stats);

  const loading = students === undefined || stats === undefined;

  // Sorted subject entries for header pills
  const subjectEntries = stats?.bySubject
    ? Object.entries(stats.bySubject).sort((a, b) => b[1] - a[1])
    : [];

  return (
    <Layout>
      <div className="min-h-screen bg-[#0a0a0a]">
        {/* Ambient glow */}
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-blue-500/[0.025] rounded-full blur-[200px] pointer-events-none" />
        <div className="fixed top-1/3 right-0 w-[400px] h-[400px] bg-purple-500/[0.015] rounded-full blur-[200px] pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
          {/* ── Header ──────────────────────────────────────────────────────── */}
          <motion.header
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easing }}
            className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
          >
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <Users className="w-[18px] h-[18px] text-blue-400" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white/90 tracking-tight">
                  Students
                </h1>
                {!loading && (
                  <span className="px-3 py-1 bg-white/[0.06] border border-white/[0.08] rounded-xl text-sm font-mono text-white/60">
                    {stats?.total ?? 0}
                  </span>
                )}
              </div>
              <p className="text-white/40 text-sm font-mono tracking-wide">
                ThinkBridge student roster — click a student to view details
              </p>
            </div>

            {/* Subject breakdown pills */}
            {!loading && subjectEntries.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1, ease: easing }}
                className="flex flex-wrap gap-2"
              >
                {subjectEntries.map(([subject, count]) => {
                  const style = getSubjectStyle(subject);
                  return (
                    <span
                      key={subject}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-medium border ${style.bg} ${style.text} border-white/[0.06]`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                      {subject}
                      <span className="text-white/30 ml-0.5">{count}</span>
                    </span>
                  );
                })}
              </motion.div>
            )}
          </motion.header>

          {/* ── Student Grid ─────────────────────────────────────────────────── */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 9 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : students.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-32 text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6 text-white/20" />
              </div>
              <h3 className="text-lg font-semibold text-white/50 mb-2">
                No students yet
              </h3>
              <p className="text-white/30 text-sm">
                Students will appear here once added.
              </p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {students.map((student, index) => (
                <StudentCard
                  key={student._id}
                  student={student}
                  index={index}
                  onSelect={() => setSelectedStudent(student)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Student Detail Slide-in Panel ── */}
      <AnimatePresence>
        {selectedStudent && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setSelectedStudent(null)}
              className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm"
            />
            <StudentDetailPanel
              student={selectedStudent}
              onClose={() => setSelectedStudent(null)}
            />
          </>
        )}
      </AnimatePresence>
    </Layout>
  );
}
