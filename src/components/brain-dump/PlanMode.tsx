/**
 * PlanMode.tsx — Weekly Planning Mode
 * Ported to Mission Control with Convex backend
 *
 * Philosophy: Apple Fitness meets Linear project views
 * 3 sections: Quarter → Month → Week
 * Staggered fade-in, minimal UI, generous spacing
 */

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Target, Plus, ChevronLeft, ChevronRight, Check } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { getCurrentMonth, getCurrentWeek, navigateWeek } from "../../types/braindump";
import { STATUS_COLORS } from "../../types/braindump";

interface PlanModeProps {
  focusedGoalId?: string;
}

const easing = [0.16, 1, 0.3, 1] as const;

const StatusDot: React.FC<{ status: string }> = ({ status }) => {
  const color = STATUS_COLORS[status as keyof typeof STATUS_COLORS] || "#94A3B8";
  return <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />;
};

export const PlanMode: React.FC<PlanModeProps> = ({ focusedGoalId }) => {
  const [currentWeek, setCurrentWeek] = useState(getCurrentWeek());
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(focusedGoalId || null);
  const [newGoalInput, setNewGoalInput] = useState("");
  const [showNewGoalInput, setShowNewGoalInput] = useState(false);
  const [newMilestoneInputs, setNewMilestoneInputs] = useState<Record<string, string>>({});
  const [newStretchInput, setNewStretchInput] = useState("");
  const [showNewStretchInput, setShowNewStretchInput] = useState(false);

  const currentMonth = useMemo(() => getCurrentMonth(), []);

  // Convex queries
  const goals = useQuery(api.planning.getQuarterlyGoals, { activeOnly: true }) || [];
  const allMilestones = useQuery(api.planning.getMonthlyMilestones, { month: currentMonth }) || [];
  const weekStretches = useQuery(api.planning.getWeeklyStretches, { week: currentWeek }) || [];
  // Convex mutations
  const createGoalMut = useMutation(api.planning.createGoal);
  const createMilestoneMut = useMutation(api.planning.createMilestone);
  const createStretchMut = useMutation(api.planning.createStretch);
  const updateMilestoneMut = useMutation(api.planning.updateMilestone);
  const updateStretchMut = useMutation(api.planning.updateStretch);

  useEffect(() => {
    if (focusedGoalId) setExpandedGoalId(focusedGoalId);
  }, [focusedGoalId]);

  // Handlers
  const handleCreateGoal = async () => {
    if (!newGoalInput.trim()) return;
    await createGoalMut({ title: newGoalInput.trim() });
    setNewGoalInput("");
    setShowNewGoalInput(false);
  };

  const handleCreateMilestone = async (goalId: string) => {
    const input = newMilestoneInputs[goalId];
    if (!input?.trim()) return;
    await createMilestoneMut({ goalId: goalId as any, title: input.trim(), month: currentMonth });
    setNewMilestoneInputs({ ...newMilestoneInputs, [goalId]: "" });
  };

  const handleCreateStretch = async () => {
    if (!newStretchInput.trim()) return;
    await createStretchMut({ title: newStretchInput.trim(), week: currentWeek });
    setNewStretchInput("");
    setShowNewStretchInput(false);
  };

  const handleToggleMilestone = async (milestoneId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "done" ? "todo" : currentStatus === "todo" ? "in-progress" : "done";
    await updateMilestoneMut({ id: milestoneId as any, status: nextStatus as any });
  };

  const handleToggleStretch = async (stretchId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "completed" ? "committed" : "completed";
    await updateStretchMut({ id: stretchId as any, status: nextStatus as any });
  };

  const handleNavigateWeek = (direction: "prev" | "next") => {
    setCurrentWeek(navigateWeek(currentWeek, direction));
  };

  // Enrich goals with milestones for rendering
  const enrichedGoals = useMemo(() => {
    return goals.map((goal: any) => ({
      ...goal,
      milestones: allMilestones.filter((m: any) => m.goalId === goal._id),
    }));
  }, [goals, allMilestones]);

  // Empty state
  if (goals.length === 0 && !showNewGoalInput) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: easing }}
        className="flex flex-col items-center justify-center py-24">
        <Target size={48} className="text-white/10 mb-6" />
        <h2 className="text-2xl font-bold text-white/60 mb-4">Set your first quarterly goal</h2>
        <p className="text-white/30 mb-8 text-center max-w-md">
          Break big ambitions into quarterly goals, monthly milestones, and weekly wins.
        </p>
        <div className="w-full max-w-md">
          <input type="text" placeholder="e.g. Launch ThinkFirst Tier 2" value={newGoalInput}
            onChange={(e) => setNewGoalInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleCreateGoal()}
            className="w-full px-6 py-4 bg-surface-light border border-border rounded-[20px] text-white/80 placeholder-white/20 outline-none focus:border-blue/40 transition-all text-lg"
            autoFocus />
          <button onClick={handleCreateGoal} disabled={!newGoalInput.trim()}
            className="w-full mt-4 px-6 py-4 bg-gradient-to-br from-blue to-purple text-white rounded-[20px] font-semibold hover:shadow-xl transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed">
            Create Goal
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-16 pb-24">
      {/* Section A: Quarter Goals */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: easing }}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-[8px] tracking-[0.15em] uppercase opacity-40 font-mono text-white/40">Quarter Goals</h2>
          <button onClick={() => setShowNewGoalInput(!showNewGoalInput)} className="p-2 hover:bg-white/[0.06] rounded-[8px] transition-colors">
            <Plus size={14} className="text-white/40" />
          </button>
        </div>

        <AnimatePresence>
          {showNewGoalInput && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-4 overflow-hidden">
              <input type="text" placeholder="New quarterly goal..." value={newGoalInput}
                onChange={(e) => setNewGoalInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleCreateGoal()}
                className="w-full px-5 py-3 bg-surface-light border border-border rounded-[16px] text-white/80 placeholder-white/20 outline-none focus:border-blue/40 transition-all"
                autoFocus />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-4">
          {enrichedGoals.map((goal: any, index: number) => {
            const isExpanded = expandedGoalId === goal._id;
            const doneMilestones = goal.milestones.filter((m: any) => m.status === "done").length;
            const totalMilestones = goal.milestones.length;
            const progressPct = totalMilestones > 0 ? (doneMilestones / totalMilestones) * 100 : 0;

            return (
              <motion.div key={goal._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: easing, delay: 0.1 + index * 0.06 }}
                className="bg-surface-light rounded-[28px] border border-border hover:border-white/[0.08] shadow-[0_16px_80px_rgba(0,0,0,0.5)] transition-all duration-300 overflow-hidden">
                <button onClick={() => setExpandedGoalId(isExpanded ? null : goal._id)}
                  className="w-full px-8 py-6 flex items-center justify-between gap-4 text-left">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white/90 mb-2">{goal.title}</h3>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1 bg-white/[0.06] rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue to-purple transition-all duration-500" style={{ width: `${progressPct}%` }} />
                      </div>
                      <span className="text-xs font-mono text-white/40">{doneMilestones} / {totalMilestones}</span>
                    </div>
                  </div>
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3, ease: easing }} className="px-8 pb-6 space-y-3 overflow-hidden">
                      {goal.milestones.map((milestone: any) => (
                        <div key={milestone._id} className="flex items-center gap-3 px-4 py-3 bg-white/[0.02] hover:bg-white/[0.04] rounded-[12px] border border-border transition-all">
                          <button onClick={() => handleToggleMilestone(milestone._id, milestone.status)}><StatusDot status={milestone.status} /></button>
                          <span className="flex-1 text-sm text-white/70">{milestone.title}</span>
                          <span className="text-[9px] font-mono text-white/30 uppercase">{milestone.month}</span>
                        </div>
                      ))}
                      <div className="flex items-center gap-2 mt-4">
                        <input type="text" placeholder="Add milestone..." value={newMilestoneInputs[goal._id] || ""}
                          onChange={(e) => setNewMilestoneInputs({ ...newMilestoneInputs, [goal._id]: e.target.value })}
                          onKeyDown={(e) => e.key === "Enter" && handleCreateMilestone(goal._id)}
                          className="flex-1 px-4 py-2 bg-surface border border-border rounded-[12px] text-sm text-white/70 placeholder-white/20 outline-none focus:border-blue/30 transition-all" />
                        <button onClick={() => handleCreateMilestone(goal._id)} disabled={!newMilestoneInputs[goal._id]?.trim()}
                          className="p-2 bg-white/[0.06] hover:bg-white/[0.1] rounded-[8px] transition-colors disabled:opacity-30">
                          <Plus size={14} className="text-white/40" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* Section B: Month Milestones */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: easing, delay: 0.2 }}>
        <h2 className="text-[8px] tracking-[0.15em] uppercase opacity-40 font-mono text-white/40 mb-6">This Month — {currentMonth}</h2>
        {allMilestones.length === 0 ? (
          <div className="text-center py-12"><p className="text-white/20 text-sm font-mono">No milestones this month</p></div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {allMilestones.map((milestone: any, index: number) => {
              const parentGoal = goals.find((g: any) => g._id === milestone.goalId);
              return (
                <motion.div key={milestone._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, ease: easing, delay: 0.3 + index * 0.06 }}
                  className="flex-shrink-0 w-64 px-6 py-4 bg-surface-light rounded-[20px] border border-border hover:border-white/[0.08] transition-all">
                  <div className="flex items-start gap-3 mb-3">
                    <StatusDot status={milestone.status} />
                    <div className="flex-1">
                      <p className="text-sm text-white/80 leading-relaxed">{milestone.title}</p>
                      {parentGoal && <p className="text-[9px] font-mono text-white/30 mt-2 uppercase">{(parentGoal as any).title}</p>}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.section>

      {/* Section C: Week Stretch Goals */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: easing, delay: 0.4 }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <h2 className="text-[8px] tracking-[0.15em] uppercase opacity-40 font-mono text-white/40">This Week — {currentWeek}</h2>
            <div className="flex items-center gap-2">
              <button onClick={() => handleNavigateWeek("prev")} className="p-1.5 hover:bg-white/[0.06] rounded-[6px] transition-colors">
                <ChevronLeft size={14} className="text-white/30" />
              </button>
              <button onClick={() => handleNavigateWeek("next")} className="p-1.5 hover:bg-white/[0.06] rounded-[6px] transition-colors">
                <ChevronRight size={14} className="text-white/30" />
              </button>
            </div>
          </div>
          <button onClick={() => setShowNewStretchInput(!showNewStretchInput)} className="p-2 hover:bg-white/[0.06] rounded-[8px] transition-colors">
            <Plus size={14} className="text-white/40" />
          </button>
        </div>

        <AnimatePresence>
          {showNewStretchInput && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-4 overflow-hidden">
              <input type="text" placeholder="New stretch goal for this week..." value={newStretchInput}
                onChange={(e) => setNewStretchInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleCreateStretch()}
                className="w-full px-5 py-3 bg-surface-light border border-border rounded-[16px] text-white/80 placeholder-white/20 outline-none focus:border-blue/40 transition-all"
                autoFocus />
            </motion.div>
          )}
        </AnimatePresence>

        {weekStretches.length === 0 ? (
          <div className="text-center py-12"><p className="text-white/20 text-sm font-mono">No stretch goals this week</p></div>
        ) : (
          <div className="space-y-3">
            {weekStretches.map((stretch: any, index: number) => {
              const parentGoal = stretch.goalId ? goals.find((g: any) => g._id === stretch.goalId) : undefined;
              const isDone = stretch.status === "completed";
              return (
                <motion.div key={stretch._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, ease: easing, delay: 0.5 + index * 0.06 }}
                  className="px-5 py-4 bg-surface-light rounded-[20px] border border-border hover:border-white/[0.08] transition-all">
                  <div className="flex items-start gap-4">
                    <button onClick={() => handleToggleStretch(stretch._id, stretch.status)}
                      className="flex-shrink-0 w-5 h-5 mt-0.5 rounded-full border-2 border-white/[0.2] hover:border-blue flex items-center justify-center transition-all"
                      style={{ backgroundColor: isDone ? "#4f7df3" : "transparent", borderColor: isDone ? "#4f7df3" : undefined }}>
                      {isDone && <Check size={12} className="text-white" />}
                    </button>
                    <div className="flex-1">
                      <p className={`text-base leading-relaxed transition-all ${isDone ? "text-white/40 line-through" : "text-white/80"}`}>{stretch.title}</p>
                      {parentGoal && (
                        <div className="mt-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue/10 border border-blue/20 rounded-full text-[9px] font-mono text-blue uppercase">
                            <Target size={10} />{(parentGoal as any).title}
                          </span>
                        </div>
                      )}
                      {stretch.linkedThoughts && stretch.linkedThoughts.length > 0 && (
                        <div className="mt-3">
                          <p className="text-[8px] tracking-[0.15em] uppercase opacity-40 font-mono text-white/30 mb-2">Connected Ideas</p>
                          <div className="flex flex-wrap gap-1.5">
                            {stretch.linkedThoughts.map((thoughtId: string) => (
                              <span key={thoughtId} className="px-2 py-1 bg-white/[0.03] border border-border rounded-[6px] text-[10px] text-white/40 font-mono">
                                #{thoughtId.slice(-4)}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.section>
    </div>
  );
};
