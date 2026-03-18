import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Node as RFNode } from '@xyflow/react';
import type { FlowNodeData, BadgeVariant } from '../types/diagram';

interface NodeEditorProps {
  node: RFNode;
  onUpdate: (id: string, data: Partial<FlowNodeData>) => void;
  onClose: () => void;
  onDelete: (id: string) => void;
}

const colorPresets = [
  '#6366f1', '#ec4899', '#22c55e', '#06b6d4', '#a855f7',
  '#f97316', '#eab308', '#ef4444', '#14b8a6', '#3b82f6',
];

export default function NodeEditor({ node, onUpdate, onClose, onDelete }: NodeEditorProps) {
  const data = node.data as unknown as FlowNodeData;
  const [label, setLabel] = useState(data.label || '');
  const [description, setDescription] = useState(data.description || '');
  const [icon, setIcon] = useState(data.icon || '');
  const [service, setService] = useState(data.service || '');
  const [cost, setCost] = useState(data.cost || '');
  const [color, setColor] = useState(data.color || '#6366f1');
  const [badgeText, setBadgeText] = useState(data.badge?.text || '');
  const [badgeVariant, setBadgeVariant] = useState<BadgeVariant>(data.badge?.variant || 'info');

  // Reset when node changes
  useEffect(() => {
    const d = node.data as unknown as FlowNodeData;
    setLabel(d.label || '');
    setDescription(d.description || '');
    setIcon(d.icon || '');
    setService(d.service || '');
    setCost(d.cost || '');
    setColor(d.color || '#6366f1');
    setBadgeText(d.badge?.text || '');
    setBadgeVariant(d.badge?.variant || 'info');
  }, [node.id]);

  const apply = () => {
    onUpdate(node.id, {
      label,
      description: description || undefined,
      icon: icon || undefined,
      service: service || undefined,
      cost: cost || undefined,
      color,
      badge: badgeText ? { text: badgeText, variant: badgeVariant } : undefined,
    });
  };

  // Auto-apply on change
  useEffect(() => {
    const t = setTimeout(apply, 300);
    return () => clearTimeout(t);
  }, [label, description, icon, service, cost, color, badgeText, badgeVariant]);

  return (
    <div className="absolute top-4 right-4 z-20 w-72 bg-surface border border-border rounded-xl shadow-2xl shadow-black/50 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-white/50">Edit Node</h3>
        <button onClick={onClose} className="p-1 rounded hover:bg-white/10 text-white/40 transition-colors">
          <X size={14} />
        </button>
      </div>

      {/* Fields */}
      <div className="p-4 space-y-3 max-h-[60vh] overflow-y-auto">
        <Field label="Icon (emoji)" value={icon} onChange={setIcon} placeholder="🧠" />
        <Field label="Label" value={label} onChange={setLabel} placeholder="Node name" />
        <Field label="Service" value={service} onChange={setService} placeholder="e.g. Gemini 2.5 Flash" />
        <Field label="Description" value={description} onChange={setDescription} placeholder="Short description" multiline />
        <Field label="Cost" value={cost} onChange={setCost} placeholder="e.g. $0.001/call" />

        {/* Color */}
        <div>
          <label className="text-[10px] uppercase tracking-widest text-white/30 block mb-1.5">Color</label>
          <div className="flex flex-wrap gap-1.5">
            {colorPresets.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-6 h-6 rounded-md border-2 transition-all ${
                  color === c ? 'border-white scale-110' : 'border-transparent'
                }`}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>

        {/* Badge */}
        <Field label="Badge text" value={badgeText} onChange={setBadgeText} placeholder="e.g. Free — 10K MAU" />
        {badgeText && (
          <div>
            <label className="text-[10px] uppercase tracking-widest text-white/30 block mb-1.5">Badge style</label>
            <div className="flex gap-1.5">
              {(['free', 'paid', 'variable', 'info'] as BadgeVariant[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setBadgeVariant(v)}
                  className={`text-[10px] px-2 py-1 rounded-md border transition-colors ${
                    badgeVariant === v ? 'border-white/40 bg-white/10' : 'border-border bg-white/5 text-white/40'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-border">
        <button
          onClick={() => { onDelete(node.id); onClose(); }}
          className="w-full text-center text-xs text-red-400/60 hover:text-red-400 transition-colors py-1"
        >
          Delete node
        </button>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  const cls =
    'w-full bg-white/5 border border-border rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-accent/50 placeholder:text-white/15 transition-colors';

  return (
    <div>
      <label className="text-[10px] uppercase tracking-widest text-white/30 block mb-1.5">{label}</label>
      {multiline ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={2} className={`${cls} resize-none`} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={cls} />
      )}
    </div>
  );
}
