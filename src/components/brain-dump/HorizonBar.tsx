/**
 * HorizonBar.tsx — Persistent Horizon Context Strip
 * Ported to Mission Control with Convex backend
 */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Target } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { QuarterGoal } from "../../types/braindump";

interface HorizonBarProps {
  onGoalClick?: (goalId: string) => void;
}

const easing = [0.16, 1, 0.3, 1] as const;

export const HorizonBar: React.FC<HorizonBarProps> = ({ onGoalClick: _onGoalClick }) => {
  const navigate = useNavigate();
  const [hoveredGoalId, setHoveredGoalId] = useState<string | null>(null);

  const goals = useQuery(api.planning.getQuarterlyGoals, { activeOnly: true }) || [];
  const displayGoals = goals.slice(0, 3);

  if (displayGoals.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: easing, delay: 0.2 }}
      className="border-b border-border bg-bg/60 backdrop-blur-sm"
    >
      <div className="max-w-3xl mx-auto px-6 py-3">
        <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
          <Target size={14} className="text-muted/50 flex-shrink-0" />

          <div className="flex items-center gap-3 flex-1">
            {displayGoals.map((goal: QuarterGoal, index: number) => {
              const isHovered = hoveredGoalId === goal._id;
              const milestoneCount = goal.milestones?.length || 0;
              const completedCount = goal.milestones?.filter((m) => m.status === "done").length || 0;
              const progress = milestoneCount > 0 
                ? Math.round((completedCount / milestoneCount) * 100) 
                : 0;

              return (
                <motion.button
                  key={goal._id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, ease: easing, delay: index * 0.08 }}
                  onClick={() => navigate("/brain-dump/quarterly")}
                  onMouseEnter={() => setHoveredGoalId(goal._id)}
                  onMouseLeave={() => setHoveredGoalId(null)}
                  className="relative group"
                >
                  <div className="flex flex-col gap-1.5 min-w-[160px] px-4 py-2 bg-surface border border-border hover:border-white/[0.08] rounded-[12px] transition-all duration-300">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono tracking-wide text-muted truncate flex-1 text-left">
                        {goal.title}
                      </span>
                      <span className="text-[9px] font-mono text-muted/50 flex-shrink-0">
                        {progress}%
                      </span>
                    </div>

                    <div className="w-full h-0.5 bg-border rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.8, ease: easing, delay: 0.3 + index * 0.08 }}
                        className="h-full bg-gradient-to-r from-blue to-purple"
                      />
                    </div>

                    <AnimatePresence>
                      {isHovered && (
                        <motion.div
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          transition={{ duration: 0.15, ease: easing }}
                          className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 bg-surface border border-border rounded-[8px] shadow-xl whitespace-nowrap z-10"
                        >
                          <span className="text-[9px] font-mono text-muted">
                            {completedCount} of {milestoneCount} milestones
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.button>
              );
            })}
          </div>

          <div className="flex-shrink-0 text-[8px] tracking-[0.15em] uppercase opacity-40 font-mono text-muted">
            {displayGoals[0]?.quarter}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
