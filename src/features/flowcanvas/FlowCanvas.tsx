import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  useReactFlow,
  useNodesInitialized,
  useViewport,
  type OnConnect,
  type Node as RFNode,
  type Edge as RFEdge,
  addEdge,
  MarkerType,
  ReactFlowProvider,
  SelectionMode,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useStore } from './store/useStore';
import { applyDagreLayout } from './layout/autoLayout';
import { echoesArchitecture } from './samples/echoes-architecture';
import { missionControlArchitecture } from './samples/mission-control-architecture';

import ServiceNode from './components/nodes/ServiceNode';
import ProcessNode from './components/nodes/ProcessNode';
import DecisionNode from './components/nodes/DecisionNode';
import DataNode from './components/nodes/DataNode';
import NoteNode from './components/nodes/NoteNode';
import MetricNode from './components/nodes/MetricNode';
import GroupNode from './components/nodes/GroupNode';
import ImageNode from './components/nodes/ImageNode';

import CommandPalette from './components/CommandPalette';
import NodeEditor from './components/NodeEditor';
import EdgeEditor from './components/EdgeEditor';
import MermaidImport from './components/MermaidImport';
import ContextMenu from './components/ContextMenu';
import ConfirmDialog from './components/ConfirmDialog';
import DiagramMeta from './components/DiagramMeta';
import Toast from './components/Toast';
import DiagramsPanel from './components/DiagramsPanel';
import SaveStatusIndicator from './components/SaveStatusIndicator';
import { useCloudPersistence } from './hooks/useCloudPersistence';

import { exportToPNG, exportToSVG, copyToClipboard } from './utils/export';
import { saveToFile, loadFromFile, stateToDiagram } from './utils/fileIO';
import { exportToHTML } from './utils/htmlExport';
import { downloadMermaid, copyMermaidToClipboard } from './utils/mermaidExport';
import { templates, templateList } from './templates';
import type { FlowNodeData, NodeVariant } from './types/diagram';

import {
  PanelLeft,
  Maximize,
  Monitor,
  LayoutDashboard,
  ChevronRight,
  ChevronLeft as ChevronLeftIcon,
  ArrowDownUp,
  ArrowLeftRight,
  Slash,
  Download,
  FolderOpen,
  Save,
  Focus,
  Maximize2,
  FilePlus2,
  Cloud,
} from 'lucide-react';

const nodeTypes = {
  service: ServiceNode,
  process: ProcessNode,
  decision: DecisionNode,
  data: DataNode,
  note: NoteNode,
  metric: MetricNode,
  group: GroupNode,
  image: ImageNode,
};

const nodeDefaults: Record<string, Partial<FlowNodeData>> = {
  service: { icon: '🔧', color: '#6366f1', service: 'Service' },
  process: { icon: '⚙️', color: '#a855f7' },
  decision: { icon: '❓', color: '#eab308' },
  data: { icon: '🗄️', color: '#06b6d4', service: 'Database' },
  note: { color: '#555566' },
  metric: { icon: '📊', color: '#22c55e', cost: '$0' },
  group: { color: '#6366f1' },
  image: { icon: '🖼️', color: '#6366f1' },
};

function styleEdge(edge: RFEdge): RFEdge {
  const data = edge.data as Record<string, unknown> | undefined;
  const variant = (data?.variant as string) || 'solid';

  return {
    ...edge,
    animated: variant === 'animated',
    style: {
      ...edge.style,
      stroke: (data?.color as string) || '#555566',
      strokeWidth: 1.5,
      strokeDasharray: variant === 'dashed' ? '6 4' : undefined,
    },
    label: data?.label as string | undefined,
    labelStyle: { fill: '#8888aa', fontSize: 10, fontWeight: 500 },
    labelBgStyle: { fill: '#0a0a0f', fillOpacity: 0.9 },
    labelBgPadding: [6, 3] as [number, number],
    labelBgBorderRadius: 4,
    markerEnd: { type: MarkerType.ArrowClosed, color: (data?.color as string) || '#555566' },
  };
}

export default function FlowCanvasWrapper() {
  return (
    <ReactFlowProvider>
      <FlowCanvas />
    </ReactFlowProvider>
  );
}

function FlowCanvas() {
  const store = useStore();
  const { fitView, getViewport, setViewport } = useReactFlow();
  const viewport = useViewport();
  const [nodes, setNodes, onNodesChange] = useNodesState([] as RFNode[]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([] as RFEdge[]);

  const [mermaidOpen, setMermaidOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{ title: string; message: string; action: () => void } | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; nodeId?: string; edgeId?: string } | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  const lastDiagramId = useRef<string | null>(null);
  const nodesInitialized = useNodesInitialized();
  const hasFitView = useRef(false);

  // Cloud persistence
  const { diagrams, saveStatus, saveToCloud, loadFromCloud, deleteFromCloud, duplicateInCloud } = useCloudPersistence();

  useEffect(() => {
    if (nodesInitialized && !hasFitView.current && nodes.length > 0) {
      fitView({ padding: 0.08 });
      hasFitView.current = true;
    }
  }, [nodesInitialized, nodes.length, fitView]);

  useEffect(() => {
    store.loadDiagram(missionControlArchitecture);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (store.nodes.length === 0 && store.currentDiagram) {
      setNodes([]);
      setEdges([]);
      return;
    }
    if (store.nodes.length === 0) return;

    const diagramId = store.currentDiagram?.id ?? null;
    const isNewDiagram = diagramId !== lastDiagramId.current;

    if (store.presentationMode && store.currentDiagram?.presentation) {
      const step = store.currentDiagram.presentation[store.presentationStep];
      if (step) {
        const focusNodeIds = new Set(step.visibleNodes);
        const focusEdgeIds = new Set(step.visibleEdges);

        if (store.spotlightEnabled) {
          setNodes(
            store.nodes.map((n) => ({
              ...n,
              className: focusNodeIds.has(n.id) ? 'spotlight-focus' : 'spotlight-dim',
            }))
          );
          setEdges(
            store.edges.map((e) => {
              const styled = styleEdge(e);
              return {
                ...styled,
                className: focusEdgeIds.has(e.id) ? 'spotlight-focus-edge' : 'spotlight-dim-edge',
              };
            })
          );
        } else {
          setNodes(store.nodes);
          setEdges(store.edges.map(styleEdge));
        }

        const focusNodes = store.nodes.filter((n) => focusNodeIds.has(n.id));
        if (focusNodes.length > 0) {
          setTimeout(() => {
            fitView({
              padding: 0.3,
              duration: 500,
              nodes: focusNodes.map((n) => ({ id: n.id })),
            });
          }, 50);
        }

        lastDiagramId.current = diagramId;
        return;
      }
    }

    setNodes(store.nodes.map((n) => ({ ...n, className: undefined })));
    setEdges(store.edges.map(styleEdge));

    if (isNewDiagram) {
      lastDiagramId.current = diagramId;
      hasFitView.current = false;
    }
  }, [store.nodes, store.edges, store.direction, store.presentationMode, store.presentationStep, store.spotlightEnabled, store.currentDiagram, setNodes, setEdges, fitView]);

  const onConnect: OnConnect = useCallback(
    (params) => {
      setEdges((eds) => addEdge({ ...params, markerEnd: { type: MarkerType.ArrowClosed } }, eds));
      store.pushHistory();
    },
    [setEdges, store]
  );

  const handleAutoLayout = useCallback(() => {
    const laid = applyDagreLayout(nodes, edges, store.direction);
    setNodes(laid);
    store.setNodes(laid);
    store.pushHistory();
    setTimeout(() => fitView({ padding: 0.2, duration: 300 }), 50);
  }, [nodes, edges, store, fitView, setNodes]);

  const toggleDirection = useCallback(() => {
    store.setDirection(store.direction === 'TB' ? 'LR' : 'TB');
  }, [store]);

  const handleAddNode = useCallback(
    (type: NodeVariant, label: string) => {
      const id = `n-${Date.now()}`;
      const defaults = nodeDefaults[type] || {};
      const newNode: RFNode = {
        id,
        type,
        position: { x: 200 + Math.random() * 300, y: 200 + Math.random() * 300 },
        data: { label, ...defaults } as Record<string, unknown>,
      };
      setNodes((nds) => [...nds, newNode]);
      store.setNodes([...store.nodes, newNode]);
      store.pushHistory();
      store.setSelectedNodeId(id);
    },
    [setNodes, store]
  );

  const handleUpdateNode = useCallback(
    (id: string, data: Partial<FlowNodeData>) => {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === id ? { ...n, data: { ...n.data, ...data } as Record<string, unknown> } : n
        )
      );
      const updated = store.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } as Record<string, unknown> } : n
      );
      store.setNodes(updated);
    },
    [setNodes, store]
  );

  const handleUpdateEdge = useCallback(
    (id: string, data: Record<string, unknown>) => {
      setEdges((eds) =>
        eds.map((e) =>
          e.id === id ? { ...styleEdge({ ...e, data: { ...e.data, ...data } }), data: { ...e.data, ...data } } : e
        )
      );
      const updated = store.edges.map((e) =>
        e.id === id ? { ...e, data: { ...e.data, ...data } as Record<string, unknown> } : e
      );
      store.setEdges(updated);
    },
    [setEdges, store]
  );

  const handleDeleteNode = useCallback(
    (id: string) => {
      setNodes((nds) => nds.filter((n) => n.id !== id));
      setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
      store.setNodes(store.nodes.filter((n) => n.id !== id));
      store.setEdges(store.edges.filter((e) => e.source !== id && e.target !== id));
      store.pushHistory();
    },
    [setNodes, setEdges, store]
  );

  const handleDeleteEdge = useCallback(
    (id: string) => {
      setEdges((eds) => eds.filter((e) => e.id !== id));
      store.setEdges(store.edges.filter((e) => e.id !== id));
      store.pushHistory();
      setSelectedEdgeId(null);
    },
    [setEdges, store]
  );

  const handleSaveFile = useCallback(() => {
    const diagram = stateToDiagram(
      store.currentDiagram?.name || 'Untitled',
      store.currentDiagram?.project || 'Project',
      nodes,
      edges,
      store.direction,
      store.currentDiagram?.presentation
    );
    saveToFile(diagram);
    store.showToast('Diagram saved as .flow.json');
    store.addRecentFile(store.currentDiagram?.name || 'Untitled');
  }, [nodes, edges, store]);

  const handleOpenFile = useCallback(async () => {
    const diagram = await loadFromFile();
    if (diagram) {
      store.loadDiagram(diagram);
      store.showToast(`Loaded: ${diagram.name}`);
      store.addRecentFile(diagram.name);
    }
  }, [store]);

  const handleExportPNG = useCallback(() => {
    exportToPNG();
    store.showToast('Exported as PNG');
  }, [store]);

  const handleExportSVG = useCallback(() => {
    exportToSVG();
    store.showToast('Exported as SVG');
  }, [store]);

  const handleCopyClipboard = useCallback(() => {
    copyToClipboard();
    store.showToast('Copied to clipboard');
  }, [store]);

  const handleExportHTML = useCallback(() => {
    exportToHTML(nodes, edges, store.currentDiagram?.name || 'FlowCanvas Diagram');
    store.showToast('Exported as interactive HTML');
  }, [nodes, edges, store]);

  const handleExportMermaid = useCallback(() => {
    downloadMermaid(nodes, edges, store.direction);
    store.showToast('Exported as Mermaid (.mmd)');
  }, [nodes, edges, store]);

  const handleCopyMermaid = useCallback(() => {
    copyMermaidToClipboard(nodes, edges, store.direction);
    store.showToast('Mermaid syntax copied');
  }, [nodes, edges, store]);

  const handleFitAll = useCallback(() => {
    fitView({ padding: 0.15, duration: 300 });
  }, [fitView]);

  const handleLoadTemplate = useCallback(
    (key: string) => {
      if (nodes.length > 0) {
        setConfirmAction({
          title: 'Replace current diagram?',
          message: 'Loading a template will replace your current work. Unsaved changes will be lost.',
          action: () => {
            store.loadDiagram(templates[key]);
            setConfirmAction(null);
          },
        });
      } else {
        store.loadDiagram(templates[key]);
      }
    },
    [nodes.length, store]
  );

  const handleLoadEchoes = useCallback(() => {
    if (nodes.length > 0) {
      setConfirmAction({
        title: 'Replace current diagram?',
        message: 'Loading a diagram will replace your current work. Unsaved changes will be lost.',
        action: () => {
          store.loadDiagram(echoesArchitecture);
          setConfirmAction(null);
        },
      });
    } else {
      store.loadDiagram(echoesArchitecture);
    }
  }, [nodes.length, store]);

  const handleNewDiagram = useCallback(() => {
    if (nodes.length > 0) {
      setConfirmAction({
        title: 'Start new diagram?',
        message: 'This will clear the canvas. Unsaved changes will be lost.',
        action: () => {
          store.newDiagram();
          setConfirmAction(null);
          store.showToast('New diagram created');
        },
      });
    } else {
      store.newDiagram();
      store.showToast('New diagram created');
    }
  }, [nodes.length, store]);

  const handleTogglePresentation = useCallback(() => {
    if (!store.presentationMode) {
      store.setSavedViewport(getViewport());
    } else {
      const saved = store.savedViewport;
      if (saved) {
        setTimeout(() => setViewport(saved, { duration: 300 }), 50);
        store.setSavedViewport(null);
      }
    }
    store.togglePresentationMode();
  }, [store, getViewport, setViewport]);

  const handleContextMenu = useCallback(
    (e: React.MouseEvent, node: RFNode) => {
      e.preventDefault();
      setContextMenu({ x: e.clientX, y: e.clientY, nodeId: node.id });
    },
    []
  );

  const handleEdgeContextMenu = useCallback(
    (e: React.MouseEvent, edge: RFEdge) => {
      e.preventDefault();
      setContextMenu({ x: e.clientX, y: e.clientY, edgeId: edge.id });
    },
    []
  );

  const selectedNode = nodes.find((n) => n.id === store.selectedNodeId);
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'z' && (e.metaKey || e.ctrlKey) && e.shiftKey) {
        e.preventDefault();
        store.redo();
      } else if (e.key === 'z' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        store.undo();
      } else if (e.key === 'F11' || (e.key === 'f' && (e.metaKey || e.ctrlKey) && e.shiftKey)) {
        e.preventDefault();
        handleTogglePresentation();
      } else if ((e.key === 'Backspace' || e.key === 'Delete') && !(e.target as HTMLElement).closest('input, textarea')) {
        if (store.selectedNodeId) {
          handleDeleteNode(store.selectedNodeId);
          store.setSelectedNodeId(null);
        }
        setEdges((eds) => {
          const selected = eds.filter((e2) => e2.selected);
          if (selected.length > 0) {
            store.pushHistory();
            return eds.filter((e2) => !e2.selected);
          }
          return eds;
        });
      } else if (e.key === 'd' && (e.metaKey || e.ctrlKey) && store.selectedNodeId) {
        e.preventDefault();
        store.duplicateNode(store.selectedNodeId);
      } else if (e.key === '/' && !e.metaKey && !e.ctrlKey && !(e.target as HTMLElement).closest('input, textarea')) {
        e.preventDefault();
        store.toggleCommandPalette();
      } else if (e.key === 'ArrowRight' && store.presentationMode) {
        store.nextStep();
      } else if (e.key === 'ArrowLeft' && store.presentationMode) {
        store.prevStep();
      } else if (e.key === 's' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleSaveFile();
      } else if (e.key === 'o' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleOpenFile();
      } else if (e.key === 'n' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleNewDiagram();
      } else if (e.key === 'Escape' && store.presentationMode) {
        handleTogglePresentation();
      } else if (e.key === 'Escape' && store.commandPaletteOpen) {
        store.toggleCommandPalette();
      } else if (e.key === 'Escape') {
        store.setSelectedNodeId(null);
        setSelectedEdgeId(null);
        setContextMenu(null);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [store, handleTogglePresentation, handleDeleteNode, handleSaveFile, handleOpenFile, handleNewDiagram, setEdges]);

  const currentAnnotation = useMemo(() => {
    if (!store.presentationMode || !store.currentDiagram?.presentation) return null;
    return store.currentDiagram.presentation[store.presentationStep]?.annotation;
  }, [store.presentationMode, store.presentationStep, store.currentDiagram]);

  const totalSteps = store.currentDiagram?.presentation?.length ?? 0;
  const zoomPercent = Math.round(viewport.zoom * 100);

  return (
    <div className={`h-full w-full flex ${store.presentationMode ? 'presentation-mode' : ''} ${store.recordingMode ? 'recording-mode' : ''}`}>
      {store.sidebarOpen && !store.presentationMode && (
        <aside className="flowcanvas-sidebar w-64 bg-[#12121a] border-r border-[#2a2a3a] flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-[#2a2a3a] flex items-center justify-between">
            <h1 className="text-sm font-semibold flex items-center gap-2">
              <LayoutDashboard size={16} className="text-[#6366f1]" />
              FlowCanvas
            </h1>
            <button
              onClick={handleNewDiagram}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/30 hover:text-white/60 transition-colors"
              title="New Diagram (Ctrl+N)"
            >
              <FilePlus2 size={14} />
            </button>
          </div>

          <DiagramMeta />

          <div className="flex-1 overflow-y-auto">
            {/* Cloud Diagrams */}
            <DiagramsPanel
              diagrams={diagrams as { _id: any; name: string; project?: string; updatedAt: number }[]}
              currentDiagramId={store.diagramId}
              onLoad={(d) => {
                if (nodes.length > 0 && store.isDirty) {
                  setConfirmAction({
                    title: 'Replace current diagram?',
                    message: 'Loading a diagram will replace your current work. Unsaved changes will be lost.',
                    action: () => {
                      loadFromCloud(d as any);
                      setConfirmAction(null);
                    },
                  });
                } else {
                  loadFromCloud(d as any);
                }
              }}
              onDelete={deleteFromCloud}
              onDuplicate={duplicateInCloud}
            />

            <div className="px-4 py-3 border-t border-[#2a2a3a]/50">
              <p className="text-[10px] uppercase tracking-widest text-white/30 mb-2">Diagrams</p>
              <button
                onClick={() => {
                  if (nodes.length > 0 && store.currentDiagram?.id !== missionControlArchitecture.id) {
                    setConfirmAction({ title: 'Replace current diagram?', message: 'Loading a diagram will replace your current work.', action: () => { store.loadDiagram(missionControlArchitecture); setConfirmAction(null); } });
                  } else { store.loadDiagram(missionControlArchitecture); }
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors mb-2 ${
                  store.currentDiagram?.id === missionControlArchitecture.id
                    ? 'bg-[#6366f1]/10 text-[#6366f1]'
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                }`}
              >
                🎛️ Mission Control — Architecture
              </button>
              <button
                onClick={handleLoadEchoes}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors mb-2 ${
                  store.currentDiagram?.id === echoesArchitecture.id && !store.diagramId
                    ? 'bg-[#6366f1]/10 text-[#6366f1]'
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                }`}
              >
                📐 Echoes — System Architecture
              </button>

              {store.recentFiles.length > 0 && (
                <>
                  <p className="text-[10px] uppercase tracking-widest text-white/30 mb-2 mt-3">Recent Files</p>
                  {store.recentFiles.slice(0, 5).map((name, i) => (
                    <p key={i} className="text-[11px] text-white/25 px-3 py-1 truncate">{name}</p>
                  ))}
                </>
              )}

              <p className="text-[10px] uppercase tracking-widest text-white/30 mb-2 mt-4">Templates</p>
              <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
                {templateList.map((t) => (
                  <button
                    key={t.key}
                    onClick={() => handleLoadTemplate(t.key)}
                    className="w-full text-left px-3 py-2 rounded-lg bg-white/5 text-white/60 text-xs hover:bg-white/10 transition-colors"
                  >
                    {t.name}
                    <span className="block text-[10px] text-white/30">{t.description}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-[#2a2a3a] space-y-2">
            <button
              onClick={handleAutoLayout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 text-white/60 text-xs hover:bg-white/10 transition-colors"
            >
              <ArrowDownUp size={14} /> Auto Arrange
            </button>
            <button
              onClick={toggleDirection}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 text-white/60 text-xs hover:bg-white/10 transition-colors"
            >
              <ArrowLeftRight size={14} /> Direction: {store.direction}
            </button>
          </div>
        </aside>
      )}

      <div className="flex-1 relative">
        {!store.presentationMode && (
          <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
            <button
              onClick={store.toggleSidebar}
              className="p-2 rounded-lg bg-[#12121a]/80 border border-[#2a2a3a] text-white/50 hover:text-white hover:bg-[#12121a] transition-colors"
              title="Toggle Sidebar"
            >
              <PanelLeft size={16} />
            </button>
            <button
              onClick={handleTogglePresentation}
              className="p-2 rounded-lg bg-[#12121a]/80 border border-[#2a2a3a] text-white/50 hover:text-[#6366f1] hover:bg-[#12121a] transition-colors"
              title="Presentation Mode (F11)"
            >
              <Maximize size={16} />
            </button>
            <button
              onClick={store.toggleRecordingMode}
              className={`p-2 rounded-lg border transition-colors ${
                store.recordingMode
                  ? 'bg-red-500/20 border-red-500/40 text-red-400'
                  : 'bg-[#12121a]/80 border-[#2a2a3a] text-white/50 hover:text-white hover:bg-[#12121a]'
              }`}
              title="Recording Mode"
            >
              <Monitor size={16} />
            </button>
            <div className="w-px h-5 bg-[#2a2a3a]" />
            <button
              onClick={store.toggleCommandPalette}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#12121a]/80 border border-[#2a2a3a] text-white/50 hover:text-white hover:bg-[#12121a] transition-colors text-xs"
              title="Command Palette (/)"
            >
              <Slash size={14} /> Commands
            </button>
            <button
              onClick={handleExportPNG}
              className="p-2 rounded-lg bg-[#12121a]/80 border border-[#2a2a3a] text-white/50 hover:text-white hover:bg-[#12121a] transition-colors"
              title="Export as PNG"
            >
              <Download size={16} />
            </button>
            <div className="w-px h-5 bg-[#2a2a3a]" />
            <button
              onClick={handleOpenFile}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#12121a]/80 border border-[#2a2a3a] text-white/50 hover:text-white hover:bg-[#12121a] transition-colors text-[11px]"
              title="Open .flow.json (Ctrl+O)"
            >
              <FolderOpen size={14} /> Open
            </button>
            <button
              onClick={handleSaveFile}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#12121a]/80 border border-[#2a2a3a] text-white/50 hover:text-white hover:bg-[#12121a] transition-colors text-[11px]"
              title="Save .flow.json (Ctrl+S)"
            >
              <Save size={14} /> Save
            </button>
            <div className="w-px h-5 bg-[#2a2a3a]" />
            <button
              onClick={saveToCloud}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#6366f1]/20 border border-[#6366f1]/40 text-[#6366f1] hover:bg-[#6366f1]/30 transition-colors text-[11px]"
              title="Save to Cloud"
            >
              <Cloud size={14} /> Cloud
            </button>
            <SaveStatusIndicator
              status={saveStatus}
              lastSavedAt={store.lastSavedAt}
              onSave={saveToCloud}
            />
          </div>
        )}

        {store.presentationMode && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 bg-[#12121a]/90 backdrop-blur-lg border border-[#2a2a3a] rounded-xl px-4 py-2">
            <button
              onClick={store.prevStep}
              disabled={store.presentationStep === 0}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 disabled:opacity-20 transition-colors"
            >
              <ChevronLeftIcon size={18} />
            </button>
            <span className="text-xs text-white/50 min-w-[60px] text-center">
              {store.presentationStep + 1} / {totalSteps}
            </span>
            <button
              onClick={store.nextStep}
              disabled={store.presentationStep >= totalSteps - 1}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 disabled:opacity-20 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
            <div className="w-px h-5 bg-[#2a2a3a] mx-1" />
            <button
              onClick={store.toggleSpotlight}
              className={`p-1.5 rounded-lg transition-colors ${
                store.spotlightEnabled ? 'text-[#6366f1] bg-[#6366f1]/10' : 'text-white/40 hover:text-white/60'
              }`}
              title="Toggle Spotlight"
            >
              <Focus size={16} />
            </button>
            <button
              onClick={handleFitAll}
              className="p-1.5 rounded-lg text-white/40 hover:text-white/60 transition-colors"
              title="Overview"
            >
              <Maximize2 size={16} />
            </button>
            <div className="w-px h-5 bg-[#2a2a3a] mx-1" />
            <button
              onClick={handleTogglePresentation}
              className="text-[11px] text-white/40 hover:text-white transition-colors"
            >
              ESC
            </button>
          </div>
        )}

        {store.presentationMode && currentAnnotation && (
          <div className="absolute top-8 left-1/2 -translate-x-1/2 z-20 bg-[#12121a]/90 backdrop-blur-lg border border-[#6366f1]/30 rounded-xl px-6 py-3 max-w-lg">
            <p className="text-sm text-white/80 text-center">{currentAnnotation}</p>
          </div>
        )}

        {!store.presentationMode && (
          <div className="zoom-indicator">{zoomPercent}%</div>
        )}

        {store.commandPaletteOpen && (
          <CommandPalette
            onAddNode={handleAddNode}
            onExportPNG={handleExportPNG}
            onExportSVG={handleExportSVG}
            onExportHTML={handleExportHTML}
            onExportMermaid={handleExportMermaid}
            onCopyClipboard={handleCopyClipboard}
            onCopyMermaid={handleCopyMermaid}
            onSaveFile={handleSaveFile}
            onOpenFile={handleOpenFile}
            onOpenMermaid={() => setMermaidOpen(true)}
            onAutoLayout={handleAutoLayout}
            onToggleDirection={toggleDirection}
            onFitAll={handleFitAll}
            onNewDiagram={handleNewDiagram}
          />
        )}

        {mermaidOpen && <MermaidImport onClose={() => setMermaidOpen(false)} />}
        {confirmAction && (
          <ConfirmDialog
            title={confirmAction.title}
            message={confirmAction.message}
            onConfirm={confirmAction.action}
            onCancel={() => setConfirmAction(null)}
          />
        )}

        {contextMenu && (
          <ContextMenu
            x={contextMenu.x}
            y={contextMenu.y}
            nodeId={contextMenu.nodeId}
            edgeId={contextMenu.edgeId}
            onEdit={() => {
              if (contextMenu.nodeId) store.setSelectedNodeId(contextMenu.nodeId);
              if (contextMenu.edgeId) setSelectedEdgeId(contextMenu.edgeId);
            }}
            onDuplicate={contextMenu.nodeId ? () => store.duplicateNode(contextMenu.nodeId!) : undefined}
            onDelete={() => {
              if (contextMenu.nodeId) handleDeleteNode(contextMenu.nodeId);
              if (contextMenu.edgeId) handleDeleteEdge(contextMenu.edgeId);
            }}
            onClose={() => setContextMenu(null)}
          />
        )}

        {selectedNode && !store.presentationMode && (
          <NodeEditor
            node={selectedNode}
            onUpdate={handleUpdateNode}
            onClose={() => store.setSelectedNodeId(null)}
            onDelete={handleDeleteNode}
          />
        )}

        {selectedEdge && !selectedNode && !store.presentationMode && (
          <EdgeEditor
            edge={selectedEdge}
            onUpdate={handleUpdateEdge}
            onClose={() => setSelectedEdgeId(null)}
            onDelete={handleDeleteEdge}
          />
        )}

        <Toast />

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          defaultEdgeOptions={{
            markerEnd: { type: MarkerType.ArrowClosed, color: '#555566' },
            style: { stroke: '#555566', strokeWidth: 1.5 },
          }}
          onNodeClick={(_e, node) => { store.setSelectedNodeId(node.id); setSelectedEdgeId(null); }}
          onEdgeClick={(_e, edge) => { setSelectedEdgeId(edge.id); store.setSelectedNodeId(null); }}
          onNodeContextMenu={(e, node) => handleContextMenu(e, node)}
          onEdgeContextMenu={(e, edge) => handleEdgeContextMenu(e, edge)}
          onPaneClick={() => { store.setSelectedNodeId(null); setSelectedEdgeId(null); }}
          fitView
          fitViewOptions={{ padding: 0.08 }}
          snapToGrid
          snapGrid={[20, 20]}
          selectionMode={SelectionMode.Partial}
          selectionOnDrag={false}
          panOnDrag
          minZoom={0.1}
          maxZoom={4}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#1a1a26" />
          {!store.presentationMode && (
            <>
              <Controls />
              <MiniMap
                nodeColor={(n) => {
                  const d = n.data as Record<string, unknown>;
                  return (d?.color as string) || '#6366f1';
                }}
                maskColor="rgba(10, 10, 15, 0.8)"
              />
            </>
          )}
        </ReactFlow>
      </div>
    </div>
  );
}