/**
 * FilePreview — renders a file's content fetched from the local API.
 * Supports: markdown, code, JSON/YAML, images, PDFs, HTML, audio, binary.
 */

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  X,
  Loader2,
  AlertCircle,
  Clock,
  HardDrive,
  Image,
  FileCode,
  Music,
  Film,
  ExternalLink,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { fetchLocal, isLocal } from "../lib/local-api";
import { format } from "date-fns";

const LOCAL_API = "http://localhost:3211";

interface FilePreviewProps {
  filePath: string;
  fileName: string;
  onClose?: () => void;
}

interface FileData {
  content: string;
  size: number;
  modifiedAt: string;
  extension: string;
}

interface FileMeta {
  size: number;
  modifiedAt: string;
  extension: string;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

// ── File type detection ───────────────────────────────────────────────────────

const CODE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".py", ".sh", ".css"]);
const JSON_EXTENSIONS = new Set([".json"]);
const YAML_EXTENSIONS = new Set([".yaml", ".yml"]);
const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"]);
const PDF_EXTENSIONS = new Set([".pdf"]);
const HTML_EXTENSIONS = new Set([".html", ".htm"]);
const AUDIO_EXTENSIONS = new Set([".mp3", ".ogg", ".wav", ".m4a", ".flac"]);
const VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".mov"]);
const TEXT_EXTENSIONS = new Set([".txt", ".log", ".env", ".gitignore", ".md"]);

type FileCategory =
  | "markdown"
  | "code"
  | "json"
  | "yaml"
  | "image"
  | "pdf"
  | "html"
  | "audio"
  | "video"
  | "text"
  | "binary";

function categorize(ext: string): FileCategory {
  if (ext === ".md") return "markdown";
  if (CODE_EXTENSIONS.has(ext)) return "code";
  if (JSON_EXTENSIONS.has(ext)) return "json";
  if (YAML_EXTENSIONS.has(ext)) return "yaml";
  if (IMAGE_EXTENSIONS.has(ext)) return "image";
  if (PDF_EXTENSIONS.has(ext)) return "pdf";
  if (HTML_EXTENSIONS.has(ext)) return "html";
  if (AUDIO_EXTENSIONS.has(ext)) return "audio";
  if (VIDEO_EXTENSIONS.has(ext)) return "video";
  if (TEXT_EXTENSIONS.has(ext)) return "text";
  return "binary";
}

function getLanguage(ext: string): string {
  const map: Record<string, string> = {
    ".ts": "typescript",
    ".tsx": "typescript",
    ".js": "javascript",
    ".jsx": "javascript",
    ".py": "python",
    ".sh": "bash",
    ".css": "css",
    ".html": "html",
    ".json": "json",
    ".yaml": "yaml",
    ".yml": "yaml",
  };
  return map[ext] || "text";
}

function rawUrl(filePath: string): string {
  return `${LOCAL_API}/api/fs/raw?path=${encodeURIComponent(filePath)}`;
}

// ── Sub-renderers ─────────────────────────────────────────────────────────────

function ImagePreview({ filePath }: { filePath: string }) {
  const [error, setError] = useState(false);
  return (
    <div className="flex items-center justify-center p-4 min-h-48">
      {error ? (
        <div className="flex flex-col items-center gap-2 text-muted/50">
          <Image className="w-8 h-8" />
          <span className="text-xs">Failed to load image</span>
        </div>
      ) : (
        <img
          src={rawUrl(filePath)}
          alt={filePath}
          onError={() => setError(true)}
          className="max-w-full max-h-[60vh] object-contain rounded-lg shadow-sm"
        />
      )}
    </div>
  );
}

function PdfPreview({ filePath }: { filePath: string }) {
  const url = rawUrl(filePath);
  return (
    <div className="flex flex-col h-full">
      <iframe
        src={url}
        title="PDF Preview"
        className="w-full flex-1 min-h-[480px] bg-white rounded"
        sandbox="allow-same-origin allow-scripts"
      />
      <div className="px-4 py-2 border-t border-white/[0.06]">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[10px] text-blue/70 hover:text-blue transition-colors"
        >
          <ExternalLink className="w-3 h-3" />
          Open in browser
        </a>
      </div>
    </div>
  );
}

function HtmlPreview({ filePath }: { filePath: string }) {
  const url = rawUrl(filePath);
  return (
    <div className="flex flex-col h-full">
      <iframe
        src={url}
        title="HTML Preview"
        className="w-full flex-1 min-h-[400px] bg-white rounded"
        sandbox="allow-scripts allow-same-origin"
      />
      <div className="px-4 py-2 border-t border-white/[0.06]">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[10px] text-blue/70 hover:text-blue transition-colors"
        >
          <ExternalLink className="w-3 h-3" />
          Open in browser
        </a>
      </div>
    </div>
  );
}

function AudioPreview({ filePath, fileName }: { filePath: string; fileName: string }) {
  return (
    <div className="flex flex-col items-center gap-4 p-8">
      <Music className="w-12 h-12 text-purple/60" />
      <span className="text-sm text-white/60">{fileName}</span>
      <audio
        controls
        src={rawUrl(filePath)}
        className="w-full max-w-sm"
      >
        Your browser does not support audio playback.
      </audio>
    </div>
  );
}

function VideoPreview({ filePath, fileName }: { filePath: string; fileName: string }) {
  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <video
        controls
        src={rawUrl(filePath)}
        className="max-w-full max-h-[60vh] rounded-lg"
      >
        Your browser does not support video playback.
      </video>
      <span className="text-xs text-muted/40">{fileName}</span>
    </div>
  );
}

function BinaryPreview({ meta, fileName }: { meta: FileMeta; fileName: string }) {
  return (
    <div className="flex flex-col items-center gap-3 p-8 text-center">
      <FileCode className="w-10 h-10 text-muted/40" />
      <span className="text-sm font-medium text-white/60">{fileName}</span>
      <div className="flex flex-col gap-1 text-[11px] text-muted/40">
        <span>Type: {meta.extension || "unknown"}</span>
        <span>Size: {formatSize(meta.size)}</span>
        <span>Modified: {format(new Date(meta.modifiedAt), "MMM d, yyyy HH:mm")}</span>
      </div>
      <p className="text-xs text-muted/30 mt-2">Cannot preview this file type</p>
    </div>
  );
}

// ── Header icon based on category ─────────────────────────────────────────────

function HeaderIcon({ category }: { category: FileCategory }) {
  if (category === "image") return <Image className="w-4 h-4 text-muted/60 shrink-0" />;
  if (category === "audio") return <Music className="w-4 h-4 text-muted/60 shrink-0" />;
  if (category === "video") return <Film className="w-4 h-4 text-muted/60 shrink-0" />;
  if (category === "code") return <FileCode className="w-4 h-4 text-muted/60 shrink-0" />;
  return <FileText className="w-4 h-4 text-muted/60 shrink-0" />;
}

// ── Main component ────────────────────────────────────────────────────────────

export function FilePreview({ filePath, fileName, onClose }: FilePreviewProps) {
  const [fileData, setFileData] = useState<FileData | null>(null);
  const [meta, setMeta] = useState<FileMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Determine file type from extension (before fetching)
  const extFromName = ("." + fileName.split(".").pop()!).toLowerCase();
  const category = categorize(extFromName);
  const isTextBased = ["markdown", "code", "json", "yaml", "text"].includes(category);
  const isMedia = ["image", "pdf", "html", "audio", "video"].includes(category);

  useEffect(() => {
    if (!isLocal() || !filePath) return;
    setLoading(true);
    setError(null);
    setFileData(null);
    setMeta(null);

    if (isMedia || category === "binary") {
      // For media/binary: just fetch stats from /fs/read to get size/date (will fail for unsupported)
      // Instead, probe file existence via tree endpoint info — use a HEAD-style approach
      // We just set loading=false and let the renderer handle it
      // Try to get file meta from the read endpoint (will return error for binary, that's ok)
      fetchLocal(`/fs/read?path=${encodeURIComponent(filePath)}`)
        .then((data) => {
          if (data && (data as FileData).size !== undefined) {
            setMeta({
              size: (data as FileData).size,
              modifiedAt: (data as FileData).modifiedAt,
              extension: (data as FileData).extension || extFromName,
            });
          }
          setLoading(false);
        })
        .catch(() => {
          // Media files may fail /fs/read due to extension check — still render
          setLoading(false);
        });
    } else {
      fetchLocal(`/fs/read?path=${encodeURIComponent(filePath)}`)
        .then((data) => {
          if (!data) {
            setError("File not found or unsupported type");
          } else {
            setFileData(data as FileData);
            setMeta({
              size: (data as FileData).size,
              modifiedAt: (data as FileData).modifiedAt,
              extension: (data as FileData).extension || extFromName,
            });
          }
          setLoading(false);
        })
        .catch(() => {
          setError("Failed to read file");
          setLoading(false);
        });
    }
  }, [filePath, category, isMedia, extFromName]);

  const displayMeta = meta || (fileData ? { size: fileData.size, modifiedAt: fileData.modifiedAt, extension: fileData.extension } : null);
  const ext = fileData?.extension ?? extFromName;
  const isMarkdown = category === "markdown";
  const isCode = category === "code";
  const isJson = category === "json";
  const isYaml = category === "yaml";
  const isText = category === "text";

  return (
    <motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 12 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col h-full bg-white/[0.02] border border-white/[0.06] rounded-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/[0.06] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <HeaderIcon category={category} />
          <span className="text-xs font-medium text-white/80 truncate">{fileName}</span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {displayMeta && (
            <>
              <span className="flex items-center gap-1 text-[10px] text-muted/50">
                <HardDrive className="w-3 h-3" />
                {formatSize(displayMeta.size)}
              </span>
              <span className="flex items-center gap-1 text-[10px] text-muted/50">
                <Clock className="w-3 h-3" />
                {format(new Date(displayMeta.modifiedAt), "MMM d, HH:mm")}
              </span>
            </>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded hover:bg-white/[0.06] text-muted/60 hover:text-white/60 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {loading && (
          <div className="flex items-center gap-2 p-6 text-muted/50">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-xs">Loading…</span>
          </div>
        )}

        {!loading && error && (
          <div className="flex items-center gap-2 p-6 text-red/60">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="text-xs">{error}</span>
          </div>
        )}

        {/* ── Image ── */}
        {!loading && category === "image" && (
          <ImagePreview filePath={filePath} />
        )}

        {/* ── PDF ── */}
        {!loading && category === "pdf" && (
          <PdfPreview filePath={filePath} />
        )}

        {/* ── HTML ── */}
        {!loading && category === "html" && fileData && (
          <HtmlPreview filePath={filePath} />
        )}
        {!loading && category === "html" && !fileData && !error && (
          <HtmlPreview filePath={filePath} />
        )}

        {/* ── Audio ── */}
        {!loading && category === "audio" && (
          <AudioPreview filePath={filePath} fileName={fileName} />
        )}

        {/* ── Video ── */}
        {!loading && category === "video" && (
          <VideoPreview filePath={filePath} fileName={fileName} />
        )}

        {/* ── Binary / Unknown ── */}
        {!loading && category === "binary" && !error && (
          <BinaryPreview
            meta={displayMeta ?? { size: 0, modifiedAt: new Date().toISOString(), extension: extFromName }}
            fileName={fileName}
          />
        )}

        {/* ── Markdown ── */}
        {!loading && !error && fileData && isMarkdown && (
          <div className="p-5 prose-sm prose-invert max-w-none text-white/70 leading-relaxed text-[13px]">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {fileData.content}
            </ReactMarkdown>
          </div>
        )}

        {/* ── Code / JSON / YAML ── */}
        {!loading && !error && fileData && (isCode || isJson || isYaml) && (
          <div className="p-0 h-full">
            <div className="flex items-center justify-between px-4 py-1.5 bg-black/20 border-b border-white/[0.04]">
              <span className="text-[9px] uppercase tracking-widest text-muted/40 font-mono">
                {getLanguage(ext)}
              </span>
            </div>
            <pre className="p-4 overflow-x-auto text-[12px] leading-[1.6] font-mono text-white/65">
              <code>{fileData.content}</code>
            </pre>
          </div>
        )}

        {/* ── Plain text ── */}
        {!loading && !error && fileData && (isText && !isMarkdown) && (
          <pre className="p-4 text-[12px] text-white/65 font-mono whitespace-pre-wrap break-words leading-[1.6]">
            {fileData.content}
          </pre>
        )}

        {/* ── Fallback plain text (anything else that loaded as text) ── */}
        {!loading && !error && fileData && !isMarkdown && !isCode && !isJson && !isYaml && !isText && !isMedia && (
          <pre className="p-4 text-[12px] text-white/65 font-mono whitespace-pre-wrap break-words leading-[1.6]">
            {fileData.content}
          </pre>
        )}
      </div>
    </motion.div>
  );
}
