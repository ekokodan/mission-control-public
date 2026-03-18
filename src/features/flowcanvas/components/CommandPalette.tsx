import { useState, useCallback, useEffect, useRef } from 'react';
import { Search, Plus, Layout, Download, Undo2, Redo2, Presentation, MonitorPlay, FolderOpen, Save, Clipboard, FileImage, FileCode2, Globe, Maximize2, Focus, FilePlus2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { NodeVariant } from '../types/diagram';

interface Command {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  action: () => void;
  category: 'add' | 'layout' | 'export' | 'import' | 'view' | 'edit';
}

interface CommandPaletteProps {
  onAddNode: (type: NodeVariant, label: string) => void;
  onExportPNG: () => void;
  onExportSVG: () => void;
  onExportHTML: () => void;
  onExportMermaid: () => void;
  onCopyClipboard: () => void;
  onCopyMermaid: () => void;
  onSaveFile: () => void;
  onOpenFile: () => void;
  onOpenMermaid: () => void;
  onAutoLayout: () => void;
  onToggleDirection: () => void;
  onFitAll: () => void;
  onNewDiagram: () => void;
}

export default function CommandPalette({ onAddNode, onExportPNG, onExportSVG, onExportHTML, onExportMermaid, onCopyClipboard, onCopyMermaid, onSaveFile, onOpenFile, onOpenMermaid, onAutoLayout, onToggleDirection, onFitAll, onNewDiagram }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const store = useStore();

  const commands: Command[] = [
    // Add nodes
    { id: 'add-service', label: 'Add Service Node', description: 'Glass card with icon, name, cost', icon: <Plus size={14} />, action: () => onAddNode('service', 'New Service'), category: 'add' },
    { id: 'add-database', label: 'Add Database Node', description: 'Cylinder shape for data stores', icon: <Plus size={14} />, action: () => onAddNode('data', 'Database'), category: 'add' },
    { id: 'add-process', label: 'Add Process Node', description: 'Rounded step in a flow', icon: <Plus size={14} />, action: () => onAddNode('process', 'Process Step'), category: 'add' },
    { id: 'add-decision', label: 'Add Decision Node', description: 'Diamond for yes/no branches', icon: <Plus size={14} />, action: () => onAddNode('decision', 'Decision?'), category: 'add' },
    { id: 'add-metric', label: 'Add Metric Node', description: 'Highlighted value or cost', icon: <Plus size={14} />, action: () => onAddNode('metric', '$0'), category: 'add' },
    { id: 'add-note', label: 'Add Note', description: 'Annotation or callout', icon: <Plus size={14} />, action: () => onAddNode('note', 'Note text here'), category: 'add' },
    { id: 'add-group', label: 'Add Group', description: 'Container for related nodes', icon: <Plus size={14} />, action: () => onAddNode('group', 'Group Name'), category: 'add' },
    { id: 'add-image', label: 'Add Image Node', description: 'Display a logo or image', icon: <Plus size={14} />, action: () => onAddNode('image' as NodeVariant, 'Image'), category: 'add' },

    // Layout
    { id: 'auto-layout', label: 'Auto Arrange', description: 'Automatically position all nodes', icon: <Layout size={14} />, action: onAutoLayout, category: 'layout' },
    { id: 'toggle-dir', label: 'Toggle Direction', description: 'Switch between top-down and left-right', icon: <Layout size={14} />, action: onToggleDirection, category: 'layout' },
    { id: 'fit-all', label: 'Fit All / Overview', description: 'Zoom to show entire diagram', icon: <Maximize2 size={14} />, action: onFitAll, category: 'layout' },
    { id: 'toggle-spotlight', label: 'Toggle Spotlight', description: 'Dim unfocused nodes in presentation', icon: <Focus size={14} />, action: store.toggleSpotlight, category: 'layout' },

    // Import
    { id: 'new-diagram', label: 'New Diagram', description: 'Start with a blank canvas (Ctrl+N)', icon: <FilePlus2 size={14} />, action: onNewDiagram, category: 'import' },
    { id: 'open-file', label: 'Open .flow.json', description: 'Load diagram from file (Ctrl+O)', icon: <FolderOpen size={14} />, action: onOpenFile, category: 'import' },
    { id: 'import-mermaid', label: 'Import from Mermaid', description: 'Paste Mermaid flowchart syntax', icon: <FileCode2 size={14} />, action: onOpenMermaid, category: 'import' },

    // Export
    { id: 'save-file', label: 'Save as .flow.json', description: 'Download diagram file (Ctrl+S)', icon: <Save size={14} />, action: onSaveFile, category: 'export' },
    { id: 'export-png', label: 'Export as PNG', description: 'Download diagram as image (2x)', icon: <Download size={14} />, action: onExportPNG, category: 'export' },
    { id: 'export-svg', label: 'Export as SVG', description: 'Download as vector graphic', icon: <FileImage size={14} />, action: onExportSVG, category: 'export' },
    { id: 'export-html', label: 'Export as Interactive HTML', description: 'Self-contained shareable page', icon: <Globe size={14} />, action: onExportHTML, category: 'export' },
    { id: 'export-mermaid', label: 'Export as Mermaid (.mmd)', description: 'Download as Mermaid syntax', icon: <FileCode2 size={14} />, action: onExportMermaid, category: 'export' },
    { id: 'copy-clipboard', label: 'Copy as PNG to Clipboard', description: 'Copy diagram image', icon: <Clipboard size={14} />, action: onCopyClipboard, category: 'export' },
    { id: 'copy-mermaid', label: 'Copy as Mermaid to Clipboard', description: 'Copy Mermaid syntax', icon: <Clipboard size={14} />, action: onCopyMermaid, category: 'export' },

    // View
    { id: 'present', label: 'Presentation Mode', description: 'Fullscreen step-through (F11)', icon: <Presentation size={14} />, action: store.togglePresentationMode, category: 'view' },
    { id: 'record', label: 'Recording Mode', description: 'Larger text, no blur for 1080p', icon: <MonitorPlay size={14} />, action: store.toggleRecordingMode, category: 'view' },

    // Edit
    { id: 'undo', label: 'Undo', description: 'Ctrl+Z', icon: <Undo2 size={14} />, action: store.undo, category: 'edit' },
    { id: 'redo', label: 'Redo', description: 'Ctrl+Shift+Z', icon: <Redo2 size={14} />, action: store.redo, category: 'edit' },
  ];

  const filtered = query.trim()
    ? commands.filter(
        (c) =>
          c.label.toLowerCase().includes(query.toLowerCase()) ||
          c.description.toLowerCase().includes(query.toLowerCase())
      )
    : commands;

  useEffect(() => {
    inputRef.current?.focus();
    setSelectedIndex(0);
  }, []);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const execute = useCallback(
    (cmd: Command) => {
      cmd.action();
      store.toggleCommandPalette();
      setQuery('');
    },
    [store]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        execute(filtered[selectedIndex]);
      } else if (e.key === 'Escape') {
        store.toggleCommandPalette();
      }
    },
    [filtered, selectedIndex, execute]
  );

  const categoryLabels: Record<string, string> = {
    add: 'Add Nodes',
    layout: 'Layout',
    import: 'Import',
    export: 'Export',
    view: 'View',
    edit: 'Edit',
  };

  // Group by category
  let lastCategory = '';

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]" onClick={() => store.toggleCommandPalette()}>
      <div
        className="bg-surface border border-border rounded-xl w-full max-w-md shadow-2xl shadow-black/50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search size={16} className="text-white/30 flex-shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command..."
            className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/20"
          />
          <kbd className="text-[10px] text-white/20 bg-white/5 px-1.5 py-0.5 rounded">ESC</kbd>
        </div>

        {/* Results */}
        <div className="max-h-[300px] overflow-y-auto py-1">
          {filtered.length === 0 && (
            <p className="text-sm text-white/30 text-center py-6">No commands found</p>
          )}
          {filtered.map((cmd, i) => {
            const showCategory = cmd.category !== lastCategory;
            lastCategory = cmd.category;

            return (
              <div key={cmd.id}>
                {showCategory && (
                  <p className="text-[10px] uppercase tracking-widest text-white/20 px-4 pt-2 pb-1">
                    {categoryLabels[cmd.category]}
                  </p>
                )}
                <button
                  onClick={() => execute(cmd)}
                  onMouseEnter={() => setSelectedIndex(i)}
                  className={`w-full flex items-center gap-3 px-4 py-2 text-left transition-colors ${
                    i === selectedIndex ? 'bg-accent/10 text-accent' : 'text-white/60 hover:bg-white/5'
                  }`}
                >
                  <span className={i === selectedIndex ? 'text-accent' : 'text-white/30'}>{cmd.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{cmd.label}</p>
                    <p className="text-[11px] text-white/30 truncate">{cmd.description}</p>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
