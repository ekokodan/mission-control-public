import { useState } from 'react';
import { Cloud, Trash2, Copy, ChevronDown, ChevronRight } from 'lucide-react';
import type { Id } from '../../../../convex/_generated/dataModel';

interface DiagramEntry {
  _id: Id<"diagrams">;
  name: string;
  project?: string;
  updatedAt: number;
}

interface DiagramsPanelProps {
  diagrams: DiagramEntry[];
  currentDiagramId: string | null;
  onLoad: (diagram: DiagramEntry) => void;
  onDelete: (id: Id<"diagrams">) => void;
  onDuplicate: (id: Id<"diagrams">) => void;
}

export default function DiagramsPanel({
  diagrams,
  currentDiagramId,
  onLoad,
  onDelete,
  onDuplicate,
}: DiagramsPanelProps) {
  const [expanded, setExpanded] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState<Id<"diagrams"> | null>(null);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (diagrams.length === 0) {
    return (
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/30 mb-2">
          <Cloud size={12} />
          Cloud Diagrams
        </div>
        <p className="text-[11px] text-white/25 italic">No saved diagrams yet</p>
      </div>
    );
  }

  return (
    <div className="px-4 py-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/30 mb-2 w-full hover:text-white/50 transition-colors"
      >
        {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        <Cloud size={12} />
        Cloud Diagrams ({diagrams.length})
      </button>

      {expanded && (
        <div className="space-y-1.5 max-h-[300px] overflow-y-auto">
          {diagrams.map((diagram) => (
            <div
              key={diagram._id}
              className={`group relative rounded-lg transition-colors ${
                currentDiagramId === diagram._id
                  ? 'bg-[#6366f1]/20 border border-[#6366f1]/40'
                  : 'bg-white/5 hover:bg-white/10 border border-transparent'
              }`}
            >
              <button
                onClick={() => onLoad(diagram)}
                className="w-full text-left px-3 py-2 pr-20"
              >
                <span className="block text-xs text-white/80 truncate">
                  {diagram.name}
                </span>
                <span className="flex items-center gap-2 text-[10px] text-white/30 mt-0.5">
                  {diagram.project && (
                    <>
                      <span className="truncate max-w-[80px]">{diagram.project}</span>
                      <span>•</span>
                    </>
                  )}
                  <span>{formatDate(diagram.updatedAt)}</span>
                </span>
              </button>

              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDuplicate(diagram._id);
                  }}
                  className="p-1.5 rounded hover:bg-white/10 text-white/40 hover:text-white/70 transition-colors"
                  title="Duplicate"
                >
                  <Copy size={12} />
                </button>
                {confirmDelete === diagram._id ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(diagram._id);
                      setConfirmDelete(null);
                    }}
                    className="p-1.5 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors text-[10px]"
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmDelete(diagram._id);
                      setTimeout(() => setConfirmDelete(null), 3000);
                    }}
                    className="p-1.5 rounded hover:bg-red-500/20 text-white/40 hover:text-red-400 transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
