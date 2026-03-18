# Mission Control

A unified personal command center for managing projects, capturing ideas, tracking learning, orchestrating AI workflows, and running a tutoring business — all in one real-time web app.

![Stack](https://img.shields.io/badge/React_18-TypeScript-blue) ![Backend](https://img.shields.io/badge/Convex-Real--time-purple) ![Deploy](https://img.shields.io/badge/Netlify-Deploy-green)

---

## What Is This?

Mission Control is a personal ERP — a single surface where every venture, every idea, every task, and every workflow lives. It's organized into five vertical domains:

| Domain | Purpose | Pages |
|--------|---------|-------|
| **Command** | Operations hub | Home, Tasks, Agents, Cron Jobs, Morning Brief, Comms |
| **Teaching** | Student management | Students, Sessions, Classroom (with AI tutor) |
| **Ventures** | Business tracking | Projects, Investing, Pipeline |
| **Growth** | Personal development | BrainDump, Knowledge Graph, Goals |
| **Creative** | Content production | Content Factory, FlowCanvas |

**Key features:**
- Real-time updates via Convex (no polling, no refresh)
- BrainDump → Task/Project/Content promotion pipeline
- Interactive Classroom with block-based lessons and Gemini Live AI voice tutor
- Mobile-responsive with bottom tab navigation
- Dark and light themes
- Module toggle system — show only what's relevant to you
- Optional AI agent monitoring (works with OpenClaw/Moltbot)

---

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [pnpm](https://pnpm.io/) (`npm install -g pnpm`)
- A free [Convex](https://convex.dev/) account

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/mission-control.git
cd mission-control
pnpm install
```

### 2. Set up Convex

```bash
npx convex dev
```

This will:
- Create a new Convex project (or link to an existing one)
- Deploy the schema and functions
- Generate a `.env.local` file with your `VITE_CONVEX_URL`

### 3. Configure environment

Create a `.env` file in the project root:

```env
# Required — set your login password
COMMANDER_PASSWORD=your-secure-password

# Optional — separate read-only password for viewers
VIEWER_PASSWORD=

# Optional — protect sync endpoints (recommended for production)
SYNC_SECRET=your-random-secret-string

# Optional — enables Classroom Orb AI tutor
VITE_GEMINI_API_KEY=your-gemini-api-key
```

### 4. Run locally

```bash
pnpm dev
```

Opens at `http://localhost:5176`

### 5. First login

1. Enter your `COMMANDER_PASSWORD` at the login screen
2. Complete the onboarding wizard (name, timezone, choose modules)
3. You're in!

---

## Deploy to Production

### Netlify (recommended)

```bash
pnpm build
netlify deploy --prod --dir=dist
```

### Convex (backend)

Your Convex functions are already deployed from Step 2. For production:

```bash
npx convex deploy
```

Set environment variables in the Convex dashboard:
- `COMMANDER_PASSWORD`
- `SYNC_SECRET`
- `VIEWER_PASSWORD` (optional)

---

## Architecture

```
┌──────────────────────────────────────────────────────┐
│              MISSION CONTROL (React SPA)              │
│                                                      │
│  Gateway → Home → Tasks → BrainDump → Projects       │
│  Classroom → Content → Canvas → Agents → Cron        │
│                                                      │
├──────────────────────────────────────────────────────┤
│              CONVEX (Real-time Backend)               │
│                                                      │
│  23 tables · Real-time subscriptions · HTTP actions   │
│  Sync endpoint (/sync) · Webhook receiver             │
└──────────────────────────────────────────────────────┘
```

### Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS, Framer Motion
- **Backend:** Convex (real-time BaaS with automatic subscriptions)
- **Auth:** Token-based sessions with admin/viewer roles
- **Classroom AI:** Gemini Live API via WebSocket (optional)
- **Diagramming:** ReactFlow (embedded FlowCanvas)
- **Charts:** Recharts
- **Math:** KaTeX + react-markdown
- **3D:** React Three Fiber (Classroom Orb visualization)

### Data Model (23 tables)

| Category | Tables |
|----------|--------|
| **Auth** | sessions, userPreferences |
| **Core** | tasks, projects, activities, comments, dailyStats |
| **Teaching** | students, tutoringSessions, lessonProgress, predictions, sessionRecords |
| **Knowledge** | topics, learningEdges, teachingMethods, curriculumTracks, lessons |
| **Content** | contentIdeas, contentResearch |
| **Growth** | thoughts, quarterlyGoals, monthlyMilestones, weeklyStretches, accomplishments, monthlyReports |
| **Ops** | agents, cronJobs, cronRuns, channels, channelMessages, pipelines, pipelineRuns |
| **Other** | diagrams, morningBriefs, revenue |

---

## Modules

Toggle modules on/off in **Settings → Modules**. Disabled modules are hidden from the sidebar.

### Core (always available)
- **Tasks** — Kanban board (Inbox → Assigned → Running → Review → Done)
- **Projects** — Venture tracker with milestones and status
- **BrainDump** — Thought capture + GTD-style triage + promotion to tasks/projects
- **Goals** — Quarterly → Monthly → Weekly planning hierarchy
- **FlowCanvas** — Architecture diagramming
- **Morning Brief** — Daily digest (manual or automated)
- **Docs** — In-app documentation

### Teaching (optional)
- **Students** — Roster with subjects, grades, regions, parent info
- **Sessions** — Calendar-synced session scheduling with prep tracking
- **Classroom** — Interactive lessons with quizzes, code blocks, reflections, polls

### AI Operations (optional)
- **Agents** — Real-time AI agent session monitoring
- **Cron Jobs** — Scheduled task management with run history
- **Automated Morning Briefs** — Aggregated overnight cron deliveries

Requires an AI agent framework (e.g., [OpenClaw](https://github.com/openclaw/openclaw)) connected via the `/sync` endpoint.

### Ventures (optional)
- **Investing** — Data moat tracking
- **Pipeline** — Orchestration flow monitoring

### Creative (optional)
- **Content Factory** — Research → Idea → Script → Film → Edit → Publish pipeline

---

## Sync API

External systems can push data into Mission Control via the `/sync` HTTP endpoint.

### Authentication

```
POST https://your-convex-deployment.convex.site/sync
Authorization: Bearer YOUR_SYNC_SECRET
Content-Type: application/json
```

### Supported Types

| Type | Purpose |
|------|---------|
| `cron.sync` | Sync cron job definitions |
| `agent.register` | Register an AI agent session |
| `session.sync` | Sync tutoring sessions from calendar |
| `activity` | Log an activity event |
| `discord.message` | Record a Discord message |
| `braindump.sync` | Import thoughts |
| `content.sync` | Import content ideas |
| `content-research.bulk` | Bulk import research items |
| `evaluation.sync` | Import session evaluation data |

### Example

```bash
curl -X POST https://your-deployment.convex.site/sync \
  -H "Authorization: Bearer YOUR_SYNC_SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "braindump.sync",
    "data": {
      "thoughts": [{
        "rawText": "Idea for a new feature",
        "domains": ["product"],
        "tags": ["idea"],
        "capturedDate": "2026-03-10"
      }]
    }
  }'
```

### Webhook (real-time events)

```
POST https://your-deployment.convex.site/webhook/moltbot
Authorization: Bearer YOUR_WEBHOOK_SECRET
```

Supports: `session.started`, `session.message`, `session.ended`, `cron.started`, `cron.completed`, `task.created`, `activity`

---

## Theming

Toggle between dark and light mode in **Settings → Appearance**.

- **Dark** (default) — `#0a0a0a` base, glassmorphic cards
- **Light** — White base, subtle shadows

Theme persists in localStorage.

---

## Mobile

On screens under 1024px, the sidebar is replaced by a bottom tab bar:

**Home · Tasks · BrainDump · Projects · More**

"More" opens a grid sheet with all other modules.

---

## Security

| Feature | Implementation |
|---------|---------------|
| **Auth** | Token-based sessions, 30-day expiry, admin/viewer roles |
| **Sync protection** | Bearer token via `SYNC_SECRET` env var |
| **API keys** | Server-side only (Convex environment variables) |
| **Data isolation** | Each deployment is a separate Convex instance |
| **No shared state** | Your data never touches another user's deployment |

---

## Development

```bash
# Local dev (frontend + Convex)
pnpm dev

# Build
pnpm build

# Deploy Convex functions
npx convex deploy

# Load demo data (in Convex dashboard or via CLI)
npx convex run demoSeed:loadDemoData
```

### Project Structure

```
src/
├── components/     # Shared UI (Sidebar, EmptyState, MobileNav, Layout)
├── features/       # Embedded FlowCanvas
├── hooks/          # useBadges, useKeyboardShortcuts
├── lib/            # Auth, theme, module, sidebar contexts
├── pages/          # All 22 page components
└── main.tsx        # Convex client init

convex/
├── schema.ts       # Full data model (23 tables)
├── http.ts         # Sync + webhook endpoints
├── auth.ts         # Login, logout, validate, roles
├── demoSeed.ts     # Sample data loader
└── [domain].ts     # CRUD functions per domain
```

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `⌘ K` | Quick search (coming soon) |
| `⌘ B` | Toggle sidebar |

---

## License

Private. Contact for access.

---

Built with React, TypeScript, Convex, and too much caffeine.
