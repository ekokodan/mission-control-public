/**
 * PlanNav.tsx — Minimal back navigation for planning pages
 * Ported to Mission Control with Convex backend
 */

import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface PlanNavProps {
  title: string;
  action?: React.ReactNode;
}

const easing = [0.16, 1, 0.3, 1] as const;

export const PlanNav: React.FC<PlanNavProps> = ({ title, action }) => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: easing }}
      className="flex items-center justify-between mb-8 pb-4 border-b border-border"
    >
      <button
        onClick={() => navigate("/brain-dump")}
        className="flex items-center gap-2 px-3 py-2 hover:bg-surface-light rounded-[12px] transition-all group"
      >
        <ArrowLeft size={16} className="text-muted group-hover:text-white/60 transition-colors" />
        <span className="text-sm font-mono text-muted group-hover:text-white/60 transition-colors">
          BrainDump
        </span>
      </button>

      <h2 className="text-lg font-semibold text-white/90 tracking-tight">
        {title}
      </h2>

      <div className="w-[120px] flex justify-end">
        {action}
      </div>
    </motion.div>
  );
};
