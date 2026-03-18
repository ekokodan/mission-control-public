import type { Node as RFNode, Edge as RFEdge } from '@xyflow/react';
import type { LayoutDirection } from '../types/diagram';
import Dagre from 'dagre';

export function applyDagreLayout(
  nodes: RFNode[],
  edges: RFEdge[],
  direction: LayoutDirection = 'TB'
): RFNode[] {
  const g = new Dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));

  const isHorizontal = direction === 'LR' || direction === 'RL';

  g.setGraph({
    rankdir: direction,
    nodesep: 40,
    ranksep: 60,
    marginx: 20,
    marginy: 20,
  });

  nodes.forEach((node) => {
    // Estimate node dimensions based on type
    const width = node.type === 'group' ? 280 : node.type === 'decision' ? 100 : node.type === 'data' ? 160 : 180;
    const height = node.type === 'group' ? 180 : node.type === 'decision' ? 100 : node.type === 'data' ? 140 : 100;
    g.setNode(node.id, { width, height });
  });

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  Dagre.layout(g);

  return nodes.map((node) => {
    const pos = g.node(node.id);
    const width = node.type === 'group' ? 280 : node.type === 'decision' ? 100 : node.type === 'data' ? 160 : 180;
    const height = node.type === 'group' ? 180 : node.type === 'decision' ? 100 : node.type === 'data' ? 140 : 100;

    return {
      ...node,
      position: {
        x: pos.x - width / 2,
        y: pos.y - height / 2,
      },
    };
  });
}
