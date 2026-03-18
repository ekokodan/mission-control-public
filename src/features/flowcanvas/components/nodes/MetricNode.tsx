import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { FlowNodeData } from '../../types/diagram';

function MetricNode({ data }: NodeProps) {
  const d = data as unknown as FlowNodeData;
  const color = d.color || '#22c55e';

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <div
        className="flow-node bg-surface/80 backdrop-blur-lg border border-border rounded-xl px-4 py-3 text-center min-w-[120px] transition-all duration-200 hover:border-white/20"
        style={{ borderColor: `${color}40` }}
      >
        {d.icon && <span className="text-sm mb-1 block">{d.icon}</span>}
        <div className="text-xl font-bold" style={{ color }}>{d.cost || d.label}</div>
        {d.description && (
          <p className="text-[10px] text-white/40 mt-0.5">{d.description}</p>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} />
    </>
  );
}

export default memo(MetricNode);
