import { useState, useRef, useEffect } from 'react';
import { X, FileCode2 } from 'lucide-react';
import { parseMermaid } from '../utils/mermaidImport';
import { useStore } from '../store/useStore';

interface MermaidImportProps {
  onClose: () => void;
}

const placeholder = `graph TD
    A[Web App] --> B{Auth?}
    B -->|Yes| C[Dashboard]
    B -->|No| D[Login Page]
    C --> E[(Database)]
    D --> B`;

export default function MermaidImport({ onClose }: MermaidImportProps) {
  const [source, setSource] = useState('');
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const store = useStore();

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const handleImport = () => {
    const text = source.trim();
    if (!text) {
      setError('Paste some Mermaid syntax first');
      return;
    }

    const diagram = parseMermaid(text);
    if (!diagram) {
      setError('Could not parse Mermaid syntax. Check the format.');
      return;
    }

    store.loadDiagram(diagram);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div
        className="bg-surface border border-border rounded-xl w-full max-w-lg shadow-2xl shadow-black/50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div className="flex items-center gap-2 text-sm font-medium text-white/80">
            <FileCode2 size={16} className="text-accent" />
            Import from Mermaid
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4">
          <textarea
            ref={textareaRef}
            value={source}
            onChange={(e) => {
              setSource(e.target.value);
              setError(null);
            }}
            placeholder={placeholder}
            className="w-full h-48 bg-black/30 border border-border rounded-lg px-3 py-2 text-sm text-white font-mono resize-none outline-none focus:border-accent/40 placeholder:text-white/15"
            spellCheck={false}
          />

          {error && <p className="text-xs text-red-400 mt-2">{error}</p>}

          <div className="text-[11px] text-white/20 mt-2 space-y-0.5">
            <p>Supports: <code>graph TD/LR</code>, <code>A[rect]</code>, <code>A(rounded)</code>, <code>A{'{'}"diamond"{'}'}</code>, <code>A[(cylinder)]</code></p>
            <p>Edges: <code>--&gt;</code> solid, <code>-.-&gt;</code> dashed, <code>==&gt;</code> animated, <code>--&gt;|label|</code> labeled</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-4 py-3 border-t border-border">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg text-xs text-white/40 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleImport}
            className="px-4 py-1.5 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent/80 transition-colors"
          >
            Import
          </button>
        </div>
      </div>
    </div>
  );
}
