import { useState, useEffect } from 'react';

const LOCAL_API = 'http://localhost:3211/api';

export const isLocal = () => {
  return (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1')
  );
};

export async function fetchLocal(endpoint: string, options?: RequestInit) {
  if (!isLocal()) return null;
  try {
    const res = await fetch(`${LOCAL_API}${endpoint}`, options);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export function useLocalApi<T>(endpoint: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLocal()) {
      setLoading(false);
      return;
    }
    fetchLocal(endpoint)
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, [endpoint]);

  return { data, loading, error, isLocal: isLocal() };
}

// ── Typed convenience helpers ─────────────────────────────────────────────────

export interface FsNode {
  name: string;
  path: string;
  type: 'dir' | 'file';
  children?: FsNode[];
  size?: number;
  childCount?: number;
  modifiedAt?: string;
  extension?: string;
}

export interface WorkspaceMeta {
  folders: Record<
    string,
    {
      purpose: string;
      domain: string;
      status: string;
      [key: string]: unknown;
    }
  >;
}

export interface WorkspaceStats {
  dirs: number;
  files: number;
  totalSize: number;
  byDomain: Record<
    string,
    {
      folders: number;
      status: Record<string, number>;
    }
  >;
}

export interface GatewayStatus {
  running: boolean;
  port: number;
  uptime: number | null;
  version: string | null;
}

export interface LiveSession {
  key: string;
  kind: string;
  channel: string;
  label?: string;
  displayName?: string;
  model?: string;
  totalTokens?: number;
  contextTokens?: number;
  updatedAt?: number;
  sessionId?: string;
  abortedLastRun?: boolean;
  lastChannel?: string;
  systemSent?: boolean;
  source?: string;
}

export interface SessionsResponse {
  sessions: LiveSession[];
  count: number;
  source: string;
}

export const localApi = {
  tree: (p = '~', depth = 2) =>
    fetchLocal(`/fs/tree?path=${encodeURIComponent(p)}&depth=${depth}`),
  read: (p: string) =>
    fetchLocal(`/fs/read?path=${encodeURIComponent(p)}`),
  meta: () => fetchLocal('/fs/meta'),
  stats: () => fetchLocal('/fs/stats'),
  gatewayConfig: () => fetchLocal('/gateway/config'),
  gatewayStatus: () =>
    fetchLocal('/gateway/status', { method: 'POST' }),
  cronList: () => fetchLocal('/gateway/cron/list'),
  cronRun: (jobId: string) =>
    fetchLocal('/gateway/cron/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId }),
    }),
  sessions: () => fetchLocal('/gateway/sessions') as Promise<SessionsResponse | null>,
  sessionStatus: (key?: string) =>
    fetchLocal(`/gateway/session-status${key ? `?key=${encodeURIComponent(key)}` : ''}`),
};
