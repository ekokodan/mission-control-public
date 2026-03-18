import { create } from 'zustand';
import type { Node as RFNode, Edge as RFEdge } from '@xyflow/react';
import type { FlowDiagram, LayoutDirection, PresentationStep } from '../types/diagram';
import { applyDagreLayout } from '../layout/autoLayout';

interface HistoryEntry {
  nodes: RFNode[];
  edges: RFEdge[];
}

export interface DiagramEntry {
  path: string;
  name: string;
  project: string;
}

interface FlowCanvasState {
  // Diagram data
  nodes: RFNode[];
  edges: RFEdge[];
  direction: LayoutDirection;
  currentDiagram: FlowDiagram | null;

  // Cloud persistence
  diagramId: string | null;  // Convex document ID when loaded from cloud
  setDiagramId: (id: string | null) => void;
  isDirty: boolean;  // Has unsaved changes
  setIsDirty: (dirty: boolean) => void;
  lastSavedAt: number | null;
  setLastSavedAt: (timestamp: number | null) => void;

  // Sidebar diagram list
  savedDiagrams: DiagramEntry[];
  setSavedDiagrams: (entries: DiagramEntry[]) => void;

  // Recent files
  recentFiles: string[];
  addRecentFile: (name: string) => void;

  // UI state
  sidebarOpen: boolean;
  presentationMode: boolean;
  recordingMode: boolean;
  presentationStep: number;
  selectedNodeId: string | null;
  commandPaletteOpen: boolean;
  spotlightEnabled: boolean;
  toastMessage: string | null;

  // Viewport to restore after presentation
  savedViewport: { x: number; y: number; zoom: number } | null;

  // History (undo/redo)
  history: HistoryEntry[];
  historyIndex: number;

  // Actions
  setNodes: (nodes: RFNode[]) => void;
  setEdges: (edges: RFEdge[]) => void;
  setDirection: (dir: LayoutDirection) => void;
  loadDiagram: (diagram: FlowDiagram, convexId?: string) => void;
  newDiagram: () => void;
  updateDiagramMeta: (name: string, project: string, description?: string) => void;
  toggleSidebar: () => void;
  togglePresentationMode: () => void;
  toggleRecordingMode: () => void;
  nextStep: () => void;
  prevStep: () => void;
  setSelectedNodeId: (id: string | null) => void;
  toggleCommandPalette: () => void;
  toggleSpotlight: () => void;
  showToast: (msg: string) => void;
  dismissToast: () => void;
  setSavedViewport: (vp: { x: number; y: number; zoom: number } | null) => void;

  // Presentation step editing
  addPresentationStep: (step: PresentationStep) => void;
  removePresentationStep: (index: number) => void;
  updatePresentationStep: (index: number, step: PresentationStep) => void;
  reorderPresentationSteps: (from: number, to: number) => void;

  // Node operations
  duplicateNode: (id: string) => void;

  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
}

const emptyDiagram: FlowDiagram = {
  id: `diagram-${Date.now()}`,
  name: 'Untitled Diagram',
  project: 'Project',
  direction: 'TB',
  nodes: [],
  edges: [],
  groups: [],
  metadata: {
    createdAt: new Date().toISOString().slice(0, 10),
    updatedAt: new Date().toISOString().slice(0, 10),
    tags: [],
  },
};

export const useStore = create<FlowCanvasState>((set, get) => ({
  nodes: [],
  edges: [],
  direction: 'TB',
  currentDiagram: null,

  // Cloud persistence
  diagramId: null,
  setDiagramId: (id) => set({ diagramId: id }),
  isDirty: false,
  setIsDirty: (dirty) => set({ isDirty: dirty }),
  lastSavedAt: null,
  setLastSavedAt: (timestamp) => set({ lastSavedAt: timestamp }),

  savedDiagrams: [],
  setSavedDiagrams: (entries) => set({ savedDiagrams: entries }),

  recentFiles: JSON.parse(localStorage.getItem('fc-recent') || '[]'),
  addRecentFile: (name) => {
    const prev = get().recentFiles.filter((f) => f !== name);
    const next = [name, ...prev].slice(0, 10);
    localStorage.setItem('fc-recent', JSON.stringify(next));
    set({ recentFiles: next });
  },

  sidebarOpen: true,
  presentationMode: false,
  recordingMode: false,
  presentationStep: 0,
  selectedNodeId: null,
  commandPaletteOpen: false,
  spotlightEnabled: true,
  toastMessage: null,
  savedViewport: null,

  history: [],
  historyIndex: -1,

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  setDirection: (direction) => set({ direction }),

  showToast: (msg) => {
    set({ toastMessage: msg });
    setTimeout(() => set({ toastMessage: null }), 2500);
  },
  dismissToast: () => set({ toastMessage: null }),

  setSavedViewport: (vp) => set({ savedViewport: vp }),

  loadDiagram: (diagram, convexId?: string) => {
    let nodes: RFNode[] = diagram.nodes.map((n) => ({
      id: n.id,
      type: n.type,
      position: n.position ?? { x: 0, y: 0 },
      data: { ...n.data },
    }));

    const edges = diagram.edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.data?.label,
      type: 'default',
      style: e.data?.color ? { stroke: e.data.color } : undefined,
      data: { ...e.data } as Record<string, unknown>,
    })) as RFEdge[];

    // Run Dagre layout if nodes don't have positions
    const needsLayout = nodes.every((n) => n.position.x === 0 && n.position.y === 0);
    if (needsLayout) {
      nodes = applyDagreLayout(nodes, edges, diagram.direction);
    }

    set({
      nodes,
      edges,
      direction: diagram.direction,
      currentDiagram: { ...diagram },
      presentationStep: 0,
      selectedNodeId: null,
      history: [{ nodes, edges }],
      historyIndex: 0,
      diagramId: convexId ?? null,
      isDirty: false,
      lastSavedAt: convexId ? Date.now() : null,
    });
  },

  newDiagram: () => {
    const now = new Date().toISOString().slice(0, 10);
    set({
      nodes: [],
      edges: [],
      direction: 'TB',
      currentDiagram: {
        ...emptyDiagram,
        id: `diagram-${Date.now()}`,
        metadata: { createdAt: now, updatedAt: now, tags: [] },
      },
      presentationStep: 0,
      selectedNodeId: null,
      history: [{ nodes: [], edges: [] }],
      historyIndex: 0,
      diagramId: null,
      isDirty: false,
      lastSavedAt: null,
    });
  },

  updateDiagramMeta: (name, project, description) => {
    const cur = get().currentDiagram;
    if (!cur) return;
    set({
      currentDiagram: { ...cur, name, project, description },
    });
  },

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  togglePresentationMode: () =>
    set((s) => ({
      presentationMode: !s.presentationMode,
      // Clear saved viewport when entering; it gets set from App.tsx
    })),

  toggleRecordingMode: () => set((s) => ({ recordingMode: !s.recordingMode })),
  toggleSpotlight: () => set((s) => ({ spotlightEnabled: !s.spotlightEnabled })),

  nextStep: () =>
    set((s) => ({
      presentationStep: Math.min(
        s.presentationStep + 1,
        (s.currentDiagram?.presentation?.length ?? 1) - 1
      ),
    })),
  prevStep: () =>
    set((s) => ({
      presentationStep: Math.max(s.presentationStep - 1, 0),
    })),

  setSelectedNodeId: (id) => set({ selectedNodeId: id }),
  toggleCommandPalette: () => set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen })),

  // Presentation step management
  addPresentationStep: (step) => {
    const cur = get().currentDiagram;
    if (!cur) return;
    const steps = [...(cur.presentation || []), step];
    set({ currentDiagram: { ...cur, presentation: steps } });
  },

  removePresentationStep: (index) => {
    const cur = get().currentDiagram;
    if (!cur?.presentation) return;
    const steps = cur.presentation.filter((_, i) => i !== index);
    set({
      currentDiagram: { ...cur, presentation: steps },
      presentationStep: Math.min(get().presentationStep, steps.length - 1),
    });
  },

  updatePresentationStep: (index, step) => {
    const cur = get().currentDiagram;
    if (!cur?.presentation) return;
    const steps = [...cur.presentation];
    steps[index] = step;
    set({ currentDiagram: { ...cur, presentation: steps } });
  },

  reorderPresentationSteps: (from, to) => {
    const cur = get().currentDiagram;
    if (!cur?.presentation) return;
    const steps = [...cur.presentation];
    const [moved] = steps.splice(from, 1);
    steps.splice(to, 0, moved);
    set({ currentDiagram: { ...cur, presentation: steps } });
  },

  // Duplicate a node
  duplicateNode: (id) => {
    const { nodes, edges } = get();
    const source = nodes.find((n) => n.id === id);
    if (!source) return;
    const newId = `${id}-copy-${Date.now()}`;
    const newNode: RFNode = {
      ...source,
      id: newId,
      position: {
        x: source.position.x + 40,
        y: source.position.y + 40,
      },
      data: { ...source.data },
      selected: false,
    };
    const newNodes = [...nodes, newNode];
    set({ nodes: newNodes, selectedNodeId: newId });
    get().pushHistory();
  },

  pushHistory: () => {
    const { nodes, edges, history, historyIndex } = get();
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({ nodes: [...nodes], edges: [...edges] });
    if (newHistory.length > 50) newHistory.shift();
    set({ history: newHistory, historyIndex: newHistory.length - 1, isDirty: true });
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex <= 0) return;
    const prev = history[historyIndex - 1];
    set({ nodes: prev.nodes, edges: prev.edges, historyIndex: historyIndex - 1 });
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex >= history.length - 1) return;
    const next = history[historyIndex + 1];
    set({ nodes: next.nodes, edges: next.edges, historyIndex: historyIndex + 1 });
  },
}));
