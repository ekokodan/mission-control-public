import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import Layout from "../components/Layout";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  Hash,
  Volume2,
  Users,
  GitBranch,
  MessageCircle,
  ChevronDown,
  Bot,
  User,
  Clock,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function relativeTime(ts: number): string {
  return formatDistanceToNow(new Date(ts), { addSuffix: true });
}

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`bg-white/[0.04] rounded animate-pulse ${className}`} />;
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
};

// ─── Channel Type Icon + Badge ─────────────────────────────────────────────────

function ChannelTypeIcon({ type }: { type: string }) {
  const cls = "w-4 h-4";
  switch (type) {
    case "text":    return <Hash className={cls} />;
    case "voice":   return <Volume2 className={cls} />;
    case "dm":      return <MessageCircle className={cls} />;
    case "group":   return <Users className={cls} />;
    case "thread":  return <GitBranch className={cls} />;
    default:        return <MessageSquare className={cls} />;
  }
}

function ChannelTypeBadge({ type }: { type: string }) {
  const styles: Record<string, string> = {
    text:   "bg-blue/10 text-blue border-blue/20",
    voice:  "bg-green/10 text-green border-green/20",
    dm:     "bg-purple/10 text-purple border-purple/20",
    group:  "bg-orange/10 text-orange border-orange/20",
    thread: "bg-cyan/10 text-cyan border-cyan/20",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border capitalize ${styles[type] ?? "bg-white/[0.05] text-muted border-white/[0.06]"}`}>
      {type}
    </span>
  );
}

// ─── Recent Message Row ────────────────────────────────────────────────────────

function MessageRow({ msg }: { msg: any }) {
  return (
    <div className="flex items-start gap-2.5 py-2">
      <div className="w-6 h-6 rounded-full bg-white/[0.04] border border-white/[0.06] flex items-center justify-center shrink-0 mt-0.5">
        {msg.isAgent ? (
          <Bot className="w-3 h-3 text-blue" />
        ) : (
          <User className="w-3 h-3 text-muted" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className={`text-xs font-semibold ${msg.isAgent ? "text-blue" : "text-white/70"}`}>
            {msg.authorName}
          </span>
          <span className="text-[10px] text-muted">{relativeTime(msg.createdAt)}</span>
        </div>
        <p className="text-xs text-muted mt-0.5 line-clamp-2">{msg.content}</p>
      </div>
    </div>
  );
}

// ─── Channel Card ─────────────────────────────────────────────────────────────

function ChannelCard({ channel }: { channel: any }) {
  const [expanded, setExpanded] = useState(false);
  const recentMsgs = useQuery(
    api.channels.getRecentMessages,
    expanded ? { channelId: channel._id, limit: 5 } : "skip"
  );

  return (
    <motion.div
      layout
      variants={fadeUp}
      className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl overflow-hidden"
    >
      {/* Top accent */}
      <div className="h-0.5 bg-gradient-to-r from-blue/20 via-blue/5 to-transparent" />

      {/* Card header — clickable to expand */}
      <div
        className="p-5 cursor-pointer hover:bg-white/[0.01] transition-colors"
        onClick={() => setExpanded((e) => !e)}
      >
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className="w-10 h-10 rounded-xl bg-blue/10 text-blue flex items-center justify-center shrink-0">
            <ChannelTypeIcon type={channel.type} />
          </div>

          {/* Name + guild */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-white/90 text-sm truncate max-w-[200px]">
                #{channel.name}
              </h3>
              <ChannelTypeBadge type={channel.type} />
            </div>
            {channel.guildName && (
              <p className="text-xs text-muted mt-0.5">{channel.guildName}</p>
            )}
          </div>

          {/* Stats + chevron */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-mono font-bold text-white/70">
                {channel.messageCount.toLocaleString()}
              </p>
              <p className="text-[11px] text-muted">messages</p>
            </div>
            {channel.lastMessageAt && (
              <div className="text-right hidden md:block">
                <p className="text-[11px] text-muted">{relativeTime(channel.lastMessageAt)}</p>
                <p className="text-[10px] text-muted/50">last activity</p>
              </div>
            )}
            <motion.div
              animate={{ rotate: expanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="w-4 h-4 text-muted" />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Expandable message history */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="messages"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-white/[0.06] overflow-hidden bg-white/[0.01]"
          >
            <div className="px-5 pt-3 pb-4">
              <p className="text-[11px] uppercase tracking-widest text-muted/50 mb-2">
                Recent Messages
              </p>
              {recentMsgs === undefined ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-2.5">
                      <Skeleton className="w-6 h-6 rounded-full shrink-0" />
                      <div className="flex-1 space-y-1">
                        <Skeleton className="h-2.5 w-24" />
                        <Skeleton className="h-2 w-48" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : recentMsgs.length === 0 ? (
                <p className="text-xs text-muted py-3 text-center">No messages recorded</p>
              ) : (
                <div className="divide-y divide-white/[0.03]">
                  {[...recentMsgs].reverse().map((msg) => (
                    <MessageRow key={msg._id} msg={msg} />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function Comms() {
  const channels = useQuery(api.channels.list);
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const allTypes = ["all", "text", "dm", "thread", "voice", "group"];

  const filtered = (channels ?? []).filter(
    (c) => typeFilter === "all" || c.type === typeFilter
  );

  const typeCounts = (channels ?? []).reduce((acc, c) => {
    acc[c.type] = (acc[c.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalMessages = (channels ?? []).reduce((sum, c) => sum + c.messageCount, 0);

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 max-w-5xl space-y-8">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <h1 className="font-sans text-2xl font-bold text-white">Comms</h1>
          <p className="text-muted text-sm mt-1">Discord channels and message activity</p>
        </motion.div>

        {/* ── Stats Row ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4"
        >
          {[
            {
              label: "Channels",
              value: channels?.length ?? "—",
              icon: Hash,
              color: "text-blue",
            },
            {
              label: "Total Messages",
              value: channels ? totalMessages.toLocaleString() : "—",
              icon: MessageSquare,
              color: "text-purple",
            },
            {
              label: "DMs",
              value: channels ? (typeCounts["dm"] ?? 0) : "—",
              icon: MessageCircle,
              color: "text-cyan",
            },
            {
              label: "Threads",
              value: channels ? (typeCounts["thread"] ?? 0) : "—",
              icon: GitBranch,
              color: "text-orange",
            },
          ].map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl p-5"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] text-muted uppercase tracking-wider">{label}</span>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              {channels === undefined ? (
                <Skeleton className="h-7 w-12" />
              ) : (
                <p className="text-2xl font-bold text-white font-mono">{value}</p>
              )}
            </div>
          ))}
        </motion.div>

        {/* ── Type Filter ── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-2 flex-wrap"
        >
          {allTypes.map((type) => {
            const count = type === "all" ? channels?.length : typeCounts[type];
            return (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all capitalize ${
                  typeFilter === type
                    ? "bg-white/[0.08] text-white"
                    : "text-muted hover:text-white/60"
                }`}
              >
                {type === "all" ? "All" : type}
                {count !== undefined && count > 0 && (
                  <span className="ml-1.5 text-muted text-[11px]">({count})</span>
                )}
              </button>
            );
          })}
        </motion.div>

        {/* ── Channel Cards ── */}
        {channels === undefined ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4">
              <MessageSquare className="w-8 h-8 text-muted" />
            </div>
            <p className="text-muted text-sm">
              {typeFilter === "all" ? "No channels synced yet" : `No ${typeFilter} channels`}
            </p>
            <p className="text-muted/50 text-xs mt-1">Channels appear here once Moltbot syncs them</p>
          </motion.div>
        ) : (
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="space-y-3"
          >
            {filtered.map((channel) => (
              <ChannelCard key={channel._id} channel={channel} />
            ))}
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
