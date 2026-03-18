import type { FlowDiagram, NodeVariant, EdgeVariant } from '../types/diagram';

/**
 * Parse a Mermaid flowchart into a FlowDiagram.
 * Supports: graph TD/LR/BT/RL, node shapes, edge labels, subgraphs.
 *
 * Supported syntax:
 *   A[Label]          → service node (rectangle)
 *   A(Label)          → process node (rounded)
 *   A{Label}          → decision node (diamond)
 *   A[(Label)]        → data node (cylinder)
 *   A((Label))        → metric node (circle)
 *   A>Label]          → note node (flag)
 *   A --> B           → solid edge
 *   A -.-> B          → dashed edge
 *   A ==> B           → animated edge (thick)
 *   A -- label --> B   → labeled edge
 *   A -. label .-> B   → labeled dashed edge
 *   subgraph Title     → group (for context only)
 */
export function parseMermaid(source: string): FlowDiagram | null {
  const lines = source
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('%%'));

  if (lines.length === 0) return null;

  // Detect direction from first line
  const headerMatch = lines[0].match(/^(?:graph|flowchart)\s+(TD|TB|LR|BT|RL)\s*$/i);
  const direction = headerMatch ? normalizeDir(headerMatch[1]) : 'TB';
  const startIdx = headerMatch ? 1 : 0;

  const nodeMap = new Map<string, { id: string; label: string; type: NodeVariant }>();
  const edges: FlowDiagram['edges'] = [];
  let edgeCount = 0;

  // Colors for auto-assignment
  const colors = ['#6366f1', '#a855f7', '#ec4899', '#22c55e', '#06b6d4', '#eab308', '#f97316'];
  let colorIdx = 0;
  const getColor = () => colors[colorIdx++ % colors.length];

  for (let i = startIdx; i < lines.length; i++) {
    const line = lines[i];

    // Skip subgraph/end (just structural hints)
    if (/^subgraph\s/i.test(line) || line === 'end') continue;
    // Skip style/class directives
    if (/^(style|class|click|linkStyle)\s/i.test(line)) continue;

    // Try to parse as edge line
    const edgeParsed = parseEdgeLine(line);
    if (edgeParsed) {
      for (const ep of edgeParsed) {
        ensureNode(ep.from.id, ep.from.label, ep.from.type);
        ensureNode(ep.to.id, ep.to.label, ep.to.type);
        edgeCount++;
        edges.push({
          id: `e${edgeCount}`,
          source: ep.from.id,
          target: ep.to.id,
          data: {
            label: ep.label || undefined,
            variant: ep.variant,
          },
        });
      }
      continue;
    }

    // Try standalone node declaration: A[Label]
    const nodeParsed = parseNodeDef(line);
    if (nodeParsed) {
      ensureNode(nodeParsed.id, nodeParsed.label, nodeParsed.type);
    }
  }

  function ensureNode(id: string, label: string | undefined, type: NodeVariant) {
    if (!nodeMap.has(id)) {
      nodeMap.set(id, { id, label: label || id, type });
    } else if (label && label !== id) {
      // Update label if we now have a better one
      const existing = nodeMap.get(id)!;
      if (existing.label === id) {
        existing.label = label;
        existing.type = type;
      }
    }
  }

  if (nodeMap.size === 0) return null;

  const now = new Date().toISOString().slice(0, 10);
  colorIdx = 0;

  return {
    id: `mermaid-${Date.now()}`,
    name: 'Mermaid Import',
    project: 'Import',
    description: `Imported from Mermaid (${nodeMap.size} nodes, ${edges.length} edges)`,
    direction,
    nodes: Array.from(nodeMap.values()).map((n) => ({
      id: n.id,
      type: n.type,
      data: {
        label: n.label,
        color: getColor(),
      },
    })),
    edges,
    groups: [],
    metadata: { createdAt: now, updatedAt: now, tags: ['mermaid-import'] },
  };
}

function normalizeDir(d: string): 'TB' | 'LR' | 'BT' | 'RL' {
  const up = d.toUpperCase();
  if (up === 'TD') return 'TB';
  if (up === 'TB' || up === 'LR' || up === 'BT' || up === 'RL') return up;
  return 'TB';
}

interface NodeRef {
  id: string;
  label?: string;
  type: NodeVariant;
}

interface ParsedEdge {
  from: NodeRef;
  to: NodeRef;
  label?: string;
  variant: EdgeVariant;
}

/**
 * Parse a node reference like: A, A[Label], A(Label), A{Label}, A[(Label)], A((Label))
 */
function parseNodeRef(raw: string): NodeRef {
  const s = raw.trim();

  // A[(Label)] → data (cylinder)
  let m = s.match(/^(\w+)\[\((.*?)\)\]$/);
  if (m) return { id: m[1], label: m[2], type: 'data' };

  // A((Label)) → metric (circle)
  m = s.match(/^(\w+)\(\((.*?)\)\)$/);
  if (m) return { id: m[1], label: m[2], type: 'metric' };

  // A[Label] → service (rectangle)
  m = s.match(/^(\w+)\[(.*?)\]$/);
  if (m) return { id: m[1], label: m[2], type: 'service' };

  // A(Label) → process (rounded)
  m = s.match(/^(\w+)\((.*?)\)$/);
  if (m) return { id: m[1], label: m[2], type: 'process' };

  // A{Label} → decision (diamond)
  m = s.match(/^(\w+)\{(.*?)\}$/);
  if (m) return { id: m[1], label: m[2], type: 'decision' };

  // A>Label] → note (flag)
  m = s.match(/^(\w+)>(.*?)\]$/);
  if (m) return { id: m[1], label: m[2], type: 'note' };

  // Bare ID
  m = s.match(/^(\w+)$/);
  if (m) return { id: m[1], type: 'process' };

  return { id: s.replace(/[^a-zA-Z0-9_]/g, ''), type: 'process' };
}

function parseNodeDef(line: string): NodeRef | null {
  const s = line.replace(/;$/, '').trim();
  // Must contain a shape bracket
  if (!/[\[\(\{>]/.test(s)) return null;
  // Must NOT contain an arrow
  if (/-->|-.->|==>|---/.test(s)) return null;
  return parseNodeRef(s);
}

function parseEdgeLine(line: string): ParsedEdge[] | null {
  const s = line.replace(/;$/, '').trim();

  // Split on arrow patterns (capturing the arrow and optional label)
  // Patterns: -->, -.->,-.->, ==>, -- label -->, -. label .->, == label ==>
  const arrowPattern =
    /\s*(?:--\s+(.*?)\s+-->|--\s+(.*?)\s+---|-\.\s+(.*?)\s+\.->|==\s+(.*?)\s+==>|-->|-.->|==>|---)\s*/;

  const parts = s.split(arrowPattern);
  if (parts.length < 3) return null; // Need at least: nodeA, arrow-stuff, nodeB

  // Reconstruct edges from the split
  const results: ParsedEdge[] = [];
  const tokens: { node?: string; label?: string; variant?: EdgeVariant }[] = [];

  // Re-parse using regex exec to get proper structure
  const edgeRegex =
    /(\S+?)\s*(?:--\s+"?(.*?)"?\s+-->|--\s+"?(.*?)"?\s+---|(?:-\.)\s+"?(.*?)"?\s+\.->|(?:==)\s+"?(.*?)"?\s+==>|-->|-.->|==>|---)\s*/g;

  // Simpler approach: split by arrow operators
  const simpleArrowRe = /(-->|-.->|==>|---)/;
  const segments = s.split(simpleArrowRe);

  if (segments.length < 3) return null;

  for (let i = 0; i < segments.length - 2; i += 2) {
    let fromRaw = segments[i].trim();
    const arrow = segments[i + 1];
    let toRaw = segments[i + 2]?.trim();

    if (!fromRaw || !arrow || !toRaw) continue;

    // Check for inline labels like: A -- "label" --> B
    // The label would be at the end of fromRaw or start of toRaw after splitting
    let label: string | undefined;

    // Check for |label| syntax on edges: A -->|label| B
    const labelOnTo = toRaw.match(/^\|([^|]*)\|\s*(.+)$/);
    if (labelOnTo) {
      label = labelOnTo[1];
      toRaw = labelOnTo[2];
    }

    // Check for label before arrow: A -- label
    const labelOnFrom = fromRaw.match(/^(.+?)\s+--\s+"?([^"]+)"?$/);
    if (labelOnFrom) {
      fromRaw = labelOnFrom[1];
      label = labelOnFrom[2];
    }

    const variant: EdgeVariant =
      arrow === '-.>' || arrow === '-.->' ? 'dashed' :
      arrow === '==>' ? 'animated' : 'solid';

    const from = parseNodeRef(fromRaw);
    const to = parseNodeRef(toRaw);

    results.push({ from, to, label, variant });
  }

  return results.length > 0 ? results : null;
}
