import { useState, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import {
  CheckCircle,
  XCircle,
  Lightbulb,
  AlertTriangle,
  Info,
  Sparkles,
  MessageSquare,
  ChevronRight,
} from "lucide-react";

// ─── Types ───

interface Block {
  type: "text" | "quiz" | "code" | "reflection" | "poll" | "checkpoint" | "callout";
  markdown?: string;
  question?: string;
  options?: string[];
  correctIndex?: number;
  explanation?: string;
  language?: string;
  code?: string;
  description?: string;
  prompt?: string;
  variant?: "info" | "warning" | "tip" | "insight";
}

interface LessonBlocksProps {
  blocks: Block[];
  markdownComponents: Record<string, any>;
  onBlockVisible?: (index: number) => void;
}

// ─── Quiz Block ───

function QuizBlock({ block, index }: { block: Block; index: number }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const isCorrect = selected === block.correctIndex;

  const handleSelect = (i: number) => {
    if (revealed) return;
    setSelected(i);
  };

  const handleCheck = () => {
    if (selected === null) return;
    setRevealed(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="my-8 rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/[0.04] flex items-center gap-3">
        <div className="w-7 h-7 rounded-lg bg-[#E8440A]/[0.1] border border-[#E8440A]/[0.15] flex items-center justify-center">
          <Sparkles className="w-3.5 h-3.5 text-[#E8440A]/70" />
        </div>
        <span className="font-learn-mono text-[9px] tracking-[0.2em] text-[#E8440A]/50 uppercase">
          Knowledge Check
        </span>
      </div>

      <div className="p-6">
        {/* Question */}
        <h3 className="font-learn-display text-xl text-white/85 mb-5 leading-snug">
          {block.question}
        </h3>

        {/* Options */}
        <div className="space-y-2.5">
          {block.options?.map((opt, i) => {
            const letter = String.fromCharCode(65 + i);
            let borderColor = "border-white/[0.06]";
            let bgColor = "bg-white/[0.02]";
            let textColor = "text-white/60";
            let letterColor = "text-white/20";

            if (selected === i && !revealed) {
              borderColor = "border-[#E8440A]/30";
              bgColor = "bg-[#E8440A]/[0.06]";
              textColor = "text-white/80";
              letterColor = "text-[#E8440A]/70";
            } else if (revealed && i === block.correctIndex) {
              borderColor = "border-emerald-500/30";
              bgColor = "bg-emerald-500/[0.06]";
              textColor = "text-emerald-300/90";
              letterColor = "text-emerald-400";
            } else if (revealed && selected === i && !isCorrect) {
              borderColor = "border-red-500/20";
              bgColor = "bg-red-500/[0.04]";
              textColor = "text-red-300/60";
              letterColor = "text-red-400/60";
            }

            return (
              <motion.button
                key={i}
                onClick={() => handleSelect(i)}
                disabled={revealed}
                whileHover={!revealed ? { scale: 1.005 } : {}}
                whileTap={!revealed ? { scale: 0.995 } : {}}
                className={`w-full text-left flex items-start gap-4 px-5 py-4 rounded-xl border ${borderColor} ${bgColor} transition-all duration-300 ${!revealed ? "cursor-pointer hover:border-white/[0.12] hover:bg-white/[0.04]" : "cursor-default"}`}
              >
                <span className={`font-learn-mono text-[10px] tracking-[0.1em] ${letterColor} mt-0.5 shrink-0 transition-colors`}>
                  {letter}
                </span>
                <span className={`font-learn-body text-[14px] ${textColor} font-light transition-colors`}>
                  {opt}
                </span>
                {revealed && i === block.correctIndex && (
                  <CheckCircle className="w-4 h-4 text-emerald-400 ml-auto shrink-0 mt-0.5" />
                )}
                {revealed && selected === i && !isCorrect && (
                  <XCircle className="w-4 h-4 text-red-400/60 ml-auto shrink-0 mt-0.5" />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Check / Result */}
        <AnimatePresence>
          {!revealed && selected !== null && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-5 flex justify-end"
            >
              <button
                onClick={handleCheck}
                className="px-5 py-2.5 rounded-full bg-[#E8440A] text-white text-sm font-learn-body font-medium hover:bg-[#d03a06] transition-colors flex items-center gap-2"
              >
                Check Answer
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}

          {revealed && block.explanation && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.3 }}
              className={`mt-5 p-4 rounded-xl border ${isCorrect ? "border-emerald-500/15 bg-emerald-500/[0.04]" : "border-amber-500/15 bg-amber-500/[0.04]"}`}
            >
              <div className="flex items-start gap-2.5">
                {isCorrect ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                ) : (
                  <Lightbulb className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                )}
                <div>
                  <span className={`font-learn-mono text-[9px] tracking-[0.15em] uppercase block mb-1 ${isCorrect ? "text-emerald-400/60" : "text-amber-400/60"}`}>
                    {isCorrect ? "Correct!" : "Not quite"}
                  </span>
                  <p className="font-learn-body text-sm text-white/55 font-light leading-relaxed">
                    {block.explanation}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ─── Reflection Block ───

function ReflectionBlock({ block }: { block: Block }) {
  const [response, setResponse] = useState("");
  const [submitted, setSubmitted] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="my-8 rounded-2xl border border-purple-500/[0.12] bg-purple-500/[0.03] overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-purple-500/[0.06] flex items-center gap-3">
        <div className="w-7 h-7 rounded-lg bg-purple-500/[0.1] border border-purple-500/[0.15] flex items-center justify-center">
          <MessageSquare className="w-3.5 h-3.5 text-purple-400/70" />
        </div>
        <span className="font-learn-mono text-[9px] tracking-[0.2em] text-purple-400/50 uppercase">
          Pause & Reflect
        </span>
      </div>
      <div className="p-6">
        <p className="font-learn-display text-lg text-white/80 mb-4 leading-snug">
          {block.prompt || block.question}
        </p>
        {!submitted ? (
          <div className="space-y-3">
            <textarea
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              placeholder="Write your thoughts..."
              rows={3}
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-4 py-3 font-learn-body text-sm text-white/70 placeholder:text-white/15 focus:outline-none focus:border-purple-500/20 transition-colors resize-none"
            />
            <div className="flex justify-end">
              <button
                onClick={() => response.trim() && setSubmitted(true)}
                disabled={!response.trim()}
                className="px-4 py-2 rounded-full bg-purple-500/20 border border-purple-500/20 text-purple-300 text-xs font-learn-mono tracking-wider uppercase hover:bg-purple-500/30 transition-colors disabled:opacity-30"
              >
                Save Reflection
              </button>
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-4 rounded-xl bg-purple-500/[0.05] border border-purple-500/[0.08]"
          >
            <p className="font-learn-body text-sm text-white/50 italic">"{response}"</p>
            <span className="font-learn-mono text-[8px] tracking-[0.15em] text-purple-400/30 uppercase mt-2 block">
              Reflection saved ✓
            </span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

// ─── Callout Block ───

function CalloutBlock({ block }: { block: Block }) {
  const variants = {
    info: { icon: Info, border: "border-blue-500/15", bg: "bg-blue-500/[0.04]", accent: "text-blue-400", label: "Info" },
    warning: { icon: AlertTriangle, border: "border-amber-500/15", bg: "bg-amber-500/[0.04]", accent: "text-amber-400", label: "Warning" },
    tip: { icon: Lightbulb, border: "border-emerald-500/15", bg: "bg-emerald-500/[0.04]", accent: "text-emerald-400", label: "Pro Tip" },
    insight: { icon: Sparkles, border: "border-[#E8440A]/15", bg: "bg-[#E8440A]/[0.04]", accent: "text-[#E8440A]", label: "Key Insight" },
  };

  const v = variants[block.variant || "info"];
  const Icon = v.icon;

  return (
    <div className={`my-6 p-5 rounded-xl border ${v.border} ${v.bg}`}>
      <div className="flex items-start gap-3">
        <Icon className={`w-4 h-4 ${v.accent} mt-0.5 shrink-0`} />
        <div>
          <span className={`font-learn-mono text-[8px] tracking-[0.2em] uppercase ${v.accent}/60 block mb-1.5`}>
            {v.label}
          </span>
          <p className="font-learn-body text-sm text-white/55 leading-relaxed">
            {block.markdown || block.prompt}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Code Block ───

function CodeBlock({ block }: { block: Block }) {
  return (
    <div className="my-6">
      {block.description && (
        <p className="font-learn-body text-sm text-white/40 mb-2">{block.description}</p>
      )}
      <pre className="bg-black/50 rounded-2xl p-5 overflow-x-auto border border-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
        <code className="text-sm text-emerald-400/90 font-learn-mono">{block.code}</code>
      </pre>
    </div>
  );
}

// ─── Checkpoint Block ───

function CheckpointBlock({ block, onUnlock }: { block: Block; onUnlock: () => void }) {
  const [unlocked, setUnlocked] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  const handleCheck = () => {
    if (selected === block.correctIndex) {
      setUnlocked(true);
      onUnlock();
    }
  };

  if (unlocked) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="my-8 p-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] flex items-center gap-3"
      >
        <CheckCircle className="w-5 h-5 text-emerald-400" />
        <span className="font-learn-body text-sm text-emerald-300/80">Checkpoint cleared — continue reading</span>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="my-8 rounded-2xl border border-amber-500/15 bg-amber-500/[0.03] overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-amber-500/[0.08] flex items-center gap-3">
        <div className="w-7 h-7 rounded-lg bg-amber-500/[0.1] border border-amber-500/[0.15] flex items-center justify-center">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400/70" />
        </div>
        <span className="font-learn-mono text-[9px] tracking-[0.2em] text-amber-400/50 uppercase">
          Checkpoint — Answer to continue
        </span>
      </div>
      <div className="p-6">
        <h3 className="font-learn-display text-lg text-white/80 mb-4">{block.question}</h3>
        <div className="space-y-2">
          {block.options?.map((opt, i) => (
            <button
              key={i}
              onClick={() => setSelected(i)}
              className={`w-full text-left flex items-start gap-3 px-4 py-3 rounded-xl border transition-all ${
                selected === i
                  ? "border-amber-500/30 bg-amber-500/[0.06]"
                  : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.1]"
              }`}
            >
              <span className={`font-learn-mono text-[10px] mt-0.5 ${selected === i ? "text-amber-400" : "text-white/20"}`}>
                {String.fromCharCode(65 + i)}
              </span>
              <span className="font-learn-body text-sm text-white/60">{opt}</span>
            </button>
          ))}
        </div>
        {selected !== null && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 flex justify-end">
            <button
              onClick={handleCheck}
              className="px-5 py-2 rounded-full bg-amber-500/20 border border-amber-500/20 text-amber-300 text-xs font-learn-mono tracking-wider uppercase hover:bg-amber-500/30 transition-colors"
            >
              Unlock
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

// ─── Main Renderer ───

// Tracks which lesson block is most visible by polling scroll position.
// Uses requestAnimationFrame loop — completely avoids event listener and
// IntersectionObserver timing issues with framer-motion.
function useBlockVisibility(onBlockVisible?: (i: number) => void) {
  const blockRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const onBlockVisibleRef = useRef(onBlockVisible);
  const lastReportedIdx = useRef(-1);
  const scrollParentRef = useRef<HTMLElement | null>(null);
  const rafIdRef = useRef<number | null>(null);
  useLayoutEffect(() => { onBlockVisibleRef.current = onBlockVisible; });

  // Find scrollable ancestor
  const findScrollParent = (el: HTMLElement): HTMLElement | null => {
    let node: HTMLElement | null = el.parentElement;
    while (node) {
      const style = getComputedStyle(node);
      if (style.overflowY === 'auto' || style.overflowY === 'scroll') return node;
      node = node.parentElement;
    }
    return null;
  };

  // rAF loop that checks which block is most visible
  const tick = useCallback(() => {
    const root = scrollParentRef.current;
    if (!root || blockRefs.current.size === 0) {
      rafIdRef.current = requestAnimationFrame(tick);
      return;
    }

    const rootRect = root.getBoundingClientRect();
    const rootMid = rootRect.top + rootRect.height / 2;

    let bestIdx = 0;
    let bestDist = Infinity;

    blockRefs.current.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      const blockMid = rect.top + rect.height / 2;
      const dist = Math.abs(blockMid - rootMid);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });

    if (bestIdx !== lastReportedIdx.current) {
      lastReportedIdx.current = bestIdx;
      onBlockVisibleRef.current?.(bestIdx);
    }

    rafIdRef.current = requestAnimationFrame(tick);
  }, []);

  // Start the rAF loop on mount, clean up on unmount
  useEffect(() => {
    rafIdRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
    };
  }, [tick]);

  const setBlockRef = useCallback((index: number, el: HTMLDivElement | null) => {
    if (el) {
      blockRefs.current.set(index, el);
      // Find scroll parent from first element
      if (!scrollParentRef.current) {
        scrollParentRef.current = findScrollParent(el);
      }
    } else {
      blockRefs.current.delete(index);
    }
  }, []);

  return setBlockRef;
}

export function LessonBlocks({ blocks, markdownComponents, onBlockVisible }: LessonBlocksProps) {
  const setBlockRef = useBlockVisibility(onBlockVisible);
  const [unlockedCheckpoints, setUnlockedCheckpoints] = useState<Set<number>>(new Set());

  const handleUnlock = useCallback((index: number) => {
    setUnlockedCheckpoints(prev => new Set([...prev, index]));
  }, []);

  return (
    <div className="lesson-blocks">
      {blocks.map((block, i) => {
        let content: React.ReactNode = null;
        switch (block.type) {
          case "text":
            content = (
              <div className="lesson-prose">
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm, remarkMath]} 
                  rehypePlugins={[rehypeKatex]}
                  components={markdownComponents}
                >
                  {block.markdown || ""}
                </ReactMarkdown>
              </div>
            );
            break;
          case "quiz":
            content = <QuizBlock block={block} index={i} />;
            break;
          case "reflection":
            content = <ReflectionBlock block={block} />;
            break;
          case "callout":
            content = <CalloutBlock block={block} />;
            break;
          case "code":
            content = <CodeBlock block={block} />;
            break;
          case "checkpoint":
            content = <CheckpointBlock block={block} onUnlock={() => handleUnlock(i)} />;
            break;
          case "poll":
            content = <ReflectionBlock block={block} />;
            break;
          default:
            break;
        }
        if (!content) return null;
        return (
          <div key={i} ref={(el) => setBlockRef(i, el)} data-block-index={i}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
