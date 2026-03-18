import { ConvexHttpClient } from "convex/browser";

const client = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

// Helper to call mutations
async function createLesson(lesson) {
  try {
    const id = await client.mutation("classroom:createLesson", lesson);
    console.log(`  ✓ ${lesson.title}`);
    return id;
  } catch (e) {
    console.error(`  ✗ ${lesson.title}: ${e.message}`);
  }
}

// ─── TRACK 1: How AI Models Actually Work ───
const track1Lessons = [
  {
    trackSlug: "ai-models",
    slug: "what-is-a-language-model",
    title: "What Is a Language Model?",
    subtitle: "The core concept behind ChatGPT, Claude, and every LLM",
    order: 1,
    estimatedMinutes: 12,
    difficulty: "beginner",
    content: `A language model is a system that predicts the next word (or "token") in a sequence.

That's it. That's the foundation of everything — ChatGPT, Claude, Gemini, Llama. At their core, they're all doing one thing: given everything that came before, what word is most likely to come next?

THE AUTOCOMPLETE ANALOGY

You already use a simple language model every day — your phone's keyboard. When you type "I'm on my," it suggests "way." It learned from patterns in text that "way" frequently follows "I'm on my."

LLMs do the same thing, but at a vastly larger scale:
• Your phone's model: trained on millions of messages
• GPT-4/Claude: trained on trillions of tokens from books, code, websites, papers

The difference isn't the concept — it's the scale and the architecture (transformers) that allow these models to capture incredibly complex patterns.

TOKENS, NOT WORDS

LLMs don't actually think in words. They use "tokens" — chunks of text that might be a word, part of a word, or even a single character.

"unhappiness" → ["un", "happiness"]
"ChatGPT" → ["Chat", "G", "PT"]

This is why LLMs sometimes struggle with:
• Counting letters ("How many r's in strawberry?")
• Reversing text
• Character-level operations

They literally don't "see" individual letters — they see token chunks.

PROBABILITY, NOT KNOWLEDGE

When Claude writes "The capital of France is Paris," it's not retrieving a fact from a database. It's predicting that, given the pattern "The capital of France is ___", the highest-probability next token is "Paris."

This distinction matters because:
• It explains hallucinations (high-probability ≠ true)
• It explains why confidence doesn't equal accuracy
• It explains why the same prompt can give different answers (sampling from probability distributions)

TEMPERATURE

The "temperature" setting controls randomness:
• Temperature 0: Always picks the highest-probability token (deterministic, but potentially boring)
• Temperature 1: Samples more broadly from the distribution (creative, but potentially chaotic)
• Temperature 0.7: A common sweet spot for most tasks`,
    codeExamples: [
      {
        language: "python",
        code: `# Conceptual pseudocode — how an LLM generates text
def generate(prompt, max_tokens=100, temperature=0.7):
    tokens = tokenize(prompt)
    
    for _ in range(max_tokens):
        # Model predicts probability distribution over ALL possible next tokens
        probabilities = model.predict_next_token(tokens)
        
        # Sample from that distribution (temperature controls randomness)
        next_token = sample(probabilities, temperature=temperature)
        
        tokens.append(next_token)
        
        if next_token == END_TOKEN:
            break
    
    return detokenize(tokens)`,
        description: "How text generation works conceptually — one token at a time",
      },
    ],
    keyTakeaways: [
      "LLMs predict the next token in a sequence — that's the core mechanism",
      "They work with tokens (word chunks), not individual characters",
      "High probability ≠ true — this is why hallucinations happen",
      "Temperature controls the randomness vs determinism tradeoff",
      "Scale + transformer architecture is what makes modern LLMs powerful",
    ],
    practicePrompt: "Open Claude or ChatGPT. Ask it 'How many r\'s are in the word strawberry?' — then ask it to spell the word letter by letter. Notice how it gets the count wrong but can spell it. This demonstrates the token vs character distinction.",
    generatedBy: "manual",
  },
  {
    trackSlug: "ai-models",
    slug: "transformers-the-architecture",
    title: "Transformers: The Architecture",
    subtitle: "Why 'Attention Is All You Need' changed everything",
    order: 2,
    estimatedMinutes: 18,
    difficulty: "intermediate",
    content: `Before 2017, language models processed text sequentially — one word at a time, left to right. This was slow and made it hard to capture long-range relationships in text.

Then came the paper "Attention Is All You Need" by Vaswani et al., introducing the Transformer architecture. It changed everything.

THE CORE IDEA: ATTENTION

The key innovation is the "attention mechanism" — it allows the model to look at ALL other tokens simultaneously when processing any given token.

Instead of reading left to right like a human, a transformer asks: "For this word I'm processing, which OTHER words in the input are most relevant?"

Example: "The cat sat on the mat because it was tired."
When processing "it," attention helps the model figure out that "it" refers to "cat" (not "mat") by assigning high attention weights to "cat."

SELF-ATTENTION: HOW IT WORKS

For each token, the model computes three vectors:
1. Query (Q): "What am I looking for?"
2. Key (K): "What do I contain?"
3. Value (V): "What information do I carry?"

The attention score between two tokens = how well the Query of one matches the Key of another. High score = "pay more attention to this token."

This happens in parallel across all tokens — that's why transformers can be trained on GPUs so efficiently (unlike sequential models).

MULTI-HEAD ATTENTION

A single attention head captures one type of relationship. But language has many types:
• Syntactic (subject-verb agreement)
• Semantic (word meaning relationships)
• Positional (nearby words)

So transformers use multiple attention heads (typically 32-128), each learning a different type of relationship. The outputs are combined.

LAYERS: BUILDING UNDERSTANDING

A transformer stacks multiple layers of attention + feed-forward networks:
• Early layers: capture surface patterns (grammar, syntax)
• Middle layers: capture meaning and relationships
• Later layers: capture high-level reasoning and task-specific behavior

GPT-4 has ~120 layers. Claude has a similar depth. Each layer refines the representation.

WHY THIS MATTERS TO YOU

Understanding transformers helps you:
1. Write better prompts (you know the model processes everything in parallel, not sequentially)
2. Understand context windows (there's a fixed number of tokens the attention can span)
3. Know why long documents get "forgotten" in the middle (attention dilution)
4. Grasp why fine-tuning works (you're adjusting the attention patterns)`,
    codeExamples: [
      {
        language: "python",
        code: `# Simplified self-attention (conceptual)
import numpy as np

def self_attention(Q, K, V):
    """
    Q, K, V: matrices of shape (seq_length, d_model)
    Returns: attention-weighted values
    """
    d_k = K.shape[-1]
    
    # Step 1: Compute attention scores
    scores = np.matmul(Q, K.T) / np.sqrt(d_k)  # Scale to prevent vanishing gradients
    
    # Step 2: Softmax to get probabilities
    weights = softmax(scores)  # Each row sums to 1
    
    # Step 3: Weighted sum of values
    output = np.matmul(weights, V)
    
    return output

# In practice: Multi-head attention runs this N times in parallel
# with different learned Q, K, V projection matrices`,
        description: "The self-attention mechanism in ~15 lines",
      },
    ],
    keyTakeaways: [
      "Transformers process all tokens simultaneously via attention (not sequentially)",
      "Self-attention computes Query, Key, Value vectors to determine what's relevant",
      "Multiple attention heads capture different types of linguistic relationships",
      "Layers build from surface patterns (syntax) to deep understanding (reasoning)",
      "Context window limits exist because attention is bounded",
    ],
    practicePrompt: "Take a long paragraph and paste it into Claude with the instruction: 'What does the word \"it\" refer to in sentence 3?' This tests the model's attention — its ability to resolve references across the text.",
    generatedBy: "manual",
  },
  {
    trackSlug: "ai-models",
    slug: "training-inference-fine-tuning",
    title: "Training, Inference & Fine-Tuning",
    subtitle: "How models learn, how they respond, and how you customize them",
    order: 3,
    estimatedMinutes: 15,
    difficulty: "intermediate",
    content: `There are three distinct phases in an LLM's lifecycle. Understanding them demystifies most of the AI news you read.

PHASE 1: PRE-TRAINING

This is the expensive part. The model learns language by processing trillions of tokens:
• Cost: Millions of dollars in compute (GPT-4 reportedly cost $100M+)
• Time: Weeks to months on thousands of GPUs
• Data: Books, websites, code, scientific papers, conversations
• Objective: Predict the next token accurately

After pre-training, the model "knows" language, facts, reasoning patterns, and code. But it's not yet good at following instructions — it just wants to complete text.

PHASE 2: FINE-TUNING (RLHF / RLAIF)

Raw pre-trained models are like brilliant but undisciplined students. Fine-tuning teaches them:
• How to follow instructions
• What's helpful vs harmful
• How to format responses
• When to say "I don't know"

Two main approaches:
1. RLHF (Reinforcement Learning from Human Feedback): Humans rank model outputs, and the model learns to prefer higher-ranked responses
2. RLAIF: AI models do the ranking instead of humans (cheaper, scalable)

This is what makes Claude "Claude" vs a raw language model.

PHASE 3: INFERENCE

This is what happens when you send a prompt:
1. Your text gets tokenized
2. Tokens pass through all transformer layers (forward pass)
3. Model outputs probability distribution for the next token
4. A token is sampled based on temperature
5. Steps 2-4 repeat until the response is complete

Key insight: Inference is MUCH cheaper than training. Training GPT-4 cost $100M. Running it costs fractions of a cent per query.

WHAT THIS MEANS FOR YOU

• Pre-training data has a cutoff date → models don't know recent events
• Fine-tuning determines personality → same base model, different fine-tuning = different behavior
• Inference is token-by-token → longer responses cost more (and why streaming works)
• You can fine-tune models yourself → OpenAI and Anthropic offer this for custom use cases
• System prompts are a lightweight "fine-tuning" → they adjust behavior without retraining`,
    keyTakeaways: [
      "Pre-training is expensive ($100M+) and teaches language understanding",
      "Fine-tuning (RLHF) makes raw models actually useful and safe",
      "Inference is cheap and happens one token at a time",
      "Training data cutoff means models can't know recent events",
      "System prompts are lightweight behavior adjustment without retraining",
    ],
    practicePrompt: "Ask Claude: 'What was your training data cutoff date?' Then ask about a very recent event. Notice how it handles knowledge it doesn't have — that's the fine-tuning teaching it to be honest about limitations.",
    generatedBy: "manual",
  },
];

// ─── TRACK 2: The YourAgent Stack ───
const track2Lessons = [
  {
    trackSlug: "moltbot-stack",
    slug: "moltbot-architecture-overview",
    title: "How YourAgent Works",
    subtitle: "Gateway, sessions, channels, and the agent loop",
    order: 1,
    estimatedMinutes: 15,
    difficulty: "beginner",
    content: `YourAgent is the system running everything you interact with — this agent, the cron jobs, the Discord channels, all of it. Here's how the pieces fit together.

THE GATEWAY

The Gateway is the central process. Think of it as air traffic control. It:
• Manages all active sessions (conversations)
• Routes messages between channels (Discord, Telegram, etc.) and the AI model
• Executes cron jobs on schedule
• Handles tools (file access, web search, browser control, etc.)
• Manages memory and context

When you type a message in Discord, it flows: Discord → Gateway → Claude API → Gateway → Discord.

SESSIONS

A session is a single conversation thread. You have multiple sessions running:
• Main session: Your direct chat (this one)
• Channel sessions: Each Discord channel is its own session
• Cron sessions: Isolated sessions that run on schedule
• Spawned sessions: Sub-agents created for specific tasks

Each session has its own context window, history, and memory. When one session gets too long, it "compacts" — summarizing older messages to free up space.

CHANNELS

Channels are the bridges between messaging platforms and sessions:
• Discord channels → Discord channel plugin
• Telegram chats → Telegram plugin
• Signal, WhatsApp, iMessage → Each has its own plugin

One YourAgent instance can serve multiple channels simultaneously. Each channel message gets routed to the appropriate session.

TOOLS

Tools are capabilities the agent can use:
• exec: Run shell commands
• read/write/edit: File operations
• web_search/web_fetch: Internet access
• browser: Full browser automation
• message: Send messages across channels
• cron: Schedule recurring tasks
• memory_search: Recall past context
• sessions_spawn: Create sub-agents

Tools are defined in the gateway config and can be restricted per session.

THE AGENT LOOP

When a message arrives:
1. Gateway receives it and identifies the target session
2. Session context is loaded (system prompt, history, tools)
3. Message + context sent to Claude API
4. Claude responds — possibly with tool calls
5. If tool calls: execute them, send results back to Claude, repeat from step 4
6. Final text response sent back through the channel

This loop can run multiple times per message (each tool call is a "turn").

MEMORY

Two types:
• Session memory: The conversation history within a session (limited by context window)
• Persistent memory: MEMORY.md and memory/*.md files that survive across sessions

The agent reads memory files at the start of sessions and can write to them to preserve important context.`,
    codeExamples: [
      {
        language: "yaml",
        code: `# Simplified YourAgent gateway config structure
agent:
  model: claude-opus-4-6        # Which AI model to use
  systemPrompt: "..."          # Base personality/instructions

channels:
  discord:                     # Discord channel plugin
    token: "..."
    guilds: ["..."]

cron:
  - name: "Daily Digest"
    schedule: "0 8 * * *"      # 8 AM daily
    payload:
      kind: agentTurn
      message: "Generate today's digest"
    sessionTarget: isolated    # Runs in its own session

tools:
  - exec
  - read
  - write
  - web_search
  - browser
  - cron
  - message`,
        description: "The key pieces of a YourAgent gateway configuration",
      },
    ],
    keyTakeaways: [
      "The Gateway is the central process that routes everything",
      "Sessions are independent conversation threads with their own context",
      "Channels bridge messaging platforms to sessions",
      "Tools give the agent capabilities (files, web, browser, messaging)",
      "The agent loop: message → context → Claude API → tool calls → response",
      "Memory persists across sessions via MEMORY.md files",
    ],
    practicePrompt: "Run 'moltbot gateway status' in your terminal. Then check your active sessions with the sessions_list tool. Count how many sessions are running right now.",
    generatedBy: "manual",
  },
  {
    trackSlug: "moltbot-stack",
    slug: "cron-jobs-and-automation",
    title: "Cron Jobs & Automation",
    subtitle: "Scheduled tasks, triggers, and building your agent workforce",
    order: 2,
    estimatedMinutes: 12,
    difficulty: "beginner",
    content: `Cron jobs are scheduled tasks that run automatically. They're how your agent does work while you sleep.

CRON SYNTAX

The schedule uses standard cron expressions:
┌───────────── minute (0-59)
│ ┌───────────── hour (0-23)
│ │ ┌───────────── day of month (1-31)
│ │ │ ┌───────────── month (1-12)
│ │ │ │ ┌───────────── day of week (0-7, 0=Sun)
│ │ │ │ │
* * * * *

Common patterns:
• "0 8 * * *" → 8:00 AM every day
• "30 9 * * *" → 9:30 AM every day
• "0 */6 * * *" → Every 6 hours
• "0 23 * * *" → 11:00 PM every day
• "0 18 * * 0" → 6:00 PM every Sunday

YOUR CURRENT CRON JOBS

You have ~20 cron jobs running. Here are the key categories:

Data Collection (run nightly):
• Transcript Monitor — Pulls tutoring session transcripts from Google Drive
• Content Research — Scans trends for French/AI content
• Data Moat Scanner — Finds investment opportunities

Analysis (run nightly/daily):
• Session Evaluator — Scores tutoring sessions against your rubric
• Teaching Growth — Delivers daily teaching insights (this classroom!)
• Brain Dump Digest — Synthesizes your scattered thoughts

Utilities:
• Inbox Check — Every 2 hours
• Memory Backup — Midnight
• Session Prep Check — 6:00 AM

SESSION TARGET: MAIN VS ISOLATED

Two options for where a cron job runs:

1. sessionTarget: "main" + payload: "systemEvent"
   → Injects into your main session (like someone typing a message)
   → Good for: reminders, alerts, notifications

2. sessionTarget: "isolated" + payload: "agentTurn"
   → Creates its own session, runs independently
   → Good for: data processing, report generation, background work
   → Can deliver results to specific Discord channels

Most of your heavy cron jobs use "isolated" so they don't pollute your main conversation.

BUILDING EFFECTIVE CRON JOBS

Key principles:
1. Be specific in the prompt — the agent wakes up with no memory of previous runs
2. Tell it where to find context (file paths, folder IDs)
3. Tell it where to deliver results (channel ID, file path)
4. Include error handling instructions
5. Set appropriate timeouts`,
    codeExamples: [
      {
        language: "json",
        code: `// Example: Creating a cron job via the cron tool
{
  "action": "add",
  "job": {
    "name": "Weekly Report",
    "schedule": {
      "kind": "cron",
      "expr": "0 18 * * 0",
      "tz": "America/Toronto"
    },
    "payload": {
      "kind": "agentTurn",
      "message": "Generate this week's progress report. Read ~/clawd/memory/ for recent context. Deliver to #weekly-reports channel.",
      "model": "claude-opus-4-6"
    },
    "sessionTarget": "isolated",
    "enabled": true
  }
}`,
        description: "How to create a new cron job programmatically",
      },
    ],
    keyTakeaways: [
      "Cron syntax: minute hour day month weekday (* = every)",
      "isolated sessions run independently; main sessions inject into your conversation",
      "Be specific in cron prompts — the agent has no memory of previous runs",
      "Always specify where to find context and where to deliver results",
      "You currently have ~20 cron jobs handling collection, analysis, and utilities",
    ],
    practicePrompt: "Look at your cron job list (cron action=list). Pick one job and read its prompt. Can you identify: (1) where it gets context, (2) what it does, (3) where it delivers results?",
    generatedBy: "manual",
  },
];

async function seedAll() {
  console.log("\n📚 Seeding Classroom Lessons...\n");
  
  console.log("Track 1: How AI Models Actually Work");
  for (const lesson of track1Lessons) {
    await createLesson(lesson);
  }
  
  console.log("\nTrack 2: The YourAgent Stack");
  for (const lesson of track2Lessons) {
    await createLesson(lesson);
  }
  
  console.log("\n✅ Done! Lessons seeded.\n");
}

seedAll().catch(console.error);
