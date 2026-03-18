/**
 * BrainDump.tsx — Zen Minimalist Brain Dump Interface
 * Ported to Mission Control with Convex backend
 */

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Repeat, Filter, Target, BarChart3, Plus, Send, ArrowRight, CheckCircle2 } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import Layout from "../components/Layout";
import { DailyTriageView } from "../components/brain-dump/DailyTriage";
import { ThoughtCard } from "../components/brain-dump/ThoughtCard";
import { ThoughtDetailModal } from "../components/brain-dump/ThoughtDetailModal";
import { HorizonBar } from "../components/brain-dump/HorizonBar";
import { PlanNavigationHub } from "../components/brain-dump/PlanNavigationHub";
import { InsightsModal } from "../components/brain-dump/InsightsModal";
import type { ProcessedThought, TriageState } from "../types/braindump";

type Mode = "triage" | "stream" | "plan";
type StreamFilter = "all" | "active" | "scheduled" | "someday" | "incubating" | "archive";

const FILTER_OPTIONS: { id: StreamFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "scheduled", label: "Scheduled" },
  { id: "someday", label: "Someday" },
  { id: "incubating", label: "Incubating" },
  { id: "archive", label: "Archive" },
];

const easing = [0.16, 1, 0.3, 1] as const;

export default function BrainDump() {
  const [mode, setMode] = useState<Mode>("triage");
  const [searchQuery, setSearchQuery] = useState("");
  const [streamFilter, setStreamFilter] = useState<StreamFilter>("all");
  const [detailThought, setDetailThought] = useState<ProcessedThought | null>(null);
  const [showInsights, setShowInsights] = useState(false);
  const [captureText, setCaptureText] = useState("");
  const [showCapture, setShowCapture] = useState(false);

  // Convex queries
  const allThoughts = useQuery(api.braindump.list, {}) || [];
  const inboxItems = useQuery(api.braindump.getInbox, {}) || [];
  const updateTriageMutation = useMutation(api.braindump.updateTriage);
  const createThoughtMutation = useMutation(api.braindump.create);

  // Promotion mutations
  const createTaskMutation = useMutation(api.tasks.create);
  const createContentMutation = useMutation(api.contentIdeas.create);
  const promoteThoughtMutation = useMutation(api.braindump.promote);
  const [promotingId, setPromotingId] = useState<string | null>(null);

  // Handle quick capture
  const handleCapture = async () => {
    if (!captureText.trim()) return;
    await createThoughtMutation({
      rawText: captureText.trim(),
      domains: [],
      tags: [],
    });
    setCaptureText("");
    setShowCapture(false);
  };

  const loading = allThoughts === undefined;

  // Mode is always what the user selected — no auto-override
  const effectiveMode = mode;

  // Handle triage decision
  const handleTriage = async (id: string, state: TriageState, options?: { scheduledDate?: string }) => {
    await updateTriageMutation({
      id: id as any,
      triageState: state,
      ...(options?.scheduledDate && { scheduledDate: options.scheduledDate }),
    });
  };

  // Handle thought promotion
  const handlePromoteToTask = async (thought: any) => {
    if (promotingId === thought._id) return;
    if (thought.promotedToTaskId) return; // Already promoted
    setPromotingId(thought._id);
    try {
      const text = thought.processedSummary || thought.rawText;
      const taskId = await createTaskMutation({
        title: text.slice(0, 120),
        description: text.length > 120 ? text : undefined,
      });
      await promoteThoughtMutation({ id: thought._id, promotedToTaskId: taskId });
    } finally {
      setPromotingId(null);
    }
  };

  const handlePromoteToContent = async (thought: any) => {
    if (promotingId === thought._id) return;
    if (thought.promotedToContentId) return; // Already promoted
    setPromotingId(thought._id);
    try {
      const text = thought.processedSummary || thought.rawText;
      const contentId = await createContentMutation({
        title: text.slice(0, 160),
        category: "other",
        status: "idea",
      });
      await promoteThoughtMutation({ id: thought._id, promotedToContentId: contentId });
    } finally {
      setPromotingId(null);
    }
  };

  // Stream mode filtering
  const streamThoughts = useMemo(() => {
    let filtered = [...allThoughts];

    // Apply filter
    switch (streamFilter) {
      case "active":
        filtered = filtered.filter((t) => t.triageState === "act-now" || t.triageState === "scheduled");
        break;
      case "scheduled":
        filtered = filtered.filter((t) => t.triageState === "scheduled");
        break;
      case "someday":
        filtered = filtered.filter((t) => t.triageState === "someday");
        break;
      case "incubating":
        filtered = filtered.filter((t) => t.triageState === "incubate");
        break;
      case "archive":
        filtered = filtered.filter((t) => t.triageState === "killed");
        break;
    }

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          (t.processedSummary || t.rawText).toLowerCase().includes(query) ||
          t.tags.some((tag) => tag.toLowerCase().includes(query)) ||
          t.domains.some((domain) => domain.toLowerCase().includes(query))
      );
    }

    return filtered;
  }, [allThoughts, streamFilter, searchQuery]);

  const inboxCount = inboxItems.length;

  return (
    <Layout>
      <div className="min-h-screen bg-bg overflow-hidden">
        {/* Ambient glow */}
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-blue/[0.02] rounded-full blur-[200px] pointer-events-none" />

        <div className="relative z-10">
          {/* Top Bar */}
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: easing }}
            className="border-b border-border bg-bg/80 backdrop-blur-xl sticky top-0 z-30"
          >
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-3 sm:gap-6">
              {/* Left: Title */}
              <h1 className="text-xl sm:text-2xl font-bold text-white/90 tracking-tight shrink-0">BrainDump</h1>

              {/* Center: Search (only in Stream mode, hidden on small mobile) */}
              {effectiveMode === "stream" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3, ease: easing }}
                  className="hidden sm:block flex-1 max-w-md relative"
                >
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted/50" size={18} />
                  <input
                    type="text"
                    placeholder="Search thoughts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-2.5 bg-surface border border-border rounded-[16px] focus:border-blue/30 outline-none text-white/70 placeholder-muted/50 transition-all text-sm"
                  />
                </motion.div>
              )}

              {/* Right: Controls */}
              <div className="flex items-center gap-3">
                {/* Mode toggle */}
                <div className="flex items-center gap-1 p-1 bg-surface-light rounded-[12px] border border-border">
                  <button
                    onClick={() => setMode("triage")}
                    className={`p-2 rounded-[8px] transition-all ${
                      effectiveMode === "triage" ? "bg-white/[0.1] text-white/80" : "text-muted hover:text-white/60"
                    }`}
                    title="Triage"
                  >
                    <Repeat size={16} />
                  </button>
                  <button
                    onClick={() => setMode("stream")}
                    className={`p-2 rounded-[8px] transition-all ${
                      effectiveMode === "stream" ? "bg-white/[0.1] text-white/80" : "text-muted hover:text-white/60"
                    }`}
                    title="Stream"
                  >
                    <Filter size={16} />
                  </button>
                  <button
                    onClick={() => setMode("plan")}
                    className={`p-2 rounded-[8px] transition-all ${
                      effectiveMode === "plan" ? "bg-white/[0.1] text-blue" : "text-muted hover:text-white/60"
                    }`}
                    title="Plan"
                  >
                    <Target size={16} />
                  </button>
                </div>

                {/* Insights button */}
                <button
                  onClick={() => setShowInsights(true)}
                  className="p-2 hover:bg-surface-light rounded-[8px] transition-colors text-muted hover:text-white/60"
                  title="Insights"
                >
                  <BarChart3 size={16} />
                </button>

                {/* Capture button */}
                <button
                  onClick={() => setShowCapture(!showCapture)}
                  className="p-2 hover:bg-surface-light rounded-[8px] transition-colors text-muted hover:text-white/60"
                  title="Capture thought"
                >
                  <Plus size={16} />
                </button>

                {/* Inbox count badge */}
                {inboxCount > 0 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="px-3 py-1.5 bg-blue/10 border border-blue/20 rounded-full"
                  >
                    <span className="text-xs font-mono font-semibold text-blue">{inboxCount}</span>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Quick capture input */}
            <AnimatePresence>
              {showCapture && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: easing }}
                  className="border-t border-border overflow-hidden"
                >
                  <div className="max-w-3xl mx-auto px-6 py-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        placeholder="Capture a thought..."
                        value={captureText}
                        onChange={(e) => setCaptureText(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleCapture()}
                        className="flex-1 px-4 py-3 bg-surface border border-border rounded-[16px] focus:border-blue/30 outline-none text-white/80 placeholder-muted/50 transition-all"
                        autoFocus
                      />
                      <button
                        onClick={handleCapture}
                        disabled={!captureText.trim()}
                        className="p-3 bg-gradient-to-br from-blue to-purple rounded-[12px] text-white transition-all hover:shadow-lg active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Send size={18} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.header>

          {/* Horizon Bar */}
          <HorizonBar />

          {/* Main Content */}
          <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-24"
                >
                  <div className="w-12 h-12 border-2 border-border border-t-blue rounded-full animate-spin mx-auto" />
                  <p className="text-muted text-sm mt-4 font-mono tracking-wider">Loading thoughts...</p>
                </motion.div>
              ) : effectiveMode === "triage" ? (
                <motion.div
                  key="triage"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4, ease: easing }}
                >
                  <DailyTriageView inboxItems={inboxItems as ProcessedThought[]} onTriage={handleTriage} />
                </motion.div>
              ) : effectiveMode === "stream" ? (
                <motion.div
                  key="stream"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4, ease: easing }}
                  className="space-y-6"
                >
                  {/* Filter dropdown */}
                  <div className="flex items-center gap-3">
                    <Filter size={16} className="text-muted" />
                    <select
                      value={streamFilter}
                      onChange={(e) => setStreamFilter(e.target.value as StreamFilter)}
                      className="px-4 py-2 bg-surface border border-border rounded-[12px] text-white/70 text-sm outline-none focus:border-blue/30 transition-all font-mono"
                    >
                      {FILTER_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <span className="text-muted text-xs font-mono">
                      {streamThoughts.length} {streamThoughts.length === 1 ? "thought" : "thoughts"}
                    </span>
                  </div>

                  {/* Thought cards */}
                  {streamThoughts.length === 0 ? (
                    <div className="text-center py-24">
                      <p className="text-muted font-mono text-sm tracking-wider">No thoughts here yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <AnimatePresence mode="popLayout">
                        {streamThoughts.map((thought) => (
                          <div key={thought._id} className="relative">
                            <ThoughtCard
                              thought={thought as ProcessedThought}
                              onClick={() => setDetailThought(thought as ProcessedThought)}
                            />
                            {/* Promotion action row */}
                            <div className="flex items-center gap-2 mt-1.5 px-2">
                              {thought.promotedToTaskId ? (
                                <span className="flex items-center gap-1 text-[10px] text-green/70 font-mono">
                                  <CheckCircle2 size={10} />
                                  Task created
                                </span>
                              ) : (
                                <button
                                  onClick={() => handlePromoteToTask(thought)}
                                  disabled={promotingId === thought._id}
                                  className="flex items-center gap-1 text-[10px] text-muted hover:text-blue/80 font-mono uppercase tracking-wider transition-colors disabled:opacity-40"
                                >
                                  <ArrowRight size={10} />
                                  Task
                                </button>
                              )}
                              <span className="text-white/10">·</span>
                              {thought.promotedToContentId ? (
                                <span className="flex items-center gap-1 text-[10px] text-purple/70 font-mono">
                                  <CheckCircle2 size={10} />
                                  Content added
                                </span>
                              ) : (
                                <button
                                  onClick={() => handlePromoteToContent(thought)}
                                  disabled={promotingId === thought._id}
                                  className="flex items-center gap-1 text-[10px] text-muted hover:text-purple/80 font-mono uppercase tracking-wider transition-colors disabled:opacity-40"
                                >
                                  <ArrowRight size={10} />
                                  Content
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="plan"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4, ease: easing }}
                >
                  <PlanNavigationHub />
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>

        {/* Thought Detail Modal */}
        {detailThought && (
          <ThoughtDetailModal
            thought={detailThought}
            onClose={() => setDetailThought(null)}
            onTriage={handleTriage}
          />
        )}

        {/* Insights Modal */}
        <InsightsModal
          isOpen={showInsights}
          onClose={() => setShowInsights(false)}
          thoughts={allThoughts as ProcessedThought[]}
        />
      </div>
    </Layout>
  );
}
