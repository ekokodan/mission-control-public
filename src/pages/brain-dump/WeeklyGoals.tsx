/**
 * WeeklyGoals.tsx — Dedicated Weekly Stretch Goals Page
 * Ported to Mission Control with Convex backend
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus, Check, Target } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import Layout from "../../components/Layout";
import { PlanNav } from "../../components/brain-dump/PlanNav";
import { getCurrentWeek, navigateWeek } from "../../types/braindump";
import type { QuarterGoal, WeekStretch } from "../../types/braindump";

const easing = [0.16, 1, 0.3, 1] as const;

function getISOWeekStart(year: number, week: number): Date {
  const jan4 = new Date(year, 0, 4);
  const dayOfWeek = jan4.getDay() || 7;
  const mondayOfWeek1 = new Date(jan4);
  mondayOfWeek1.setDate(jan4.getDate() - (dayOfWeek - 1));
  const startDate = new Date(mondayOfWeek1);
  startDate.setDate(mondayOfWeek1.getDate() + (week - 1) * 7);
  return startDate;
}

function formatWeek(weekStr: string): string {
  const [year, week] = weekStr.split("-W");
  const weekNum = parseInt(week, 10);
  const yearNum = parseInt(year, 10);

  const startDate = getISOWeekStart(yearNum, weekNum);
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 6);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return `Week ${weekNum} · ${formatDate(startDate)}–${formatDate(endDate)}, ${year}`;
}

function isWeekend(): boolean {
  const day = new Date().getDay();
  return day === 0 || day === 6;
}

export default function WeeklyGoals() {
  const [currentWeek, setCurrentWeek] = useState(getCurrentWeek());
  const [showNewStretch, setShowNewStretch] = useState(false);
  const [newStretchTitle, setNewStretchTitle] = useState("");
  const [selectedGoalId, setSelectedGoalId] = useState<string>("");
  const [expandedStretchId, setExpandedStretchId] = useState<string | null>(null);
  const [reflection, setReflection] = useState("");
  const [showReflection, setShowReflection] = useState(false);

  const stretches = useQuery(api.planning.getWeeklyStretches, { week: currentWeek }) || [];
  const goals = useQuery(api.planning.getQuarterlyGoals, { activeOnly: true }) || [];
  const createStretchMutation = useMutation(api.planning.createStretch);
  const updateStretchMutation = useMutation(api.planning.updateStretch);

  useEffect(() => {
    setShowReflection(isWeekend());
  }, []);

  const handleCreateStretch = async () => {
    if (!newStretchTitle.trim()) return;
    await createStretchMutation({
      title: newStretchTitle.trim(),
      week: currentWeek,
      goalId: selectedGoalId ? (selectedGoalId as any) : undefined,
    });
    setNewStretchTitle("");
    setSelectedGoalId("");
    setShowNewStretch(false);
  };

  const handleToggleStretch = async (stretch: WeekStretch) => {
    const nextStatus = stretch.status === "completed" ? "committed" : "completed";
    await updateStretchMutation({ id: stretch._id, status: nextStatus });
  };

  const handleNavigateWeek = (direction: "prev" | "next") => {
    setCurrentWeek(navigateWeek(currentWeek, direction));
  };

  const completedCount = stretches.filter((s) => s.status === "completed").length;
  const totalCount = stretches.length;

  return (
    <Layout>
      <div className="min-h-screen bg-bg">
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[700px] bg-blue/[0.02] rounded-full blur-[250px] pointer-events-none" />

        <div className="relative z-10 max-w-3xl mx-auto px-6 py-12">
          <PlanNav
            title="Weekly Stretch Goals"
            action={
              <button
                onClick={() => setShowNewStretch(!showNewStretch)}
                className="flex items-center gap-2 px-4 py-2 bg-surface-light hover:bg-white/[0.1] border border-border rounded-[12px] transition-all text-sm text-muted font-mono"
              >
                <Plus size={14} />
                <span>Add</span>
              </button>
            }
          />

          {/* Hero with week navigation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easing }}
            className="mb-10 text-center"
          >
            <div className="flex items-center justify-center gap-4 mb-6">
              <button
                onClick={() => handleNavigateWeek("prev")}
                className="p-2 hover:bg-surface-light rounded-[10px] transition-colors"
              >
                <ChevronLeft size={20} className="text-muted" />
              </button>

              <h1 className="text-3xl font-bold text-white/95 tracking-tight">{formatWeek(currentWeek)}</h1>

              <button
                onClick={() => handleNavigateWeek("next")}
                className="p-2 hover:bg-surface-light rounded-[10px] transition-colors"
              >
                <ChevronRight size={20} className="text-muted" />
              </button>
            </div>

            {/* Weekly score with progress ring */}
            <div className="flex items-center justify-center gap-6">
              <div className="relative w-24 h-24">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="48" cy="48" r="40" stroke="rgba(255,255,255,0.06)" strokeWidth="6" fill="none" />
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="url(#gradient-week)"
                    strokeWidth="6"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 40}`}
                    strokeDashoffset={`${2 * Math.PI * 40 * (1 - (totalCount > 0 ? completedCount / totalCount : 0))}`}
                    strokeLinecap="round"
                    className="transition-all duration-700"
                  />
                  <defs>
                    <linearGradient id="gradient-week" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#4f7df3" />
                      <stop offset="100%" stopColor="#a855f7" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-white/90">{completedCount}</span>
                  <span className="text-xs text-muted">of {totalCount}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* New stretch form */}
          <AnimatePresence>
            {showNewStretch && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-8 overflow-hidden"
              >
                <div className="p-6 bg-surface rounded-[24px] border border-border">
                  <input
                    type="text"
                    placeholder="New stretch goal for this week..."
                    value={newStretchTitle}
                    onChange={(e) => setNewStretchTitle(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleCreateStretch()}
                    className="w-full px-6 py-4 bg-bg border border-border rounded-[16px] text-white/90 placeholder-muted outline-none focus:border-blue/40 transition-all mb-4"
                    autoFocus
                  />

                  <select
                    value={selectedGoalId}
                    onChange={(e) => setSelectedGoalId(e.target.value)}
                    className="w-full px-6 py-4 bg-bg border border-border rounded-[16px] text-white/70 outline-none focus:border-blue/40 transition-all mb-4 font-mono"
                  >
                    <option value="">Link to goal (optional)...</option>
                    {goals.map((goal: QuarterGoal) => (
                      <option key={goal._id} value={goal._id}>
                        {goal.title}
                      </option>
                    ))}
                  </select>

                  <div className="flex gap-3">
                    <button
                      onClick={handleCreateStretch}
                      disabled={!newStretchTitle.trim()}
                      className="flex-1 px-6 py-3 bg-gradient-to-br from-blue to-purple text-white rounded-[16px] font-semibold hover:shadow-xl transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Create Stretch Goal
                    </button>
                    <button
                      onClick={() => setShowNewStretch(false)}
                      className="px-6 py-3 bg-surface-light hover:bg-white/[0.08] rounded-[16px] text-muted transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Stretch goals checklist */}
          <div className="space-y-3 mb-12">
            {stretches.length === 0 && !showNewStretch && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-24">
                <p className="text-muted mb-4">No stretch goals this week</p>
                <button
                  onClick={() => setShowNewStretch(true)}
                  className="px-6 py-3 bg-blue/10 hover:bg-blue/20 border border-blue/30 rounded-[16px] text-blue font-semibold transition-all"
                >
                  Add Your First Stretch Goal
                </button>
              </motion.div>
            )}

            {stretches.map((stretch, index) => {
              const parentGoal = goals.find((g: QuarterGoal) => g._id === stretch.goalId);
              const isDone = stretch.status === "completed";
              const isExpanded = expandedStretchId === stretch._id;

              return (
                <motion.div
                  key={stretch._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4, ease: easing, delay: index * 0.05 }}
                  className="bg-surface rounded-[24px] border border-border hover:border-white/[0.08] transition-all overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex items-start gap-5">
                      <button
                        onClick={() => handleToggleStretch(stretch)}
                        className="flex-shrink-0 w-7 h-7 mt-1 rounded-full border-2 flex items-center justify-center transition-all duration-300"
                        style={{
                          backgroundColor: isDone ? "#4f7df3" : "transparent",
                          borderColor: isDone ? "#4f7df3" : "rgba(255,255,255,0.2)",
                        }}
                      >
                        <AnimatePresence>
                          {isDone && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              exit={{ scale: 0 }}
                              transition={{ duration: 0.2, ease: easing }}
                            >
                              <Check size={16} className="text-white" strokeWidth={3} />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </button>

                      <div className="flex-1">
                        <p
                          className={`text-lg leading-relaxed transition-all duration-300 ${
                            isDone ? "text-muted line-through" : "text-white/90"
                          }`}
                        >
                          {stretch.title}
                        </p>

                        {parentGoal && (
                          <div className="mt-3">
                            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue/10 border border-blue/20 rounded-full">
                              <Target size={10} className="text-blue" />
                              <span className="text-[10px] font-mono text-blue uppercase tracking-wide">
                                {parentGoal.title}
                              </span>
                            </div>
                          </div>
                        )}

                        {stretch.linkedThoughts.length > 0 && (
                          <button
                            onClick={() => setExpandedStretchId(isExpanded ? null : stretch._id)}
                            className="mt-4 text-xs text-muted hover:text-white/60 transition-colors font-mono"
                          >
                            {stretch.linkedThoughts.length} connected{" "}
                            {stretch.linkedThoughts.length === 1 ? "thought" : "thoughts"}
                          </button>
                        )}

                        <AnimatePresence>
                          {isExpanded && stretch.linkedThoughts.length > 0 && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-4 pt-4 border-t border-border overflow-hidden"
                            >
                              <p className="text-[8px] tracking-[0.15em] uppercase opacity-40 font-mono text-muted mb-3">
                                Connected Ideas
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {stretch.linkedThoughts.map((thoughtId) => (
                                  <span
                                    key={thoughtId}
                                    className="px-3 py-1.5 bg-surface-light border border-border rounded-[8px] text-[11px] text-muted font-mono"
                                  >
                                    #{thoughtId.slice(-6)}
                                  </span>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* End of week review */}
          <AnimatePresence>
            {showReflection && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, ease: easing }}
                className="p-8 bg-gradient-to-br from-surface to-surface/80 rounded-[28px] border border-blue/20 shadow-[0_0_60px_rgba(79,125,243,0.1)]"
              >
                <h3 className="text-xl font-bold text-white/90 mb-3">How did this week go?</h3>
                <p className="text-sm text-muted mb-6">
                  Take a moment to reflect on your week. What went well? What could improve?
                </p>

                <textarea
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  placeholder="Your reflection..."
                  rows={4}
                  className="w-full px-6 py-4 bg-bg border border-border rounded-[16px] text-white/80 placeholder-muted outline-none focus:border-blue/40 transition-all resize-none"
                />

                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => setShowReflection(false)}
                    className="flex-1 px-6 py-3 bg-gradient-to-br from-blue to-purple text-white rounded-[16px] font-semibold hover:shadow-xl transition-all active:scale-95"
                  >
                    Save Reflection
                  </button>
                  <button
                    onClick={() => setShowReflection(false)}
                    className="px-6 py-3 bg-surface-light hover:bg-white/[0.08] rounded-[16px] text-muted transition-all"
                  >
                    Skip
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}
