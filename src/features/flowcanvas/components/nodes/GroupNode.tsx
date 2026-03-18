import { memo } from 'react';
import { type NodeProps } from '@xyflow/react';
import type { FlowNodeData } from '../../types/diagram';

function GroupNode({ data }: NodeProps) {
  const d = data as unknown as FlowNodeData;
  const color = d.color || '#6366f1';

  return (
    <div
      className="flow-node rounded-2xl border-2 border-dashed px-6 pt-10 pb-6 min-w-[200px] min-h-[120px]"
      style={{
        borderColor: `${color}30`,
        background: `${color}05`,
      }}
    >
      <div
        className="absolute top-3 left-4 text-[10px] font-semibold uppercase tracking-widest"
        style={{ color: `${color}80` }}
      >
        {d.icon && <span className="mr-1">{d.icon}</span>}
        {d.label}
      </div>
    </div>
  );
}

export default memo(GroupNode);
