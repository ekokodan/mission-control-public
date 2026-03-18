import type { FlowDiagram } from '../types/diagram';

/**
 * Save a FlowDiagram to a .flow.json file
 */
export function saveToFile(diagram: FlowDiagram): void {
  const json = JSON.stringify(diagram, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const name = diagram.name?.toLowerCase().replace(/\s+/g, '-') || 'diagram';
  const link = document.createElement('a');
  link.download = `${name}.flow.json`;
  link.href = url;
  link.click();

  URL.revokeObjectURL(url);
}

/**
 * Open a file picker and load a .flow.json file
 */
export function loadFromFile(): Promise<FlowDiagram | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.flow.json';

    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);

      try {
        const text = await file.text();
        const diagram = JSON.parse(text) as FlowDiagram;

        // Basic validation
        if (!diagram.nodes || !diagram.edges) {
          console.error('Invalid .flow.json: missing nodes or edges');
          return resolve(null);
        }

        resolve(diagram);
      } catch (err) {
        console.error('Failed to parse .flow.json:', err);
        resolve(null);
      }
    };

    input.click();
  });
}

/**
 * Convert current state back to FlowDiagram format for saving
 */
export function stateToDiagram(
  name: string,
  project: string,
  nodes: any[],
  edges: any[],
  direction: string,
  presentation?: any[]
): FlowDiagram {
  const now = new Date().toISOString().slice(0, 10);

  return {
    id: `diagram-${Date.now()}`,
    name,
    project,
    direction: direction as any,
    nodes: nodes.map((n) => ({
      id: n.id,
      type: n.type || 'service',
      data: { ...n.data },
      position: n.position,
    })),
    edges: edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      data: e.data ? { ...e.data } : undefined,
    })),
    groups: [],
    presentation,
    metadata: {
      createdAt: now,
      updatedAt: now,
      tags: [],
    },
  };
}
