import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Edge as RFEdge } from '@xyflow/react';
import type { EdgeVariant } from '../types/diagram';

interface EdgeEditorProps {
  edge: RFEdge;
  onUpdate: (id: string, data: Record<string, unknown>) => void;
  onClose: () => void;
  onDelete: (id: string) => void;
}

const colorPresets = [
  '#555566', '#6366f1', '#ec4899', '#22c55e', '#06b6d4',
  '#a855f7', '#f97316', '#eab308', '#ef4444', '#3b82f6',
];

const variants: { value: EdgeVariant; label: string }[] = [
  { value: 'solid', label: 'Solid' },
  { value: 'dashed', label: 'Dashed' },
  { value: 'animated', label: 'Animated' },
];

export default function EdgeEditor({ edge, onUpdate, onClose, onDelete }: EdgeEditorProps) {
  const data = (edge.data || {}) as Record<string, unknown>;
  const [label, setLabel] = useState((data.label as string) || '');
  const [variant, setVariant] = useState<EdgeVariant>((data.variant as EdgeVariant) || 'solid');
  const [color, setColor] = useState((data.color as string) || '#555566');

  useEffect(() => {
    const d = (edge.data || {}) as Record<string, unknown>;
    setLabel((d.label as string) || '');
    setVariant((d.variant as EdgeVariant) || 'solid');
    setColor((d.color as string) || '#555566');
  }, [edge.id]);

  useEffect(() => {
    const t = setTimeout(() => {
      onUpdate(edge.id, { label: label || undefined, variant, color });
    }, 300);
    return () => clearTimeout(t);
  }, [label, variant, color]);

  return (
    <div className="absolute top-4 right-4 z-20 w-64 bg-surface border border-border rounded-xl shadow-2xl shadow-black/50 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-white/50">Edit Edge</h3>
        <button onClick={onClose} className="p-1 rounded hover:bg-white/10 text-white/40 transition-colors">
          <X size={14} />
        </button>
      </div>

      <div className="p-4 space-y-3">
        <div>
          <label className="text-[10px] uppercase tracking-widest text-white/30 block mb-1.5">Label</label>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Edge label"
            className="w-full bg-white/5 border border-border rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-accent/50 placeholder:text-white/15"
          />
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-widest text-white/30 block mb-1.5">Style</label>
          <div className="flex gap-1.5">
            {variants.map((v) => (
              <button
                key={v.value}
                onClick={() => setVariant(v.value)}
                className={`text-[10px] px-3 py-1.5 rounded-md border transition-colors ${
                  variant === v.value
                    ? 'border-accent/40 bg-accent/10 text-accent'
                    : 'border-border bg-white/5 text-white/40'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-widest text-white/30 block mb-1.5">Color</label>
          <div className="flex flex-wrap gap-1.5">
            {colorPresets.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-5 h-5 rounded-md border-2 transition-all ${
                  color === c ? 'border-white scale-110' : 'border-transparent'
                }`}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 py-3 border-t border-border">
        <button
          onClick={() => { onDelete(edge.id); onClose(); }}
          className="w-full text-center text-xs text-red-400/60 hover:text-red-400 transition-colors py-1"
        >
          Delete edge
        </button>
      </div>
    </div>
  );
}
