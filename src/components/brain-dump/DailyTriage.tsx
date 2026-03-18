/**
 * DailyTriage.tsx — Single-Card-in-Focus Triage Experience
 * Ported to Mission Control with Convex backend
 */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, CalendarDays, Moon, Sprout, X, PartyPopper, Target } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { ProcessedThought, TriageState, QuarterGoal, WeekStretch } from "../../types/braindump";
import { getDomainColor } from "../../types/braindump";

interface DailyTriageViewProps {
  inboxItems: ProcessedThought[];
  onTriage: (id: string, state: TriageState, options?: { scheduledDate?: string }) => void;
}

const easing = [0.16, 1, 0.3, 1] as const;

function getScheduleDate(option: "today" | "tomorrow" | "this-week" | "next-week"): string {
  const date = new Date();
  switch (option) {
    case "today":
      break;
    case "tomorrow":
      date.setDate(date.getDate() + 1);
      break;
    case "this-week": {
      const daysUntilFriday = (5 - date.getDay() + 7) % 7 || 7;
      date.setDate(date.getDate() + daysUntilFriday);
      break;
    }
    case "next-week":
      date.setDate(date.getDate() + 7);
      break;
  }
  return date.toISOString();
}

export const DailyTriageView: React.FC<DailyTriageViewProps> = ({ inboxItems, onTriage }) => {
  const currentIndex = 0;
  const [exitDirection, setExitDirection] = useState<"left" | "right" | "up" | "down" | null>(null);
  const [showSchedulePicker, setShowSchedulePicker] = useState(false);
  const [showGoalPicker, setShowGoalPicker] = useState(false);

  const goals = useQuery(api.planning.getQuarterlyGoals, { activeOnly: true }) || [];
  const stretches = useQuery(api.planning.getWeeklyStretches, {}) || [];
  const linkThoughtMutation = useMutation(api.planning.linkThoughtToStretch);

  const currentThought = inboxItems[currentIndex];
  const remainingCount = inboxItems.length;

  const handleAction = (state: TriageState, options?: { scheduledDate?: string }) => {
    if (!currentThought) return;

    // If Act Now and we have goals/stretches, show goal picker first
    if (state === "act-now" && (goals.length > 0 || stretches.length > 0) && !showGoalPicker) {
      setShowGoalPicker(true);
      return;
    }

    // Set exit direction for animation
    switch (state) {
      case "act-now":
        setExitDirection("right");
        break;
      case "scheduled":
        setExitDirection("up");
        break;
      case "someday":
        setExitDirection("left");
        break;
      case "incubate":
        setExitDirection("down");
        break;
      case "killed":
        setExitDirection("down");
        break;
    }

    setTimeout(() => {
      onTriage(currentThought._id, state, options);
      setExitDirection(null);
      setShowSchedulePicker(false);
      setShowGoalPicker(false);
    }, 300);
  };

  const handleLinkToGoal = async (stretchId?: string) => {
    if (!currentThought) return;

    if (stretchId) {
      await linkThoughtMutation({
        stretchId: stretchId as any,
        thoughtId: currentThought._id.toString(),
      });
    }

    handleAction("act-now");
  };

  const handleScheduleSelection = async (option: "today" | "tomorrow" | "this-week" | "next-week") => {
    if (!currentThought) return;
    handleAction("scheduled", { scheduledDate: getScheduleDate(option) });
  };

  // All clear state
  if (remainingCount === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: easing }}
        className="flex flex-col items-center justify-center py-24"
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 10, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <PartyPopper className="w-20 h-20 text-blue mb-6" />
        </motion.div>
        <h2 className="text-3xl font-bold text-white/90 mb-2">All clear</h2>
        <p className="text-muted text-lg">You've triaged everything. Nice work.</p>
      </motion.div>
    );
  }

  if (!currentThought) return null;

  const domainColor = getDomainColor(currentThought.domains[0]);

  return (
    <div className="space-y-8">
      {/* Counter */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-right">
        <span className="text-muted text-sm font-mono tracking-wider">
          {currentIndex + 1} of {remainingCount}
        </span>
      </motion.div>

      {/* Card */}
      <div className="relative" style={{ minHeight: "400px" }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentThought._id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{
              opacity: 0,
              x: exitDirection === "left" ? -400 : exitDirection === "right" ? 400 : 0,
              y: exitDirection === "up" ? -400 : exitDirection === "down" ? 400 : 0,
              scale: 0.9,
              transition: { duration: 0.3, ease: easing },
            }}
            transition={{ duration: 0.4, ease: easing }}
            className="bg-surface rounded-[36px] border border-border p-12 shadow-[0_24px_120px_rgba(0,0,0,0.5)] relative"
          >
            {/* Left accent */}
            <div
              className="absolute left-0 top-12 bottom-12 w-1.5 rounded-full"
              style={{ backgroundColor: domainColor, opacity: 0.6 }}
            />

            {/* Domain dots + timestamp */}
            <div className="flex items-center justify-between mb-8 pl-6">
              <div className="flex items-center gap-3 flex-wrap">
                {currentThought.domains.map((domain) => (
                  <div key={domain} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getDomainColor(domain) }} />
                    <span className="text-xs tracking-wider uppercase text-muted font-mono">{domain}</span>
                  </div>
                ))}
              </div>
              <span className="text-xs text-muted/50 font-mono">
                {new Date(currentThought.timestamp).toLocaleDateString()}
              </span>
            </div>

            {/* Thought text */}
            <p className="text-white/80 text-xl leading-relaxed pl-6 mb-8">
              {currentThought.processedSummary || currentThought.rawText}
            </p>

            {/* Tags */}
            {currentThought.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pl-6">
                {currentThought.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full border border-border bg-surface-light text-xs tracking-wide uppercase text-muted font-mono"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Schedule picker */}
      <AnimatePresence>
        {showSchedulePicker && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2, ease: easing }}
            className="bg-surface rounded-[24px] border border-border p-6 shadow-xl"
          >
            <p className="text-xs tracking-wider uppercase font-semibold text-muted mb-4 text-center font-mono">
              When?
            </p>
            <div className="grid grid-cols-4 gap-3">
              {(["today", "tomorrow", "this-week", "next-week"] as const).map((opt) => (
                <button
                  key={opt}
                  onClick={() => handleScheduleSelection(opt)}
                  className="px-4 py-3 text-xs tracking-wider uppercase font-semibold bg-blue/10 text-blue rounded-[16px] hover:bg-blue/20 transition-all border border-blue/20 active:scale-95 font-mono"
                >
                  {opt.replace("-", " ")}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Goal picker */}
      <AnimatePresence>
        {showGoalPicker && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2, ease: easing }}
            className="bg-surface rounded-[24px] border border-border p-6 shadow-xl"
          >
            <p className="text-xs tracking-wider uppercase font-semibold text-muted mb-4 text-center font-mono">
              Connect to a stretch goal?
            </p>

            <div className="space-y-2 mb-3">
              {stretches.map((stretch: WeekStretch) => {
                const parentGoal = goals.find((g: QuarterGoal) => g._id === stretch.goalId);
                return (
                  <button
                    key={stretch._id}
                    onClick={() => handleLinkToGoal(stretch._id)}
                    className="w-full px-4 py-3 text-left bg-blue/10 hover:bg-blue/20 border border-blue/20 rounded-[16px] transition-all active:scale-95"
                  >
                    <div className="flex items-center gap-2">
                      <Target size={14} className="text-blue" />
                      <span className="text-xs text-white/80 flex-1">{stretch.title}</span>
                    </div>
                    {parentGoal && (
                      <p className="text-[9px] font-mono text-muted mt-1.5 ml-5 uppercase">
                        → {parentGoal.title}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => handleLinkToGoal(undefined)}
              className="w-full px-4 py-3 text-xs tracking-wider uppercase font-semibold bg-surface-light hover:bg-white/[0.08] text-muted rounded-[16px] transition-all border border-border active:scale-95 font-mono"
            >
              Skip — Just Act Now
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Dock — 5 Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5, ease: easing }}
        className="grid grid-cols-5 gap-3"
      >
        <button
          onClick={() => handleAction("act-now")}
          className="flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-blue to-purple text-white rounded-[24px] hover:shadow-2xl hover:shadow-blue/30 transition-all active:scale-95"
        >
          <Flame size={28} />
          <span className="text-xs tracking-wider uppercase font-semibold font-mono">Act Now</span>
        </button>

        <button
          onClick={() => setShowSchedulePicker(!showSchedulePicker)}
          className="flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-blue-500 to-indigo-500 text-white rounded-[24px] hover:shadow-2xl hover:shadow-blue-500/30 transition-all active:scale-95"
        >
          <CalendarDays size={28} />
          <span className="text-xs tracking-wider uppercase font-semibold font-mono">Schedule</span>
        </button>

        <button
          onClick={() => handleAction("someday")}
          className="flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-slate-500 to-slate-600 text-white rounded-[24px] hover:shadow-2xl hover:shadow-slate-500/30 transition-all active:scale-95"
        >
          <Moon size={28} />
          <span className="text-xs tracking-wider uppercase font-semibold font-mono">Someday</span>
        </button>

        <button
          onClick={() => handleAction("incubate")}
          className="flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-emerald-500 to-teal-500 text-white rounded-[24px] hover:shadow-2xl hover:shadow-emerald-500/30 transition-all active:scale-95"
        >
          <Sprout size={28} />
          <span className="text-xs tracking-wider uppercase font-semibold font-mono">Incubate</span>
        </button>

        <button
          onClick={() => handleAction("killed")}
          className="flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-red-500 to-red-600 text-white rounded-[24px] hover:shadow-2xl hover:shadow-red-500/30 transition-all active:scale-95"
        >
          <X size={28} />
          <span className="text-xs tracking-wider uppercase font-semibold font-mono">Kill</span>
        </button>
      </motion.div>
    </div>
  );
};
