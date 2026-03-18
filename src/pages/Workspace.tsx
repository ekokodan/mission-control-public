import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Monitor,
  FolderTree,
  FolderOpen,
  Folder,
  FileText,
  FileCode,
  FileJson,
  File,
  Search,
  RefreshCw,
  ChevronRight,
  ChevronDown,
  AlertCircle,
  HardDrive,
  BarChart2,
} from "lucide-react";
import Layout from "../components/Layout";
import { useLocalApi, isLocal, fetchLocal } from "../lib/local-api";

// ─── Types ────────────────────────────────────────────────────────────────────

interface FsNode {
  name: string;
  path: string;
  type: "file" | "dir";
  size?: number;
  modified?: number;
  children?: FsNode[];
  childCount?: number;
}

interface FsMeta {
  folders: Record<string, {
    purpose?: string;
    domain?: string;
    status?: string;
  }>;
}

interface FsStats {
  totalFolders: number;
  totalFiles: number;
  totalSize: number;
  domains: Record<string, number>;
}

interface FilePreview {
  content: string;
  size: number;
  modified: number;
  mimeType?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatBytes(bytes: number): string {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`bg-white/[0.04] rounded animate-pulse ${className}`} />;
}

// ─── Domain config ────────────────────────────────────────────────────────────

const domainConfig: Record<string, { color: string; bg: string; label: string }> = {
  command:   { color: "text-blue",   bg: "bg-blue/10 border-blue/20",   label: "Command" },
  teaching:  { color: "text-cyan",   bg: "bg-cyan/10 border-cyan/20",   label: "Teaching" },
  ventures:  { color: "text-orange", bg: "bg-orange/10 border-orange/20", label: "Ventures" },
  growth:    { color: "text-purple", bg: "bg-purple/10 border-purple/20", label: "Growth" },
  creative:  { color: "text-pink-400", bg: "bg-pink-400/10 border-pink-400/20", label: "Creative" },
};

const domainDotColor: Record<string, string> = {
  command:  "bg-blue",
  teaching: "bg-cyan",
  ventures: "bg-orange",
  growth:   "bg-purple",
  creative: "bg-pink-400",
};

// ─── File icon ────────────────────────────────────────────────────────────────

function FileIcon({ name, className = "w-4 h-4" }: { name: string; className?: string }) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["md", "mdx", "txt"].includes(ext)) return <FileText className={`${className} text-blue/70`} />;
  if (["yaml", "yml", "json", "toml", "env"].includes(ext)) return <FileJson className={`${className} text-orange/70`} />;
  if (["ts", "tsx", "js", "jsx", "py", "sh", "bash"].includes(ext)) return <FileCode className={`${className} text-green/70`} />;
  return <File className={`${className} text-muted/60`} />;
}

// ─── Recursive Tree Node ──────────────────────────────────────────────────────

function TreeNode({
  node,
  meta,
  depth,
  selected,
  onSelect,
  searchQuery,
}: {
  node: FsNode;
  meta: FsMeta | null;
  depth: number;
  selected: FsNode | null;
  onSelect: (node: FsNode) => void;
  searchQuery: string;
}) {
  const [expanded, setExpanded] = useState(depth === 0);

  const folderKey = node.path.replace(/^.*?clawd\//, "").replace(/\/$/, "");
  const folderMeta = meta?.folders?.[folderKey];
  const domain = folderMeta?.domain;
  const dotColor = domain ? domainDotColor[domain] : null;

  const isSelected = selected?.path === node.path;

  const matchesSearch = searchQuery.length === 0 ||
    node.name.toLowerCase().includes(searchQuery.toLowerCase());

  if (!matchesSearch && !node.children?.some(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  )) {
    return null;
  }

  const indent = depth * 16;

  if (node.type === "file") {
    return (
      <button
        onClick={() => onSelect(node)}
        className={`w-full text-left flex items-center gap-2 py-1 px-2 rounded-lg transition-colors hover:bg-white/[0.04] group ${
          isSelected ? "bg-white/[0.06] text-white/90" : "text-white/60"
        }`}
        style={{ paddingLeft: `${indent + 8}px` }}
      >
        <FileIcon name={node.name} />
        <span className="text-xs flex-1 truncate">{node.name}</span>
        {node.size !== undefined && (
          <span className="text-[10px] text-muted/40 shrink-0">{formatBytes(node.size)}</span>
        )}
      </button>
    );
  }

  // Directory
  return (
    <div>
      <button
        onClick={() => { setExpanded(!expanded); onSelect(node); }}
        className={`w-full text-left flex items-center gap-2 py-1.5 px-2 rounded-lg transition-colors hover:bg-white/[0.04] ${
          isSelected ? "bg-white/[0.06] text-white/90" : "text-white/70"
        }`}
        style={{ paddingLeft: `${indent + 8}px` }}
      >
        <motion.div animate={{ rotate: expanded ? 90 : 0 }} transition={{ duration: 0.15 }}>
          <ChevronRight className="w-3 h-3 text-muted/50 shrink-0" />
        </motion.div>
        {expanded ? (
          <FolderOpen className="w-4 h-4 text-yellow-400/70 shrink-0" />
        ) : (
          <Folder className="w-4 h-4 text-yellow-400/60 shrink-0" />
        )}
        <span className="text-xs font-medium flex-1 truncate">{node.name}</span>
        {dotColor && (
          <div className={`w-1.5 h-1.5 rounded-full ${dotColor} shrink-0`} title={domain ?? ""} />
        )}
        {node.childCount !== undefined && (
          <span className="text-[10px] font-mono bg-white/[0.04] text-muted/50 px-1 py-0.5 rounded shrink-0">
            {node.childCount}
          </span>
        )}
      </button>

      <AnimatePresence initial={false}>
        {expanded && node.children && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            {node.children.map(child => (
              <TreeNode
                key={child.path}
                node={child}
                meta={meta}
                depth={depth + 1}
                selected={selected}
                onSelect={onSelect}
                searchQuery={searchQuery}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Folder Detail Panel ──────────────────────────────────────────────────────

function FolderDetail({ node, meta }: { node: FsNode; meta: FsMeta | null }) {
  const folderKey = node.path.replace(/^.*?clawd\//, "").replace(/\/$/, "");
  const folderMeta = meta?.folders?.[folderKey];
  const domain = folderMeta?.domain;
  const domainCfg = domain ? domainConfig[domain] : null;

  // Fetch README if it exists
  const readmePath = `${node.path}/README.md`;
  const [readme, setReadme] = useState<string | null>(null);
  const [readmeLoading, setReadmeLoading] = useState(true);

  useState(() => {
    setReadmeLoading(true);
    fetchLocal(`/fs/read?path=${encodeURIComponent(readmePath)}`)
      .then((d: any) => setReadme(d?.content ?? null))
      .catch(() => setReadme(null))
      .finally(() => setReadmeLoading(false));
  });

  const files = node.children ?? [];
  const fileList = files.filter(f => f.type === "file").slice(0, 20);
  const dirList = files.filter(f => f.type === "dir");

  return (
    <motion.div
      key={node.path}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="h-full overflow-y-auto"
    >
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-3">
          <FolderOpen className="w-7 h-7 text-yellow-400/70" />
          <h2 className="text-xl font-bold text-white">{node.name}</h2>
        </div>
        {folderMeta?.purpose && (
          <p className="text-sm text-white/60 mb-3">{folderMeta.purpose}</p>
        )}
        <div className="flex flex-wrap gap-2">
          {domainCfg && (
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${domainCfg.bg} ${domainCfg.color}`}>
              {domainCfg.label}
            </span>
          )}
          {folderMeta?.status && (
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
              folderMeta.status === "active" ? "bg-green/10 text-green border-green/20" :
              folderMeta.status === "deprecated" ? "bg-red/10 text-red border-red/20" :
              "bg-white/[0.06] text-muted border-white/[0.08]"
            }`}>
              {folderMeta.status}
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3">
          <p className="text-[11px] text-muted mb-1">Files</p>
          <p className="text-lg font-bold font-mono text-white">{fileList.length + (files.length > 20 ? "+" : "")}</p>
        </div>
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3">
          <p className="text-[11px] text-muted mb-1">Folders</p>
          <p className="text-lg font-bold font-mono text-white">{dirList.length}</p>
        </div>
        {node.modified && (
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3">
            <p className="text-[11px] text-muted mb-1">Modified</p>
            <p className="text-lg font-bold font-mono text-white">{relativeTime(node.modified)}</p>
          </div>
        )}
      </div>

      {/* README */}
      {readmeLoading ? (
        <div className="mb-6">
          <Skeleton className="h-4 w-24 mb-2" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
      ) : readme ? (
        <div className="mb-6">
          <p className="text-[11px] uppercase tracking-widest text-muted/50 mb-2">README</p>
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-4 max-h-48 overflow-y-auto">
            <pre className="text-xs text-white/60 font-mono whitespace-pre-wrap leading-relaxed">{readme.slice(0, 1500)}{readme.length > 1500 ? "\n…" : ""}</pre>
          </div>
        </div>
      ) : null}

      {/* File list */}
      {fileList.length > 0 && (
        <div>
          <p className="text-[11px] uppercase tracking-widest text-muted/50 mb-2">Key Files</p>
          <div className="space-y-1">
            {fileList.map(f => (
              <div key={f.path} className="flex items-center gap-2 py-1.5 px-3 rounded-lg bg-white/[0.02] border border-white/[0.04]">
                <FileIcon name={f.name} />
                <span className="text-xs text-white/70 flex-1 truncate">{f.name}</span>
                {f.size !== undefined && (
                  <span className="text-[10px] text-muted/40">{formatBytes(f.size)}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

// ─── File Detail Panel ────────────────────────────────────────────────────────

function FileDetail({ node }: { node: FsNode }) {
  const [preview, setPreview] = useState<FilePreview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useState(() => {
    setLoading(true);
    fetchLocal(`/fs/read?path=${encodeURIComponent(node.path)}`)
      .then((d: any) => setPreview(d))
      .catch((e: any) => setError(e.message))
      .finally(() => setLoading(false));
  });

  const ext = node.name.split(".").pop()?.toLowerCase() ?? "";
  const isMarkdown = ["md", "mdx"].includes(ext);
  const isCode = ["ts", "tsx", "js", "jsx", "py", "sh", "bash"].includes(ext);
  const isConfig = ["yaml", "yml", "json", "toml", "env"].includes(ext);

  return (
    <motion.div
      key={node.path}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="h-full overflow-y-auto"
    >
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <FileIcon name={node.name} className="w-6 h-6" />
          <h2 className="text-xl font-bold text-white font-mono">{node.name}</h2>
        </div>
        <div className="flex gap-4 text-xs text-muted">
          {node.size !== undefined && <span>{formatBytes(node.size)}</span>}
          {node.modified && <span>Modified {relativeTime(node.modified)}</span>}
          <span className="uppercase font-mono">{ext || "file"}</span>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-32 rounded-xl mt-4" />
        </div>
      ) : error ? (
        <div className="flex items-center gap-3 p-4 bg-red/5 border border-red/20 rounded-xl">
          <AlertCircle className="w-5 h-5 text-red shrink-0" />
          <div>
            <p className="text-sm text-red/90 font-medium">Couldn't load file</p>
            <p className="text-xs text-red/60 mt-0.5">{error}</p>
          </div>
        </div>
      ) : preview ? (
        <div>
          <p className="text-[11px] uppercase tracking-widest text-muted/50 mb-2">
            {isMarkdown ? "Markdown" : isCode ? "Source" : isConfig ? "Config" : "Content"}
          </p>
          <div className={`bg-white/[0.02] border border-white/[0.06] rounded-xl p-4 overflow-auto max-h-[60vh] ${
            isMarkdown ? "" : "font-mono"
          }`}>
            <pre className={`text-xs whitespace-pre-wrap leading-relaxed ${
              isMarkdown ? "text-white/70 font-mono" :
              isCode ? "text-green/70" :
              isConfig ? "text-orange/70" :
              "text-white/60"
            }`}>
              {preview.content?.slice(0, 8000) ?? ""}
              {(preview.content?.length ?? 0) > 8000 ? "\n\n… (truncated)" : ""}
            </pre>
          </div>
        </div>
      ) : null}
    </motion.div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyDetailState() {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center py-20">
      <FolderTree className="w-10 h-10 text-muted/20 mb-3" />
      <p className="text-sm text-muted/50">Select a file or folder</p>
      <p className="text-xs text-muted/30 mt-1">to see details and preview</p>
    </div>
  );
}

// ─── Not Local Fallback ───────────────────────────────────────────────────────

function NotLocalFallback() {
  return (
    <div className="text-center py-20">
      <Monitor className="w-12 h-12 mx-auto mb-3 text-white/10" />
      <h2 className="text-xl text-white/60 mb-2">Local Connection Required</h2>
      <p className="text-white/30">Run Mission Control locally to browse your workspace</p>
      <code className="text-xs text-blue-400/50 mt-4 block">pnpm dev → localhost:5176</code>
    </div>
  );
}

// ─── Server Error Fallback ────────────────────────────────────────────────────

function ServerErrorFallback({ error, refetch }: { error: string; refetch: () => void }) {
  return (
    <div className="text-center py-20">
      <AlertCircle className="w-12 h-12 mx-auto mb-3 text-red/30" />
      <h2 className="text-xl text-white/60 mb-2">Local Server Unavailable</h2>
      <p className="text-white/30 mb-4">Can't reach the local API server</p>
      <code className="text-xs text-orange/50 block mb-6">Start local server: pnpm server</code>
      <p className="text-xs text-muted/40 mb-4 font-mono">{error}</p>
      <button
        onClick={refetch}
        className="flex items-center gap-2 mx-auto px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/60 text-sm transition-colors"
      >
        <RefreshCw className="w-4 h-4" />
        Retry
      </button>
    </div>
  );
}

// ─── Stats Bar ────────────────────────────────────────────────────────────────

function StatsBar({ stats }: { stats: FsStats | null }) {
  if (!stats) return null;

  return (
    <div className="flex flex-wrap items-center gap-4 px-4 py-3 bg-white/[0.02] border border-white/[0.06] rounded-2xl">
      <div className="flex items-center gap-2">
        <HardDrive className="w-4 h-4 text-muted" />
        <span className="text-xs text-muted">
          <span className="text-white/80 font-mono font-semibold">{stats.totalFolders}</span> folders
        </span>
        <span className="text-muted/30">·</span>
        <span className="text-xs text-muted">
          <span className="text-white/80 font-mono font-semibold">{stats.totalFiles}</span> files
        </span>
        {stats.totalSize > 0 && (
          <>
            <span className="text-muted/30">·</span>
            <span className="text-xs text-muted">
              <span className="text-white/80 font-mono font-semibold">{formatBytes(stats.totalSize)}</span>
            </span>
          </>
        )}
      </div>
      {stats.domains && Object.entries(stats.domains).length > 0 && (
        <div className="flex flex-wrap gap-1.5 ml-auto">
          {Object.entries(stats.domains).map(([domain, count]) => {
            const cfg = domainConfig[domain];
            if (!cfg) return null;
            return (
              <span
                key={domain}
                className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${cfg.bg} ${cfg.color}`}
              >
                {cfg.label} <span className="font-mono opacity-70">{count}</span>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as any } },
};

export default function Workspace() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNode, setSelectedNode] = useState<FsNode | null>(null);

  const { data: rawTree, loading: treeLoading, error: treeError, refetch: refetchTree } = useLocalApi<FsNode | FsNode[]>("/fs/tree?depth=2");
  const { data: meta } = useLocalApi<FsMeta>("/fs/meta");
  const { data: stats } = useLocalApi<FsStats>("/fs/stats");

  const localMode = isLocal();

  // Normalize tree: API returns root node object, we need the children array
  const tree = useMemo(() => {
    if (!rawTree) return null;
    if (Array.isArray(rawTree)) return rawTree;
    // rawTree is a single root node — use its children
    return (rawTree as FsNode).children || [];
  }, [rawTree]);

  // Filter tree by search
  const filteredTree = useMemo(() => {
    if (!tree || searchQuery.length === 0) return tree;
    const q = searchQuery.toLowerCase();
    return tree.filter(node =>
      node.name.toLowerCase().includes(q) ||
      node.children?.some(c => c.name.toLowerCase().includes(q))
    );
  }, [tree, searchQuery]);

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 max-w-full space-y-6">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="font-sans text-2xl font-bold text-white flex items-center gap-3">
              <FolderTree className="w-6 h-6 text-yellow-400/70" />
              Workspace Explorer
            </h1>
            <p className="text-muted text-sm mt-1">Browse and inspect ~/clawd</p>
          </div>
          {localMode && (
            <button
              onClick={refetchTree}
              className="p-2 rounded-xl hover:bg-white/[0.04] text-muted hover:text-white/70 transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </motion.div>

        {/* ── Not Local ── */}
        {!localMode ? (
          <NotLocalFallback />
        ) : treeError ? (
          <ServerErrorFallback error={treeError} refetch={refetchTree} />
        ) : (
          <>
            {/* ── Stats Bar ── */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
            >
              {stats ? <StatsBar stats={stats} /> : (
                <div className="h-12 bg-white/[0.02] border border-white/[0.06] rounded-2xl animate-pulse" />
              )}
            </motion.div>

            {/* ── Main Panel ── */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="bg-white/[0.02] border border-white/[0.06] rounded-2xl overflow-hidden"
              style={{ minHeight: "600px" }}
            >
              <div className="flex h-full" style={{ minHeight: "600px" }}>

                {/* ── Left Panel: Tree ── */}
                <div
                  className="border-r border-white/[0.06] flex flex-col"
                  style={{ width: "40%", minWidth: "280px" }}
                >
                  {/* Search */}
                  <div className="p-3 border-b border-white/[0.06]">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted/50" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Search files..."
                        className="w-full pl-8 pr-3 py-2 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs text-white/80 placeholder-muted/40 focus:outline-none focus:border-white/[0.12] transition-colors"
                      />
                    </div>
                  </div>

                  {/* Tree */}
                  <div className="flex-1 overflow-y-auto p-2">
                    {treeLoading ? (
                      <div className="space-y-1 p-2">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                          <Skeleton key={i} className={`h-7 rounded-lg`} style={{ width: `${60 + i * 5}%` } as any} />
                        ))}
                      </div>
                    ) : !filteredTree || filteredTree.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <FolderTree className="w-8 h-8 text-muted/30 mb-2" />
                        <p className="text-xs text-muted/50">
                          {searchQuery ? "No matches found" : "No files found"}
                        </p>
                      </div>
                    ) : (
                      <motion.div variants={stagger} initial="hidden" animate="visible">
                        {filteredTree.map(node => (
                          <TreeNode
                            key={node.path}
                            node={node}
                            meta={meta}
                            depth={0}
                            selected={selectedNode}
                            onSelect={setSelectedNode}
                            searchQuery={searchQuery}
                          />
                        ))}
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* ── Right Panel: Detail ── */}
                <div
                  className="flex-1 p-6 overflow-y-auto"
                  style={{ minWidth: 0 }}
                >
                  {!selectedNode ? (
                    <EmptyDetailState />
                  ) : selectedNode.type === "dir" ? (
                    <FolderDetail node={selectedNode} meta={meta} />
                  ) : (
                    <FileDetail node={selectedNode} />
                  )}
                </div>

              </div>
            </motion.div>
          </>
        )}

      </div>
    </Layout>
  );
}
