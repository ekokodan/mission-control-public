import { mutation } from "./_generated/server";

export const seedCurriculum = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if already seeded
    const existingTracks = await ctx.db.query("curriculumTracks").collect();
    if (existingTracks.length > 0) {
      return { status: "already_seeded", tracks: existingTracks.length };
    }

    // ==================== TRACKS ====================
    const tracks = [
      {
        slug: "ai-fundamentals",
        name: "How AI Models Actually Work",
        description: "From transformers to inference — understand what happens when you send a prompt.",
        icon: "🧠",
        color: "violet",
        order: 1,
        estimatedHours: 8,
      },
      {
        slug: "moltbot-stack",
        name: "The Moltbot Stack",
        description: "Deep dive into how your AI agent works — sessions, cron, channels, tools, and memory.",
        icon: "🦋",
        color: "purple",
        order: 2,
        estimatedHours: 6,
      },
      {
        slug: "system-architecture",
        name: "System Architecture 101",
        description: "APIs, databases, caching, queues, and how modern apps are structured.",
        icon: "🏗️",
        color: "blue",
        order: 3,
        estimatedHours: 10,
      },
      {
        slug: "infrastructure",
        name: "Cloud & Infrastructure",
        description: "Docker, Railway, Convex, serverless, and deploying real applications.",
        icon: "☁️",
        color: "cyan",
        order: 4,
        estimatedHours: 8,
      },
      {
        slug: "advanced-ai",
        name: "Advanced AI Patterns",
        description: "RAG, embeddings, fine-tuning, agents, and building production AI systems.",
        icon: "🚀",
        color: "orange",
        order: 5,
        estimatedHours: 12,
      },
    ];

    for (const track of tracks) {
      await ctx.db.insert("curriculumTracks", {
        ...track,
        totalLessons: 0,
        createdAt: Date.now(),
      });
    }

    // ==================== AI FUNDAMENTALS LESSONS ====================
    const aiFundamentalsLessons = [
      {
        trackSlug: "ai-fundamentals",
        slug: "what-is-a-language-model",
        title: "What Is a Language Model?",
        subtitle: "The foundation of everything — understanding LLMs from first principles",
        order: 1,
        estimatedMinutes: 15,
        difficulty: "beginner" as const,
        content: `
## The Core Idea

A language model is a system that predicts **what word comes next** in a sequence. That's it. Everything else — conversation, code generation, analysis — emerges from this simple ability.

When you type "The cat sat on the..." and the model says "mat", it's doing probability math. It's asking: *"Given all the text I've seen, what word is most likely to follow this sequence?"*

## Why This Matters

Understanding this changes how you think about AI:

1. **Models don't "know" things** — They predict likely completions based on patterns in training data
2. **Context is everything** — The more context you give, the better predictions become
3. **Temperature controls creativity** — Higher temperature = more random choices = more "creative" outputs

## The Training Process

Training a language model involves:

1. **Collect massive text data** — Books, websites, code, conversations
2. **Show the model incomplete text** — "The quick brown ___"
3. **Penalize wrong guesses** — If it says "elephant" when the answer was "fox", adjust
4. **Repeat billions of times** — Until patterns emerge

Think of it like a child learning to speak by hearing millions of sentences.

## What This Means For You

When you prompt an AI:
- You're providing context for prediction
- Clear context → better predictions
- Vague context → unpredictable outputs

This is why "explain like I'm 5" works better than just "explain" — you're narrowing the prediction space.
        `,
        keyTakeaways: [
          "Language models predict the next word in a sequence",
          "They don't 'know' facts — they recognize patterns from training",
          "Context quality directly impacts output quality",
          "Temperature controls randomness in word selection",
        ],
        practicePrompt: "Try prompting Claude with vague vs. specific context. Notice how specificity improves the response quality.",
        generatedBy: "seed",
      },
      {
        trackSlug: "ai-fundamentals",
        slug: "tokens-and-tokenization",
        title: "Tokens: The Atoms of AI",
        subtitle: "Why 'strawberry' has 3 tokens and why that matters",
        order: 2,
        estimatedMinutes: 12,
        difficulty: "beginner" as const,
        content: `
## What Are Tokens?

Tokens are the smallest units that language models work with. They're not words, not letters, but **chunks of text** that the model treats as single units.

Examples:
- "hello" → 1 token
- "strawberry" → 3 tokens: "str" + "aw" + "berry"
- " the" (with leading space) → 1 token
- "123456" → multiple tokens (numbers are expensive!)

## Why Tokenization Matters

**1. Cost**
API pricing is per-token. Knowing token counts helps you estimate costs:
- GPT-4: ~$0.03 per 1K input tokens
- Claude: ~$0.015 per 1K input tokens
- A typical conversation might use 500-2000 tokens

**2. Context Limits**
Models have maximum context windows:
- GPT-4: 128K tokens
- Claude: 200K tokens
- Gemini: 1M+ tokens

Your prompt + the response must fit within this limit.

**3. Understanding Model Limitations**
This is why models struggle with:
- Counting letters ("How many r's in strawberry?")
- Reversing text
- Character-level operations

They're operating on chunks, not characters.

## Tokenization in Practice

\`\`\`python
# Different tokenizers produce different results
# GPT-4 tokenizer (tiktoken):
"Hello, world!" → ["Hello", ",", " world", "!"]  # 4 tokens

# Common patterns:
# - Spaces are often attached to the following word
# - Punctuation is usually separate
# - Numbers are split into chunks
\`\`\`

## The Takeaway

Think in tokens, not words. When you're:
- Estimating costs → count tokens
- Hitting context limits → compress your prompts
- Confused why the model can't count → it's seeing chunks, not characters
        `,
        codeExamples: [
          {
            language: "python",
            code: `import tiktoken

# Count tokens for GPT-4
enc = tiktoken.encoding_for_model("gpt-4")
text = "Hello, how are you today?"
tokens = enc.encode(text)
print(f"Token count: {len(tokens)}")  # 6 tokens
print(f"Tokens: {[enc.decode([t]) for t in tokens]}")`,
            description: "Count tokens using the tiktoken library",
          },
        ],
        keyTakeaways: [
          "Tokens are chunks of text, not words or characters",
          "API costs and context limits are measured in tokens",
          "Models struggle with character-level tasks because they see tokens",
          "Common words = 1 token, rare words = multiple tokens",
        ],
        practicePrompt: "Visit platform.openai.com/tokenizer and experiment with different texts to see how they tokenize.",
        generatedBy: "seed",
      },
      {
        trackSlug: "ai-fundamentals",
        slug: "transformers-attention",
        title: "Transformers & Attention",
        subtitle: "The architecture that changed everything — explained simply",
        order: 3,
        estimatedMinutes: 20,
        difficulty: "intermediate" as const,
        content: `
## The Problem Before Transformers

Before 2017, models processed text **sequentially** — one word at a time, like reading a book left to right. This had two big problems:

1. **Slow** — Can't parallelize; must wait for each word
2. **Forgetful** — By the time you reach word 100, you've "forgotten" word 1

## The Attention Breakthrough

The paper "Attention Is All You Need" (2017) introduced a mechanism where every word can "look at" every other word **simultaneously**.

Imagine reading a sentence:

> "The cat sat on the mat because **it** was tired."

What does "it" refer to? A human instantly knows it's "the cat" — we can attend to distant words. Attention gives models this same ability.

## How Attention Works (Simplified)

1. **Every word gets three vectors:**
   - Query (Q): "What am I looking for?"
   - Key (K): "What do I contain?"
   - Value (V): "What information do I carry?"

2. **Match queries to keys:**
   - "it" (query) matches strongly with "cat" (key)
   - Weak match with "mat", "sat", etc.

3. **Weighted combination:**
   - Take values from strongly-matched words
   - "it" now carries information about "cat"

## Why This Changed Everything

1. **Parallelization** — All positions computed simultaneously (GPUs love this)
2. **Long-range dependencies** — Word 1 can directly influence word 1000
3. **Scalability** — More compute = better models (scaling laws)

## The Transformer Architecture

\`\`\`
Input → Embedding → [Attention + Feed-Forward] × N → Output
                    ↑__________________________|
                         (repeated N times)
\`\`\`

Each "layer" refines the representation. GPT-4 likely has 100+ layers.

## Key Insight

Transformers don't "understand" language. They learn incredibly sophisticated patterns of which words should attend to which other words. But that pattern-matching is so good it *looks* like understanding.
        `,
        keyTakeaways: [
          "Attention lets every word 'look at' every other word simultaneously",
          "This solved the forgetting problem of sequential models",
          "Transformers are massively parallelizable (GPU-friendly)",
          "More layers = more sophisticated pattern matching",
        ],
        furtherReading: [
          { title: "Attention Is All You Need (original paper)", url: "https://arxiv.org/abs/1706.03762" },
          { title: "The Illustrated Transformer", url: "https://jalammar.github.io/illustrated-transformer/" },
        ],
        generatedBy: "seed",
      },
    ];

    // ==================== MOLTBOT STACK LESSONS ====================
    const moltbotLessons = [
      {
        trackSlug: "moltbot-stack",
        slug: "moltbot-architecture-overview",
        title: "Moltbot Architecture Overview",
        subtitle: "How your AI assistant is built — the complete picture",
        order: 1,
        estimatedMinutes: 15,
        difficulty: "beginner" as const,
        content: `
## The Big Picture

Moltbot is a **gateway** that sits between you (on Discord, Telegram, etc.) and AI models (Claude, GPT-4, etc.). It's not just a chatbot — it's an intelligent agent with tools, memory, and scheduled tasks.

## Core Components

### 1. Gateway (The Brain)
The gateway is a Node.js process that:
- Receives messages from channels (Discord, Telegram, etc.)
- Manages sessions (conversation state)
- Routes requests to AI models
- Handles tool execution
- Manages cron jobs and background tasks

### 2. Sessions (Conversations)
Each conversation is a **session** with:
- **sessionKey**: Unique identifier (e.g., "discord:1234567890")
- **History**: All messages in the conversation
- **State**: Current status (active, idle, done)

### 3. Channels (Inputs/Outputs)
Channels connect Moltbot to the outside world:
- Discord, Telegram, WhatsApp, Signal
- Each channel has its own message format, which the gateway normalizes

### 4. Tools (Capabilities)
Tools extend what Moltbot can do:
- \`exec\` — Run shell commands
- \`read\`/\`write\` — File operations
- \`browser\` — Web automation
- \`message\` — Send messages across platforms
- Custom skills you define

### 5. Memory (Persistence)
Moltbot remembers things across sessions:
- \`MEMORY.md\` — Long-term knowledge
- \`memory/YYYY-MM-DD.md\` — Daily notes
- Skills and configuration

## The Request Flow

\`\`\`
[Discord] → [Gateway] → [Claude API] → [Tool Execution] → [Response] → [Discord]
    ↓            ↓             ↓              ↓
  Message    Routing      Thinking       Actions
  Received   + Context    + Planning     + Results
\`\`\`

## Why This Architecture?

1. **Separation of concerns** — Channels, models, and tools are independent
2. **Flexibility** — Swap models, add channels, extend tools
3. **Reliability** — Gateway manages state; models are stateless
4. **Control** — You control tools, memory, and permissions
        `,
        keyTakeaways: [
          "Moltbot is a gateway between messaging platforms and AI models",
          "Sessions track conversation state across messages",
          "Tools extend capabilities beyond just text generation",
          "Memory persists knowledge across sessions",
        ],
        practicePrompt: "Run 'moltbot status' in your terminal to see the current gateway state.",
        generatedBy: "seed",
      },
      {
        trackSlug: "moltbot-stack",
        slug: "understanding-cron-jobs",
        title: "Cron Jobs: Scheduled Intelligence",
        subtitle: "How Moltbot does things while you sleep",
        order: 2,
        estimatedMinutes: 12,
        difficulty: "beginner" as const,
        content: `
## What Are Cron Jobs?

Cron jobs are **scheduled tasks** that run automatically at specified times. The name comes from "chronos" (Greek for time).

In Moltbot, cron jobs let you schedule AI tasks:
- Daily research reports at 11 PM
- Inbox checks every 2 hours
- Weekly progress summaries
- Reminders and alerts

## Anatomy of a Moltbot Cron Job

\`\`\`json
{
  "name": "Daily Research",
  "schedule": { "kind": "cron", "expr": "0 23 * * *" },
  "payload": {
    "kind": "agentTurn",
    "message": "Research AI news and deliver a report",
    "model": "anthropic/claude-sonnet-4"
  },
  "sessionTarget": "isolated"
}
\`\`\`

## Schedule Types

### 1. At a Specific Time
\`\`\`json
{ "kind": "at", "atMs": 1707350400000 }  // Unix timestamp
\`\`\`

### 2. Every X Milliseconds
\`\`\`json
{ "kind": "every", "everyMs": 3600000 }  // Every hour
\`\`\`

### 3. Cron Expression
\`\`\`json
{ "kind": "cron", "expr": "0 9 * * 1-5" }  // 9 AM weekdays
\`\`\`

## Cron Expression Cheat Sheet

\`\`\`
┌───────────── minute (0-59)
│ ┌─────────── hour (0-23)
│ │ ┌───────── day of month (1-31)
│ │ │ ┌─────── month (1-12)
│ │ │ │ ┌───── day of week (0-7, Sun=0 or 7)
│ │ │ │ │
* * * * *

Examples:
0 9 * * *     = Every day at 9 AM
0 */2 * * *   = Every 2 hours
0 9 * * 1-5   = Weekdays at 9 AM
30 23 * * *   = Every day at 11:30 PM
\`\`\`

## Session Targets

- **main** — Runs in your main conversation session
- **isolated** — Runs in a separate, temporary session

Use \`isolated\` for tasks that shouldn't pollute your main conversation history.

## Practical Example: Discord Activity Sync

The cron job we just created:
\`\`\`json
{
  "name": "Discord Activity Sync",
  "schedule": { "kind": "every", "everyMs": 1800000 },  // 30 min
  "sessionTarget": "isolated",
  "payload": {
    "kind": "agentTurn",
    "message": "Sync Discord activity to Mission Control..."
  }
}
\`\`\`

This runs every 30 minutes in an isolated session, syncing your Discord messages to the dashboard.
        `,
        codeExamples: [
          {
            language: "bash",
            code: `# List all cron jobs
moltbot cron list

# View a specific job
moltbot cron get <job-id>

# Run a job manually
moltbot cron run <job-id>

# Disable a job
moltbot cron disable <job-id>`,
            description: "Managing cron jobs via CLI",
          },
        ],
        keyTakeaways: [
          "Cron jobs run scheduled tasks automatically",
          "Three schedule types: at, every, cron expression",
          "Isolated sessions keep scheduled tasks separate from main conversation",
          "Use for research, syncing, reminders, and maintenance tasks",
        ],
        practicePrompt: "Check your current cron jobs with 'moltbot cron list' and understand what each one does.",
        generatedBy: "seed",
      },
    ];

    // Insert all lessons
    const allLessons = [...aiFundamentalsLessons, ...moltbotLessons];
    
    for (const lesson of allLessons) {
      await ctx.db.insert("lessons", {
        ...lesson,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }

    // Update track lesson counts
    for (const track of tracks) {
      const lessonCount = allLessons.filter(l => l.trackSlug === track.slug).length;
      const trackDoc = await ctx.db
        .query("curriculumTracks")
        .withIndex("by_slug", (q) => q.eq("slug", track.slug))
        .first();
      if (trackDoc) {
        await ctx.db.patch(trackDoc._id, { totalLessons: lessonCount });
      }
    }

    return { status: "seeded", tracks: tracks.length, lessons: allLessons.length };
  },
});
