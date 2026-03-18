import { useState } from 'react';
import { Pencil, Check } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function DiagramMeta() {
  const store = useStore();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(store.currentDiagram?.name || '');
  const [project, setProject] = useState(store.currentDiagram?.project || '');
  const [desc, setDesc] = useState(store.currentDiagram?.description || '');

  const startEdit = () => {
    setName(store.currentDiagram?.name || '');
    setProject(store.currentDiagram?.project || '');
    setDesc(store.currentDiagram?.description || '');
    setEditing(true);
  };

  const save = () => {
    store.updateDiagramMeta(name, project, desc || undefined);
    setEditing(false);
    store.showToast('Diagram info updated');
  };

  if (editing) {
    return (
      <div className="p-4 border-b border-border space-y-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-white/5 border border-border rounded-lg px-2 py-1.5 text-sm text-white outline-none focus:border-accent/50"
          placeholder="Diagram name"
          autoFocus
          onKeyDown={(e) => e.key === 'Enter' && save()}
        />
        <input
          value={project}
          onChange={(e) => setProject(e.target.value)}
          className="w-full bg-white/5 border border-border rounded-lg px-2 py-1.5 text-[11px] text-white/60 outline-none focus:border-accent/50"
          placeholder="Project name"
        />
        <textarea
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          className="w-full bg-white/5 border border-border rounded-lg px-2 py-1.5 text-[11px] text-white/40 outline-none focus:border-accent/50 resize-none"
          placeholder="Description (optional)"
          rows={2}
        />
        <button
          onClick={save}
          className="flex items-center gap-1 text-[10px] text-accent hover:text-accent/80 transition-colors"
        >
          <Check size={12} /> Save
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 border-b border-border group relative">
      <p className="text-[10px] uppercase tracking-widest text-white/30 mb-2">Current Diagram</p>
      <h2 className="text-sm font-medium">{store.currentDiagram?.name || 'Untitled'}</h2>
      <p className="text-[11px] text-white/40">{store.currentDiagram?.project}</p>
      {store.currentDiagram?.description && (
        <p className="text-[11px] text-white/30 mt-1">{store.currentDiagram.description}</p>
      )}
      {store.currentDiagram?.presentation && store.currentDiagram.presentation.length > 0 && (
        <p className="text-[10px] text-accent/60 mt-1.5">
          🎬 {store.currentDiagram.presentation.length} presentation steps
        </p>
      )}
      <button
        onClick={startEdit}
        className="absolute top-4 right-4 p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-white/10 text-white/30 hover:text-white/60 transition-all"
        title="Edit diagram info"
      >
        <Pencil size={12} />
      </button>
    </div>
  );
}
