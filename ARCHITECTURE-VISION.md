# Mission Control — Architecture Vision
*February 16, 2026 — The Rethink*

---

## The Problem

Mission Control grew organically. Features were added as ideas came up — Classroom, BrainDump, Investing, FlowCanvas, Orchestrator, Intelligence. Each page is its own island. Data flows are ad-hoc (HTTP sync every 2 hours). The standalone apps (bridge-command, echoes, flowcanvas) exist in parallel but disconnected.

The result: a collection of dashboards that don't talk to each other, with no clear vertical integration or cross-system intelligence.

## The Vision

**One surface, unified data, intelligent connections.**

Mission Control isn't a dashboard. It's Daniel's **operating system** — the single interface through which every venture, every student, every project, every decision flows. Every piece of data should inform every other piece. A tutoring session should surface in the task queue. A brain dump thought should spawn a project. A content idea should link to a student's progress.

## Current State Audit

### What Exists (13 pages)

| Page | Purpose | Data Source | Integration Level |
|------|---------|-------------|-------------------|
| **Gateway** | Landing/overview | Static | ❌ Island |
| **Dashboard** | Activity feed, stats | Convex activities | ⚠️ Read-only aggregate |
| **BrainDump** | Thought capture + triage | Convex thoughts | ⚠️ Self-contained |
| **Agents** | Moltbot session monitor | Convex agents (synced) | ⚠️ One-way sync |
| **Tasks** | Kanban task board | Convex tasks | ⚠️ Manual entry |
| **Projects** | Project tracker | Convex projects | ❌ Static seed data |
| **Orchestrator** | Pipeline monitor | Convex pipelines | ❌ Placeholder |
| **Classroom** | Interactive lessons | Convex lessons | ✅ Self-contained |
| **Intelligence** | Knowledge graph | Convex topics/edges | ❌ Mostly empty |
| **Investing** | Data moat tracker | Convex + JSON | ⚠️ Cron-fed |
| **Tutoring** | Session manager | Convex sessions | ⚠️ Calendar-synced |
| **Canvas** | Architecture diagrams | Local + Convex diagrams | ⚠️ Sample data |
| **Login** | Auth gate | Convex sessions | ✅ Works |

### Standalone Apps (to absorb)

| App | Location | Port | Status |
|-----|----------|------|--------|
| Bridge Command | ~/clawd/bridge-command/ | 5173 | Legacy — replaced by MC |
| Echoes | ~/clawd/flow-project/echoes/ | 5174 | Active — journal/art app |
| FlowCanvas (standalone) | ~/clawd/flow-project/flowcanvas/ | 5179 | Absorbed into MC |

### Data Flow (Current)

```
Moltbot Gateway
  ↓ HTTP POST every 2h (cron job)
Convex Cloud (YOUR_DEPLOYMENT)
  ↓ Real-time subscriptions
Mission Control Frontend (Netlify)
```

**Problems with this flow:**
1. 2-hour sync delay — data is stale
2. One-way — MC can't trigger Moltbot actions
3. No event-driven updates — missed sessions, errors not surfaced immediately
4. Calendar/Drive access requires separate sync scripts

---

## Proposed Architecture (v2)

### Principle 1: Vertical Domains, Not Feature Pages

Stop thinking in pages. Think in **domains** — vertical slices that own their data, views, and actions end-to-end.

```
┌─────────────────────────────────────────────────────────────┐
│                    MISSION CONTROL v2                        │
├──────────┬──────────┬──────────┬──────────┬────────────────┤
│ COMMAND  │ TEACHING │ VENTURES │ GROWTH   │ CREATIVE       │
│          │          │          │          │                │
│ Dashboard│ Students │ Projects │ Classroom│ Content Engine │
│ Tasks    │ Sessions │ Investing│ Brain    │ Canvas         │
│ Agents   │ Prep     │ Pipeline │ Dump     │ Echoes         │
│ Cron     │ Reports  │ Clients  │ Knowledge│                │
│ Comms    │ Calendar │ Revenue  │ Graph    │                │
├──────────┴──────────┴──────────┴──────────┴────────────────┤
│                    SHARED INTELLIGENCE                       │
│  Cross-domain search · Unified timeline · Smart suggestions │
├─────────────────────────────────────────────────────────────┤
│                    CONVEX DATA LAYER                        │
│  Real-time subscriptions · Sync pipeline · Webhook receiver │
└─────────────────────────────────────────────────────────────┘
```

### Principle 2: Everything Connects

Current state: Pages are islands.
Target state: **Every entity links to related entities across domains.**

Examples:
- A **student** links to: sessions, prep materials, progress reports, knowledge graph nodes, parent communications, invoices
- A **project** links to: tasks, agents working on it, brain dump thoughts that spawned it, content about it, revenue it generates
- A **brain dump thought** can become: a task, a project, a content idea, a teaching insight, an investment thesis
- A **cron job** links to: the agent that runs it, tasks it creates, channels it posts to, errors it generates

### Principle 3: Real-Time, Not Batch

Replace the 2-hour sync cron with:
1. **Moltbot webhook → Convex** for live events (agent starts, cron fires, messages sent)
2. **Convex actions → Moltbot** for triggering operations from the UI (run a sync, spawn an agent, create a reminder)
3. **Keep sync cron as fallback** — catches anything missed, runs every 6h instead of 2h

### Principle 4: Actionable, Not Read-Only

Every page should let Daniel **do things**, not just observe:
- Tasks: Create, assign to agents, set deadlines, mark done
- Agents: Start/stop sessions, update configs, view full logs
- Tutoring: Trigger prep pipeline, generate reports, message parents
- Projects: Update status, add milestones, link to tasks
- BrainDump: Promote thoughts → tasks/projects, schedule follow-ups
- Cron: Enable/disable, trigger manually, edit schedules

---

## Domain Restructure

### COMMAND (Operations Hub)
**Purpose:** Operational oversight and control of the entire system.

| View | What It Shows | Actions |
|------|---------------|---------|
| **Home** | Today's agenda, alerts, quick actions | Jump to any domain |
| **Agents** | All Moltbot sessions, health, costs | Start/stop, configure |
| **Cron** | Job schedules, run history, errors | Toggle, trigger, edit |
| **Comms** | Discord channels, message activity | Read, react, reply |

### TEACHING (YourBrand Operations)
**Purpose:** Everything student-facing — the core business.

| View | What It Shows | Actions |
|------|---------------|---------|
| **Students** | Full roster, subjects, progress | Edit profiles, view history |
| **Sessions** | Calendar view, prep status, upcoming | Trigger prep, mark complete |
| **Prep** | Transcript analysis, SBP prompts, artifacts | Generate, review, deploy |
| **Reports** | Progress reports, parent comms history | Generate, send |

### VENTURES (Business & Revenue)
**Purpose:** Projects, investments, revenue, client pipeline.

| View | What It Shows | Actions |
|------|---------------|---------|
| **Projects** | All ventures with status, milestones | Update, plan, archive |
| **Investing** | Data moat thesis, scored companies | Research, trade notes |
| **Pipeline** | Orchestration flows, automation health | Monitor, intervene |
| **Revenue** | Income tracking, projections | Log, forecast |

### GROWTH (Personal Development)
**Purpose:** Learning, thinking, self-improvement.

| View | What It Shows | Actions |
|------|---------------|---------|
| **Classroom** | Lessons, tracks, progress | Study, complete, rate |
| **BrainDump** | Thought stream, triage, quarterly goals | Capture, triage, promote |
| **Knowledge** | Cross-student topic graph, mastery data | Explore, drill down |
| **Journal** | Echoes integration — mood, reflections | Record, review patterns |

### CREATIVE (Content Production)
**Purpose:** Content creation pipeline and architecture documentation.

| View | What It Shows | Actions |
|------|---------------|---------|
| **Content** | Video ideas, research, scheduling | Plan, draft, publish |
| **Canvas** | System architecture diagrams | Create, edit, present |

---

## Technical Priorities (Execution Order)

### Phase 0: Foundation (Do First)
1. **Restructure sidebar** — Align to 5 domains above
2. **Fix sync reliability** — Webhook receiver + fallback cron
3. **Add Convex actions** — Let UI trigger Moltbot operations
4. **Cross-entity linking** — Add foreign keys between domains

### Phase 1: Command Domain
1. Merge Gateway + Dashboard into a unified **Home** view
2. Split Agents and Cron into separate, full-featured views
3. Add Discord Comms view (already have channel data)

### Phase 2: Teaching Domain
1. Unify Tutoring page with student profiles
2. Build session prep pipeline into the UI
3. Add parent communication center
4. Connect to Intelligence (knowledge graph per student)

### Phase 3: Ventures Domain
1. Upgrade Projects with milestones, linked tasks, revenue
2. Move Orchestrator under Ventures as Pipeline
3. Add revenue tracking (FlowLens concept integrated)

### Phase 4: Growth Domain
1. BrainDump → Task/Project promotion flow
2. Knowledge Graph connected to student session data
3. Echoes integration (iframe or absorbed)
4. Quarterly goal tracking with milestone drilldown

### Phase 5: Creative Domain
1. Content Engine page (research + scheduling + drafts)
2. Canvas already works — add save/load from Convex

---

## Data Schema Changes Needed

### New tables
- `revenue` — Income tracking per project/student
- `parentComms` — Communication history with parents
- `contentIdeas` — Video/post pipeline
- `milestones` — Project milestones (richer than monthly)

### New indexes/links
- `tasks.domainTag` — Which domain owns this task
- `activities.domainTag` — Cross-domain activity feed
- `thoughts.promotedTo` — Link brain dump → task/project
- `projects.revenueTotal` — Computed revenue field

### Sync improvements
- Webhook endpoint already exists (`/webhook/moltbot`) — needs activation in Moltbot config
- Add bidirectional API: Convex action → Moltbot Gateway API for triggering operations

---

## What This Enables

Once aligned:
- **Single URL** to manage everything: teaching, business, content, personal growth
- **Cross-domain intelligence**: A brain dump about "teach trig differently" auto-suggests related students, creates a prep task, links to knowledge graph
- **Onboarding new ventures**: Add a project → it gets tasks, agents, revenue tracking, content angles automatically
- **Audit trail**: Every action, every decision, every outcome — tracked and connected
- **Delegation**: Assign tasks to Moltbot agents from the UI, monitor execution, review results
- **Scale readiness**: When YourBrand grows, the system grows with it

---

## Non-Goals (For Now)
- Multi-user auth (this is Daniel's personal command center)
- Mobile app (responsive web is sufficient)
- Public-facing features (this is internal tooling)
- AI chat in the UI (Moltbot handles that via Discord/CLI)

---

*This document is the north star. Every commit should move toward this vision.*
