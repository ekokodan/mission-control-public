import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { formatDistanceToNow } from "date-fns";
import { Activity } from "lucide-react";

export default function AgentRoster() {
  const agents = useQuery(api.agents.list);

  const getStatusDot = (status: string) => {
    const active = status === "active" || status === "running";
    return (
      <div
        className={`w-2 h-2 rounded-full ${
          active ? "bg-green animate-pulse" : "bg-muted/40"
        }`}
      />
    );
  };

  return (
    <div className="bg-surface/80 backdrop-blur border border-border rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-4 h-4 text-blue" />
        <h3 className="text-xs uppercase tracking-[0.15em] text-muted font-mono">
          Agent Roster
        </h3>
        <span className="ml-auto text-xs text-muted font-mono">
          {agents?.filter((a) => a.status === "active" || a.status === "running").length || 0} active
        </span>
      </div>

      {/* Horizontal scrollable row */}
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
        {agents === undefined ? (
          <div className="text-center w-full py-4 text-muted text-sm">Loading...</div>
        ) : agents.length === 0 ? (
          <div className="text-center w-full py-4 text-muted text-sm">No agents yet</div>
        ) : (
          agents.map((agent) => {
            const isActive = agent.status === "active" || agent.status === "running";
            return (
              <div
                key={agent._id}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all flex-shrink-0 ${
                  isActive
                    ? "bg-green/[0.05] border-green/20 shadow-sm"
                    : "bg-surface-light border-border/50"
                }`}
              >
                {getStatusDot(agent.status)}
                <div>
                  <p className="text-sm font-medium text-white/90 whitespace-nowrap">
                    {agent.label || agent.sessionKey.slice(0, 12)}
                  </p>
                  <p className="text-xs text-muted">{agent.model}</p>
                </div>
                <div className="text-right border-l border-border/50 pl-3 ml-1">
                  <p className="text-xs font-mono text-white/70">
                    ${agent.cost.toFixed(4)}
                  </p>
                  <p className="text-xs text-muted">
                    {formatDistanceToNow(agent.lastActivity, { addSuffix: false })}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
