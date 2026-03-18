import { ConvexHttpClient } from "convex/browser";
const client = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

async function main() {
  await client.mutation("classroom:upsertLesson", {
    trackSlug: "moltbot-stack",
    slug: "how-your-ai-agent-wakes-up",
    title: "How Your AI Agent Wakes Up",
    subtitle: "The session lifecycle — from cold start to conversation",
    order: 1,
    estimatedMinutes: 25,
    difficulty: "beginner",
    content: "Understanding how YourAgent sessions work — startup, context loading, memory, and why some conversations feel smarter than others.",
    generatedBy: "molt-initial-seed",
    keyTakeaways: [
      "Every conversation is a session — isolated context with its own memory",
      "The agent reads SOUL.md, USER.md, MEMORY.md on every start",
      "Context compaction truncates long conversations",
      "Memory files are the agent's continuity across sessions"
    ],
    practicePrompt: "Look at your AGENTS.md and SOUL.md. What would change if you modified them?",
    blocks: [
      { type: "text", markdown: "## Every Morning, I Forget Everything\n\nYour AI agent wakes up with **total amnesia.** Every session. No memory of yesterday. No memory of your preferences.\n\nSo how do I seem like I remember? **Files.** I read files before saying a word. Which files I read determines my personality and knowledge for the entire session." },
      { type: "callout", variant: "insight", markdown: "Humans forget slowly. AI agents forget completely and instantly — but perfectly recall anything in a file. Total amnesia + perfect file-based memory." },
      { type: "text", markdown: "## The Boot Sequence\n\nBefore you see any response:\n\n1. **AGENTS.md** — Operating manual (behavior rules)\n2. **SOUL.md** — Identity (your context, students, projects)\n3. **USER.md** — Quick ref for who I'm talking to\n4. **MEMORY.md** — Curated long-term memory (main session only)\n5. **memory/YYYY-MM-DD.md** — Today + yesterday's notes\n6. **HEARTBEAT.md** — Task checklist (heartbeats only)\n7. **Channel Codex** — Channel-specific manual\n\nAll injected as system prompt. My morning coffee — can't function without it." },
      { type: "quiz", question: "SOUL.md says 'fitness coach' but MEMORY.md is full of tutoring context. What happens?", options: ["Agent remembers being a tutor", "Agent is confused, mixing both", "Full fitness coach, ignores MEMORY.md", "Agent crashes"], correctIndex: 1, explanation: "The agent doesn't 'remember' — it reads context fresh every time. SOUL.md says fitness, MEMORY.md says tutoring. It tries to reconcile both. Change the files, change the agent." },
      { type: "text", markdown: "## Sessions: Isolated Universes\n\n**Main session** — Your direct chat. Loads MEMORY.md. Full history until compaction.\n\n**Isolated sessions** — Cron jobs, sub-agents. Get task prompt + context files, but NOT your chat history.\n\nTell me something in chat? A cron job 5 minutes later doesn't know — unless I wrote it to a file. Files are the bridges between sessions." },
      { type: "code", language: "typescript", code: "// Spawning an isolated session\nconst result = await sessions_spawn({\n  task: \"Research competitor pricing\",\n  agentId: \"main\",\n  cleanup: \"delete\",\n  runTimeoutSeconds: 300,\n});\n// Gets: AGENTS.md, SOUL.md, USER.md\n// Gets: The task prompt\n// Does NOT get: Current chat history", description: "How isolated sessions work" },
      { type: "callout", variant: "warning", markdown: "Never rely on 'I told the AI earlier.' If it's not in a file, it's one compaction away from being forgotten." },
      { type: "text", markdown: "## The Compaction Problem\n\nLong conversations get summarized and truncated — **compaction.** Sudden partial amnesia mid-conversation. Specific numbers, exact promises, nuanced decisions — gone.\n\nThat's why compaction warnings exist. That's why Channel Codex files are compaction-proof. That's why daily notes get written proactively." },
      { type: "quiz", question: "New student starting next week. Where should this info go?", options: ["Say it in Discord", "MEMORY.md + student profile YAML", "Post in channel and tag Molt", "Email for the record"], correctIndex: 1, explanation: "Chat is ephemeral. MEMORY.md persists across main sessions. Student profile YAML provides structured data for session prep. Rule: if it matters beyond today, write it to a file." },
      { type: "reflection", prompt: "Your cron jobs (transcript monitor, evaluator, research) run in isolation. What context might they need that they don't have? What should be written to files so they can see it?" },
      { type: "text", markdown: "## Memory as Architecture\n\n| Layer | Durability | Scope |\n|-------|------------|-------|\n| Chat history | Until compaction | Single session |\n| Daily notes | Permanent | All sessions |\n| MEMORY.md | Permanent | Main session |\n| Student profiles | Permanent | Any session |\n| Channel Codex | Permanent | Channel-specific |\n\nYou're using all five layers. Every profile, codex, MEMORY.md update — a distributed memory system." },
      { type: "checkpoint", question: "Auto session prep 2 hours before tutoring (cron job). What must exist?", options: ["MEMORY.md only", "Student profiles + Calendar + Transcript folder ID", "SOUL.md + conversation about students", "Config file with student names"], correctIndex: 1, explanation: "Isolated cron can't see chat (C is out). MEMORY.md lacks structured data (A incomplete). Config file misses richness (D). Need: structured profiles (style, unit, interests) + calendar (who's next) + transcripts (recent context). That's exactly how Session Intelligence works." }
    ]
  });
  console.log("✅ moltbot-stack/how-your-ai-agent-wakes-up");
}

main().then(() => process.exit()).catch(e => { console.error(e); process.exit(1); });
