/**
 * AccomplishmentFeed.tsx — Accomplishment Log
 * Ported to Mission Control with Convex backend
 */

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, CheckCircle2, Calendar } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Accomplishment } from "../../types/braindump";
import { formatMonth, getSourceBadge } from "../../types/braindump";

interface AccomplishmentFeedProps {
  month: string;
}

const easing = [0.16, 1, 0.3, 1] as const;

const DOMAIN_COLORS: Record<string, string> = {
  thinkbridge: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  thinkfirst: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  content: "bg-red-500/20 text-red-400 border-red-500/30",
  product: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  bridgecraft: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  gridco: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  personal: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  technical: "bg-slate-500/20 text-slate-400 border-slate-500/30",
  finance: "bg-green-500/20 text-green-400 border-green-500/30",
};

// --- Add Accomplishment Modal ---

const AddAccomplishmentModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onAdd: (acc: { title: string; description?: string; domains: string[] }) => void;
}> = ({ isOpen, onClose, onAdd }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [domains, setDomains] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      title: title.trim(),
      description: description.trim() || undefined,
      domains: domains.length > 0 ? domains : ["personal"],
    });
    setTitle("");
    setDescription("");
    setDomains([]);
    onClose();
  };

  const availableDomains = ["thinkbridge", "thinkfirst", "content", "product", "technical", "personal"];

  const toggleDomain = (domain: string) => {
    setDomains((prev) => (prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain]));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2, ease: easing }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-surface border border-border rounded-[24px] p-6 w-full max-w-md z-50 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white/90">Add Accomplishment</h3>
              <button onClick={onClose} className="p-2 hover:bg-surface-light rounded-lg transition-colors">
                <X size={16} className="text-muted" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[8px] tracking-[0.15em] uppercase opacity-40 font-mono mb-2 block">Title</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What did you accomplish?"
                  className="w-full bg-surface-light border border-border rounded-xl px-4 py-2.5 text-sm text-white/80 placeholder:text-muted focus:outline-none focus:border-blue/50 transition-colors" autoFocus />
              </div>
              <div>
                <label className="text-[8px] tracking-[0.15em] uppercase opacity-40 font-mono mb-2 block">Description (optional)</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Additional details..." rows={3}
                  className="w-full bg-surface-light border border-border rounded-xl px-4 py-2.5 text-sm text-white/80 placeholder:text-muted focus:outline-none focus:border-blue/50 transition-colors resize-none" />
              </div>
              <div>
                <label className="text-[8px] tracking-[0.15em] uppercase opacity-40 font-mono mb-2 block">Domains</label>
                <div className="flex flex-wrap gap-2">
                  {availableDomains.map((domain) => (
                    <button key={domain} type="button" onClick={() => toggleDomain(domain)}
                      className={`px-3 py-1.5 rounded-full text-xs font-mono border transition-colors ${
                        domains.includes(domain) ? DOMAIN_COLORS[domain] || "bg-white/10 text-white/60 border-white/20"
                          : "bg-surface-light text-muted border-border hover:bg-white/[0.06]"
                      }`}>
                      {domain}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={onClose}
                  className="flex-1 px-4 py-2.5 bg-surface-light hover:bg-white/[0.06] border border-border rounded-xl text-sm text-muted transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={!title.trim()}
                  className="flex-1 px-4 py-2.5 bg-blue hover:bg-blue/80 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-sm text-white font-semibold transition-colors">
                  Add
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// --- Accomplishment Card ---

const AccomplishmentCard: React.FC<{ accomplishment: Accomplishment }> = ({ accomplishment }) => {
  const badge = getSourceBadge(accomplishment.source);
  const dateStr = new Date(accomplishment.completedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: easing }}
      className="bg-surface-light hover:bg-white/[0.04] border border-border rounded-[20px] p-5 transition-colors group">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1 min-w-0">
          <h4 className="text-white/90 font-semibold text-sm leading-snug mb-1">{accomplishment.title}</h4>
          {accomplishment.description && <p className="text-muted text-xs leading-relaxed">{accomplishment.description}</p>}
        </div>
        <CheckCircle2 size={18} className="text-emerald-500/60 flex-shrink-0" />
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 text-[10px] text-muted font-mono"><Calendar size={12} />{dateStr}</div>
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${badge.color}`}>{badge.label}</span>
        {accomplishment.domains.slice(0, 2).map((domain) => (
          <span key={domain} className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${DOMAIN_COLORS[domain] || "bg-white/10 text-muted border-white/20"}`}>
            {domain}
          </span>
        ))}
        {accomplishment.domains.length > 2 && <span className="text-[10px] text-muted font-mono">+{accomplishment.domains.length - 2}</span>}
      </div>
    </motion.div>
  );
};

// --- Main Component ---

export const AccomplishmentFeed: React.FC<AccomplishmentFeedProps> = ({ month }) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const accomplishments = useQuery(api.accomplishments.list, { month }) || [];
  const summary = useQuery(api.accomplishments.getSummary, { month }) || { count: 0, goalsAdvanced: 0, topDomain: "" };
  const createAccomplishment = useMutation(api.accomplishments.create);

  const monthAccomplishments = useMemo(() => {
    return accomplishments.filter((acc: Accomplishment) => acc.completedAt.substring(0, 7) === month);
  }, [accomplishments, month]);

  const handleAddAccomplishment = async (newAcc: { title: string; description?: string; domains: string[] }) => {
    await createAccomplishment({
      title: newAcc.title,
      description: newAcc.description,
      domains: newAcc.domains,
      source: "manual",
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue/[0.06] border border-blue/20 rounded-[24px] p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white/90 mb-1">{formatMonth(month)}</h3>
            <p className="text-sm text-muted">
              {summary.count} accomplishment{summary.count !== 1 ? "s" : ""}, {summary.goalsAdvanced} goal{summary.goalsAdvanced !== 1 ? "s" : ""} advanced
            </p>
          </div>
          <button onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue hover:bg-blue/80 rounded-xl text-sm text-white font-semibold transition-colors">
            <Plus size={16} />Add
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {monthAccomplishments.length > 0 ? (
          monthAccomplishments.map((acc: Accomplishment) => <AccomplishmentCard key={acc._id} accomplishment={acc} />)
        ) : (
          <div className="text-center py-12">
            <CheckCircle2 size={48} className="text-white/10 mx-auto mb-4" />
            <p className="text-muted text-sm font-mono">No accomplishments logged yet</p>
            <button onClick={() => setIsAddModalOpen(true)} className="mt-4 text-blue hover:text-blue/80 text-sm font-semibold transition-colors">
              Add your first accomplishment
            </button>
          </div>
        )}
      </div>

      <AddAccomplishmentModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onAdd={handleAddAccomplishment} />
    </div>
  );
};
