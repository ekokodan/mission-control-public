/**
 * QuarterlyGoals.tsx — Dedicated Quarterly Planning Page
 * Ported to Mission Control with Convex backend
 */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, ChevronDown, ChevronUp, Circle, Clock, CheckCircle2 } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import Layout from "../../components/Layout";
import { PlanNav } from "../../components/brain-dump/PlanNav";
import { getCurrentQuarter } from "../../types/braindump";
import type { QuarterGoal, MonthMilestone } from "../../types/braindump";

const easing = [0.16, 1, 0.3, 1] as const;

const STATUS_ICONS: Record<string, typeof Circle> = {
  todo: Circle,
  "in-progress": Clock,
  done: CheckCircle2,
  dropped: Circle,
};

const STATUS_COLORS: Record<string, string> = {
  todo: "text-muted",
  "in-progress": "text-amber-500",
  done: "text-emerald-500",
  dropped: "text-red-500",
};

export default function QuarterlyGoals() {
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null);
  const [newGoalInput, setNewGoalInput] = useState("");
  const [showNewGoalInput, setShowNewGoalInput] = useState(false);
  const [newMilestoneInputs, setNewMilestoneInputs] = useState<Record<string, string>>({});

  const currentQuarter = getCurrentQuarter();

  const goals = useQuery(api.planning.getQuarterlyGoals, { quarter: currentQuarter }) || [];
  const createGoalMutation = useMutation(api.planning.createGoal);
  const createMilestoneMutation = useMutation(api.planning.createMilestone);
  const updateMilestoneMutation = useMutation(api.planning.updateMilestone);

  const handleCreateGoal = async () => {
    if (!newGoalInput.trim()) return;
    await createGoalMutation({ title: newGoalInput.trim() });
    setNewGoalInput("");
    setShowNewGoalInput(false);
  };

  const handleCreateMilestone = async (goalId: string) => {
    const input = newMilestoneInputs[goalId];
    if (!input?.trim()) return;
    await createMilestoneMutation({ goalId: goalId as any, title: input.trim() });
    setNewMilestoneInputs({ ...newMilestoneInputs, [goalId]: "" });
  };

  const handleToggleMilestone = async (milestoneId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "done" ? "todo" : currentStatus === "todo" ? "in-progress" : "done";
    await updateMilestoneMutation({ id: milestoneId as any, status: nextStatus as any });
  };

  // Calculate progress for a goal
  const getGoalProgress = (goal: QuarterGoal) => {
    const milestones = goal.milestones || [];
    if (milestones.length === 0) return 0;
    const completed = milestones.filter((m) => m.status === "done").length;
    return Math.round((completed / milestones.length) * 100);
  };

  return (
    <Layout>
      <div className="min-h-screen bg-bg">
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[700px] bg-blue/[0.03] rounded-full blur-[250px] pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto px-6 py-12">
          <PlanNav
            title="Quarterly Goals"
            action={
              <button
                onClick={() => setShowNewGoalInput(!showNewGoalInput)}
                className="flex items-center gap-2 px-4 py-2 bg-surface-light hover:bg-white/[0.1] border border-border rounded-[12px] transition-all text-sm text-muted font-mono"
              >
                <Plus size={14} />
                <span>Add Goal</span>
              </button>
            }
          />

          {/* Hero */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easing }}
            className="mb-12 text-center"
          >
            <h1 className="text-5xl font-bold text-white/95 mb-3 tracking-tight">{currentQuarter}</h1>
            <p className="text-muted font-mono text-sm">
              {goals.length} {goals.length === 1 ? "goal" : "goals"} •{" "}
              {goals.reduce((acc, g) => acc + (g.milestones?.length || 0), 0)} milestones
            </p>
          </motion.div>

          {/* New goal input */}
          <AnimatePresence>
            {showNewGoalInput && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-8 overflow-hidden"
              >
                <div className="p-6 bg-surface rounded-[24px] border border-border">
                  <input
                    type="text"
                    placeholder="e.g. Launch ThinkFirst Tier 2"
                    value={newGoalInput}
                    onChange={(e) => setNewGoalInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleCreateGoal()}
                    className="w-full px-6 py-4 bg-bg border border-border rounded-[16px] text-white/90 placeholder-muted outline-none focus:border-blue/40 transition-all text-lg"
                    autoFocus
                  />
                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={handleCreateGoal}
                      disabled={!newGoalInput.trim()}
                      className="flex-1 px-6 py-3 bg-gradient-to-br from-blue to-purple text-white rounded-[16px] font-semibold hover:shadow-xl transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Create Goal
                    </button>
                    <button
                      onClick={() => setShowNewGoalInput(false)}
                      className="px-6 py-3 bg-surface-light hover:bg-white/[0.08] rounded-[16px] text-muted transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Goal cards */}
          <div className="space-y-6">
            {goals.length === 0 && !showNewGoalInput && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-24">
                <p className="text-muted mb-4">No quarterly goals yet</p>
                <button
                  onClick={() => setShowNewGoalInput(true)}
                  className="px-6 py-3 bg-blue/10 hover:bg-blue/20 border border-blue/30 rounded-[16px] text-blue font-semibold transition-all"
                >
                  Create Your First Goal
                </button>
              </motion.div>
            )}

            {goals.map((goal, index) => {
              const progress = getGoalProgress(goal);
              const isExpanded = expandedGoalId === goal._id;

              return (
                <motion.div
                  key={goal._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: easing, delay: index * 0.1 }}
                  className="bg-surface rounded-[28px] border border-border hover:border-white/[0.08] shadow-[0_20px_100px_rgba(0,0,0,0.6)] transition-all duration-300 overflow-hidden"
                >
                  <div className="p-8">
                    <h3 className="text-3xl font-bold text-white/95 mb-4 tracking-tight">{goal.title}</h3>

                    <div className="flex items-center gap-4 mb-6">
                      <div className="relative w-16 h-16">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle cx="32" cy="32" r="28" stroke="rgba(255,255,255,0.06)" strokeWidth="4" fill="none" />
                          <circle
                            cx="32"
                            cy="32"
                            r="28"
                            stroke="url(#gradient)"
                            strokeWidth="4"
                            fill="none"
                            strokeDasharray={`${2 * Math.PI * 28}`}
                            strokeDashoffset={`${2 * Math.PI * 28 * (1 - progress / 100)}`}
                            strokeLinecap="round"
                            className="transition-all duration-700"
                          />
                          <defs>
                            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#4f7df3" />
                              <stop offset="100%" stopColor="#a855f7" />
                            </linearGradient>
                          </defs>
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-sm font-bold text-white/90">{progress}%</span>
                        </div>
                      </div>

                      <div className="flex-1">
                        <div className="text-sm text-muted mb-1">
                          {goal.milestones?.filter((m) => m.status === "done").length || 0} of{" "}
                          {goal.milestones?.length || 0} milestones complete
                        </div>
                        <div className="h-2 bg-border rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue to-purple transition-all duration-700"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setExpandedGoalId(isExpanded ? null : goal._id)}
                      className="flex items-center gap-2 px-4 py-2 bg-surface-light hover:bg-white/[0.08] rounded-[12px] transition-all text-sm text-muted"
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      <span>{isExpanded ? "Hide" : "Show"} Milestones</span>
                    </button>
                  </div>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: easing }}
                        className="px-8 pb-8 space-y-3 overflow-hidden border-t border-border pt-6"
                      >
                        {goal.milestones?.map((milestone: MonthMilestone, idx: number) => {
                          const StatusIcon = STATUS_ICONS[milestone.status];
                          const statusColor = STATUS_COLORS[milestone.status];

                          return (
                            <motion.div
                              key={milestone._id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.3, ease: easing, delay: idx * 0.05 }}
                              className="flex items-center gap-4 px-5 py-4 bg-surface-light hover:bg-white/[0.04] rounded-[16px] border border-border transition-all group"
                            >
                              <button
                                onClick={() => handleToggleMilestone(milestone._id, milestone.status)}
                                className="flex-shrink-0"
                              >
                                <StatusIcon size={20} className={`${statusColor} transition-colors`} />
                              </button>
                              <div className="flex-1">
                                <p className="text-white/80 leading-relaxed">{milestone.title}</p>
                              </div>
                              <span className="text-[10px] font-mono text-muted uppercase tracking-wider">
                                {milestone.month}
                              </span>
                            </motion.div>
                          );
                        })}

                        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
                          <input
                            type="text"
                            placeholder="Add milestone..."
                            value={newMilestoneInputs[goal._id] || ""}
                            onChange={(e) =>
                              setNewMilestoneInputs({ ...newMilestoneInputs, [goal._id]: e.target.value })
                            }
                            onKeyDown={(e) => e.key === "Enter" && handleCreateMilestone(goal._id)}
                            className="flex-1 px-4 py-3 bg-bg border border-border rounded-[12px] text-white/70 placeholder-muted outline-none focus:border-blue/30 transition-all"
                          />
                          <button
                            onClick={() => handleCreateMilestone(goal._id)}
                            disabled={!newMilestoneInputs[goal._id]?.trim()}
                            className="p-3 bg-surface-light hover:bg-white/[0.1] rounded-[12px] transition-colors disabled:opacity-30"
                          >
                            <Plus size={16} className="text-muted" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </Layout>
  );
}
