/**
 * ThoughtCard.tsx — Minimal Thought Card for Stream Mode
 * Ported to Mission Control with Convex backend
 */

import { useState } from "react";
import { motion } from "framer-motion";
import { Target } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { ProcessedThought, WeekStretch } from "../../types/braindump";
import { getDomainColor } from "../../types/braindump";

interface ThoughtCardProps {
  thought: ProcessedThought;
  onClick: () => void;
}

const easing = [0.16, 1, 0.3, 1] as const;

function getSentimentEmoji(sentiment?: string): string {
  switch (sentiment) {
    case "excited":
      return "😊";
    case "exploratory":
      return "🤔";
    case "frustrated":
      return "😔";
    default:
      return "😐";
  }
}

export const ThoughtCard: React.FC<ThoughtCardProps> = ({ thought, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);
  const stretches = useQuery(api.planning.getWeeklyStretches, {});
  
  const linkedStretches = stretches?.filter((s: WeekStretch) => 
    s.linkedThoughts.includes(thought._id.toString())
  ) || [];

  const domainColor = getDomainColor(thought.domains[0]);

  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ scale: 1.02, y: -2 }}
      transition={{ duration: 0.3, ease: easing }}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="w-full text-left bg-surface rounded-[24px] border border-border p-6 hover:border-white/[0.08] hover:shadow-[0_16px_60px_rgba(79,125,243,0.08)] transition-all relative group"
    >
      {/* Left accent */}
      <div
        className="absolute left-0 top-6 bottom-6 w-1 rounded-full transition-opacity"
        style={{ backgroundColor: domainColor, opacity: isHovered ? 0.8 : 0.4 }}
      />

      {/* Header: domain dot + timestamp + goal pill */}
      <div className="flex items-center justify-between mb-3 pl-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: domainColor }} />
          <span className="text-xs tracking-wider uppercase text-muted font-mono">{thought.domains[0]}</span>
          
          {/* Goal link indicator */}
          {linkedStretches.length > 0 && (
            <div className="flex items-center gap-1 px-2 py-0.5 bg-blue/10 border border-blue/20 rounded-full">
              <Target size={8} className="text-blue" />
              <span className="text-[8px] font-mono text-blue">{linkedStretches.length}</span>
            </div>
          )}
        </div>
        <span className="text-xs text-muted/50 font-mono">
          {new Date(thought.timestamp).toLocaleDateString()}
        </span>
      </div>

      {/* Thought text */}
      <p className="text-white/70 leading-relaxed mb-3 pl-4 line-clamp-2">
        {thought.processedSummary || thought.rawText}
      </p>

      {/* Footer: tags + sentiment (only on hover) */}
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: isHovered ? 1 : 0, height: isHovered ? "auto" : 0 }}
        transition={{ duration: 0.2, ease: easing }}
        className="pl-4 overflow-hidden"
      >
        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-border">
          {thought.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-1 rounded-full border border-border bg-surface-light text-[10px] tracking-wide uppercase text-muted font-mono"
            >
              {tag}
            </span>
          ))}
          {thought.sentiment && (
            <span className="ml-auto text-sm" title={thought.sentiment}>
              {getSentimentEmoji(thought.sentiment)}
            </span>
          )}
        </div>
      </motion.div>
    </motion.button>
  );
};
