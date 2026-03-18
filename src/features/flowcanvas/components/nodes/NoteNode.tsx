import { memo } from 'react';
import { type NodeProps } from '@xyflow/react';
import type { FlowNodeData } from '../../types/diagram';

function NoteNode({ data }: NodeProps) {
  const d = data as unknown as FlowNodeData;

  return (
    <div className="flow-node bg-yellow-500/5 border border-yellow-500/20 rounded-lg px-3 py-2 max-w-[200px] italic">
      <p className="text-[11px] text-yellow-200/60 leading-relaxed">{d.label}</p>
    </div>
  );
}

export default memo(NoteNode);
