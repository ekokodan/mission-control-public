import type { FlowDiagram } from '../types/diagram';

export const echoesArchitecture: FlowDiagram = {
  id: 'echoes-arch',
  name: 'System Architecture',
  project: 'Echoes',
  description: 'Full system architecture for the Echoes emotional journal',
  direction: 'TB',
  nodes: [
    // Client Layer
    { id: 'web', type: 'service', data: { label: 'Web App', icon: '🌐', service: 'React 19 · TypeScript · Tailwind', color: '#ec4899', badge: { text: 'Netlify — Free', variant: 'free' } } },
    { id: 'mobile', type: 'service', data: { label: 'Mobile App', icon: '📱', service: 'Capacitor (iOS + Android)', color: '#ec4899', badge: { text: 'App Store + Play Store', variant: 'info' } } },

    // Auth
    { id: 'clerk', type: 'service', data: { label: 'Authentication', icon: '🔐', service: 'Clerk', description: 'Email, Google, Apple sign-in', color: '#22c55e', badge: { text: 'Free — 10K MAU', variant: 'free' } } },

    // API
    { id: 'functions', type: 'service', data: { label: 'Serverless Functions', icon: '⚡', service: 'Netlify Functions', description: 'AI pipeline, CRUD, rate limiting', color: '#6366f1', badge: { text: 'Free — 125K/mo', variant: 'free' } } },
    { id: 'stripe', type: 'service', data: { label: 'Payments', icon: '💳', service: 'Stripe', description: 'Subscriptions, webhooks, billing', color: '#6366f1', badge: { text: '2.9% + $0.30', variant: 'variable' } } },

    // Data
    { id: 'neon', type: 'data', data: { label: 'Database', icon: '🗄️', service: 'Neon (Serverless Postgres)', color: '#06b6d4', badge: { text: 'Free — 0.5GB', variant: 'free' } } },
    { id: 'r2', type: 'data', data: { label: 'Object Storage', icon: '📦', service: 'Cloudflare R2', color: '#06b6d4', badge: { text: 'Free — 10GB · $0 egress', variant: 'free' } } },

    // AI
    { id: 'analysis', type: 'service', data: { label: 'Emotional Analysis', icon: '🧠', service: 'Gemini 2.5 Flash', description: 'Mood, sentiment, art prompt, reflection', color: '#a855f7', badge: { text: '~$0.001/call', variant: 'paid' } } },
    { id: 'art', type: 'service', data: { label: 'Art Generation', icon: '🎨', service: 'Gemini Image', description: 'Abstract generative art', color: '#a855f7', badge: { text: '~$0.002/image', variant: 'paid' } } },
    { id: 'voice', type: 'service', data: { label: 'Voice Engine', icon: '🗣️', service: 'Gemini TTS + ElevenLabs', description: 'Free voices + premium cloning', color: '#a855f7', badge: { text: 'Free → $0.05/clip', variant: 'variable' } } },
  ],
  edges: [
    { id: 'e1', source: 'web', target: 'clerk', data: { label: 'HTTPS + JWT' } },
    { id: 'e2', source: 'mobile', target: 'clerk', data: { label: 'HTTPS + JWT' } },
    { id: 'e3', source: 'clerk', target: 'functions', data: { label: 'Session tokens' } },
    { id: 'e4', source: 'functions', target: 'neon', data: { label: 'SQL queries' } },
    { id: 'e5', source: 'functions', target: 'r2', data: { label: 'Upload/fetch' } },
    { id: 'e6', source: 'functions', target: 'analysis', data: { label: 'API calls', variant: 'animated' } },
    { id: 'e7', source: 'functions', target: 'art', data: { label: 'API calls', variant: 'animated' } },
    { id: 'e8', source: 'functions', target: 'voice', data: { label: 'API calls', variant: 'animated' } },
    { id: 'e9', source: 'functions', target: 'stripe', data: { label: 'Webhooks', variant: 'dashed' } },
    { id: 'e10', source: 'stripe', target: 'neon', data: { label: 'Tier sync', variant: 'dashed' } },
  ],
  groups: [
    { id: 'g-client', label: 'Client Layer', color: '#ec4899', nodeIds: ['web', 'mobile'] },
    { id: 'g-auth', label: 'Auth', color: '#22c55e', nodeIds: ['clerk'] },
    { id: 'g-api', label: 'API Layer', color: '#6366f1', nodeIds: ['functions', 'stripe'] },
    { id: 'g-data', label: 'Data Layer', color: '#06b6d4', nodeIds: ['neon', 'r2'] },
    { id: 'g-ai', label: 'AI Layer', color: '#a855f7', nodeIds: ['analysis', 'art', 'voice'] },
  ],
  presentation: [
    { label: 'Client', visibleNodes: ['web', 'mobile'], visibleEdges: [], annotation: 'Users interact via web or mobile — same React codebase' },
    { label: 'Auth', visibleNodes: ['web', 'mobile', 'clerk'], visibleEdges: ['e1', 'e2'], annotation: 'Clerk handles all authentication — email, Google, Apple' },
    { label: 'API', visibleNodes: ['web', 'mobile', 'clerk', 'functions', 'stripe'], visibleEdges: ['e1', 'e2', 'e3', 'e9'], annotation: 'Netlify Functions run the AI pipeline server-side. Stripe handles payments.' },
    { label: 'Data', visibleNodes: ['web', 'mobile', 'clerk', 'functions', 'stripe', 'neon', 'r2'], visibleEdges: ['e1', 'e2', 'e3', 'e4', 'e5', 'e9', 'e10'], annotation: 'Neon for structured data, R2 for generated art and audio — zero egress fees' },
    { label: 'AI', visibleNodes: ['web', 'mobile', 'clerk', 'functions', 'stripe', 'neon', 'r2', 'analysis', 'art', 'voice'], visibleEdges: ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8', 'e9', 'e10'], annotation: 'Three-stage alchemy: Analysis → Art → Voice' },
  ],
  metadata: {
    createdAt: '2026-02-08',
    updatedAt: '2026-02-08',
    tags: ['architecture', 'echoes'],
  },
};
