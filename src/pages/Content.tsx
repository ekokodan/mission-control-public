/**
 * Content.tsx — Bridgecraft Content Factory
 * 
 * Design: Nocturnal studio minimalism inspired by Untitled.stream
 * #191919 base, tight tracking, weight hierarchy, macOS-native grouped sections
 */

import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import Layout from "../components/Layout";
import { motion, AnimatePresence } from "framer-motion";

// ─── Constants ───────────────────────────────────────────────────────────────

type Status = "idea" | "scripted" | "filmed" | "edited" | "published";
type Stream = "all" | "thinkbridge" | "personal-brand" | "thinkfirst";
type Priority = "low" | "medium" | "high" | "urgent";
type ResearchCategory = "french" | "ai" | "neuroscience" | "education" | "other";
type View = "pipeline" | "research";

const STATUS_FLOW: Status[] = ["idea", "scripted", "filmed", "edited", "published"];
const STATUS_LABELS: Record<Status, string> = {
  idea: "Ideas",
  scripted: "Scripted",
  filmed: "Filmed",
  edited: "Edited",
  published: "Published",
};
const STATUS_NEXT: Record<Status, Status | null> = {
  idea: "scripted",
  scripted: "filmed",
  filmed: "edited",
  edited: "published",
  published: null,
};
const STATUS_PREV: Record<Status, Status | null> = {
  idea: null,
  scripted: "idea",
  filmed: "scripted",
  edited: "filmed",
  published: "edited",
};

const STREAMS: { id: Stream; label: string }[] = [
  { id: "all", label: "All" },
  { id: "thinkbridge", label: "ThinkBridge" },
  { id: "personal-brand", label: "Personal" },
  { id: "thinkfirst", label: "ThinkFirst" },
];

const CATEGORY_COLORS: Record<string, string> = {
  french: "#4f7df3",
  ai: "#9f7aea",
  neuroscience: "#ed64a6",
  education: "#48bb78",
  other: "#888888",
};

const PRIORITY_INDICATOR: Record<Priority, string> = {
  low: "#555",
  medium: "#4f7df3",
  high: "#f6ad55",
  urgent: "#f56565",
};

// ─── Shared Styles (Untitled-inspired) ───────────────────────────────────────

const S = {
  // Surfaces
  page: "#191919",
  elevated: "#202020",
  input: "#1c1c1c",
  shading: "rgba(255,255,255,0.05)",
  shadingStrong: "rgba(255,255,255,0.08)",
  // Text
  primary: "#ffffff",
  secondary: "#7e7e7e",
  tertiary: "#a6a6a6",
  disabled: "#4c4c4c",
  // Accent
  yellow: "#f9e749",
  accent: "#4f7df3",
} as const;

// ─── Utility Components ──────────────────────────────────────────────────────

function Pill({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "6px 14px",
        borderRadius: 9999,
        fontSize: 13,
        fontWeight: 500,
        letterSpacing: "-0.39px",
        border: "1px solid",
        borderColor: active ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.06)",
        background: active ? "rgba(255,255,255,0.08)" : "transparent",
        color: active ? S.primary : S.secondary,
        cursor: "pointer",
        transition: "all 180ms ease",
      }}
      onMouseEnter={(e) => {
        if (!active) {
          e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)";
          e.currentTarget.style.color = S.tertiary;
        }
      }}
      onMouseLeave={(e) => {
        if (!active) {
          e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
          e.currentTarget.style.color = S.secondary;
        }
      }}
    >
      {children}
    </button>
  );
}

function Tag({ color, children }: { color?: string; children: React.ReactNode }) {
  return (
    <span
      style={{
        display: "inline-flex",
        padding: "2px 8px",
        borderRadius: 6,
        fontSize: 11,
        fontWeight: 500,
        letterSpacing: "-0.33px",
        background: color ? `${color}18` : S.shading,
        color: color || S.secondary,
        border: `1px solid ${color ? `${color}25` : "rgba(255,255,255,0.06)"}`,
      }}
    >
      {children}
    </span>
  );
}

function Stat({ label, value, color }: { label: string; value: number | string; color?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: 12, fontWeight: 400, letterSpacing: "-0.36px", color: S.secondary }}>
        {label}
      </span>
      <span
        style={{
          fontSize: 26,
          fontWeight: 500,
          letterSpacing: "-0.78px",
          color: color || S.primary,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </span>
    </div>
  );
}

function GroupedSection({ title, trailing, children, style }: {
  title?: string;
  trailing?: React.ReactNode;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={{
        background: S.elevated,
        borderRadius: 16,
        overflow: "hidden",
        ...style,
      }}
    >
      {title && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 18px 0",
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 500, letterSpacing: "-0.39px", color: S.tertiary }}>
            {title}
          </span>
          {trailing}
        </div>
      )}
      {children}
    </div>
  );
}

function Row({ children, onClick, style, hoverable = true }: {
  children: React.ReactNode;
  onClick?: () => void;
  style?: React.CSSProperties;
  hoverable?: boolean;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 18px",
        cursor: onClick ? "pointer" : undefined,
        transition: "background 120ms ease",
        ...style,
      }}
      onMouseEnter={(e) => {
        if (hoverable && onClick) e.currentTarget.style.background = S.shading;
      }}
      onMouseLeave={(e) => {
        if (hoverable && onClick) e.currentTarget.style.background = "transparent";
      }}
    >
      {children}
    </div>
  );
}

function Separator() {
  return (
    <div
      style={{
        height: 1,
        background: "rgba(255,255,255,0.06)",
        marginLeft: 18,
        marginRight: 18,
      }}
    />
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div style={{ padding: "40px 18px", textAlign: "center" }}>
      <span style={{ fontSize: 13, color: S.disabled, letterSpacing: "-0.39px" }}>{text}</span>
    </div>
  );
}

function DetailBlock({ label, text }: { label: string; text: string }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: "-0.33px", color: S.disabled, textTransform: "uppercase", marginBottom: 3 }}>
        {label}
      </div>
      <div style={{ fontSize: 13, color: S.secondary, lineHeight: "18px", letterSpacing: "-0.39px", whiteSpace: "pre-wrap" }}>
        {text}
      </div>
    </div>
  );
}

// ─── Research Row ────────────────────────────────────────────────────────────

function ResearchRow({ item, onPromote, onDismiss }: {
  item: any;
  onPromote: (id: string) => void;
  onDismiss: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const catColor = CATEGORY_COLORS[item.category] || S.secondary;

  return (
    <>
      <div
        onClick={() => setExpanded(!expanded)}
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 12,
          padding: "14px 18px",
          cursor: "pointer",
          transition: "background 120ms ease",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = S.shading)}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      >
        {/* Category dot */}
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            background: catColor,
            marginTop: 6,
            flexShrink: 0,
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 500, letterSpacing: "-0.45px", color: S.primary, lineHeight: "20px" }}>
            {item.title}
          </div>
          {item.summary && (
            <div
              style={{
                fontSize: 13,
                color: S.secondary,
                lineHeight: "18px",
                letterSpacing: "-0.39px",
                marginTop: 4,
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
              }}
            >
              {item.summary}
            </div>
          )}
          {item.hookSuggestion && (
            <div
              style={{
                fontSize: 13,
                color: S.tertiary,
                fontStyle: "italic",
                lineHeight: "18px",
                letterSpacing: "-0.39px",
                marginTop: 4,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              "{item.hookSuggestion}"
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
            <Tag color={catColor}>{item.category}</Tag>
            {item.formatSuggestion && <Tag>{item.formatSuggestion}</Tag>}
            {item.emotionalTrigger && <Tag>{item.emotionalTrigger}</Tag>}
            <span style={{ fontSize: 11, color: S.disabled, letterSpacing: "-0.33px" }}>
              {item.source}
            </span>
            {/* Show indicator that there's more detail available */}
            {(item.fullBrief || item.filmingNotes || item.dynamicBreakdown) && !expanded && (
              <span style={{
                fontSize: 11,
                color: S.accent,
                letterSpacing: "-0.33px",
                marginLeft: "auto",
              }}>
                Full brief available ›
              </span>
            )}
          </div>
        </div>
        {/* Relevance */}
        {item.relevanceScore != null && (
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: "-0.36px",
              fontVariantNumeric: "tabular-nums",
              flexShrink: 0,
              padding: "3px 8px",
              borderRadius: 6,
              background: item.relevanceScore >= 9
                ? `${S.yellow}20`
                : item.relevanceScore >= 7
                ? "rgba(255,255,255,0.08)"
                : "transparent",
              color: item.relevanceScore >= 9
                ? S.yellow
                : item.relevanceScore >= 7
                ? S.primary
                : S.secondary,
              border: item.relevanceScore >= 9
                ? `1px solid ${S.yellow}30`
                : item.relevanceScore >= 7
                ? "1px solid rgba(255,255,255,0.1)"
                : "1px solid transparent",
            }}
          >
            {item.relevanceScore}
          </span>
        )}
        {/* Chevron */}
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          style={{
            flexShrink: 0,
            marginTop: 2,
            transform: expanded ? "rotate(90deg)" : "rotate(0deg)",
            transition: "transform 180ms ease",
          }}
        >
          <path d="M6 4L10 8L6 12" stroke={S.disabled} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {/* Expanded detail */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "0 18px 14px 38px" }}>
              {/* Emotional trigger */}
              {item.emotionalTrigger && (
                <div style={{ fontSize: 12, color: S.tertiary, letterSpacing: "-0.36px", marginBottom: 10 }}>
                  <span style={{ color: S.disabled }}>Emotion:</span> {item.emotionalTrigger}
                </div>
              )}

              {/* Daniel + Abby dynamic */}
              {item.dynamicBreakdown && (
                <DetailBlock label="Daniel + Abby Dynamic" text={item.dynamicBreakdown} />
              )}

              {/* Filming notes */}
              {item.filmingNotes && (
                <DetailBlock label="Filming Notes" text={item.filmingNotes} />
              )}

              {/* CTA */}
              {item.ctaSuggestion && (
                <DetailBlock label="CTA" text={item.ctaSuggestion} />
              )}

              {/* Trending sounds */}
              {item.trendingSounds && (
                <DetailBlock label="Trending Sounds" text={item.trendingSounds} />
              )}

              {/* Timeliness */}
              {item.timelinessWindow && (
                <DetailBlock label="Timeliness" text={item.timelinessWindow} />
              )}

              {/* Competitor context */}
              {item.competitorContext && (
                <DetailBlock label="Competitor Context" text={item.competitorContext} />
              )}

              {/* Audience insight */}
              {item.audienceInsight && (
                <DetailBlock label="Audience Insight" text={item.audienceInsight} />
              )}

              {/* Full brief */}
              {item.fullBrief && (
                <DetailBlock label="Full Brief" text={item.fullBrief} />
              )}

              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <button
                  onClick={(e) => { e.stopPropagation(); onPromote(item._id); }}
                  style={{
                    padding: "6px 16px",
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 500,
                    letterSpacing: "-0.39px",
                    background: "rgba(72,187,120,0.12)",
                    color: "#48bb78",
                    border: "1px solid rgba(72,187,120,0.2)",
                    cursor: "pointer",
                    transition: "all 150ms ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(72,187,120,0.2)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(72,187,120,0.12)")}
                >
                  Promote to Pipeline
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDismiss(item._id); }}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 500,
                    letterSpacing: "-0.39px",
                    background: S.shading,
                    color: S.secondary,
                    border: "1px solid rgba(255,255,255,0.06)",
                    cursor: "pointer",
                    transition: "all 150ms ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(245,101,101,0.1)";
                    e.currentTarget.style.color = "#f56565";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = S.shading;
                    e.currentTarget.style.color = S.secondary;
                  }}
                >
                  Dismiss
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Pipeline Card ───────────────────────────────────────────────────────────

function PipelineCard({ idea, onAdvance, onClick }: {
  idea: any;
  onAdvance: (id: string, status: Status) => void;
  onClick: () => void;
}) {
  const nextStatus = STATUS_NEXT[idea.status as Status];

  return (
    <div
      onClick={onClick}
      style={{
        padding: "12px 14px",
        borderRadius: 12,
        background: S.shading,
        border: "1px solid rgba(255,255,255,0.04)",
        cursor: "pointer",
        transition: "all 150ms ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
        e.currentTarget.style.background = S.shadingStrong;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.04)";
        e.currentTarget.style.background = S.shading;
      }}
    >
      {/* Priority + stream row */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
        {idea.priority && (
          <div
            style={{
              width: 6,
              height: 6,
              borderRadius: 3,
              background: PRIORITY_INDICATOR[idea.priority as Priority] || S.disabled,
            }}
          />
        )}
        {idea.stream && (
          <span style={{ fontSize: 11, fontWeight: 500, letterSpacing: "-0.33px", color: S.disabled, textTransform: "uppercase" }}>
            {idea.stream === "personal-brand" ? "Personal" : idea.stream}
          </span>
        )}
      </div>

      {/* Title */}
      <div style={{ fontSize: 14, fontWeight: 500, letterSpacing: "-0.42px", color: S.primary, lineHeight: "18px", marginBottom: 4 }}>
        {idea.title}
      </div>

      {/* Hook */}
      {idea.hook && (
        <div
          style={{
            fontSize: 12,
            color: S.secondary,
            lineHeight: "16px",
            letterSpacing: "-0.36px",
            fontStyle: "italic",
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
          }}
        >
          "{idea.hook}"
        </div>
      )}

      {/* Advance action */}
      {nextStatus && (
        <div
          onClick={(e) => { e.stopPropagation(); onAdvance(idea._id, nextStatus); }}
          style={{
            marginTop: 10,
            fontSize: 11,
            fontWeight: 500,
            letterSpacing: "-0.33px",
            color: S.disabled,
            cursor: "pointer",
            transition: "color 120ms ease",
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = S.tertiary)}
          onMouseLeave={(e) => (e.currentTarget.style.color = S.disabled)}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M4.5 3L7.5 6L4.5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Move to {STATUS_LABELS[nextStatus]}
        </div>
      )}
    </div>
  );
}

// ─── Detail Sheet ────────────────────────────────────────────────────────────

function DetailSheet({ idea, onClose, onUpdate }: {
  idea: any;
  onClose: () => void;
  onUpdate: (updates: any) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    title: idea.title,
    hook: idea.hook || "",
    notes: idea.notes || "",
    script: idea.script || "",
    stream: idea.stream || "",
    priority: idea.priority || "medium",
    dueDate: idea.dueDate ? new Date(idea.dueDate).toISOString().slice(0, 10) : "",
  });
  const overlayRef = useRef<HTMLDivElement>(null);

  const handleSave = () => {
    onUpdate({
      ...form,
      dueDate: form.dueDate ? new Date(form.dueDate).getTime() : undefined,
    });
    setEditing(false);
  };

  const nextStatus = STATUS_NEXT[idea.status as Status];
  const prevStatus = STATUS_PREV[idea.status as Status];

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "10px 14px",
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 400,
    letterSpacing: "-0.42px",
    background: S.input,
    color: S.primary,
    border: "1px solid rgba(255,255,255,0.06)",
    outline: "none",
    transition: "border-color 150ms ease",
  };

  const labelStyle: React.CSSProperties = {
    fontSize: 12,
    fontWeight: 500,
    letterSpacing: "-0.36px",
    color: S.secondary,
    marginBottom: 6,
    display: "block",
  };

  return (
    <div
      ref={overlayRef}
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(12px)",
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        style={{
          background: S.page,
          borderRadius: 20,
          border: "1px solid rgba(255,255,255,0.08)",
          width: "100%",
          maxWidth: 560,
          maxHeight: "88vh",
          overflow: "auto",
        }}
      >
        {/* Header */}
        <div style={{ padding: "24px 24px 0", display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div style={{ flex: 1 }}>
            {editing ? (
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                style={{ ...inputStyle, fontSize: 22, fontWeight: 500, letterSpacing: "-0.66px", padding: "8px 12px" }}
                onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)")}
                onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)")}
              />
            ) : (
              <h2 style={{ fontSize: 22, fontWeight: 500, letterSpacing: "-0.66px", color: S.primary, lineHeight: "28px" }}>
                {idea.title}
              </h2>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "transparent",
              border: "none",
              color: S.secondary,
              cursor: "pointer",
              marginLeft: 12,
              flexShrink: 0,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Status pills */}
        <div style={{ padding: "14px 24px", display: "flex", gap: 6, flexWrap: "wrap" }}>
          <Tag color={S.accent}>{idea.status}</Tag>
          {idea.stream && <Tag>{idea.stream}</Tag>}
          {idea.priority && (
            <Tag color={PRIORITY_INDICATOR[idea.priority as Priority]}>{idea.priority}</Tag>
          )}
          {idea.category && <Tag color={CATEGORY_COLORS[idea.category]}>{idea.category}</Tag>}
        </div>

        {/* Content */}
        <div style={{ padding: "0 24px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Hook */}
          <div>
            <label style={labelStyle}>Hook</label>
            {editing ? (
              <textarea
                value={form.hook}
                onChange={(e) => setForm({ ...form, hook: e.target.value })}
                rows={2}
                style={{ ...inputStyle, resize: "none", fontFamily: "inherit" }}
                onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)")}
                onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)")}
              />
            ) : (
              <p style={{ fontSize: 14, color: idea.hook ? S.tertiary : S.disabled, fontStyle: idea.hook ? "italic" : "normal", lineHeight: "20px", letterSpacing: "-0.42px" }}>
                {idea.hook ? `"${idea.hook}"` : "—"}
              </p>
            )}
          </div>

          {/* Script */}
          {(editing || idea.script) && (
            <div>
              <label style={labelStyle}>Script</label>
              {editing ? (
                <textarea
                  value={form.script}
                  onChange={(e) => setForm({ ...form, script: e.target.value })}
                  rows={8}
                  style={{ ...inputStyle, resize: "vertical", fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace", fontSize: 13 }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)")}
                />
              ) : (
                <p style={{ fontSize: 13, color: S.secondary, fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace", whiteSpace: "pre-wrap", lineHeight: "20px", letterSpacing: "-0.39px" }}>
                  {idea.script}
                </p>
              )}
            </div>
          )}

          {/* Notes */}
          {(editing || idea.notes) && (
            <div>
              <label style={labelStyle}>Notes</label>
              {editing ? (
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={3}
                  style={{ ...inputStyle, resize: "vertical", fontFamily: "inherit" }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)")}
                />
              ) : (
                <p style={{ fontSize: 14, color: S.secondary, lineHeight: "20px", letterSpacing: "-0.42px" }}>
                  {idea.notes}
                </p>
              )}
            </div>
          )}

          {/* Metadata */}
          {editing && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={labelStyle}>Stream</label>
                <select
                  value={form.stream}
                  onChange={(e) => setForm({ ...form, stream: e.target.value })}
                  style={inputStyle}
                >
                  <option value="">None</option>
                  <option value="thinkbridge">ThinkBridge</option>
                  <option value="personal-brand">Personal Brand</option>
                  <option value="thinkfirst">ThinkFirst</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Priority</label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  style={inputStyle}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div style={{ gridColumn: "span 2" }}>
                <label style={labelStyle}>Due Date</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>
          )}
        </div>

        {/* Action bar — floating at bottom like a playbar */}
        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "#1a1a1a",
            borderRadius: "0 0 20px 20px",
            position: "sticky",
            bottom: 0,
          }}
        >
          {editing ? (
            <>
              <button
                onClick={handleSave}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 500,
                  letterSpacing: "-0.42px",
                  background: S.accent,
                  color: "#fff",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Save
              </button>
              <button
                onClick={() => setEditing(false)}
                style={{
                  padding: "10px 20px",
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 500,
                  letterSpacing: "-0.42px",
                  background: S.shading,
                  color: S.secondary,
                  border: "1px solid rgba(255,255,255,0.06)",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setEditing(true)}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 500,
                  letterSpacing: "-0.42px",
                  background: S.shading,
                  color: S.tertiary,
                  border: "1px solid rgba(255,255,255,0.06)",
                  cursor: "pointer",
                }}
              >
                Edit
              </button>
              {prevStatus && (
                <button
                  onClick={() => { onUpdate({ status: prevStatus }); onClose(); }}
                  style={{
                    padding: "10px 16px",
                    borderRadius: 10,
                    fontSize: 13,
                    fontWeight: 500,
                    letterSpacing: "-0.39px",
                    background: "transparent",
                    color: S.disabled,
                    border: "1px solid rgba(255,255,255,0.04)",
                    cursor: "pointer",
                  }}
                >
                  ← {STATUS_LABELS[prevStatus]}
                </button>
              )}
              {nextStatus && (
                <button
                  onClick={() => { onUpdate({ status: nextStatus }); onClose(); }}
                  style={{
                    padding: "10px 16px",
                    borderRadius: 10,
                    fontSize: 13,
                    fontWeight: 500,
                    letterSpacing: "-0.39px",
                    background: `${S.accent}20`,
                    color: S.accent,
                    border: `1px solid ${S.accent}30`,
                    cursor: "pointer",
                  }}
                >
                  {STATUS_LABELS[nextStatus]} →
                </button>
              )}
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ─── New Idea Sheet ──────────────────────────────────────────────────────────

function NewIdeaSheet({ onClose }: { onClose: () => void }) {
  const createIdea = useMutation(api.contentIdeas.create);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    hook: "",
    category: "other" as ResearchCategory,
    format: "" as "" | "short" | "medium" | "long",
    notes: "",
    stream: "",
    priority: "medium" as Priority,
  });
  const overlayRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setLoading(true);
    try {
      await createIdea({
        title: form.title.trim(),
        hook: form.hook.trim() || undefined,
        category: form.category,
        format: (form.format || undefined) as any,
        notes: form.notes.trim() || undefined,
        status: "idea",
        stream: form.stream || undefined,
        priority: form.priority,
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "10px 14px",
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 400,
    letterSpacing: "-0.42px",
    background: S.input,
    color: S.primary,
    border: "1px solid rgba(255,255,255,0.06)",
    outline: "none",
  };

  const labelStyle: React.CSSProperties = {
    fontSize: 12,
    fontWeight: 500,
    letterSpacing: "-0.36px",
    color: S.secondary,
    marginBottom: 6,
    display: "block",
  };

  return (
    <div
      ref={overlayRef}
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(12px)",
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        style={{
          background: S.page,
          borderRadius: 20,
          border: "1px solid rgba(255,255,255,0.08)",
          width: "100%",
          maxWidth: 440,
          padding: 24,
        }}
      >
        <h3 style={{ fontSize: 22, fontWeight: 500, letterSpacing: "-0.66px", color: S.primary, marginBottom: 20 }}>
          New Idea
        </h3>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={labelStyle}>Title</label>
            <input
              autoFocus
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Why French is easier than you think"
              style={inputStyle}
              required
            />
          </div>
          <div>
            <label style={labelStyle}>Hook</label>
            <textarea
              value={form.hook}
              onChange={(e) => setForm({ ...form, hook: e.target.value })}
              placeholder="Opening line or angle..."
              rows={2}
              style={{ ...inputStyle, resize: "none", fontFamily: "inherit" }}
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <label style={labelStyle}>Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as any })} style={inputStyle}>
                <option value="french">French</option>
                <option value="ai">AI</option>
                <option value="neuroscience">Neuroscience</option>
                <option value="education">Education</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Format</label>
              <select value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value as any })} style={inputStyle}>
                <option value="">—</option>
                <option value="short">Short (&lt;60s)</option>
                <option value="medium">Medium (1–5m)</option>
                <option value="long">Long (5m+)</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Stream</label>
              <select value={form.stream} onChange={(e) => setForm({ ...form, stream: e.target.value })} style={inputStyle}>
                <option value="">—</option>
                <option value="thinkbridge">ThinkBridge</option>
                <option value="personal-brand">Personal Brand</option>
                <option value="thinkfirst">ThinkFirst</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Priority</label>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as any })} style={inputStyle}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label style={labelStyle}>Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Research, references..."
              rows={3}
              style={{ ...inputStyle, resize: "none", fontFamily: "inherit" }}
            />
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <button
              type="submit"
              disabled={loading || !form.title.trim()}
              style={{
                flex: 1,
                padding: "10px 0",
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 500,
                letterSpacing: "-0.42px",
                background: S.accent,
                color: "#fff",
                border: "none",
                cursor: loading ? "wait" : "pointer",
                opacity: !form.title.trim() ? 0.4 : 1,
              }}
            >
              {loading ? "Adding…" : "Add Idea"}
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "10px 20px",
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 500,
                letterSpacing: "-0.42px",
                background: S.shading,
                color: S.secondary,
                border: "1px solid rgba(255,255,255,0.06)",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Main ────────────────────────────────────────────────────────────────────

export default function Content() {
  const allIdeas = useQuery(api.contentIdeas.list);
  const statsData = useQuery(api.contentIdeas.stats);
  const researchItems = useQuery(api.contentResearch.listByStatus, { status: "new" });
  const researchStats = useQuery(api.contentResearch.stats);

  const updateIdea = useMutation(api.contentIdeas.update);
  const promoteResearch = useMutation(api.contentResearch.promote);
  const dismissResearch = useMutation(api.contentResearch.dismiss);

  const [streamFilter, setStreamFilter] = useState<Stream>("all");
  const [view, setView] = useState<View>("pipeline");
  const [showNewIdea, setShowNewIdea] = useState(false);
  const [detailIdea, setDetailIdea] = useState<any>(null);

  const handleAdvance = useCallback(async (id: string, nextStatus: Status) => {
    await updateIdea({ id: id as any, status: nextStatus });
  }, [updateIdea]);

  const handleUpdateIdea = useCallback(async (updates: any) => {
    if (!detailIdea) return;
    await updateIdea({ id: detailIdea._id, ...updates });
    setDetailIdea(null);
  }, [detailIdea, updateIdea]);

  const filteredIdeas = useMemo(() => {
    if (!allIdeas) return [];
    if (streamFilter === "all") return allIdeas;
    return allIdeas.filter((idea) => idea.stream === streamFilter);
  }, [allIdeas, streamFilter]);

  const getColumnIdeas = useCallback(
    (status: Status) => filteredIdeas.filter((idea) => idea.status === status),
    [filteredIdeas]
  );

  const publishedThisMonth = useMemo(() => {
    if (!allIdeas) return 0;
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    return allIdeas.filter((i) => i.status === "published" && i.updatedAt >= monthStart).length;
  }, [allIdeas]);

  const inPipeline = useMemo(() => {
    if (!statsData) return 0;
    return statsData.byStatus.scripted + statsData.byStatus.filmed + statsData.byStatus.edited;
  }, [statsData]);

  const researchCount = researchStats?.byStatus.new ?? 0;

  return (
    <Layout>
      <div
        style={{
          minHeight: "100vh",
          background: S.page,
          fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>

          {/* ── Title Row ──────────────────────────────────────── */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 500, letterSpacing: "-0.78px", color: S.primary, lineHeight: "32px" }}>
                Bridgecraft
              </h1>
              <p style={{ fontSize: 13, fontWeight: 400, letterSpacing: "-0.39px", color: S.secondary, marginTop: 2 }}>
                {statsData?.total ?? 0} ideas · {publishedThisMonth} published this month
              </p>
            </div>
            <button
              onClick={() => setShowNewIdea(true)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 18px",
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 500,
                letterSpacing: "-0.39px",
                background: "rgba(255,255,255,0.08)",
                color: S.primary,
                border: "1px solid rgba(255,255,255,0.1)",
                cursor: "pointer",
                transition: "all 150ms ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.08)")}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 2V12M2 7H12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              New Idea
            </button>
          </div>

          {/* ── Stats Row ──────────────────────────────────────── */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 1,
              background: "rgba(255,255,255,0.04)",
              borderRadius: 14,
              overflow: "hidden",
              marginBottom: 24,
            }}
          >
            {[
              { label: "Total Ideas", value: statsData?.total ?? 0 },
              { label: "In Pipeline", value: inPipeline, color: S.accent },
              { label: "Published", value: publishedThisMonth, color: "#48bb78" },
              { label: "Research", value: researchCount, color: researchCount > 0 ? S.yellow : undefined },
            ].map((s) => (
              <div key={s.label} style={{ background: S.elevated, padding: "18px 20px" }}>
                <Stat label={s.label} value={s.value} color={s.color} />
              </div>
            ))}
          </div>

          {/* ── View Toggle + Stream Filter ────────────────────── */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
            {/* View tabs */}
            <div style={{ display: "flex", gap: 4, background: S.elevated, borderRadius: 10, padding: 3 }}>
              <Pill active={view === "pipeline"} onClick={() => setView("pipeline")}>
                Pipeline
              </Pill>
              <Pill active={view === "research"} onClick={() => setView("research")}>
                Research
                {researchCount > 0 && (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginLeft: 6,
                      width: 18,
                      height: 18,
                      borderRadius: 9,
                      fontSize: 11,
                      fontWeight: 500,
                      background: `${S.yellow}20`,
                      color: S.yellow,
                    }}
                  >
                    {researchCount}
                  </span>
                )}
              </Pill>
            </div>

            {/* Stream filter (only in pipeline view) */}
            {view === "pipeline" && (
              <div style={{ display: "flex", gap: 4 }}>
                {STREAMS.map((s) => (
                  <Pill key={s.id} active={streamFilter === s.id} onClick={() => setStreamFilter(s.id)}>
                    {s.label}
                  </Pill>
                ))}
              </div>
            )}
          </div>

          {/* ── Pipeline View ──────────────────────────────────── */}
          {view === "pipeline" && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(5, 1fr)",
                gap: 12,
                minHeight: 500,
              }}
            >
              {STATUS_FLOW.map((status) => {
                const colIdeas = getColumnIdeas(status);
                return (
                  <div
                    key={status}
                    style={{
                      background: S.elevated,
                      borderRadius: 16,
                      display: "flex",
                      flexDirection: "column",
                      overflow: "hidden",
                    }}
                  >
                    {/* Column header */}
                    <div
                      style={{
                        padding: "14px 14px 10px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        borderBottom: "1px solid rgba(255,255,255,0.04)",
                      }}
                    >
                      <span style={{ fontSize: 13, fontWeight: 500, letterSpacing: "-0.39px", color: S.tertiary }}>
                        {STATUS_LABELS[status]}
                      </span>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 500,
                          letterSpacing: "-0.36px",
                          color: S.disabled,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {colIdeas.length}
                      </span>
                    </div>

                    {/* Cards */}
                    <div style={{ flex: 1, padding: 8, display: "flex", flexDirection: "column", gap: 6, overflowY: "auto" }}>
                      {allIdeas === undefined ? (
                        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              border: "2px solid rgba(255,255,255,0.08)",
                              borderTopColor: S.accent,
                              borderRadius: "50%",
                              animation: "spin 0.8s linear infinite",
                            }}
                          />
                        </div>
                      ) : colIdeas.length === 0 ? (
                        <div
                          style={{
                            flex: 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 13,
                            color: S.disabled,
                            letterSpacing: "-0.39px",
                          }}
                        >
                          —
                        </div>
                      ) : (
                        colIdeas.map((idea) => (
                          <PipelineCard
                            key={idea._id}
                            idea={idea}
                            onAdvance={handleAdvance}
                            onClick={() => setDetailIdea(idea)}
                          />
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Research View ──────────────────────────────────── */}
          {view === "research" && (
            <GroupedSection
              title={`${researchCount} new research items`}
              style={{ maxWidth: 720 }}
            >
              <div style={{ paddingTop: 8 }}>
                {researchItems === undefined ? (
                  <EmptyState text="Loading…" />
                ) : researchItems.length === 0 ? (
                  <EmptyState text="Research inbox is empty" />
                ) : (
                  researchItems.map((item, i) => (
                    <div key={item._id}>
                      {i > 0 && <Separator />}
                      <ResearchRow
                        item={item}
                        onPromote={(id) => promoteResearch({ id: id as any })}
                        onDismiss={(id) => dismissResearch({ id: id as any })}
                      />
                    </div>
                  ))
                )}
              </div>
            </GroupedSection>
          )}
        </div>

        {/* ── Modals ───────────────────────────────────────────── */}
        <AnimatePresence>
          {showNewIdea && <NewIdeaSheet onClose={() => setShowNewIdea(false)} />}
          {detailIdea && (
            <DetailSheet
              idea={detailIdea}
              onClose={() => setDetailIdea(null)}
              onUpdate={handleUpdateIdea}
            />
          )}
        </AnimatePresence>

        {/* Spin animation */}
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </Layout>
  );
}