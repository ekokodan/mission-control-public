import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { FlowNodeData } from '../../types/diagram';

function DecisionNode({ data }: NodeProps) {
  const d = data as unknown as FlowNodeData;
  const color = d.color || '#eab308';

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <div className="flow-node" style={{ transform: 'rotate(45deg)', padding: '2px' }}>
        <div
          className="bg-surface/80 backdrop-blur-lg border border-border w-24 h-24 flex items-center justify-center transition-all duration-200 hover:border-white/20"
          style={{ borderColor: `${color}50` }}
        >
          <div style={{ transform: 'rotate(-45deg)' }} className="text-center px-1">
            <h3 className="text-[11px] font-medium text-white leading-tight">{d.label}</h3>
          </div>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} />
      <Handle type="source" position={Position.Right} id="right" />
      <Handle type="target" position={Position.Left} id="left" />
    </>
  );
}

export default memo(DecisionNode);
