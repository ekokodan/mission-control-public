export type NodeVariant = 'service' | 'process' | 'decision' | 'data' | 'note' | 'metric' | 'group' | 'image';
export type EdgeVariant = 'solid' | 'dashed' | 'animated';
export type LayoutDirection = 'TB' | 'LR' | 'BT' | 'RL';
export type BadgeVariant = 'free' | 'paid' | 'variable' | 'info';

export interface FlowNodeData {
  label: string;
  description?: string;
  icon?: string;
  service?: string;
  cost?: string;
  color?: string;
  badge?: { text: string; variant: BadgeVariant };
  groupId?: string;
}

export interface FlowEdgeData {
  label?: string;
  variant?: EdgeVariant;
  color?: string;
}

export interface FlowGroup {
  id: string;
  label: string;
  color: string;
  nodeIds: string[];
}

export interface PresentationStep {
  label: string;
  visibleNodes: string[];
  visibleEdges: string[];
  focusGroup?: string;
  annotation?: string;
}

export interface FlowDiagram {
  id: string;
  name: string;
  project: string;
  description?: string;
  direction: LayoutDirection;
  nodes: Array<{
    id: string;
    type: NodeVariant;
    position?: { x: number; y: number };
    data: FlowNodeData;
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    data?: FlowEdgeData;
  }>;
  groups: FlowGroup[];
  presentation?: PresentationStep[];
  metadata: {
    createdAt: string;
    updatedAt: string;
    tags: string[];
  };
}
