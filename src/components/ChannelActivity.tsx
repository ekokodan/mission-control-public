import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { formatDistanceToNow } from "date-fns";
import { MessageSquare, Hash } from "lucide-react";

export default function ChannelActivity() {
  const recentMessages = useQuery(api.channels.getAllRecentMessages, { limit: 5 });
  const [expandedMessage, setExpandedMessage] = useState<string | null>(null);

  if (!recentMessages) {
    return (
      <div className="bg-surface/80 backdrop-blur border border-border rounded-2xl p-5 h-full">
        <div className="flex items-center gap-2 mb-4">
          <MessageSquare className="w-4 h-4 text-blue" />
          <h3 className="text-xs uppercase tracking-[0.15em] text-muted font-mono">
            Channel Activity
          </h3>
        </div>
        <div className="flex items-center justify-center h-48 text-muted text-sm">Loading...</div>
      </div>
    );
  }

  return (
    <div className="bg-surface/80 backdrop-blur border border-border rounded-2xl p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-blue" />
          <h3 className="text-xs uppercase tracking-[0.15em] text-muted font-mono">
            Channel Activity
          </h3>
        </div>
        <span className="text-xs text-muted font-mono">{recentMessages.length} recent</span>
      </div>

      <div className="space-y-2 max-h-[600px] overflow-y-auto">
        {recentMessages.length === 0 ? (
          <div className="text-center py-12 text-muted">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No messages yet</p>
            <p className="text-xs mt-1 opacity-60">Activity from Discord will appear here</p>
          </div>
        ) : (
          recentMessages.map((msg) => {
            const isExpanded = expandedMessage === msg._id;
            const timeAgo = formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true });
            const isAgent = msg.isAgent;
            const isBot = msg.isBot;

            return (
              <div
                key={msg._id}
                onClick={() => setExpandedMessage(isExpanded ? null : msg._id)}
                className={`p-3 rounded-xl cursor-pointer transition-all ${
                  isAgent
                    ? "bg-purple/[0.08] border border-purple/20 hover:bg-purple/[0.12]"
                    : isBot
                    ? "bg-blue/[0.05] border border-blue/10 hover:bg-blue/[0.08]"
                    : "bg-surface-light border border-border/50 hover:bg-surface-hover"
                }`}
              >
                {/* Header */}
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    {/* Channel badge */}
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface text-muted text-xs font-mono flex-shrink-0">
                      <Hash className="w-3 h-3" />
                      {msg.channelName || "unknown"}
                    </span>
                    {/* Author */}
                    <span
                      className={`text-xs font-medium truncate ${
                        isAgent
                          ? "text-purple"
                          : isBot
                          ? "text-blue"
                          : "text-white/80"
                      }`}
                    >
                      {isAgent ? "🦋 Molt" : msg.authorName}
                    </span>
                  </div>
                  {/* Time */}
                  <span className="text-xs text-muted/60 font-mono flex-shrink-0">{timeAgo}</span>
                </div>

                {/* Message content */}
                <p
                  className={`text-sm text-white/70 transition-all ${
                    isExpanded ? "" : "line-clamp-2"
                  }`}
                >
                  {msg.content || (msg.hasAttachments ? "📎 [attachment]" : "[empty message]")}
                </p>

                {/* Expand indicator */}
                {msg.content && msg.content.length > 100 && (
                  <p className="text-xs text-muted/50 mt-1 hover:text-muted transition-colors">
                    {isExpanded ? "Show less" : "Show more..."}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
