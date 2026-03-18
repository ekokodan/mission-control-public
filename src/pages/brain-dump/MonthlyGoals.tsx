/**
 * MonthlyGoals.tsx — Dedicated Monthly Milestones Page
 * Ported to Mission Control with Convex backend
 */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus, Circle, Clock, CheckCircle2, Target } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import Layout from "../../components/Layout";
import { PlanNav } from "../../components/brain-dump/PlanNav";
import { getCurrentMonth, formatMonth } from "../../types/braindump";
import type { QuarterGoal, MonthMilestone } from "../../types/braindump";

const easing = [0.16, 1, 0.3, 1] as const;

const STATUS_ICONS = {
  todo: Circle,
  "in-progress": Clock,
  done: CheckCircle2,
  dropped: Circle,
};

const STATUS_COLORS = {
  todo: "text-muted",
  "in-progress": "text-amber-500",
  done: "text-emerald-500",
  dropped: "text-red-500",
};

function navigateMonth(currentMonth: string, direction: "prev" | "next"): string {
  const [year, month] = currentMonth.split("-");
  const date = new Date(parseInt(year), parseInt(month) - 1);

  if (direction === "next") {
    date.setMonth(date.getMonth() + 1);
  } else {
    date.setMonth(date.getMonth() - 1);
  }

  const newYear = date.getFullYear();
  const newMonth = String(date.getMonth() + 1).padStart(2, "0");
  return `${newYear}-${newMonth}`;
}

export default function MonthlyGoals() {
  const [currentMonth, setCurrentMonth] = useState(getCurrentMonth());
  const [showNewMilestone, setShowNewMilestone] = useState(false);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState("");
  const [selectedGoalId, setSelectedGoalId] = useState<string>("");
  const [expandedMilestoneId, setExpandedMilestoneId] = useState<string | null>(null);

  const milestones = useQuery(api.planning.getMonthlyMilestones, { month: currentMonth }) || [];
  const goals = useQuery(api.planning.getQuarterlyGoals, { activeOnly: true }) || [];
  const createMilestoneMutation = useMutation(api.planning.createMilestone);
  const updateMilestoneMutation = useMutation(api.planning.updateMilestone);

  const handleCreateMilestone = async () => {
    if (!newMilestoneTitle.trim() || !selectedGoalId) return;
    await createMilestoneMutation({
      goalId: selectedGoalId as any,
      title: newMilestoneTitle.trim(),
      month: currentMonth,
    });
    setNewMilestoneTitle("");
    setSelectedGoalId("");
    setShowNewMilestone(false);
  };

  const handleToggleMilestone = async (milestone: MonthMilestone) => {
    const nextStatus = milestone.status === "done" ? "todo" : milestone.status === "todo" ? "in-progress" : "done";
    await updateMilestoneMutation({ id: milestone._id, status: nextStatus as any });
  };

  const completedCount = milestones.filter((m) => m.status === "done").length;
  const completionRate = milestones.length > 0 ? Math.round((completedCount / milestones.length) * 100) : 0;
  const parentGoalsServed = new Set(milestones.map((m) => m.goalId)).size;

  return (
    <Layout>
      <div className="min-h-screen bg-bg">
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[700px] bg-blue/[0.025] rounded-full blur-[250px] pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto px-6 py-12">
          <PlanNav
            title="Monthly Milestones"
            action={
              <button
                onClick={() => setShowNewMilestone(!showNewMilestone)}
                className="flex items-center gap-2 px-4 py-2 bg-surface-light hover:bg-white/[0.1] border border-border rounded-[12px] transition-all text-sm text-muted font-mono"
              >
                <Plus size={14} />
                <span>Add</span>
              </button>
            }
          />

          {/* Hero with month navigation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easing }}
            className="mb-10 text-center"
          >
            <div className="flex items-center justify-center gap-4 mb-4">
              <button
                onClick={() => setCurrentMonth(navigateMonth(currentMonth, "prev"))}
                className="p-2 hover:bg-surface-light rounded-[10px] transition-colors"
              >
                <ChevronLeft size={20} className="text-muted" />
              </button>

              <h1 className="text-5xl font-bold text-white/95 tracking-tight">{formatMonth(currentMonth)}</h1>

              <button
                onClick={() => setCurrentMonth(navigateMonth(currentMonth, "next"))}
                className="p-2 hover:bg-surface-light rounded-[10px] transition-colors"
              >
                <ChevronRight size={20} className="text-muted" />
              </button>
            </div>
          </motion.div>

          {/* Month overview card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easing, delay: 0.1 }}
            className="mb-10 p-6 bg-surface rounded-[24px] border border-border"
          >
            <div className="grid grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-[8px] tracking-[0.15em] uppercase opacity-40 font-mono text-muted mb-2">
                  Total Milestones
                </p>
                <p className="text-3xl font-bold text-white/90">{milestones.length}</p>
              </div>
              <div className="text-center">
                <p className="text-[8px] tracking-[0.15em] uppercase opacity-40 font-mono text-muted mb-2">
                  Completion Rate
                </p>
                <p className="text-3xl font-bold text-blue">{completionRate}%</p>
              </div>
              <div className="text-center">
                <p className="text-[8px] tracking-[0.15em] uppercase opacity-40 font-mono text-muted mb-2">
                  Goals Served
                </p>
                <p className="text-3xl font-bold text-white/90">{parentGoalsServed}</p>
              </div>
            </div>
          </motion.div>

          {/* New milestone form */}
          <AnimatePresence>
            {showNewMilestone && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-8 overflow-hidden"
              >
                <div className="p-6 bg-surface rounded-[24px] border border-border">
                  <input
                    type="text"
                    placeholder="New milestone title..."
                    value={newMilestoneTitle}
                    onChange={(e) => setNewMilestoneTitle(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleCreateMilestone()}
                    className="w-full px-6 py-4 bg-bg border border-border rounded-[16px] text-white/90 placeholder-muted outline-none focus:border-blue/40 transition-all mb-4"
                    autoFocus
                  />

                  <select
                    value={selectedGoalId}
                    onChange={(e) => setSelectedGoalId(e.target.value)}
                    className="w-full px-6 py-4 bg-bg border border-border rounded-[16px] text-white/70 outline-none focus:border-blue/40 transition-all mb-4 font-mono"
                  >
                    <option value="">Select parent goal...</option>
                    {goals.map((goal: QuarterGoal) => (
                      <option key={goal._id} value={goal._id}>
                        {goal.title}
                      </option>
                    ))}
                  </select>

                  <div className="flex gap-3">
                    <button
                      onClick={handleCreateMilestone}
                      disabled={!newMilestoneTitle.trim() || !selectedGoalId}
                      className="flex-1 px-6 py-3 bg-gradient-to-br from-blue to-purple text-white rounded-[16px] font-semibold hover:shadow-xl transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Create Milestone
                    </button>
                    <button
                      onClick={() => setShowNewMilestone(false)}
                      className="px-6 py-3 bg-surface-light hover:bg-white/[0.08] rounded-[16px] text-muted transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Timeline view */}
          <div className="relative">
            {milestones.length > 1 && (
              <div className="absolute left-[30px] top-8 bottom-8 w-[2px] bg-gradient-to-b from-border via-border/50 to-transparent" />
            )}

            <div className="space-y-4">
              {milestones.length === 0 && !showNewMilestone && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center py-24"
                >
                  <p className="text-muted mb-4">No milestones this month</p>
                  <button
                    onClick={() => setShowNewMilestone(true)}
                    className="px-6 py-3 bg-blue/10 hover:bg-blue/20 border border-blue/30 rounded-[16px] text-blue font-semibold transition-all"
                  >
                    Add Your First Milestone
                  </button>
                </motion.div>
              )}

              {milestones.map((milestone, index) => {
                const parentGoal = goals.find((g: QuarterGoal) => g._id === milestone.goalId);
                const StatusIcon = STATUS_ICONS[milestone.status];
                const statusColor = STATUS_COLORS[milestone.status];
                const isExpanded = expandedMilestoneId === milestone._id;

                return (
                  <motion.div
                    key={milestone._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, ease: easing, delay: index * 0.06 }}
                    className="relative pl-16"
                  >
                    <button
                      onClick={() => handleToggleMilestone(milestone)}
                      className="absolute left-[22px] top-6 z-10"
                    >
                      <StatusIcon size={18} className={`${statusColor} transition-colors`} />
                    </button>

                    <div
                      className="bg-surface rounded-[20px] border border-border hover:border-white/[0.08] transition-all overflow-hidden cursor-pointer"
                      onClick={() => setExpandedMilestoneId(isExpanded ? null : milestone._id)}
                    >
                      <div className="p-6">
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <h3 className="text-lg font-semibold text-white/90 leading-relaxed flex-1">
                            {milestone.title}
                          </h3>
                        </div>

                        {parentGoal && (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue/10 border border-blue/20 rounded-full">
                            <Target size={10} className="text-blue" />
                            <span className="text-[10px] font-mono text-blue uppercase tracking-wide">
                              {parentGoal.title}
                            </span>
                          </div>
                        )}

                        <AnimatePresence>
                          {isExpanded && milestone.completedAt && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-4 pt-4 border-t border-border overflow-hidden"
                            >
                              <p className="text-xs text-muted font-mono">
                                Completed: {new Date(milestone.completedAt).toLocaleDateString()}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
