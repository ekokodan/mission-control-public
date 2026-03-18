import type { FlowDiagram } from '../types/diagram';

/**
 * Mission Control Architecture Diagram — v2
 *
 * Complete architecture mapping of the Mission Control dashboard (v2 domain structure):
 * - Frontend: 5 domain groups (COMMAND, TEACHING, VENTURES, GROWTH, CREATIVE)
 * - Backend: Convex (queries, mutations, 25 tables, HTTP endpoints)
 * - External Services: Moltbot Gateway, Google Calendar/Drive, Discord
 * - Sync Pipeline: Cron jobs → HTTP sync endpoint → Convex tables
 * - AI Agents: Lesson generation, transcript evaluation, prediction engine, content research
 *
 * Updated: 2026-02-16
 */

export const missionControlArchitecture: FlowDiagram = {
  id: 'mc-arch',
  name: 'Mission Control Architecture',
  project: 'Mission Control',
  description: 'Full v2 architecture diagram: 5 domain groups (COMMAND, TEACHING, VENTURES, GROWTH, CREATIVE), Convex backend with 25 tables, sync pipeline, and AI agents',
  direction: 'TB',

  nodes: [
    // ==================== COMMAND DOMAIN ====================
    { id: 'home', type: 'process', data: { label: 'Home', icon: '🏠', description: 'Unified command center: greeting, sessions, agents, activity' } },
    { id: 'agents', type: 'process', data: { label: 'Agents', icon: '🤖', description: 'Session monitoring, filters, costs' } },
    { id: 'cron-jobs', type: 'process', data: { label: 'Cron Jobs', icon: '⏰', description: 'Job management, run history, toggle' } },
    { id: 'comms', type: 'process', data: { label: 'Comms', icon: '💬', description: 'Discord channel browser, message history' } },

    // ==================== TEACHING DOMAIN ====================
    { id: 'students', type: 'process', data: { label: 'Students', icon: '👨‍🎓', description: 'Full roster, profiles, subject pills' } },
    { id: 'sessions', type: 'process', data: { label: 'Sessions', icon: '📅', description: 'Timeline, prep status, calendar' } },
    { id: 'classroom', type: 'process', data: { label: 'Classroom', icon: '📖', description: 'Interactive lessons, tracks, progress' } },

    // ==================== VENTURES DOMAIN ====================
    { id: 'projects', type: 'process', data: { label: 'Projects', icon: '🚀', description: 'Milestones, status, linked tasks' } },
    { id: 'investing', type: 'process', data: { label: 'Investing', icon: '📈', description: 'Data moat thesis, scored companies' } },
    { id: 'pipeline', type: 'process', data: { label: 'Pipeline', icon: '🔗', description: 'Orchestration, automation flows' } },

    // ==================== GROWTH DOMAIN ====================
    { id: 'brain-dump', type: 'process', data: { label: 'BrainDump', icon: '🧠', description: 'Thought capture, triage, goal tracking' } },
    { id: 'intelligence', type: 'process', data: { label: 'Intelligence', icon: '🔮', description: 'Knowledge Graph: topics, mastery edges, predictions' } },

    // ==================== CREATIVE DOMAIN ====================
    { id: 'content', type: 'process', data: { label: 'Content Engine', icon: '🎬', description: 'Kanban: Idea→Scripted→Filmed→Edited→Published' } },
    { id: 'canvas', type: 'process', data: { label: 'Canvas', icon: '🎨', description: 'Architecture diagrams, presentation mode' } },

    // ==================== CONVEX BACKEND — DATABASE TABLES ====================
    { id: 'db-agents', type: 'data', data: { label: 'agents', icon: '🗄️', description: 'Agent sessions (sessionKey, status, cost, tokens)' } },
    { id: 'db-cronJobs', type: 'data', data: { label: 'cronJobs', icon: '🗄️', description: 'Cron job registry (jobId, schedule, enabled)' } },
    { id: 'db-cronRuns', type: 'data', data: { label: 'cronRuns', icon: '🗄️', description: 'Cron execution history (status, duration, output)' } },
    { id: 'db-students', type: 'data', data: { label: 'students', icon: '🗄️', description: 'Student profiles (name, subjects, grade)' } },
    { id: 'db-sessions', type: 'data', data: { label: 'tutoringSessions', icon: '🗄️', description: 'Tutoring sessions (scheduledAt, prepStatus, transcript)' } },
    { id: 'db-channels', type: 'data', data: { label: 'channels', icon: '🗄️', description: 'Discord channels (channelId, messageCount, lastMessage)' } },
    { id: 'db-messages', type: 'data', data: { label: 'channelMessages', icon: '🗄️', description: 'Discord message history (authorId, content, isAgent)' } },
    { id: 'db-tracks', type: 'data', data: { label: 'curriculumTracks', icon: '🗄️', description: 'Learning tracks (slug, category, lessons count)' } },
    { id: 'db-lessons', type: 'data', data: { label: 'lessons', icon: '🗄️', description: 'Lesson content (blocks, codeExamples, keyTakeaways)' } },
    { id: 'db-progress', type: 'data', data: { label: 'lessonProgress', icon: '🗄️', description: 'Student lesson progress (status, timeSpent, rating)' } },
    { id: 'db-tasks', type: 'data', data: { label: 'tasks', icon: '🗄️', description: 'Tasks (title, status, priority, agentId, projectId)' } },
    { id: 'db-projects', type: 'data', data: { label: 'projects', icon: '🗄️', description: 'Projects (name, status, color, nextAction)' } },
    { id: 'db-activities', type: 'data', data: { label: 'activities', icon: '🗄️', description: 'Activity feed (type, title, agentId, cronJobId)' } },
    { id: 'db-thoughts', type: 'data', data: { label: 'thoughts', icon: '🗄️', description: 'BrainDump thoughts (rawText, triageState, domains)' } },
    { id: 'db-goals', type: 'data', data: { label: 'quarterlyGoals', icon: '🗄️', description: 'Quarterly goals (title, quarter, status)' } },
    { id: 'db-milestones', type: 'data', data: { label: 'monthlyMilestones', icon: '🗄️', description: 'Monthly milestones (goalId, month, status)' } },
    { id: 'db-topics', type: 'data', data: { label: 'topics', icon: '🗄️', description: 'Knowledge graph topics (name, avgMastery, struggleRate)' } },
    { id: 'db-edges', type: 'data', data: { label: 'learningEdges', icon: '🗄️', description: 'Student-topic mastery edges (mastery, trend, struggles)' } },
    { id: 'db-sessions-records', type: 'data', data: { label: 'sessionRecords', icon: '🗄️', description: 'Session evaluations (topicsCovered, gapsIdentified)' } },
    { id: 'db-predictions', type: 'data', data: { label: 'predictions', icon: '🗄️', description: 'AI predictions (struggle-forecast, churn-risk, readiness)' } },
    { id: 'db-pipelines', type: 'data', data: { label: 'pipelines', icon: '🗄️', description: 'Orchestrator pipelines (trigger, steps, enabled)' } },
    { id: 'db-runs', type: 'data', data: { label: 'pipelineRuns', icon: '🗄️', description: 'Pipeline execution runs (status, context, steps)' } },
    { id: 'db-diagrams', type: 'data', data: { label: 'diagrams', icon: '🗄️', description: 'FlowCanvas diagrams (nodes, edges, presentation)' } },
    { id: 'db-revenue', type: 'data', data: { label: 'revenue', icon: '🗄️', description: 'Revenue table (projectId, studentId, amount, date)' } },
    { id: 'db-contentIdeas', type: 'data', data: { label: 'contentIdeas', icon: '🗄️', description: 'Content ideas (title, hook, category, status pipeline)' } },

    // ==================== CONVEX BACKEND — HTTP ENDPOINTS ====================
    { id: 'http-sync', type: 'process', data: { label: '/sync', icon: '🔗', description: 'Main sync endpoint — receives data from cron jobs & scripts' } },
    { id: 'http-webhook', type: 'process', data: { label: '/webhook/moltbot', icon: '🔗', description: 'Webhook for real-time Moltbot events' } },
    { id: 'http-health', type: 'process', data: { label: '/health', icon: '✅', description: 'Health check endpoint' } },

    // ==================== CONVEX BACKEND — QUERIES & MUTATIONS ====================
    { id: 'api-agents', type: 'process', data: { label: 'agents.*', icon: '⚡', description: 'Queries: list, stats, get | Mutations: create, update, recordMessage' } },
    { id: 'api-cron', type: 'process', data: { label: 'cronJobs.*', icon: '⚡', description: 'Queries: list, stats | Mutations: create, update, recordRun' } },
    { id: 'api-tutoring', type: 'process', data: { label: 'tutoringSessions.*', icon: '⚡', description: 'Queries: listToday, stats | Mutations: create, updatePrep' } },
    { id: 'api-classroom', type: 'process', data: { label: 'classroom.*', icon: '⚡', description: 'Queries: listTracks, getLesson | Mutations: createLesson, completeLesson' } },
    { id: 'api-braindump', type: 'process', data: { label: 'braindump.*', icon: '⚡', description: 'Queries: list, getInbox | Mutations: create, updateTriage' } },
    { id: 'api-graph', type: 'process', data: { label: 'knowledgeGraph.*', icon: '⚡', description: 'Queries: getPatterns | Mutations: upsertLearningEdge, recordSessionData' } },
    { id: 'api-predictions', type: 'process', data: { label: 'predictions.*', icon: '⚡', description: 'Queries: list, stats | Mutations: create, resolve' } },
    { id: 'api-orchestrator', type: 'process', data: { label: 'orchestrator.*', icon: '⚡', description: 'Queries: listPipelines, listRuns | Mutations: createPipeline, createRun' } },
    { id: 'api-channels', type: 'process', data: { label: 'channels.*', icon: '⚡', description: 'Queries: list, stats | Mutations: upsertChannel, recordMessage' } },
    { id: 'api-content', type: 'process', data: { label: 'contentIdeas.*', icon: '⚡', description: 'Queries: list, stats | Mutations: create, update' } },
    { id: 'api-revenue', type: 'process', data: { label: 'revenue.*', icon: '⚡', description: 'Queries: list, stats | Mutations: create' } },
    { id: 'api-students', type: 'process', data: { label: 'students.*', icon: '⚡', description: 'Queries: list, get, stats | Mutations: create, update' } },
    { id: 'api-tasks', type: 'process', data: { label: 'tasks.*', icon: '⚡', description: 'Queries: list | Mutations: create, update' } },

    // ==================== EXTERNAL SERVICES ====================
    { id: 'moltbot', type: 'service', data: { label: 'Moltbot Gateway', icon: '🤖', service: 'gateway', description: 'Agent sessions, cron jobs, API access', badge: { text: 'Self-hosted', variant: 'free' } } },
    { id: 'gcal', type: 'service', data: { label: 'Google Calendar', icon: '📅', service: 'google', description: 'Tutoring session schedule sync', badge: { text: 'Free', variant: 'free' } } },
    { id: 'gdrive', type: 'service', data: { label: 'Google Drive', icon: '💾', service: 'google', description: 'Transcript storage (Gemini auto-transcription)', badge: { text: 'Free', variant: 'free' } } },
    { id: 'discord', type: 'service', data: { label: 'Discord API', icon: '💬', service: 'discord', description: 'Channel activity and message sync', badge: { text: 'Free', variant: 'free' } } },
    { id: 'anthropic', type: 'service', data: { label: 'Anthropic Claude', icon: '🧠', service: 'claude', description: 'AI model for agents, lesson gen, predictions', badge: { text: 'Usage-based', variant: 'paid' } } },
    { id: 'gemini', type: 'service', data: { label: 'Google Gemini', icon: '✨', service: 'google', description: 'Transcript generation in Google Meet', badge: { text: 'Free', variant: 'free' } } },

    // ==================== SYNC PIPELINE ====================
    { id: 'sync-script', type: 'process', data: { label: 'sync.ts', icon: '🔄', description: 'Manual sync script — pulls cron jobs, calendar, registers agents' } },
    { id: 'cron-mc-sync', type: 'process', data: { label: 'MC Sync Cron', icon: '⏰', description: 'Every 2h — syncs cron jobs, calendar, agent registration' } },
    { id: 'cron-discord', type: 'process', data: { label: 'Discord Sync Cron', icon: '⏰', description: 'Daily 6am — syncs Discord channel messages' } },
    { id: 'cron-lessons', type: 'process', data: { label: 'Lesson Gen Cron', icon: '⏰', description: 'Every 2 days — generates new classroom lessons' } },
    { id: 'cron-evaluator', type: 'process', data: { label: 'Transcript Evaluator', icon: '⏰', description: 'Post-session — evaluates transcripts, updates knowledge graph' } },

    // ==================== AI AGENTS ====================
    { id: 'lesson-gen', type: 'process', data: { label: 'Lesson Generator', icon: '📝', description: 'Claude agent — generates structured lesson content with blocks' } },
    { id: 'evaluator', type: 'process', data: { label: 'Session Evaluator', icon: '🔍', description: 'Claude agent — analyzes transcripts, extracts topics, updates mastery' } },
    { id: 'predictor', type: 'process', data: { label: 'Prediction Engine', icon: '🔮', description: 'Claude agent — generates struggle forecasts and engagement alerts' } },
    { id: 'content-research', type: 'process', data: { label: 'Content Research', icon: '🔬', description: 'Claude agent — researches topics, finds resources, feeds content ideas' } },

    // ==================== SUPPORTING NOTES ====================
    { id: 'note-free-tier', type: 'note', data: { label: 'All on Convex free tier: 10M reads/month, 1M writes/month' } },
    { id: 'note-sync-auth', type: 'note', data: { label: 'Sync endpoints protected by Bearer token (SYNC_SECRET env var)' } },
    { id: 'note-real-time', type: 'note', data: { label: 'Convex provides real-time subscriptions — frontend auto-updates on data change' } },
  ],

  edges: [
    // ==================== COMMAND DOMAIN → CONVEX API ====================
    { id: 'e1', source: 'home', target: 'api-agents', data: { label: 'useQuery(agents.list)', variant: 'animated' } },
    { id: 'e2', source: 'home', target: 'api-cron', data: { label: 'useQuery(cronJobs.list)', variant: 'animated' } },
    { id: 'e3', source: 'home', target: 'api-tutoring', data: { label: 'useQuery(tutoringSessions.listToday)', variant: 'animated' } },
    { id: 'e4', source: 'home', target: 'api-channels', data: { label: 'useQuery(channels.list)', variant: 'animated' } },
    { id: 'e5', source: 'agents', target: 'api-agents', data: { label: 'useQuery(agents.list, stats)', variant: 'animated' } },
    { id: 'e6', source: 'cron-jobs', target: 'api-cron', data: { label: 'useQuery(cronJobs.list, stats)', variant: 'animated' } },
    { id: 'e7', source: 'comms', target: 'api-channels', data: { label: 'useQuery(channels.list, stats)', variant: 'animated' } },

    // ==================== TEACHING DOMAIN → CONVEX API ====================
    { id: 'e8', source: 'students', target: 'api-students', data: { label: 'useQuery(students.list, get, stats)', variant: 'animated' } },
    { id: 'e9', source: 'sessions', target: 'api-tutoring', data: { label: 'useQuery(tutoringSessions.*)', variant: 'animated' } },
    { id: 'e10', source: 'sessions', target: 'api-students', data: { label: 'useQuery(students.list)', variant: 'animated' } },
    { id: 'e11', source: 'classroom', target: 'api-classroom', data: { label: 'useQuery(classroom.listTracks, getLesson)', variant: 'animated' } },
    { id: 'e12', source: 'classroom', target: 'api-classroom', data: { label: 'useMutation(classroom.completeLesson)', variant: 'dashed' } },

    // ==================== VENTURES DOMAIN → CONVEX API ====================
    { id: 'e13', source: 'projects', target: 'api-orchestrator', data: { label: 'useQuery(orchestrator.listPipelines)', variant: 'animated' } },
    { id: 'e14', source: 'projects', target: 'api-tasks', data: { label: 'useQuery(tasks.list)', variant: 'animated' } },
    { id: 'e15', source: 'projects', target: 'api-revenue', data: { label: 'useQuery(revenue.list, stats)', variant: 'animated' } },
    { id: 'e16', source: 'pipeline', target: 'api-orchestrator', data: { label: 'useQuery(orchestrator.listPipelines, listRuns)', variant: 'animated' } },

    // ==================== GROWTH DOMAIN → CONVEX API ====================
    { id: 'e17', source: 'brain-dump', target: 'api-braindump', data: { label: 'useQuery(braindump.list, getInbox)', variant: 'animated' } },
    { id: 'e18', source: 'brain-dump', target: 'api-braindump', data: { label: 'useMutation(braindump.create, updateTriage)', variant: 'dashed' } },
    { id: 'e19', source: 'intelligence', target: 'api-predictions', data: { label: 'useQuery(predictions.list, stats)', variant: 'animated' } },
    { id: 'e20', source: 'intelligence', target: 'api-graph', data: { label: 'useQuery(knowledgeGraph.getPatterns)', variant: 'animated' } },

    // ==================== CREATIVE DOMAIN → CONVEX API ====================
    { id: 'e21', source: 'content', target: 'api-content', data: { label: 'useQuery(contentIdeas.list, stats)', variant: 'animated' } },
    { id: 'e22', source: 'content', target: 'api-content', data: { label: 'useMutation(contentIdeas.create, update)', variant: 'dashed' } },
    { id: 'e23', source: 'canvas', target: 'db-diagrams', data: { label: 'useQuery(diagrams.list)', variant: 'animated' } },

    // ==================== CONVEX API → DATABASE ====================
    { id: 'e24', source: 'api-agents', target: 'db-agents', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e25', source: 'api-agents', target: 'db-activities', data: { label: 'log activity' } },
    { id: 'e26', source: 'api-cron', target: 'db-cronJobs', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e27', source: 'api-cron', target: 'db-cronRuns', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e28', source: 'api-cron', target: 'db-activities', data: { label: 'log activity' } },
    { id: 'e29', source: 'api-tutoring', target: 'db-sessions', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e30', source: 'api-tutoring', target: 'db-students', data: { label: 'read', variant: 'animated' } },
    { id: 'e31', source: 'api-classroom', target: 'db-tracks', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e32', source: 'api-classroom', target: 'db-lessons', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e33', source: 'api-classroom', target: 'db-progress', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e34', source: 'api-braindump', target: 'db-thoughts', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e35', source: 'api-braindump', target: 'db-goals', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e36', source: 'api-braindump', target: 'db-milestones', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e37', source: 'api-graph', target: 'db-topics', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e38', source: 'api-graph', target: 'db-edges', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e39', source: 'api-graph', target: 'db-sessions-records', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e40', source: 'api-predictions', target: 'db-predictions', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e41', source: 'api-orchestrator', target: 'db-pipelines', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e42', source: 'api-orchestrator', target: 'db-runs', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e43', source: 'api-channels', target: 'db-channels', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e44', source: 'api-channels', target: 'db-messages', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e45', source: 'api-content', target: 'db-contentIdeas', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e46', source: 'api-revenue', target: 'db-revenue', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e47', source: 'api-students', target: 'db-students', data: { label: 'read/write', variant: 'animated' } },
    { id: 'e48', source: 'api-tasks', target: 'db-tasks', data: { label: 'read/write', variant: 'animated' } },

    // ==================== SYNC PIPELINE → HTTP ENDPOINTS ====================
    { id: 'e49', source: 'sync-script', target: 'http-sync', data: { label: 'POST /sync', variant: 'animated' } },
    { id: 'e50', source: 'cron-mc-sync', target: 'http-sync', data: { label: 'POST /sync (type: cron.sync, session.sync, agent.register)', variant: 'animated' } },
    { id: 'e51', source: 'cron-discord', target: 'http-sync', data: { label: 'POST /sync (type: discord.bulk)', variant: 'animated' } },
    { id: 'e52', source: 'cron-lessons', target: 'http-sync', data: { label: 'POST /sync (type: classroom.lesson)', variant: 'animated' } },
    { id: 'e53', source: 'cron-evaluator', target: 'http-sync', data: { label: 'POST /sync (type: graph.session, prediction.create)', variant: 'animated' } },
    { id: 'e54', source: 'moltbot', target: 'http-webhook', data: { label: 'POST /webhook/moltbot (session.*, cron.*)', variant: 'animated' } },

    // ==================== HTTP → CONVEX MUTATIONS ====================
    { id: 'e55', source: 'http-sync', target: 'api-cron', data: { label: 'ctx.runMutation(cronJobs.create/update)', variant: 'animated' } },
    { id: 'e56', source: 'http-sync', target: 'api-agents', data: { label: 'ctx.runMutation(agents.create/recordMessage)', variant: 'animated' } },
    { id: 'e57', source: 'http-sync', target: 'api-tutoring', data: { label: 'ctx.runMutation(tutoringSessions.create)', variant: 'animated' } },
    { id: 'e58', source: 'http-sync', target: 'api-channels', data: { label: 'ctx.runMutation(channels.recordMessage)', variant: 'animated' } },
    { id: 'e59', source: 'http-sync', target: 'api-classroom', data: { label: 'ctx.runMutation(classroom.createLesson)', variant: 'animated' } },
    { id: 'e60', source: 'http-sync', target: 'api-graph', data: { label: 'ctx.runMutation(knowledgeGraph.recordSessionData)', variant: 'animated' } },
    { id: 'e61', source: 'http-sync', target: 'api-predictions', data: { label: 'ctx.runMutation(predictions.create)', variant: 'animated' } },
    { id: 'e62', source: 'http-sync', target: 'api-orchestrator', data: { label: 'ctx.runMutation(orchestrator.createRun)', variant: 'animated' } },
    { id: 'e63', source: 'http-webhook', target: 'api-agents', data: { label: 'ctx.runMutation(agents.create/updateStatus)', variant: 'animated' } },
    { id: 'e64', source: 'http-webhook', target: 'api-cron', data: { label: 'ctx.runMutation(cronJobs.recordRunStart/Complete)', variant: 'animated' } },

    // ==================== EXTERNAL SERVICES → SYNC PIPELINE ====================
    { id: 'e65', source: 'moltbot', target: 'cron-mc-sync', data: { label: 'cron job definitions', variant: 'animated' } },
    { id: 'e66', source: 'moltbot', target: 'sync-script', data: { label: 'API: GET /api/cron/list', variant: 'dashed' } },
    { id: 'e67', source: 'gcal', target: 'sync-script', data: { label: 'gog calendar events (--max 30)', variant: 'dashed' } },
    { id: 'e68', source: 'gcal', target: 'cron-mc-sync', data: { label: 'tutoring session schedule', variant: 'animated' } },
    { id: 'e69', source: 'discord', target: 'cron-discord', data: { label: 'channel message history', variant: 'animated' } },
    { id: 'e70', source: 'gdrive', target: 'cron-evaluator', data: { label: 'gog drive search "ThinkBridge Tutoring"', variant: 'animated' } },

    // ==================== AI AGENTS ====================
    { id: 'e71', source: 'lesson-gen', target: 'anthropic', data: { label: 'Claude API — generate lesson blocks', variant: 'animated' } },
    { id: 'e72', source: 'lesson-gen', target: 'cron-lessons', data: { label: 'generates structured lessons' } },
    { id: 'e73', source: 'evaluator', target: 'anthropic', data: { label: 'Claude API — analyze transcript', variant: 'animated' } },
    { id: 'e74', source: 'evaluator', target: 'cron-evaluator', data: { label: 'extracts topics, mastery, gaps' } },
    { id: 'e75', source: 'predictor', target: 'anthropic', data: { label: 'Claude API — predict struggles', variant: 'animated' } },
    { id: 'e76', source: 'predictor', target: 'cron-evaluator', data: { label: 'generates predictions' } },
    { id: 'e77', source: 'content-research', target: 'anthropic', data: { label: 'Claude API — research topics', variant: 'animated' } },
    { id: 'e78', source: 'content-research', target: 'api-content', data: { label: 'useMutation(contentIdeas.create)', variant: 'animated' } },

    // ==================== CROSS-ENTITY EDGES (v2) ====================
    { id: 'e79', source: 'brain-dump', target: 'api-tasks', data: { label: 'thought → task promotion', variant: 'dashed' } },
    { id: 'e80', source: 'brain-dump', target: 'api-content', data: { label: 'thought → content idea', variant: 'dashed' } },
    { id: 'e81', source: 'students', target: 'sessions', data: { label: 'student profiles feed session view', variant: 'animated' } },
    { id: 'e82', source: 'content', target: 'content-research', data: { label: 'content research feeds ideas', variant: 'animated' } },
    { id: 'e83', source: 'projects', target: 'api-revenue', data: { label: 'revenue tracking per project', variant: 'animated' } },

    // Supporting notes connections
    { id: 'e84', source: 'note-free-tier', target: 'db-agents', data: {} },
    { id: 'e85', source: 'note-sync-auth', target: 'http-sync', data: {} },
    { id: 'e86', source: 'note-real-time', target: 'home', data: {} },
  ],

  groups: [
    {
      id: 'group-command',
      label: 'COMMAND',
      nodeIds: ['home', 'agents', 'cron-jobs', 'comms'],
      color: '#4f7df3',
    },
    {
      id: 'group-teaching',
      label: 'TEACHING',
      nodeIds: ['students', 'sessions', 'classroom'],
      color: '#48bb78',
    },
    {
      id: 'group-ventures',
      label: 'VENTURES',
      nodeIds: ['projects', 'investing', 'pipeline'],
      color: '#f6ad55',
    },
    {
      id: 'group-growth',
      label: 'GROWTH',
      nodeIds: ['brain-dump', 'intelligence'],
      color: '#9f7aea',
    },
    {
      id: 'group-creative',
      label: 'CREATIVE',
      nodeIds: ['content', 'canvas'],
      color: '#ed64a6',
    },
    {
      id: 'group-convex',
      label: 'Convex Backend',
      nodeIds: [
        'db-agents', 'db-cronJobs', 'db-cronRuns', 'db-students', 'db-sessions',
        'db-channels', 'db-messages', 'db-tracks', 'db-lessons', 'db-progress',
        'db-tasks', 'db-projects', 'db-activities', 'db-thoughts', 'db-goals',
        'db-milestones', 'db-topics', 'db-edges', 'db-sessions-records',
        'db-predictions', 'db-pipelines', 'db-runs', 'db-diagrams',
        'db-revenue', 'db-contentIdeas',
        'http-sync', 'http-webhook', 'http-health',
        'api-agents', 'api-cron', 'api-tutoring', 'api-classroom', 'api-braindump',
        'api-graph', 'api-predictions', 'api-orchestrator', 'api-channels',
        'api-content', 'api-revenue', 'api-students', 'api-tasks',
      ],
      color: '#718096',
    },
    {
      id: 'group-external',
      label: 'External Services',
      nodeIds: ['moltbot', 'gcal', 'gdrive', 'discord', 'anthropic', 'gemini'],
      color: '#38b2ac',
    },
    {
      id: 'group-sync',
      label: 'Sync Pipeline',
      nodeIds: ['sync-script', 'cron-mc-sync', 'cron-discord', 'cron-lessons', 'cron-evaluator'],
      color: '#ecc94b',
    },
    {
      id: 'group-ai',
      label: 'AI Agents',
      nodeIds: ['lesson-gen', 'evaluator', 'predictor', 'content-research'],
      color: '#fc8181',
    },
  ],

  presentation: [
    {
      label: 'COMMAND Domain',
      annotation: 'Operational hub: Home, Agents, Cron Jobs, Comms',
      visibleNodes: ['home', 'agents', 'cron-jobs', 'comms'],
      visibleEdges: ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7'],
      focusGroup: 'group-command',
    },
    {
      label: 'TEACHING Domain',
      annotation: 'ThinkBridge operations: Students, Sessions, Classroom',
      visibleNodes: ['students', 'sessions', 'classroom'],
      visibleEdges: ['e8', 'e9', 'e10', 'e11', 'e12', 'e81'],
      focusGroup: 'group-teaching',
    },
    {
      label: 'VENTURES Domain',
      annotation: 'Business & revenue: Projects, Investing, Pipeline',
      visibleNodes: ['projects', 'investing', 'pipeline'],
      visibleEdges: ['e13', 'e14', 'e15', 'e16', 'e83'],
      focusGroup: 'group-ventures',
    },
    {
      label: 'GROWTH Domain',
      annotation: 'Personal development: BrainDump, Intelligence',
      visibleNodes: ['brain-dump', 'intelligence'],
      visibleEdges: ['e17', 'e18', 'e19', 'e20', 'e79', 'e80'],
      focusGroup: 'group-growth',
    },
    {
      label: 'CREATIVE Domain',
      annotation: 'Content production: Content Engine, Canvas',
      visibleNodes: ['content', 'canvas'],
      visibleEdges: ['e21', 'e22', 'e23', 'e82'],
      focusGroup: 'group-creative',
    },
    {
      label: 'Convex Database',
      annotation: '25 tables storing all application state',
      visibleNodes: [
        'db-agents', 'db-cronJobs', 'db-cronRuns', 'db-students', 'db-sessions',
        'db-channels', 'db-messages', 'db-tracks', 'db-lessons', 'db-progress',
        'db-tasks', 'db-projects', 'db-activities', 'db-thoughts', 'db-goals',
        'db-milestones', 'db-topics', 'db-edges', 'db-sessions-records',
        'db-predictions', 'db-pipelines', 'db-runs', 'db-diagrams',
        'db-revenue', 'db-contentIdeas',
      ],
      visibleEdges: [],
      focusGroup: 'group-convex',
    },
    {
      label: 'Sync Pipeline',
      annotation: 'How data flows in: cron jobs & scripts via HTTP sync endpoint',
      visibleNodes: ['sync-script', 'cron-mc-sync', 'cron-discord', 'cron-lessons', 'cron-evaluator', 'http-sync', 'http-webhook'],
      visibleEdges: ['e49', 'e50', 'e51', 'e52', 'e53', 'e54', 'e65', 'e66', 'e67', 'e68', 'e69', 'e70'],
      focusGroup: 'group-sync',
    },
    {
      label: 'AI Agents',
      annotation: 'Lesson gen, evaluator, predictor, content research — all powered by Claude',
      visibleNodes: ['lesson-gen', 'evaluator', 'predictor', 'content-research', 'anthropic'],
      visibleEdges: ['e71', 'e72', 'e73', 'e74', 'e75', 'e76', 'e77', 'e78'],
      focusGroup: 'group-ai',
    },
    {
      label: 'Full Architecture',
      annotation: 'Complete v2 system: 5 domains → Convex → External Services',
      visibleNodes: [],
      visibleEdges: [],
    },
  ],

  metadata: {
    createdAt: '2026-02-16',
    updatedAt: '2026-02-16',
    tags: ['architecture', 'mission-control', 'v2', 'domains', 'convex', 'react', 'sync-pipeline', 'ai'],
  },
};
