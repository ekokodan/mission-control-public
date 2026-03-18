import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { FlowNodeData } from '../../types/diagram';

function DataNode({ data }: NodeProps) {
  const d = data as unknown as FlowNodeData;
  const color = d.color || '#06b6d4';

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <div className="flow-node flex flex-col items-center transition-all duration-200">
        {/* Cylinder top */}
        <div
          className="w-[140px] h-5 rounded-[50%] border border-border relative z-10"
          style={{ background: `${color}15`, borderColor: `${color}40` }}
        />
        {/* Cylinder body */}
        <div
          className="w-[140px] -mt-2.5 px-4 py-3 pt-5 border-x border-b border-border rounded-b-lg text-center bg-surface/80 backdrop-blur-lg"
          style={{ borderColor: `${color}40` }}
        >
          {d.icon && <span className="text-lg">{d.icon}</span>}
          <h3 className="text-sm font-medium text-white">{d.label}</h3>
          {d.service && (
            <p className="text-[10px] mt-0.5" style={{ color }}>{d.service}</p>
          )}
          {d.badge && (
            <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400">
              {d.badge.text}
            </span>
          )}
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} />
      <Handle type="source" position={Position.Right} id="right" />
      <Handle type="target" position={Position.Left} id="left" />
    </>
  );
}

export default memo(DataNode);
