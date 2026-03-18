# Mission Control V2 — Deep Brainstorm
*February 17, 2026 — 2:40 AM*

---

## System Health: Honest Assessment

### Cron Jobs — 2 Broken, 3 Stale, 1 Wasteful

| Job | Issue | Fix |
|-----|-------|-----|
| **AI Use Case Daily Scan** | `Ambiguous Discord recipient` error — `to` field missing `channel:` prefix | Update cron payload: `"to": "channel:1466971379349065809"` |
| **Daily Business Briefing** | Same ambiguous recipient error | Update: `"to": "channel:1467425174516404409"` |
| **Teaching Growth Daily** | Status: `skipped` — unclear why | Investigate; may be schedule conflict |
| **Mission Control Sync** | Works but uses Sonnet agent ($$$) for 66 seconds to do what a script does in 5 seconds | Replace with `node scripts/sync-all.mjs` |
| **Flow Intelligence Scan** | Tries `localhost:5050` — Flow API probably not running | Either start Flow API or disable |
| **Brain Dump Extraction** | systemEvent that just prints "run this command" — doesn't actually execute it | Convert to isolated agentTurn that runs the pipeline |
| **ThinkFirst Demo reminders (3x)** | Next fire: Feb 2027! Monthly cron on specific Feb dates | Delete or disable — they're done |
| **ThinkFirst Demo Prep** | Same — next fire Feb 2027 | Delete |
| **22 disabled one-shots** | Old reminders from Jan/Feb, all fired | Clean up — they're noise |

**Immediate wins: Fix the 2 broken recipient errors, delete 5+ stale jobs, convert MC Sync to use the script.**

### Pages — Functionality Rating

| Page | Data | Actions | Verdict |
|------|------|---------|---------|
| **Gateway** (/) | None (static) | Login only | ✅ Fine as landing |
| **Home** (/home) | 8 queries, most return data now | Read-only | ⚠️ Needs smart briefing |
| **Agents** (/agents) | 3 queries, 4 agents | Read-only | ⚠️ Can't start/stop/configure |
| **Cron Jobs** (/cron) | 4 queries, 25 jobs | Toggle only | ⚠️ Can't edit schedule/payload, can't trigger run, can't create new |
| **Comms** (/comms) | 3 queries, 0 channels | Read-only | ❌ Dead — no Discord data synced |
| **Workspace** (/workspace) | Local API, rich file browsing | Read-only + preview | ✅ Works well |
| **Students** (/students) | 4 queries, 21 students | Edit profiles | ⚠️ No session history, no eval scores, no delete |
| **Sessions** (/sessions) | 4 queries, 0 sessions | Read-only | ❌ Dead — no calendar sync |
| **Classroom** (/classroom) | 7 queries, rich content | Full CRUD, progress tracking | ✅ Best page |
| **Projects** (/projects) | 3 queries, 5 projects | Create, edit, delete | ⚠️ No milestones, no linked tasks |
| **Investing** (/investing) | Static JSON file | Read-only | ⚠️ Not in Convex, stale data |
| **Pipeline** (/pipeline) | Routes to Orchestrator, 0 pipelines | Read-only | ❌ Empty, no way to create |
| **BrainDump** (/brain-dump) | 3 queries, 19 thoughts now | Create, triage, promote, archive | ✅ Works |
| **Intelligence** (/intelligence) | 4 queries, 50 session records now | Read-only | ⚠️ Data exists but visualization may be basic |
| **Content** (/content) | 3 queries, 33 ideas now | Create, edit, delete | ⚠️ Works but basic |
| **Canvas** (/canvas) | FlowCanvas integration | Drawing tools | ✅ Works |

**Dead pages: Comms, Sessions, Pipeline (3/16 = 19% completely dead)**
**Half-alive: Home, Agents, Cron, Students, Investing (5/16 = 31% limited)**
**Working well: Gateway, Workspace, Classroom, BrainDump, Projects, Content, Canvas (7/16 = 44%)**

### Routes vs Sidebar Mismatch
- **In sidebar but no page:** Pipeline → routes to Orchestrator.tsx
- **Has page but not in sidebar:** Dashboard, Tasks, Tutoring, FlowCanvas
- **Tasks page exists but isn't accessible** — this is a big miss since tasks are a core entity

---

## The Brainstorm: Making MC a Real Operations Center

### 🔧 TIER 1: Fix What's Broken (Low effort, immediate impact)

**1. Fix 2 broken cron jobs**
The AI Use Case Daily Scan and Daily Business Briefing fail every time because of a missing `channel:` prefix. Two cron updates:
```
cron update a5397748 → payload.to = "channel:1466971379349065809"
cron update 9c37b8d5 → payload.to = "channel:1467425174516404409"
```

**2. Clean up stale cron jobs**
Delete or disable:
- 3 ThinkFirst Demo reminders (fire in Feb 2027)
- ThinkFirst Demo Prep (Feb 2027)
- 22 disabled one-shots (already fired)

**3. Add Tasks to sidebar**
Tasks page exists, has full Kanban mutations (create, update, assign, remove). Just not linked in the sidebar. Add it under COMMAND.

**4. Replace MC Sync cron with script**
Current: Sonnet agent runs 66 seconds to figure out how to sync.
Better: `node ~/clawd/projects/mission-control/scripts/sync-all.mjs` — runs in 5 seconds, deterministic, free.

### 🚀 TIER 2: Cron Job Management from MC (Your specific ask)

**5. Full Cron CRUD in the UI**
The Convex backend already has `create`, `update`, `toggle`, `remove` mutations. The UI only uses `toggle`. Add:

- **Edit Schedule** — Modal with cron expression builder OR "every X hours/days" picker + timezone selector
- **Edit Payload** — Text area for the message, model selector dropdown, channel picker
- **Create New Job** — Form with name, schedule type (one-shot/recurring/cron), payload, session target
- **Delete Job** — With confirmation
- **Run Now** — Button that calls Moltbot gateway to trigger immediately
- **Duplicate Job** — Clone an existing job with modifications

The "Run Now" button is the killer feature — it requires calling the Moltbot cron API:
```
POST to Moltbot gateway → cron run → jobId
```
Need to expose the gateway's cron API through a Convex action or directly from the frontend.

**6. Cron Health Dashboard**
Top of the Cron page:
- 🟢 Running / 🔴 Errored / ⚪ Disabled counts
- Last 24h success rate (donut chart)
- Total compute cost estimate
- Jobs firing in next 2 hours

**7. Cron Error Alerts**
When a cron fails, surface it on Home page as an alert card. Currently failures are silent — the Business Briefing and AI Use Case Scan have been failing silently.

### 📊 TIER 3: Make Home the Nerve Center

**8. Smart Daily Briefing (Home)**
Replace generic stats with contextual intelligence:

```
🗓️ TODAY — Monday Feb 17

📅 SESSIONS (6 today)
  4:00 PM — Lethiwe (Math) [Prep: ✅]
  5:00 PM — Rainier (French) [Prep: ⚠️ No artifacts]
  6:00 PM — Nylah (French) [Prep: ✅]
  7:00 PM — Markam (Programming) [Prep: ❌ Not started]
  8:00 PM — Jaden (Math) [Prep: ✅]
  9:00 PM — Merhawi (Calc BC) [Prep: ⚠️]

⚠️ ALERTS
  🔴 2 cron jobs failing (Business Briefing, AI Use Case Scan)
  🟡 Rainier prep not done — session in 3h
  🟡 No brain dump thoughts captured today

📬 RECENT ACTIVITY
  ✅ Classroom lesson "MCP Architecture" generated
  ✅ Session evaluator ran — 4 evaluations
  📝 19 thoughts in BrainDump inbox
  🔄 MC Sync completed at 2:00 AM

📌 OVERDUE TASKS
  • Isaac bi-weekly report (overdue 5 days)
  • Film AI education videos (overdue 2 weeks)
```

This requires:
- Calendar integration (sync tutoring sessions)
- Prep status tracking (which students have artifacts ready)
- Cron error surfacing
- Task due date tracking

**9. Quick Actions Bar (Home)**
Row of action buttons:
- "Sync Now" — Run MC sync script
- "Run Brain Dump Pipeline" — Trigger extraction
- "Generate Session Prep" — Pick student → run SBP
- "New Brain Dump" — Quick capture
- "New Task" — Quick create

### 🔗 TIER 4: Pipeline System (Currently Empty)

**10. Define What Pipelines Actually Are**
Right now, the Pipeline/Orchestrator page exists but has no data and no way to create pipelines. The concept needs to be made concrete.

**Proposal:** A Pipeline is a multi-step automated workflow triggered by an event or schedule.

Examples of pipelines Daniel actually needs:
1. **Session Prep Pipeline**
   - Trigger: Calendar event T-2h
   - Steps: Find transcript → Analyze gaps → Generate SBP prompt → Create artifacts → Notify Daniel
   
2. **New Student Onboarding**
   - Trigger: Manual (new student added)
   - Steps: Create profile → Generate curriculum assessment → Schedule demo → Create parent comm template

3. **End-of-Day Processing**
   - Trigger: 10:30 PM daily
   - Steps: Run transcript monitor → Generate evaluations → Sync to MC → Brain dump digest

4. **Content Publishing**
   - Trigger: Content idea marked "scripted"
   - Steps: Generate thumbnail concepts → Create scheduling post → Add to content calendar

5. **Weekly Parent Report**
   - Trigger: Sunday 10 AM
   - Steps: Aggregate week's evaluations → Generate reports → Draft parent emails → Queue for send

**Implementation:**
- Pipeline editor: Visual step builder (drag-and-drop would be ideal, but even a form-based wizard works)
- Each step = a cron job payload template or a Convex action
- Pipeline runs = orchestrated sequence of steps with status tracking
- The Orchestrator page shows: pipeline definitions, recent runs, step-by-step progress

### 🎓 TIER 5: Teaching Domain Enrichment

**11. Student Detail View**
Click a student → see everything:
- Profile (name, grade, subjects, parent, color)
- **Session History** — All session records from evaluations (now 50 in Convex!)
- **Evaluation Trend** — Sparkline of scores over time
- **Topics Covered** — From knowledge graph
- **Gaps Identified** — From evaluations
- **Artifacts Used** — Link to generated materials
- **Parent Communication Log** — (future)

**12. Calendar-Powered Sessions**
The Sessions page is dead because it queries `tutoringSessions` which has 0 records. Fix:
- Add calendar sync to `sync-all.mjs` — call `gog calendar events [ID] --today --max 30 --json`, parse results, POST to `session.sync`
- Show today's schedule with prep status
- Link each session to its student profile

**13. Prep Status Tracking**
For each upcoming session:
- ✅ Transcript found
- ✅ SBP prompt generated
- ✅ Artifacts created
- ❌ Not started

Track this in a `prepStatus` field on tutoringSessions. The Home page surfaces sessions missing prep.

### 🧹 TIER 6: System Hygiene

**14. Convex Deployment Cleanup**
We have TWO Convex deployments:
- `YOUR_DEPLOYMENT` (dev) — what the frontend uses
- `YOUR_DEPLOYMENT` (prod) — deployed but unused by frontend

Pick one. Either:
a) Switch frontend to prod and use `npx convex deploy` for changes
b) Keep using dev and ignore prod

**15. Activity Feed That's Actually Fed**
Only 7 activities in the database. Every sync, every cron run, every student session should log an activity. Add activity logging to:
- `sync-all.mjs` (log each sync run)
- Cron job completions (via webhook handlers)
- Student session creation

**16. Deduplication on Re-Sync**
Content ideas and session records create duplicates when `sync-all.mjs` runs twice. Add hash-based dedup (like braindump already has) to all sync types.

### 💡 TIER 7: Quality-of-Life Improvements

**17. Cmd+K Global Search**
Search across all entities: students, tasks, thoughts, content ideas, lessons, activities. Already have Convex full-text search capability — just need a search index and a command palette component.

**18. Keyboard Shortcuts**
- `G H` → Home
- `G S` → Students
- `G C` → Cron
- `G T` → Tasks
- `N T` → New Task
- `N B` → New Brain Dump
- `/` → Focus search

**19. Notification Badge System**
Sidebar items show badges for attention:
- Cron: Red dot when jobs are failing
- Tasks: Count of overdue items
- BrainDump: Count of inbox items
- Students: Count needing prep

**20. Dark/Light Theme Toggle**
Currently appears to be dark only. Add toggle in Settings.

---

## Implementation Priority Matrix

| # | Item | Impact | Effort | Dependencies |
|---|------|--------|--------|--------------|
| 1 | Fix 2 broken cron recipients | 🔴 | 5 min | None |
| 2 | Clean stale cron jobs | 🟡 | 10 min | None |
| 3 | Add Tasks to sidebar | 🟠 | 5 min | None |
| 4 | Replace MC Sync with script | 🔴 | 30 min | sync-all.mjs (done) |
| 5 | Cron edit/create/run-now UI | 🔴 | 3-4 hours | Gateway API access |
| 6 | Cron health dashboard | 🟠 | 1 hour | Cron data |
| 7 | Cron error alerts on Home | 🟠 | 1 hour | Cron data |
| 8 | Smart daily briefing (Home) | 🔴 | 3-4 hours | Calendar sync |
| 9 | Quick actions bar (Home) | 🟠 | 2 hours | Gateway API |
| 10 | Pipeline definition system | 🟡 | 6-8 hours | Design decisions |
| 11 | Student detail view | 🔴 | 3-4 hours | Session records (done) |
| 12 | Calendar-powered sessions | 🔴 | 2 hours | Calendar sync |
| 13 | Prep status tracking | 🟠 | 2 hours | Sessions data |
| 14 | Convex deployment cleanup | 🟡 | 30 min | Decision needed |
| 15 | Activity feed population | 🟠 | 1 hour | sync-all.mjs |
| 16 | Sync deduplication | 🟡 | 1 hour | sync-all.mjs |
| 17 | Cmd+K search | 🟡 | 3-4 hours | Search indexes |
| 18 | Keyboard shortcuts | 🟢 | 1 hour | None |
| 19 | Notification badges | 🟠 | 2 hours | Data queries |
| 20 | Theme toggle | 🟢 | 30 min | None |

**Recommended order:**
1. Quick wins: #1, #2, #3 (20 minutes total)
2. Core infrastructure: #4, #14 (1 hour)
3. Cron power: #5, #6, #7 (5 hours)
4. Teaching domain: #11, #12, #13 (7 hours)
5. Nerve center: #8, #9 (5 hours)
6. Polish: #15, #16, #17, #19 (7 hours)
7. Future: #10, #18, #20

---

*The single most impactful thing: Fix the broken cron jobs (5 minutes) and build cron editing into the UI (3-4 hours). That alone transforms MC from "look at your crons" to "manage your entire automation system."*
