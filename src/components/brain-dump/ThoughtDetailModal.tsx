/**
 * ThoughtDetailModal.tsx — Detail View for Thoughts
 * Ported to Mission Control with Convex backend
 */

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Flame, CalendarDays, Moon, Sprout, Trash2, Target, Link } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { ProcessedThought, TriageState, QuarterGoal, WeekStretch } from "../../types/braindump";
import { getDomainColor } from "../../types/braindump";

interface ThoughtDetailModalProps {
  thought: ProcessedThought;
  onClose: () => void;
  onTriage: (id: string, state: TriageState, options?: { scheduledDate?: string }) => void;
}

const easing = [0.16, 1, 0.3, 1] as const;

function getSentimentEmoji(sentiment?: string): string {
  switch (sentiment) {
    case "excited": return "😊 Excited";
    case "exploratory": return "🤔 Exploratory";
    case "frustrated": return "😔 Frustrated";
    default: return "😐 Neutral";
  }
}

function getTriageLabel(state: TriageState): string {
  switch (state) {
    case "inbox": return "Inbox";
    case "act-now": return "Act Now";
    case "scheduled": return "Scheduled";
    case "someday": return "Someday";
    case "incubate": return "Incubating";
    case "killed": return "Archive";
    default: return state;
  }
}

export const ThoughtDetailModal: React.FC<ThoughtDetailModalProps> = ({ thought, onClose, onTriage }) => {
  const [showActions, setShowActions] = useState(false);
  const [showGoalPicker, setShowGoalPicker] = useState(false);

  const goals = useQuery(api.planning.getQuarterlyGoals, { activeOnly: true }) || [];
  const stretches = useQuery(api.planning.getWeeklyStretches, {}) || [];
  const linkMutation = useMutation(api.planning.linkThoughtToStretch);
  const unlinkMutation = useMutation(api.planning.unlinkThoughtFromStretch);

  const thoughtIdStr = thought._id.toString();

  const linkedStretchIds = useMemo(() => {
    return stretches
      .filter((s: WeekStretch) => s.linkedThoughts.includes(thoughtIdStr))
      .map((s: WeekStretch) => s._id.toString());
  }, [stretches, thoughtIdStr]);

  const handleTriage = (state: TriageState) => {
    onTriage(thought._id, state);
    onClose();
  };

  const handleToggleGoalLink = async (stretchId: string) => {
    if (linkedStretchIds.includes(stretchId)) {
      await unlinkMutation({ stretchId: stretchId as any, thoughtId: thoughtIdStr });
    } else {
      await linkMutation({ stretchId: stretchId as any, thoughtId: thoughtIdStr });
    }
  };

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.3, ease: easing }}
        className="fixed inset-0 z-50 flex items-center justify-center p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-surface rounded-[36px] border border-border shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-8 py-6 border-b border-border">
            <div className="flex items-center gap-3">
              {thought.domains.map((domain) => (
                <div key={domain} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getDomainColor(domain) }} />
                  <span className="text-xs tracking-wider uppercase text-muted font-mono">{domain}</span>
                </div>
              ))}
            </div>
            <button onClick={onClose} className="p-2 hover:bg-surface-light rounded-[12px] transition-colors">
              <X size={20} className="text-muted" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8">
            {/* Raw Text */}
            {thought.rawText && thought.rawText !== thought.processedSummary && (
              <div>
                <h3 className="text-xs tracking-wider uppercase font-semibold text-muted mb-3 font-mono">Raw Capture</h3>
                <p className="text-white/50 leading-relaxed text-sm font-mono">{thought.rawText}</p>
              </div>
            )}

            {/* Processed Summary */}
            <div>
              <h3 className="text-xs tracking-wider uppercase font-semibold text-muted mb-3 font-mono">
                {thought.processedSummary ? "Processed Summary" : "Thought"}
              </h3>
              <p className="text-white/80 leading-relaxed text-lg">{thought.processedSummary || thought.rawText}</p>
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="text-xs tracking-wider uppercase font-semibold text-muted mb-2 font-mono">Sentiment</h4>
                <p className="text-white/60">{getSentimentEmoji(thought.sentiment)}</p>
              </div>
              <div>
                <h4 className="text-xs tracking-wider uppercase font-semibold text-muted mb-2 font-mono">Captured</h4>
                <p className="text-white/60 font-mono text-sm">{new Date(thought.timestamp).toLocaleString()}</p>
              </div>
              <div>
                <h4 className="text-xs tracking-wider uppercase font-semibold text-muted mb-2 font-mono">Status</h4>
                <p className="text-white/60">{getTriageLabel(thought.triageState)}</p>
              </div>
              <div>
                <h4 className="text-xs tracking-wider uppercase font-semibold text-muted mb-2 font-mono">Energy</h4>
                <p className="text-white/60 capitalize">{thought.energy}</p>
              </div>
            </div>

            {/* Tags */}
            {thought.tags.length > 0 && (
              <div>
                <h4 className="text-xs tracking-wider uppercase font-semibold text-muted mb-3 font-mono">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {thought.tags.map((tag) => (
                    <span key={tag} className="px-3 py-1.5 rounded-full border border-border bg-surface-light text-xs tracking-wide uppercase text-muted font-mono">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Scheduled Date */}
            {thought.scheduledDate && (
              <div>
                <h4 className="text-xs tracking-wider uppercase font-semibold text-muted mb-2 font-mono">Scheduled For</h4>
                <p className="text-white/60 font-mono text-sm">{new Date(thought.scheduledDate).toLocaleDateString()}</p>
              </div>
            )}

            {/* Linked Goals */}
            {linkedStretchIds.length > 0 && (
              <div>
                <h4 className="text-xs tracking-wider uppercase font-semibold text-muted mb-3 font-mono">Linked Goals</h4>
                <div className="flex flex-wrap gap-2">
                  {linkedStretchIds.map((stretchId) => {
                    const stretch = stretches.find((s: WeekStretch) => s._id.toString() === stretchId);
                    return (
                      <div key={stretchId} className="flex items-center gap-2 px-3 py-1.5 bg-blue/10 border border-blue/20 rounded-full">
                        <Target size={10} className="text-blue" />
                        <span className="text-[10px] font-mono text-blue">{stretch?.title || "Unknown"}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Footer: Actions */}
          <div className="px-8 py-6 border-t border-border space-y-3">
            {(goals.length > 0 || stretches.length > 0) && (
              <button
                onClick={() => setShowGoalPicker(!showGoalPicker)}
                className="w-full px-4 py-3 bg-surface-light hover:bg-white/[0.1] border border-border rounded-[16px] text-white/70 text-sm font-semibold transition-all font-mono flex items-center justify-center gap-2"
              >
                <Link size={16} />
                {showGoalPicker ? "Hide Goals" : "Link to Goal"}
              </button>
            )}

            <AnimatePresence>
              {showGoalPicker && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: easing }}
                  className="space-y-2 overflow-hidden"
                >
                  {stretches.map((stretch: WeekStretch) => {
                    const isLinked = linkedStretchIds.includes(stretch._id.toString());
                    const parentGoal = stretch.goalId ? goals.find((g: QuarterGoal) => g._id === stretch.goalId) : undefined;
                    return (
                      <button
                        key={stretch._id}
                        onClick={() => handleToggleGoalLink(stretch._id)}
                        className={`w-full px-4 py-3 text-left rounded-[12px] transition-all border ${
                          isLinked
                            ? "bg-blue/15 border-blue/30 hover:bg-blue/20"
                            : "bg-surface-light border-border hover:bg-white/[0.06]"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Target size={14} className={isLinked ? "text-blue" : "text-muted"} />
                          <span className={`text-xs flex-1 ${isLinked ? "text-white/90" : "text-white/60"}`}>{stretch.title}</span>
                          {isLinked && <span className="text-[9px] font-mono text-blue">✓</span>}
                        </div>
                        {parentGoal && (
                          <p className="text-[9px] font-mono text-muted mt-1.5 ml-5 uppercase">→ {parentGoal.title}</p>
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={() => setShowActions(!showActions)}
              className="w-full px-4 py-3 bg-surface-light hover:bg-white/[0.1] border border-border rounded-[16px] text-white/70 text-sm font-semibold transition-all font-mono"
            >
              {showActions ? "Hide Actions" : "Change Status"}
            </button>

            <AnimatePresence>
              {showActions && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: easing }}
                  className="grid grid-cols-3 gap-3 mt-4 overflow-hidden"
                >
                  <button onClick={() => handleTriage("act-now")} className="flex flex-col items-center gap-2 p-4 bg-gradient-to-br from-blue to-purple text-white rounded-[16px] hover:shadow-lg transition-all active:scale-95">
                    <Flame size={20} /><span className="text-xs font-semibold font-mono">Act Now</span>
                  </button>
                  <button onClick={() => handleTriage("scheduled")} className="flex flex-col items-center gap-2 p-4 bg-gradient-to-br from-blue-500 to-indigo-500 text-white rounded-[16px] hover:shadow-lg transition-all active:scale-95">
                    <CalendarDays size={20} /><span className="text-xs font-semibold font-mono">Schedule</span>
                  </button>
                  <button onClick={() => handleTriage("someday")} className="flex flex-col items-center gap-2 p-4 bg-gradient-to-br from-slate-500 to-slate-600 text-white rounded-[16px] hover:shadow-lg transition-all active:scale-95">
                    <Moon size={20} /><span className="text-xs font-semibold font-mono">Someday</span>
                  </button>
                  <button onClick={() => handleTriage("incubate")} className="flex flex-col items-center gap-2 p-4 bg-gradient-to-br from-emerald-500 to-teal-500 text-white rounded-[16px] hover:shadow-lg transition-all active:scale-95">
                    <Sprout size={20} /><span className="text-xs font-semibold font-mono">Incubate</span>
                  </button>
                  <button onClick={() => handleTriage("killed")} className="flex flex-col items-center gap-2 p-4 bg-gradient-to-br from-red-500 to-red-600 text-white rounded-[16px] hover:shadow-lg transition-all active:scale-95">
                    <Trash2 size={20} /><span className="text-xs font-semibold font-mono">Archive</span>
                  </button>
                  <button onClick={() => handleTriage("inbox")} className="flex flex-col items-center gap-2 p-4 bg-surface-light hover:bg-white/[0.1] border border-border text-muted rounded-[16px] transition-all active:scale-95">
                    <span className="text-xs font-semibold font-mono">Back to Inbox</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
