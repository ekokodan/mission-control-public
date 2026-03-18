import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { FlowNodeData } from '../../types/diagram';

function ProcessNode({ data }: NodeProps) {
  const d = data as unknown as FlowNodeData;
  const color = d.color || '#6366f1';

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <div
        className="flow-node bg-surface/80 backdrop-blur-lg border border-border rounded-2xl px-5 py-3 min-w-[140px] text-center transition-all duration-200 hover:border-white/20"
        style={{ borderColor: `${color}40` }}
      >
        {d.icon && <span className="text-lg mr-2">{d.icon}</span>}
        <h3 className="text-sm font-medium text-white inline">{d.label}</h3>
        {d.description && (
          <p className="text-[11px] text-white/40 mt-1">{d.description}</p>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} />
      <Handle type="source" position={Position.Right} id="right" />
      <Handle type="target" position={Position.Left} id="left" />
    </>
  );
}

export default memo(ProcessNode);
