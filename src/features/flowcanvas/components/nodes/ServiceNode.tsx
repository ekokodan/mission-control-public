import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { FlowNodeData, BadgeVariant } from '../../types/diagram';

const badgeStyles: Record<BadgeVariant, string> = {
  free: 'bg-green-500/15 text-green-400',
  paid: 'bg-orange-500/15 text-orange-400',
  variable: 'bg-yellow-500/15 text-yellow-400',
  info: 'bg-accent/15 text-accent-light',
};

function ServiceNode({ data }: NodeProps) {
  const d = data as unknown as FlowNodeData;
  const color = d.color || '#6366f1';

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <div
        className="flow-node bg-surface/80 backdrop-blur-lg border border-border rounded-xl px-4 py-3 min-w-[160px] max-w-[240px] transition-all duration-200 hover:border-white/20"
        style={{ borderTopColor: color, borderTopWidth: '2px' }}
      >
        {d.icon && (
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center text-lg mb-2"
            style={{ background: `${color}20`, color }}
          >
            {d.icon}
          </div>
        )}
        <h3 className="text-sm font-semibold text-white leading-tight">{d.label}</h3>
        {d.service && (
          <p className="text-[11px] text-accent-light mt-0.5">{d.service}</p>
        )}
        {d.description && (
          <p className="text-[11px] text-white/40 mt-1 leading-relaxed">{d.description}</p>
        )}
        {d.badge && (
          <span className={`inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full ${badgeStyles[d.badge.variant]}`}>
            {d.badge.text}
          </span>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} />
      <Handle type="source" position={Position.Right} id="right" />
      <Handle type="target" position={Position.Left} id="left" />
    </>
  );
}

export default memo(ServiceNode);
