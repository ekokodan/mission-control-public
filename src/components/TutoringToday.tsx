import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { format } from "date-fns";
import { GraduationCap, Check, AlertTriangle, Clock, Calendar } from "lucide-react";

export default function TutoringToday() {
  const sessions = useQuery(api.tutoringSessions.listToday);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "prep_ready":
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-green/10 border border-green/20 text-green text-xs rounded-full font-mono">
            <Check className="w-3 h-3" />
            Ready
          </span>
        );
      case "prep_needed":
      case "scheduled":
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-orange/10 border border-orange/20 text-orange text-xs rounded-full font-mono">
            <AlertTriangle className="w-3 h-3" />
            Prep
          </span>
        );
      case "in_progress":
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-blue/10 border border-blue/20 text-blue text-xs rounded-full font-mono">
            <div className="w-1.5 h-1.5 rounded-full bg-blue animate-pulse" />
            Live
          </span>
        );
      case "completed":
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-purple/10 border border-purple/20 text-purple text-xs rounded-full font-mono">
            <Check className="w-3 h-3" />
            Done
          </span>
        );
      default:
        return null;
    }
  };

  const isCurrentOrNext = (session: any) => {
    const now = Date.now();
    return session.scheduledAt <= now && session.status !== "completed";
  };

  return (
    <div className="bg-surface/80 backdrop-blur border border-border rounded-2xl p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-4 h-4 text-pink" />
          <h3 className="text-xs uppercase tracking-[0.15em] text-muted font-mono">
            Today's Sessions
          </h3>
        </div>
        <span className="text-xs text-muted font-mono">{sessions?.length || 0}</span>
      </div>

      {/* Timeline */}
      <div className="relative space-y-3 max-h-[400px] overflow-y-auto pr-2">
        {/* Timeline line */}
        {sessions && sessions.length > 0 && (
          <div className="absolute left-[15px] top-4 bottom-4 w-px bg-border" />
        )}

        {sessions === undefined ? (
          <div className="text-center py-8 text-muted text-sm">Loading...</div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-12 text-muted">
            <Calendar className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No sessions today</p>
          </div>
        ) : (
          sessions.map((session) => {
            const isCurrent = isCurrentOrNext(session);
            return (
              <div
                key={session._id}
                className={`relative pl-10 pb-2 transition-all ${
                  isCurrent
                    ? "bg-pink/[0.05] -ml-3 -mr-3 pl-13 pr-3 py-3 rounded-xl border border-pink/10"
                    : ""
                }`}
              >
                {/* Timeline marker */}
                <div
                  className={`absolute left-0 top-1.5 w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                    isCurrent
                      ? "bg-pink border-pink shadow-lg shadow-pink/20 scale-110"
                      : session.status === "completed"
                      ? "bg-purple/20 border-purple/30"
                      : "bg-surface border-border"
                  }`}
                >
                  {isCurrent ? (
                    <Clock className="w-4 h-4 text-white" />
                  ) : session.status === "completed" ? (
                    <Check className="w-4 h-4 text-purple" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-muted" />
                  )}
                </div>

                {/* Content */}
                <div>
                  <div className="flex items-start justify-between mb-1">
                    <div>
                      <p className="font-semibold text-white/90 text-sm">
                        {session.studentName}
                      </p>
                      <p className="text-xs text-muted">{session.subject}</p>
                    </div>
                    {getStatusBadge(session.status)}
                  </div>

                  <div className="flex items-center gap-3 text-xs mt-2">
                    <span className="text-muted font-mono">
                      {format(session.scheduledAt, "h:mm a")}
                    </span>
                    <span className="text-muted/60">•</span>
                    <span className="text-muted">{session.duration} min</span>
                  </div>

                  {/* Prep indicators */}
                  <div className="flex gap-1.5 mt-2">
                    <div
                      className={`flex-1 h-1 rounded-full transition-all ${
                        session.prepStatus.transcriptFound
                          ? "bg-green/50"
                          : "bg-surface"
                      }`}
                      title="Transcript"
                    />
                    <div
                      className={`flex-1 h-1 rounded-full transition-all ${
                        session.prepStatus.promptGenerated
                          ? "bg-green/50"
                          : "bg-surface"
                      }`}
                      title="Prompt"
                    />
                    <div
                      className={`flex-1 h-1 rounded-full transition-all ${
                        session.prepStatus.artifactsReady
                          ? "bg-green/50"
                          : "bg-surface"
                      }`}
                      title="Artifacts"
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
