import { Handle, Position } from '@xyflow/react';

interface ImageNodeData {
  label: string;
  src?: string;
  icon?: string;
  color?: string;
  width?: number;
  height?: number;
  [key: string]: unknown;
}

export default function ImageNode({ data }: { data: ImageNodeData }) {
  const color = data.color || '#6366f1';
  const w = data.width || 120;
  const h = data.height || 80;

  return (
    <div className="flow-node bg-surface/80 backdrop-blur-lg border border-border rounded-xl p-2 transition-all duration-200 hover:border-white/20">
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />

      <div className="flex flex-col items-center gap-1.5">
        {data.src ? (
          <img
            src={data.src}
            alt={data.label}
            style={{ width: w, height: h, objectFit: 'contain' }}
            className="rounded"
          />
        ) : (
          <div
            className="flex items-center justify-center rounded-lg text-3xl"
            style={{ width: w, height: h, backgroundColor: `${color}15` }}
          >
            {data.icon || '🖼️'}
          </div>
        )}
        {data.label && (
          <p className="text-[11px] text-white/60 text-center font-medium">{data.label}</p>
        )}
      </div>
    </div>
  );
}
