#!/usr/bin/env node
import { ConvexHttpClient } from "convex/browser";

const client = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

const lessons = [
  {
    trackSlug: "ai-fundamentals",
    slug: "prompt-engineering-patterns",
    title: "Prompt Engineering That Actually Works",
    subtitle: "Beyond 'be specific' — structural patterns for reliable AI output",
    order: 4,
    estimatedMinutes: 45,
    difficulty: "intermediate",
    generatedBy: "cron",
    keyTakeaways: [
      "Chain-of-thought prompting forces step-by-step reasoning",
      "Few-shot examples beat long instructions for format control",
      "System prompts set persistent behavior; user prompts set task-specific intent",
      "Temperature and top-p control creativity vs determinism",
      "Structured output (JSON mode) eliminates parsing headaches"
    ],
    practicePrompt: "Take a task you regularly do with AI (email drafting, code review, data analysis). Write 3 different prompts for it: a zero-shot, a few-shot, and a chain-of-thought version. Compare the outputs. Which produced the most reliable result? Why?",
    content: `# Prompt Engineering That Actually Works

Most "prompt engineering" advice boils down to "be specific." That's true but useless — like telling a chef to "use good ingredients." This lesson covers the structural patterns that produce reliable, repeatable AI output.

## The Three Layers of a Prompt

Every effective prompt has three layers, whether explicit or implied:

**1. Context (Who)** — What role should the AI play? What constraints exist?
**2. Task (What)** — What specific output do you need?
**3. Format (How)** — What structure should the response take?

Most people only specify layer 2 and wonder why results are inconsistent.

## Pattern 1: Chain-of-Thought (CoT)

Instead of asking for an answer, ask for the reasoning process:

- Bad: "What's the best database for this use case?"
- Good: "Analyze this use case step by step. Consider read/write patterns, scale requirements, consistency needs, and team expertise. Then recommend a database with your reasoning."

CoT works because it forces the model to decompose complex problems rather than pattern-matching to a cached answer.

## Pattern 2: Few-Shot Examples

When you need a specific output format, show 2-3 examples instead of describing the format:

\`\`\`
Convert these descriptions to structured data:

"Sarah, 28, from Toronto, works in finance" →
{"name": "Sarah", "age": 28, "city": "Toronto", "industry": "finance"}

"Marcus, senior dev, Bay Area, 5 years experience" →
{"name": "Marcus", "role": "senior dev", "location": "Bay Area", "experience": "5 years"}

Now convert: "Jennifer, product manager, NYC, ex-Google"
\`\`\`

The model infers your schema from examples more reliably than from descriptions.

## Pattern 3: System vs User Prompts

In API usage, system prompts set *persistent behavior* while user prompts set *task-specific intent*:

- **System:** "You are a code reviewer. Always check for: security vulnerabilities, performance issues, readability. Format findings as a table with severity, location, and fix."
- **User:** "Review this Python function: [code]"

This separation lets you reuse system prompts across many tasks.

## Pattern 4: Structured Output

When you need parseable data, use JSON mode or explicitly request structure:

"Respond ONLY with valid JSON matching this schema: { analysis: string, score: number, recommendations: string[] }"

This eliminates the need to parse natural language responses and makes AI output programmatically useful.

## Pattern 5: Constraint Stacking

Layer multiple constraints to narrow the output space:

"Write a product description that:
- Is exactly 3 sentences
- Mentions the price ($49) naturally
- Uses no adjectives with more than 2 syllables
- Ends with a call to action"

More constraints = more predictable output. This is counterintuitive — people think constraints limit creativity, but they actually channel it.

## When Prompts Fail

If a prompt consistently produces bad output:
1. Check if the task is actually within the model's capability
2. Add more examples (few-shot)
3. Break the task into smaller sub-tasks (decomposition)
4. Try a different model (some are better at certain tasks)
5. Check your temperature setting (lower = more deterministic)

## The Meta-Skill

The real skill isn't writing one perfect prompt — it's building a *library* of reliable prompts for your recurring tasks, testing them against edge cases, and iterating. Treat prompts like code: version them, test them, and refactor them.`
  },
  {
    trackSlug: "moltbot-stack",
    slug: "cron-and-automation",
    title: "Cron Jobs & Autonomous Workflows",
    subtitle: "Making your agent do work while you sleep",
    order: 3,
    estimatedMinutes: 50,
    difficulty: "intermediate",
    generatedBy: "cron",
    keyTakeaways: [
      "Cron jobs run on schedule — 'at' for one-shot, 'every' for intervals, 'cron' for complex schedules",
      "systemEvent payloads inject into the main session; agentTurn payloads run isolated",
      "Isolated sessions prevent cron context from polluting your main conversation",
      "Delivery routing (channel + to) controls where output appears",
      "Heartbeats batch multiple checks; cron jobs isolate individual tasks"
    ],
    practicePrompt: "Design a cron system for a small business: (1) a daily morning briefing that checks email, calendar, and weather, (2) a weekly report that summarizes task completion, (3) a one-shot reminder for a specific meeting. Write the job definitions with schedule, payload, and delivery config.",
    content: `# Cron Jobs & Autonomous Workflows

The difference between an AI assistant and an AI agent is autonomy. Cron jobs are the mechanism that gives YourAgent the ability to act without being asked — checking things, generating reports, monitoring changes, and delivering insights on schedule.

## How Cron Works in YourAgent

YourAgent's cron system has three schedule types:

**1. One-Shot (at)** — Fire once at a specific time
\`\`\`json
{ "kind": "at", "atMs": 1707400800000 }
\`\`\`
Use for: reminders, deadline alerts, one-time tasks.

**2. Interval (every)** — Fire every N milliseconds
\`\`\`json
{ "kind": "every", "everyMs": 3600000 }
\`\`\`
Use for: monitoring, polling, regular checks.

**3. Cron Expression (cron)** — Standard cron syntax
\`\`\`json
{ "kind": "cron", "expr": "0 9 * * 1-5", "tz": "America/Toronto" }
\`\`\`
Use for: business-hours tasks, weekly reports, daily briefings.

## Payload Types

**systemEvent** — Injects text into the main session. The agent sees it as a system message and can respond in context. Good for prompting the main conversation.

**agentTurn** — Runs in a completely isolated session. Has its own context, its own model, its own thinking budget. Output can be delivered to a specific channel. Good for heavy tasks that shouldn't pollute your main conversation.

## Session Isolation: Why It Matters

If every cron job ran in the main session, your conversation context would be filled with automated reports, monitoring output, and background task results. Isolated sessions keep things clean:

- Main session: your direct conversation
- Cron sessions: background work that delivers results to specific channels
- Each cron run gets fresh context — no accumulation

## Real-World Patterns

**Pattern 1: Daily Briefing**
A cron job that runs at 9 AM, checks calendar, email, and weather, then delivers a summary to your Discord #general channel.

**Pattern 2: Transcript Monitor**
A job that scans Google Drive for new meeting transcripts, analyzes them for action items, and posts findings to a dedicated channel.

**Pattern 3: Content Scanner**
A job that searches news sources for relevant topics and compiles content ideas for your social media pipeline.

**Pattern 4: Data Moat Scanner**
A job that tracks companies, funding rounds, and market signals, updating a dashboard and alerting on significant changes.

## Heartbeats vs Cron

Heartbeats fire in the main session at regular intervals. They're good for batching multiple quick checks (inbox + calendar + notifications) in one turn.

Cron jobs fire in isolated sessions. They're good for heavy tasks that need their own context and shouldn't clutter the main conversation.

**Rule of thumb:** If you need conversational context, use heartbeats. If you need isolation, use cron.

## Designing Your Automation Stack

Start with three questions:
1. What do I check manually every day? (→ automate with cron)
2. What do I forget to do regularly? (→ schedule with cron)
3. What would be useful to know proactively? (→ monitor with cron)

Build gradually. Start with one daily briefing, observe what's useful, then expand. Over-automation leads to alert fatigue.`
  },
  {
    trackSlug: "system-architecture",
    slug: "api-design-patterns",
    title: "API Design for AI-Powered Apps",
    subtitle: "REST, webhooks, and real-time patterns for apps that talk to AI",
    order: 4,
    estimatedMinutes: 55,
    difficulty: "intermediate",
    generatedBy: "cron",
    keyTakeaways: [
      "AI API calls are slow — design for async from day one",
      "Webhooks beat polling for AI completion notifications",
      "Streaming responses (SSE) dramatically improve perceived performance",
      "Rate limiting and retry logic are essential with AI providers",
      "Edge functions keep API keys server-side and reduce latency"
    ],
    practicePrompt: "Design the API for a tutoring app that generates personalized practice problems. Sketch: (1) the endpoint that accepts a student profile + topic, (2) how you'd handle the 5-15 second AI generation time, (3) how the client would receive the response, (4) how you'd cache and reuse generated problems.",
    content: `# API Design for AI-Powered Apps

Building apps that integrate AI models requires different API patterns than traditional CRUD apps. The core challenge: AI calls are slow (2-30 seconds), expensive, and non-deterministic. Your API design needs to account for all three.

## The Fundamental Problem

Traditional API: Client → Server → Database → Response (50ms)
AI-powered API: Client → Server → AI Provider → Response (5,000-30,000ms)

You can't make users stare at a spinner for 15 seconds. Every design pattern in this lesson addresses this latency gap.

## Pattern 1: Async Job Queue

Instead of waiting for AI completion, return immediately with a job ID:

\`\`\`
POST /api/generate-lesson
→ 202 Accepted { jobId: "abc123", status: "processing" }

GET /api/jobs/abc123
→ 200 { status: "complete", result: {...} }
\`\`\`

The client polls (or subscribes via webhook/SSE) for completion. The server processes AI calls in a background queue.

## Pattern 2: Server-Sent Events (SSE)

For real-time streaming of AI output (like ChatGPT's typing effect):

\`\`\`
GET /api/generate-lesson?stream=true
→ 200 Content-Type: text/event-stream

data: {"chunk": "# Lesson Title\\n"}
data: {"chunk": "## Introduction\\n"}
data: {"chunk": "Today we'll explore..."}
data: {"done": true, "totalTokens": 847}
\`\`\`

SSE is simpler than WebSockets and works through most proxies/CDNs. Perfect for text generation.

## Pattern 3: Edge Functions

AI API keys should never touch the client. Edge functions (Supabase, Vercel, Cloudflare Workers) run server-side code close to the user:

Client → Edge Function (has API key) → AI Provider → Stream back to client

Benefits: lower latency, secure key storage, per-request rate limiting, usage tracking.

## Pattern 4: Caching & Deduplication

AI calls are expensive. Cache aggressively:

1. **Exact match cache:** Same input → same output (with deterministic settings)
2. **Semantic cache:** Similar inputs → reuse nearby outputs
3. **Pregeneration:** Generate common outputs ahead of time during off-peak hours
4. **Deduplication:** If two users request the same generation simultaneously, only call the AI once

## Pattern 5: Graceful Degradation

AI providers go down. Your app shouldn't:

1. **Retry with exponential backoff:** 1s → 2s → 4s → 8s
2. **Circuit breaker:** After N failures, stop trying for M minutes
3. **Fallback responses:** Serve cached/static content when AI is unavailable
4. **Multi-provider routing:** If OpenAI is down, route to Anthropic

## Rate Limiting

Most AI providers have rate limits (tokens/min, requests/min). Your API layer needs to:
- Track usage per user and globally
- Queue requests that would exceed limits
- Return 429 with Retry-After headers
- Implement per-user quotas for cost control

## The Cost Equation

Every API call to an AI provider costs money. Design your system to minimize unnecessary calls:
- Cache everything cacheable
- Use the cheapest model that meets quality requirements
- Batch related operations into single calls
- Pre-generate during off-peak hours
- Monitor costs per endpoint and per user`
  },
  {
    trackSlug: "infrastructure",
    slug: "deployment-and-ci-cd",
    title: "Deploying AI Apps: Railway, Vercel & Beyond",
    subtitle: "From localhost to production without the DevOps nightmare",
    order: 3,
    estimatedMinutes: 60,
    difficulty: "intermediate",
    generatedBy: "cron",
    keyTakeaways: [
      "Railway handles backends with databases; Vercel handles frontends with edge functions",
      "Environment variables are the only way to manage secrets in production",
      "CI/CD pipelines catch errors before users do",
      "Health checks and monitoring aren't optional — they're how you sleep at night",
      "Start with the simplest deployment that works, then optimize"
    ],
    practicePrompt: "Map out the deployment architecture for a tutoring platform: React frontend, Flask backend, PostgreSQL database, AI model calls, file storage. For each component, choose a hosting provider and explain why. Include: environment variable management, CI/CD pipeline, monitoring, and cost estimate.",
    content: `# Deploying AI Apps: Railway, Vercel & Beyond

Getting an app from localhost to a URL that anyone can visit is where most projects die. This lesson strips deployment down to the decisions that actually matter and the tools that minimize pain.

## The Deployment Map

A typical AI-powered app has 4 components:

1. **Frontend** (React/Next.js) → Static hosting (Vercel, Netlify, Cloudflare Pages)
2. **Backend** (Flask/Express) → Container hosting (Railway, Render, Fly.io)
3. **Database** (PostgreSQL) → Managed DB (Supabase, Railway, Neon)
4. **AI Layer** → API calls to providers (OpenAI, Anthropic, Google)

Each component has different hosting needs. Don't force them all into one provider.

## Railway: The Backend Sweet Spot

Railway deploys from Git. Push to main → builds → deploys. No Dockerfiles needed for most projects.

**Why Railway for backends:**
- Auto-detects Python/Node/Go projects
- Built-in PostgreSQL with connection pooling
- Environment variable management with per-environment overrides
- Automatic HTTPS, custom domains
- Free tier: $5/month credit (enough for dev)
- Scales to production without re-architecting

**The deployment flow:**
1. Connect GitHub repo
2. Set environment variables (DATABASE_URL, API keys, secrets)
3. Push to main
4. Railway builds, deploys, assigns URL
5. Set custom domain

## Vercel: The Frontend Standard

Vercel is built for React/Next.js. It handles the entire frontend pipeline:

- Git push → Build → Deploy to CDN → Global edge delivery
- Preview deployments for every PR
- Edge Functions for server-side logic (API routes)
- Analytics built-in

**Key insight:** Vercel Edge Functions can replace a simple backend entirely. If your "backend" is just proxying AI calls and doing light processing, you might not need Railway at all.

## Environment Variables: The Only Way

Never put secrets in code. Every deployment platform has an environment variable system:

\`\`\`
OPENAI_API_KEY=sk-...
DATABASE_URL=postgresql://...
STRIPE_SECRET_KEY=sk_live_...
\`\`\`

**Rules:**
- Different values for dev/staging/production
- Never commit .env files to Git (.gitignore them)
- Rotate keys regularly
- Use the platform's secret management (not .env files on the server)

## CI/CD: Catching Errors Before Users

Continuous Integration / Continuous Deployment means every push is automatically tested and deployed:

1. Developer pushes code
2. CI runs tests, linting, type checking
3. If all pass → deploy to staging
4. Manual approval (or auto) → deploy to production

**Minimum viable CI:** GitHub Actions with lint + type check + build. Takes 10 minutes to set up, saves hours of "works on my machine" debugging.

## Monitoring: How You Sleep at Night

After deployment, you need to know when things break:

1. **Health check endpoint** — /health returns 200 if the app is alive
2. **Uptime monitoring** — BetterUptime, UptimeRobot ping your health endpoint every minute
3. **Error tracking** — Sentry captures crashes with full context
4. **Log access** — Railway/Vercel provide log streaming

**The minimum:** Health check + uptime monitor + error tracking. Everything else is optimization.

## Cost Reality Check

For a typical AI-powered app serving 100-1000 users:

| Component | Provider | Monthly Cost |
|-----------|----------|-------------|
| Frontend | Vercel Free | $0 |
| Backend | Railway | $5-20 |
| Database | Supabase Free | $0 |
| AI Calls | OpenAI/Anthropic | $10-100 |
| Domain | Namecheap | $1 |
| **Total** | | **$16-121/mo** |

The AI calls are almost always the biggest cost. Optimize there first.`
  },
  {
    trackSlug: "advanced-ai",
    slug: "multi-agent-orchestration",
    title: "Multi-Agent Orchestration",
    subtitle: "When one AI isn't enough — coordinating specialized agents",
    order: 3,
    estimatedMinutes: 65,
    difficulty: "advanced",
    generatedBy: "cron",
    keyTakeaways: [
      "Multi-agent systems decompose complex tasks into specialized subtasks",
      "Each agent should have a narrow, well-defined role",
      "Communication between agents needs structure — shared memory, message passing, or orchestrator patterns",
      "Sub-agents run in isolated sessions to prevent context pollution",
      "Start with a single agent and split into multiple only when complexity demands it"
    ],
    practicePrompt: "Design a multi-agent system for automated tutoring session preparation. Define: (1) which agents are needed and what each does, (2) how they communicate, (3) what data flows between them, (4) how the orchestrator decides when preparation is complete. Draw the flow diagram.",
    content: `# Multi-Agent Orchestration

A single AI agent can handle simple tasks. But complex workflows — where different subtasks require different expertise, different tools, or different context — benefit from multiple specialized agents working together.

## Why Multiple Agents?

**Context window limits.** A single agent trying to do everything accumulates context until it hits limits or degrades in quality. Specialized agents each get fresh, relevant context.

**Tool specialization.** An agent that searches the web, analyzes transcripts, generates artifacts, and drafts emails needs access to everything. Splitting into specialists means each agent only needs its own tools.

**Parallel execution.** Multiple agents can work simultaneously on independent subtasks. A sequential single-agent approach is slower by definition.

**Failure isolation.** If one agent fails, the others continue. A single monolithic agent failing means everything stops.

## The Three Patterns

### Pattern 1: Orchestrator + Workers

One central agent (orchestrator) receives the task, decomposes it, assigns subtasks to worker agents, collects results, and synthesizes the final output.

\`\`\`
User → Orchestrator → [Worker A, Worker B, Worker C] → Orchestrator → User
\`\`\`

**Example in YourAgent:** Main session receives "prep tomorrow's sessions." It spawns sub-agents for each student (search transcripts, analyze gaps, generate artifacts). Each reports back. Main session synthesizes and delivers.

**Pros:** Clear control flow, easy to debug
**Cons:** Orchestrator is a bottleneck, single point of failure

### Pattern 2: Pipeline (Assembly Line)

Each agent processes data and passes it to the next. Like a factory assembly line:

\`\`\`
Raw Data → Agent A (clean) → Agent B (analyze) → Agent C (generate) → Output
\`\`\`

**Example:** Transcript → Extraction Agent (pull key moments) → Gap Analysis Agent (classify struggles) → Artifact Agent (generate interactive exercises) → Delivery

**Pros:** Each stage is simple and testable
**Cons:** Slow (sequential), fragile (one stage blocks everything)

### Pattern 3: Autonomous Swarm

Agents operate independently, sharing a common memory/state. No central orchestrator — agents observe the shared state and act when they see work they can do.

\`\`\`
Shared State ← Agent A (monitors triggers)
             ← Agent B (processes when ready)
             ← Agent C (delivers when complete)
\`\`\`

**Example:** Cron agents each monitoring different things (transcripts, calendar, email) and writing to shared files. When conditions align (new transcript + upcoming session), the system acts.

**Pros:** Resilient, scalable, emergent behavior
**Cons:** Hard to debug, unpredictable ordering, potential conflicts

## Agent Communication

Agents need to share information. Three mechanisms:

**1. Shared Files** — Agents read/write to common files (memory/, students/, etc.)
- Simple, persistent, human-readable
- Risk: race conditions, stale reads

**2. Message Passing** — Agents send messages to each other (sessions_send)
- Direct, synchronous, auditable
- Risk: tight coupling, cascade failures

**3. Event-Driven** — Agents publish events; others subscribe
- Loose coupling, scalable
- Risk: complexity, hard to trace flows

## Design Principles

1. **Start with one agent.** Only split when you hit actual limits (context overflow, tool conflicts, latency).

2. **Each agent = one clear job.** If you can't describe what an agent does in one sentence, it's doing too much.

3. **Define the contract.** What data does each agent receive? What does it produce? What format? Treat inter-agent communication like API contracts.

4. **Isolate failures.** An agent that crashes shouldn't cascade. Use timeouts, retries, and fallback behaviors.

5. **Make it observable.** Log what each agent receives, decides, and produces. When things go wrong (and they will), you need the trace.

## Real-World Architecture: YourBrand Session Prep

This is a live multi-agent system running in production:

1. **Transcript Monitor** (cron) → Scans Drive daily for new transcripts
2. **Session Evaluator** (cron) → Scores sessions on pedagogy, engagement, rapport
3. **Session Intelligence** (on-demand) → Calendar → Transcripts → Gap analysis
4. **Session Builder Pro** (on-demand) → Generates lesson engines + artifacts
5. **Main Session** (orchestrator) → Receives requests, delegates, synthesizes

Each agent has its own session, its own context, its own tools. The main session coordinates but doesn't do the heavy lifting.`
  },
  {
    trackSlug: "ai-fundamentals",
    slug: "embeddings-and-rag",
    title: "Embeddings & RAG: Teaching AI Your Data",
    subtitle: "How to make AI actually know things it wasn't trained on",
    order: 5,
    estimatedMinutes: 50,
    difficulty: "advanced",
    generatedBy: "cron",
    keyTakeaways: [
      "Embeddings convert text into numerical vectors that capture meaning",
      "Similar meanings → similar vectors → enables semantic search",
      "RAG retrieves relevant context and feeds it into the prompt",
      "Chunking strategy matters more than embedding model choice",
      "RAG is cheaper and more controllable than fine-tuning"
    ],
    practicePrompt: "Design a RAG system for a tutoring business: (1) What documents would you index? (2) How would you chunk them? (3) What queries would students/tutors make? (4) How would you evaluate retrieval quality? Write the system architecture.",
    content: `# Embeddings & RAG: Teaching AI Your Data

Large language models know a lot — but they don't know YOUR data. Your student profiles, your transcripts, your curriculum documents, your business processes. RAG (Retrieval-Augmented Generation) is how you bridge this gap without retraining the model.

## What Are Embeddings?

An embedding converts text into a vector (a list of numbers) that captures its semantic meaning:

"The cat sat on the mat" → [0.12, -0.45, 0.78, ..., 0.33] (1536 dimensions)
"A feline rested on the rug" → [0.11, -0.44, 0.77, ..., 0.34] (similar!)
"The stock market crashed" → [0.89, 0.23, -0.67, ..., -0.12] (very different)

The key insight: **semantically similar text produces similar vectors.** This enables search by meaning rather than keywords.

## How RAG Works

1. **Index Phase (once):**
   - Take your documents (transcripts, curricula, notes)
   - Split them into chunks (paragraphs, sections)
   - Convert each chunk into an embedding vector
   - Store vectors in a vector database (ChromaDB, Pinecone, Supabase pgvector)

2. **Query Phase (every request):**
   - User asks a question
   - Convert the question into an embedding vector
   - Find the most similar chunks in the database
   - Inject those chunks into the AI prompt as context
   - AI generates a response using YOUR data

\`\`\`
User: "What does Student B struggle with in math?"
→ Embed query
→ Search vector DB → Find 5 most relevant transcript chunks
→ Prompt: "Based on these transcripts: [chunks], answer: What does Student B struggle with in math?"
→ AI: "Based on recent sessions, Student B struggles with..."
\`\`\`

## Chunking: The Make-or-Break Decision

How you split documents into chunks determines retrieval quality:

**Too small (1-2 sentences):** Loses context. The chunk might say "he got it wrong" but not what "it" refers to.

**Too large (full documents):** Too much noise. The relevant sentence is buried in irrelevant text.

**Sweet spot:** 200-500 tokens per chunk, with 50-token overlap between chunks. Overlap ensures context isn't lost at boundaries.

**Smart chunking strategies:**
- Split on natural boundaries (paragraphs, sections, headers)
- Keep metadata (source document, date, student name) attached to each chunk
- Use recursive splitting: try headers first, then paragraphs, then sentences

## Vector Databases

You need somewhere to store and search embeddings:

| Database | Best For | Free Tier |
|----------|----------|-----------|
| ChromaDB | Local development, prototyping | Unlimited (local) |
| Supabase pgvector | Full-stack apps already on Supabase | 500MB |
| Pinecone | Production scale, managed service | 100K vectors |

For most projects: start with ChromaDB locally, move to Supabase pgvector for production.

## RAG vs Fine-Tuning

| | RAG | Fine-Tuning |
|---|---|---|
| Cost | Low (API calls + DB) | High (training compute) |
| Speed to deploy | Hours | Days-weeks |
| Data freshness | Real-time (just index new docs) | Stale (need to retrain) |
| Control | High (you choose what's retrieved) | Low (model learns patterns) |
| Best for | Factual recall, document Q&A | Style/behavior changes |

**Start with RAG.** Fine-tuning is rarely necessary and always more expensive.

## Evaluation

How do you know your RAG system is working?

1. **Retrieval quality:** Are the right chunks being found? Sample 20 queries, manually check if the top-5 chunks are relevant.
2. **Answer quality:** Does the AI's response actually use the retrieved context? Check for hallucination (making up facts not in the chunks).
3. **Latency:** Is the retrieve-then-generate pipeline fast enough? Target < 3 seconds total.

## The Practical Architecture

For a tutoring business RAG system:
- **Index:** Student profiles, session transcripts, curriculum documents, parent communications
- **Chunk by:** Session boundaries for transcripts, sections for curricula, individual entries for profiles
- **Query types:** "What did we cover last session?", "What are the student's weak areas?", "What's next in the curriculum?"
- **Refresh:** Re-index after each new transcript or profile update`
  },
  {
    trackSlug: "moltbot-stack",
    slug: "skills-and-extensibility",
    title: "Building Custom Skills",
    subtitle: "Extending YourAgent with your own capabilities",
    order: 4,
    estimatedMinutes: 45,
    difficulty: "intermediate",
    generatedBy: "cron",
    keyTakeaways: [
      "Skills are SKILL.md files with YAML frontmatter defining capabilities",
      "Scripts in the skill directory provide the actual tool implementations",
      "Skills are matched by description — write descriptions that clearly define when to use them",
      "Good skills are narrow and specific, not broad and general",
      "Test skills with edge cases before relying on them in production"
    ],
    practicePrompt: "Design a custom skill for tracking student homework completion. Define: (1) the SKILL.md with description and usage instructions, (2) the data schema for tracking assignments, (3) the CLI commands or scripts the skill would use, (4) how the agent would know when to invoke it.",
    content: `# Building Custom Skills

Skills are how you teach YourAgent new tricks. They're the extension system — modular, shareable packages that give the agent new capabilities without modifying its core.

## Anatomy of a Skill

A skill is a directory containing:

\`\`\`
skills/my-skill/
  SKILL.md          ← Required: defines the skill
  scripts/          ← Optional: executable tools
  templates/        ← Optional: reusable templates
  data/             ← Optional: reference data
\`\`\`

### SKILL.md Structure

\`\`\`yaml
---
name: homework-tracker
version: 1.0.0
description: Track and manage student homework assignments...
author: the tutor Ekoko
---

# Homework Tracker

## When to Use
Use this skill when the user asks about homework...

## How It Works
1. Assignments stored in students/[name]/homework.yaml
2. ...

## Commands
- List assignments: ...
- Add assignment: ...
- Mark complete: ...
\`\`\`

The \`description\` in the frontmatter is critical — it's what the agent uses to decide whether to load this skill for a given task. Write it like a search result snippet.

## Design Principles

**1. Narrow scope beats broad scope.**
Bad: "Manages everything about students"
Good: "Tracks homework assignments: add, list, complete, overdue alerts"

A narrow skill is more reliably matched and more predictable in behavior.

**2. Instructions, not just descriptions.**
SKILL.md should tell the agent exactly HOW to use the skill, not just WHAT it does. Include:
- File paths and data locations
- CLI command syntax with examples
- Decision rules (when to do X vs Y)
- Output format expectations

**3. Idempotent operations.**
Skills should be safe to re-run. "Add homework if not already tracked" is better than "Add homework" (which might duplicate).

**4. Test with edge cases.** What happens when the student doesn't exist? When the file is empty? When there are 100 assignments? Skills should handle errors gracefully.

## Sharing Skills

Skills are portable. The AgentSkill spec means a skill built for one YourAgent instance works on another. This is the foundation of the ClawdHub marketplace — package your skills with documentation, test them, and share or sell them.`
  },
  {
    trackSlug: "infrastructure",
    slug: "security-and-secrets",
    title: "Security Basics: API Keys, Auth & Data Protection",
    subtitle: "Keeping secrets secret in AI-powered systems",
    order: 4,
    estimatedMinutes: 40,
    difficulty: "beginner",
    generatedBy: "cron",
    keyTakeaways: [
      "Never put API keys in client-side code or Git repos",
      "Environment variables are the standard for secret management",
      "Auth tokens should expire and be refreshable",
      "AI conversations may contain sensitive data — encrypt at rest",
      "Least privilege: give each component only the access it needs"
    ],
    practicePrompt: "Audit the security of a hypothetical tutoring app: React frontend, Flask backend, Supabase database, OpenAI API calls. List every place where a secret could leak, and for each one, describe the fix.",
    content: `# Security Basics: API Keys, Auth & Data Protection

Every AI-powered app handles sensitive data: API keys worth real money, student information, conversation logs, business data. Security isn't optional — it's table stakes.

## The Cardinal Rule

**Never put secrets in places where they can be seen.**

This means:
- Not in frontend JavaScript (anyone can View Source)
- Not in Git repositories (even private ones get compromised)
- Not in error logs (stack traces love to include config values)
- Not in chat messages or emails

## Where Secrets Go

**Environment variables** — The universal standard:
- Set them in your hosting platform (Railway, Vercel, Supabase)
- Reference them in code: process.env.OPENAI_API_KEY
- Different values for dev/staging/production
- Never committed to version control

**Secret managers** — For teams and production:
- AWS Secrets Manager, Google Secret Manager
- Rotate automatically, audit access
- Overkill for solo developers, essential for teams

## Authentication Patterns

**For users (frontend):**
- Use Supabase Auth, Auth0, or Clerk — don't build your own
- JWT tokens with expiration (1 hour is common)
- Refresh tokens for seamless re-authentication
- Row Level Security (Supabase) to isolate user data

**For API-to-API:**
- API keys with rate limiting
- Rotate keys regularly (every 90 days minimum)
- Separate keys for dev and production
- Monitor usage for anomalies

## AI-Specific Security Concerns

**1. Prompt injection** — Users crafting inputs that override your system prompt. Mitigate with input validation and output filtering.

**2. Data leakage** — AI models may regurgitate training data or context from other users. Use separate API sessions per user.

**3. Cost attacks** — Someone sending thousands of requests to rack up your AI API bill. Rate limit aggressively.

**4. Conversation privacy** — AI conversations may contain personal, medical, or financial information. Encrypt at rest, limit retention, and be transparent about data handling.

## The Checklist

Before deploying any AI app:
- [ ] All API keys in environment variables
- [ ] .env files in .gitignore
- [ ] Auth implemented (not rolling your own)
- [ ] Rate limiting on AI endpoints
- [ ] HTTPS everywhere
- [ ] Database access restricted (RLS or equivalent)
- [ ] Error messages don't leak internal details
- [ ] Logging doesn't capture secrets
- [ ] Cost alerts set on AI provider accounts`
  }
];

async function main() {
  console.log("Seeding", lessons.length, "lessons...");
  let ok = 0;
  for (const lesson of lessons) {
    try {
      const id = await client.mutation("classroom:upsertLesson", lesson);
      console.log("  ✅", lesson.trackSlug, "—", lesson.title, "→", id);
      ok++;
    } catch (err) {
      console.error("  ❌", lesson.trackSlug, "—", lesson.title, ":", err.message);
    }
  }
  console.log(`\nDone: ${ok}/${lessons.length} lessons seeded.`);
}

main();