/**
 * Mission Control — Local API Server
 * Runs on port 5160, bound to 127.0.0.1 only.
 * Provides filesystem access and gateway proxying for the React frontend.
 */

import express from 'express';
import cors from 'cors';
import { parse as parseYaml } from 'yaml';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execSync } from 'child_process';

const app = express();
const PORT = 5160;
const HOST = '127.0.0.1';

const WORKSPACE = path.join(os.homedir(), 'clawd');
const MOLTBOT_CONFIG = path.join(os.homedir(), '.moltbot', 'moltbot.json');
const WORKSPACE_META = path.join(WORKSPACE, '.workspace-meta.yaml');

const EXCLUDED_DIRS = new Set(['node_modules', '.git', 'dist', '.next', '.vercel', '__pycache__']);
const SUPPORTED_EXTENSIONS = new Set([
  '.md', '.yaml', '.yml', '.json', '.ts', '.tsx', '.js', '.jsx',
  '.txt', '.sh', '.py', '.css', '.html'
]);
const SENSITIVE_KEYS = new Set([
  'token', 'apiKey', 'api_key', 'secret', 'password', 'key', 'auth',
  'authorization', 'credential', 'credentials', 'accessToken', 'access_token',
  'refreshToken', 'refresh_token', 'privateKey', 'private_key'
]);

// ── CORS ──────────────────────────────────────────────────────────────────────
app.use(cors({ origin: /localhost/ }));
app.use(express.json());

// ── Helpers ───────────────────────────────────────────────────────────────────

function resolvePath(inputPath) {
  if (!inputPath) return WORKSPACE;
  // Expand ~ (handles both "~" alone and "~/something")
  if (inputPath === '~') return WORKSPACE;
  if (inputPath.startsWith('~/')) {
    return path.join(os.homedir(), inputPath.slice(2));
  }
  if (inputPath.startsWith('~')) {
    return path.join(os.homedir(), inputPath.slice(1));
  }
  // Absolute path
  if (path.isAbsolute(inputPath)) return path.normalize(inputPath);
  // Relative — treat as relative to workspace
  return path.join(WORKSPACE, inputPath);
}

function isPathSafe(resolvedPath) {
  // Must stay within ~/clawd/
  const normalized = path.normalize(resolvedPath);
  return normalized.startsWith(WORKSPACE);
}

function getExtension(filePath) {
  return path.extname(filePath).toLowerCase();
}

function buildTree(dirPath, depth, currentDepth = 0) {
  const name = path.basename(dirPath);
  const stats = fs.statSync(dirPath);

  if (!stats.isDirectory()) {
    // File node
    return {
      name,
      path: dirPath,
      type: 'file',
      size: stats.size,
      modifiedAt: stats.mtime.toISOString(),
      extension: getExtension(dirPath),
    };
  }

  // Directory node
  let children = [];
  let childCount = 0;

  try {
    const entries = fs.readdirSync(dirPath);
    childCount = entries.filter(e => !EXCLUDED_DIRS.has(e)).length;

    if (currentDepth < depth) {
      for (const entry of entries) {
        if (EXCLUDED_DIRS.has(entry)) continue;
        const entryPath = path.join(dirPath, entry);
        try {
          const child = buildTree(entryPath, depth, currentDepth + 1);
          children.push(child);
        } catch {
          // Skip unreadable entries
        }
      }
      // Sort: dirs first, then files, both alphabetical
      children.sort((a, b) => {
        if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
    }
  } catch {
    // Unreadable directory
  }

  return {
    name,
    path: dirPath,
    type: 'dir',
    childCount,
    modifiedAt: stats.mtime.toISOString(),
    children,
  };
}

function stripSensitive(obj, depth = 0) {
  if (depth > 10) return obj;
  if (typeof obj !== 'object' || obj === null) return obj;
  if (Array.isArray(obj)) return obj.map(v => stripSensitive(v, depth + 1));

  const result = {};
  for (const [k, v] of Object.entries(obj)) {
    const keyLower = k.toLowerCase();
    const isSensitive = SENSITIVE_KEYS.has(k) ||
      SENSITIVE_KEYS.has(keyLower) ||
      keyLower.includes('token') ||
      keyLower.includes('secret') ||
      keyLower.includes('key') ||
      keyLower.includes('password') ||
      keyLower.includes('auth');
    result[k] = isSensitive ? '***' : stripSensitive(v, depth + 1);
  }
  return result;
}

function walkStats(dirPath, stats = { dirs: 0, files: 0, totalSize: 0, byDomain: {} }) {
  let entries;
  try { entries = fs.readdirSync(dirPath); } catch { return stats; }

  for (const entry of entries) {
    if (EXCLUDED_DIRS.has(entry)) continue;
    const entryPath = path.join(dirPath, entry);
    let s;
    try { s = fs.statSync(entryPath); } catch { continue; }

    if (s.isDirectory()) {
      stats.dirs++;
      walkStats(entryPath, stats);
    } else {
      stats.files++;
      stats.totalSize += s.size;
    }
  }
  return stats;
}

// ── Routes ────────────────────────────────────────────────────────────────────

// GET /api/fs/tree
app.get('/api/fs/tree', (req, res) => {
  const rawPath = req.query.path || '~';
  const depth = Math.min(parseInt(req.query.depth || '2', 10), 5);
  const resolved = resolvePath(rawPath);

  if (!isPathSafe(resolved)) {
    return res.status(400).json({ error: 'Path escapes workspace boundary' });
  }

  if (!fs.existsSync(resolved)) {
    return res.status(404).json({ error: 'Path not found', path: resolved });
  }

  try {
    const tree = buildTree(resolved, depth);
    res.json(tree);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/fs/read
app.get('/api/fs/read', (req, res) => {
  const rawPath = req.query.path;
  if (!rawPath) return res.status(400).json({ error: 'path is required' });

  const resolved = resolvePath(rawPath);
  if (!isPathSafe(resolved)) {
    return res.status(400).json({ error: 'Path escapes workspace boundary' });
  }

  if (!fs.existsSync(resolved)) {
    return res.status(404).json({ error: 'File not found', path: resolved });
  }

  const ext = getExtension(resolved);
  if (!SUPPORTED_EXTENSIONS.has(ext)) {
    return res.status(400).json({ error: `Unsupported file type: ${ext}` });
  }

  try {
    const stats = fs.statSync(resolved);
    if (stats.size > 100 * 1024) {
      return res.status(400).json({ error: 'File exceeds 100KB limit', size: stats.size });
    }
    const content = fs.readFileSync(resolved, 'utf-8');
    res.json({
      content,
      size: stats.size,
      modifiedAt: stats.mtime.toISOString(),
      extension: ext,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/fs/raw — serve raw files with correct MIME type (images, PDFs, audio, etc.)
app.get('/api/fs/raw', (req, res) => {
  const rawPath = req.query.path;
  if (!rawPath) return res.status(400).json({ error: 'path is required' });

  const resolved = resolvePath(rawPath);
  if (!isPathSafe(resolved)) {
    return res.status(400).json({ error: 'Path escapes workspace boundary' });
  }

  if (!fs.existsSync(resolved)) {
    return res.status(404).json({ error: 'File not found', path: resolved });
  }

  const ext = getExtension(resolved);
  const mimeTypes = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.pdf': 'application/pdf',
    '.html': 'text/html',
    '.mp3': 'audio/mpeg',
    '.ogg': 'audio/ogg',
    '.wav': 'audio/wav',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
  };

  const contentType = mimeTypes[ext] || 'application/octet-stream';
  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', 'public, max-age=60');

  try {
    const stats = fs.statSync(resolved);
    res.setHeader('Content-Length', stats.size);
    res.sendFile(resolved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/fs/meta
app.get('/api/fs/meta', (req, res) => {
  if (!fs.existsSync(WORKSPACE_META)) {
    return res.status(404).json({ error: '.workspace-meta.yaml not found' });
  }
  try {
    const raw = fs.readFileSync(WORKSPACE_META, 'utf-8');
    const parsed = parseYaml(raw);
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/fs/stats
app.get('/api/fs/stats', (req, res) => {
  try {
    const stats = walkStats(WORKSPACE, { dirs: 0, files: 0, totalSize: 0, byDomain: {} });

    // Try to enrich with domain info from workspace meta
    if (fs.existsSync(WORKSPACE_META)) {
      try {
        const meta = parseYaml(fs.readFileSync(WORKSPACE_META, 'utf-8'));
        const folders = meta.folders || {};
        const byDomain = {};
        for (const [name, info] of Object.entries(folders)) {
          const domain = info.domain || 'unknown';
          if (!byDomain[domain]) byDomain[domain] = { folders: 0, status: {} };
          byDomain[domain].folders++;
          const status = info.status || 'unknown';
          byDomain[domain].status[status] = (byDomain[domain].status[status] || 0) + 1;
        }
        stats.byDomain = byDomain;
      } catch {
        // Meta parse failed — byDomain stays empty
      }
    }

    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gateway/config
app.get('/api/gateway/config', (req, res) => {
  if (!fs.existsSync(MOLTBOT_CONFIG)) {
    return res.status(404).json({ error: 'moltbot.json not found' });
  }
  try {
    const raw = fs.readFileSync(MOLTBOT_CONFIG, 'utf-8');
    const parsed = JSON.parse(raw);
    const safe = stripSensitive(parsed);
    res.json(safe);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gateway/cron/list
app.get('/api/gateway/cron/list', (req, res) => {
  // Try to call gateway API first
  try {
    const response = execSync(
      'curl -sf http://localhost:18789/api/cron/list --max-time 2',
      { encoding: 'utf-8' }
    );
    return res.json(JSON.parse(response));
  } catch {
    // Gateway API not available — fall back to config
  }

  if (!fs.existsSync(MOLTBOT_CONFIG)) {
    return res.json({ crons: [], source: 'config-not-found' });
  }

  try {
    const raw = fs.readFileSync(MOLTBOT_CONFIG, 'utf-8');
    const config = JSON.parse(raw);
    // Extract cron-related config without sensitive fields
    const crons = config.crons || config.cron || config.schedule || [];
    const result = Array.isArray(crons)
      ? crons.map(c => stripSensitive(c))
      : stripSensitive(crons);
    res.json({ crons: result, source: 'config' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/gateway/status
app.post('/api/gateway/status', (req, res) => {
  // Check if gateway process is running
  let running = false;
  let port = 18789;
  let uptime = null;
  let version = null;

  try {
    // Try pinging the gateway
    execSync('curl -sf http://localhost:18789/health --max-time 2', { encoding: 'utf-8' });
    running = true;
  } catch {
    running = false;
  }

  // Try to get version from config
  try {
    if (fs.existsSync(MOLTBOT_CONFIG)) {
      const config = JSON.parse(fs.readFileSync(MOLTBOT_CONFIG, 'utf-8'));
      version = config.version || config.meta?.lastTouchedVersion || null;
      port = config.gateway?.port || config.port || 18789;
    }
  } catch {
    // Fine
  }

  // Try to get process uptime via pgrep
  try {
    const pid = execSync('pgrep -f "moltbot gateway"', { encoding: 'utf-8' }).trim();
    if (pid) {
      running = true;
      try {
        const etimes = execSync(`ps -o etimes= -p ${pid}`, { encoding: 'utf-8' }).trim();
        uptime = parseInt(etimes, 10);
      } catch { /* no uptime */ }
    }
  } catch { /* not running */ }

  res.json({ running, port, uptime, version });
});

// POST /api/gateway/cron/run
app.post('/api/gateway/cron/run', (req, res) => {
  const { jobId } = req.body;
  if (!jobId) return res.status(400).json({ error: 'jobId required' });
  try {
    const output = execSync(
      `curl -sf http://localhost:18789/api/cron/run -X POST -H "Content-Type: application/json" -d '${JSON.stringify({ jobId })}' --max-time 5`,
      { encoding: 'utf-8' }
    );
    res.json(JSON.parse(output));
  } catch (err) {
    res.status(502).json({ error: 'Gateway unavailable', detail: err.message });
  }
});

// GET /api/gateway/sessions — Live session list from Moltbot gateway
app.get('/api/gateway/sessions', (req, res) => {
  try {
    const output = execSync(
      'curl -sf http://localhost:18789/api/sessions --max-time 3',
      { encoding: 'utf-8' }
    );
    const data = JSON.parse(output);
    // Strip sensitive data but keep useful fields
    const sessions = (data.sessions || data || []).map(s => ({
      key: s.key,
      kind: s.kind,
      channel: s.channel,
      label: s.label,
      displayName: s.displayName,
      model: s.model,
      totalTokens: s.totalTokens,
      contextTokens: s.contextTokens,
      updatedAt: s.updatedAt,
      sessionId: s.sessionId,
      abortedLastRun: s.abortedLastRun,
      lastChannel: s.lastChannel,
      systemSent: s.systemSent,
    }));
    res.json({ sessions, count: sessions.length, source: 'gateway' });
  } catch {
    // Fall back — read session dirs to at least show something
    const sessionsDir = path.join(os.homedir(), '.clawdbot', 'agents', 'main', 'sessions');
    if (fs.existsSync(sessionsDir)) {
      try {
        const files = fs.readdirSync(sessionsDir).filter(f => f.endsWith('.jsonl'));
        const sessions = files.map(f => {
          const id = f.replace('.jsonl', '');
          const stat = fs.statSync(path.join(sessionsDir, f));
          return { sessionId: id, updatedAt: stat.mtimeMs, source: 'filesystem' };
        }).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 20);
        res.json({ sessions, count: sessions.length, source: 'filesystem-fallback' });
      } catch {
        res.json({ sessions: [], count: 0, source: 'unavailable' });
      }
    } else {
      res.json({ sessions: [], count: 0, source: 'unavailable' });
    }
  }
});

// GET /api/gateway/session/:key — Detailed session info
app.get('/api/gateway/session/:key', (req, res) => {
  const sessionKey = req.params.key;
  try {
    const output = execSync(
      `curl -sf "http://localhost:18789/api/sessions/${encodeURIComponent(sessionKey)}" --max-time 3`,
      { encoding: 'utf-8' }
    );
    const data = JSON.parse(output);
    res.json(stripSensitive(data));
  } catch {
    res.status(502).json({ error: 'Session not found or gateway unavailable' });
  }
});

// GET /api/gateway/session-status — Get session status card (usage + cost)
app.get('/api/gateway/session-status', (req, res) => {
  const { key } = req.query;
  try {
    const payload = key ? JSON.stringify({ sessionKey: key }) : '{}';
    const output = execSync(
      `curl -sf "http://localhost:18789/api/session/status" -X POST -H "Content-Type: application/json" -d '${payload}' --max-time 3`,
      { encoding: 'utf-8' }
    );
    res.json(JSON.parse(output));
  } catch {
    res.status(502).json({ error: 'Gateway unavailable' });
  }
});

// Serve static frontend files
const distPath = path.join(import.meta.url.replace('file://', ''), '..', '..', 'dist');
const distDir = path.resolve(distPath);
app.use(express.static(distDir));

// SPA fallback: serve index.html for non-API routes
app.use((_, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, HOST, () => {
  console.log(`🚀 Mission Control Local API running at http://${HOST}:${PORT}`);
  console.log(`   Workspace: ${WORKSPACE}`);
  console.log(`   CORS: localhost:*`);
});
