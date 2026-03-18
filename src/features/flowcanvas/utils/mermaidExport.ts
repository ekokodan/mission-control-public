import type { Node as RFNode, Edge as RFEdge } from '@xyflow/react';

/**
 * Export current diagram state as Mermaid flowchart syntax
 */
export function exportToMermaid(
  nodes: RFNode[],
  edges: RFEdge[],
  direction: string
): string {
  const dir = direction === 'TB' ? 'TD' : direction;
  const lines: string[] = [`graph ${dir}`];

  // Declare nodes
  for (const node of nodes) {
    const data = node.data as any;
    const label = data?.label || node.id;
    const shape = nodeShape(node.type || 'process', label);
    lines.push(`    ${node.id}${shape}`);
  }

  lines.push('');

  // Declare edges
  for (const edge of edges) {
    const data = edge.data as any;
    const variant = data?.variant || 'solid';
    const label = data?.label || edge.label;
    const arrow = edgeArrow(variant, label as string | undefined);
    lines.push(`    ${edge.source} ${arrow} ${edge.target}`);
  }

  return lines.join('\n');
}

function nodeShape(type: string, label: string): string {
  switch (type) {
    case 'service':
      return `[${label}]`;
    case 'process':
      return `(${label})`;
    case 'decision':
      return `{${label}}`;
    case 'data':
      return `[(${label})]`;
    case 'metric':
      return `((${label}))`;
    case 'note':
      return `>${label}]`;
    default:
      return `[${label}]`;
  }
}

function edgeArrow(variant: string, label?: string): string {
  if (label) {
    switch (variant) {
      case 'dashed':
        return `-. ${label} .->`;
      case 'animated':
        return `== ${label} ==>`;
      default:
        return `-- ${label} -->`;
    }
  }
  switch (variant) {
    case 'dashed':
      return '-.->';
    case 'animated':
      return '==>';
    default:
      return '-->';
  }
}

/**
 * Copy Mermaid syntax to clipboard
 */
export async function copyMermaidToClipboard(
  nodes: RFNode[],
  edges: RFEdge[],
  direction: string
): Promise<void> {
  const text = exportToMermaid(nodes, edges, direction);
  await navigator.clipboard.writeText(text);
}

/**
 * Download Mermaid syntax as .mmd file
 */
export function downloadMermaid(
  nodes: RFNode[],
  edges: RFEdge[],
  direction: string,
  filename = 'diagram'
): void {
  const text = exportToMermaid(nodes, edges, direction);
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = `${filename}.mmd`;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
}
