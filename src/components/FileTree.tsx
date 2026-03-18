/**
 * FileTree — reusable collapsible file tree component.
 * Fetches from the local API (/api/fs/tree) and renders a tree of files/folders.
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Folder,
  FolderOpen,
  FileText,
  FileCode,
  FileJson,
  ChevronRight,
  AlertCircle,
  Loader2,
  Image,
  Music,
  Film,
  FileType,
} from "lucide-react";
import { fetchLocal, FsNode, isLocal } from "../lib/local-api";
import { formatDistanceToNow } from "date-fns";

interface FileTreeProps {
  /** Path relative to ~/clawd, e.g. "brain-dump/processed" */
  path: string;
  depth?: number;
  onFileSelect?: (filePath: string, fileName: string) => void;
  selectedPath?: string;
}

function fileIcon(ext?: string) {
  if (!ext) return <FileText className="w-3.5 h-3.5 text-muted/60 shrink-0" />;
  if ([".ts", ".tsx", ".js", ".jsx", ".py", ".sh", ".css"].includes(ext))
    return <FileCode className="w-3.5 h-3.5 text-blue/70 shrink-0" />;
  if ([".json", ".yaml", ".yml"].includes(ext))
    return <FileJson className="w-3.5 h-3.5 text-orange/70 shrink-0" />;
  if (ext === ".md")
    return <FileText className="w-3.5 h-3.5 text-green/70 shrink-0" />;
  if ([".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"].includes(ext))
    return <Image className="w-3.5 h-3.5 text-pink/70 shrink-0" />;
  if ([".mp3", ".ogg", ".wav", ".m4a", ".flac"].includes(ext))
    return <Music className="w-3.5 h-3.5 text-purple/70 shrink-0" />;
  if ([".mp4", ".webm", ".mov"].includes(ext))
    return <Film className="w-3.5 h-3.5 text-purple/70 shrink-0" />;
  if (ext === ".pdf")
    return <FileType className="w-3.5 h-3.5 text-red/70 shrink-0" />;
  return <FileText className="w-3.5 h-3.5 text-muted/60 shrink-0" />;
}

function formatSize(bytes?: number) {
  if (bytes === undefined) return "";
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}K`;
  return `${(bytes / 1024 / 1024).toFixed(1)}M`;
}

function FileNode({
  node,
  depth,
  onFileSelect,
  selectedPath,
}: {
  node: FsNode;
  depth: number;
  onFileSelect?: (filePath: string, fileName: string) => void;
  selectedPath?: string;
}) {
  const [open, setOpen] = useState(depth === 0);
  const indent = depth * 12;

  if (node.type === "dir") {
    return (
      <div>
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1.5 w-full py-0.5 px-1 rounded hover:bg-white/[0.04] transition-colors group text-left"
          style={{ paddingLeft: `${indent + 4}px` }}
        >
          <motion.div
            animate={{ rotate: open ? 90 : 0 }}
            transition={{ duration: 0.15 }}
          >
            <ChevronRight className="w-3 h-3 text-muted/40 shrink-0" />
          </motion.div>
          {open ? (
            <FolderOpen className="w-3.5 h-3.5 text-yellow-400/70 shrink-0" />
          ) : (
            <Folder className="w-3.5 h-3.5 text-yellow-400/70 shrink-0" />
          )}
          <span className="text-xs text-white/70 truncate">{node.name}</span>
          {node.childCount !== undefined && !open && (
            <span className="text-[10px] text-muted/40 ml-auto shrink-0 pr-1">
              {node.childCount}
            </span>
          )}
        </button>
        <AnimatePresence initial={false}>
          {open && node.children && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              {node.children.map((child) => (
                <FileNode
                  key={child.path}
                  node={child}
                  depth={depth + 1}
                  onFileSelect={onFileSelect}
                  selectedPath={selectedPath}
                />
              ))}
              {node.children.length === 0 && (
                <div
                  className="text-[10px] text-muted/30 py-0.5"
                  style={{ paddingLeft: `${indent + 24}px` }}
                >
                  empty
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // File node
  const isSelected = node.path === selectedPath;
  return (
    <button
      onClick={() => onFileSelect?.(node.path, node.name)}
      className={`flex items-center gap-1.5 w-full py-0.5 px-1 rounded transition-colors text-left group ${
        isSelected
          ? "bg-blue/10 border border-blue/20"
          : "hover:bg-white/[0.04]"
      }`}
      style={{ paddingLeft: `${indent + 16}px` }}
    >
      {fileIcon(node.extension)}
      <span
        className={`text-xs truncate flex-1 ${
          isSelected ? "text-blue/90" : "text-white/60 group-hover:text-white/80"
        }`}
      >
        {node.name}
      </span>
      <span className="text-[9px] text-muted/30 shrink-0 pr-1">
        {formatSize(node.size)}
      </span>
    </button>
  );
}

export function FileTree({ path, depth = 2, onFileSelect, selectedPath }: FileTreeProps) {
  const [tree, setTree] = useState<FsNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLocal()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    fetchLocal(`/fs/tree?path=${encodeURIComponent(path)}&depth=${depth}`)
      .then((data) => {
        if (!data) {
          setError("Path not found or local API unavailable");
        } else {
          setTree(data as FsNode);
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load file tree");
        setLoading(false);
      });
  }, [path, depth]);

  if (!isLocal()) {
    return (
      <div className="text-[11px] text-muted/40 italic px-2 py-1">
        Run locally to browse output files
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-2 py-2">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-muted/50" />
        <span className="text-[11px] text-muted/40">Loading tree…</span>
      </div>
    );
  }

  if (error || !tree) {
    return (
      <div className="flex items-center gap-2 px-2 py-2">
        <AlertCircle className="w-3.5 h-3.5 text-muted/40 shrink-0" />
        <span className="text-[11px] text-muted/40">{error ?? "No files found"}</span>
      </div>
    );
  }

  // Render children of the root dir (don't show the root folder itself)
  const rootChildren =
    tree.type === "dir" ? (tree.children ?? []) : [tree];

  if (rootChildren.length === 0) {
    return (
      <div className="text-[11px] text-muted/30 italic px-2 py-1">
        No files here yet
      </div>
    );
  }

  return (
    <div className="font-mono select-none">
      {rootChildren.map((child) => (
        <FileNode
          key={child.path}
          node={child}
          depth={0}
          onFileSelect={onFileSelect}
          selectedPath={selectedPath}
        />
      ))}
    </div>
  );
}
