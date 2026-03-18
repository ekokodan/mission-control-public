import { Copy, Trash2, Palette, Pencil } from 'lucide-react';

interface ContextMenuProps {
  x: number;
  y: number;
  nodeId?: string;
  edgeId?: string;
  onEdit: () => void;
  onDuplicate?: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export default function ContextMenu({ x, y, nodeId, edgeId, onEdit, onDuplicate, onDelete, onClose }: ContextMenuProps) {
  const items = [
    { label: 'Edit', icon: <Pencil size={13} />, action: onEdit },
    ...(nodeId && onDuplicate ? [{ label: 'Duplicate', icon: <Copy size={13} />, action: onDuplicate }] : []),
    { label: 'Delete', icon: <Trash2 size={13} />, action: onDelete, danger: true },
  ];

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} onContextMenu={(e) => { e.preventDefault(); onClose(); }} />
      <div
        className="fixed z-50 bg-surface border border-border rounded-lg shadow-xl shadow-black/40 py-1 min-w-[140px]"
        style={{ left: x, top: y }}
      >
        {items.map((item) => (
          <button
            key={item.label}
            onClick={() => { item.action(); onClose(); }}
            className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-xs text-left transition-colors ${
              (item as any).danger
                ? 'text-red-400/70 hover:bg-red-500/10 hover:text-red-400'
                : 'text-white/60 hover:bg-white/5 hover:text-white'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
    </>
  );
}
