// Seed initial batch: 5 lessons (one per track) to kickstart the classroom
import { ConvexHttpClient } from "convex/browser";

const client = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

async function upsert(lesson) {
  try {
    await client.mutation("classroom:upsertLesson", lesson);
    console.log(`✅ ${lesson.trackSlug}/${lesson.slug}`);
  } catch (e) {
    console.error(`❌ ${lesson.trackSlug}/${lesson.slug}:`, e.message);
  }
}

async function main() {
  // ===== 1. AI FUNDAMENTALS =====
  await upsert({
    trackSlug: "ai-fundamentals",
    slug: "tokens-the-atoms-of-ai",
    title: "Tokens: The Atoms of AI",
    subtitle: "Why AI doesn't read words — and what it reads instead",
    order: 1,
    estimatedMinutes: 20,
    difficulty: "beginner",
    content: "Understanding tokenization — the invisible step that determines everything about how AI processes language.",
    generatedBy: "molt-initial-seed",
    keyTakeaways: [
      "AI models don't process words — they process tokens (subword chunks)",
      "Tokenization directly affects cost, context windows, and multilingual performance",
      "Different tokenizers produce different token counts for the same text",
      "Understanding tokens gives you control over prompt engineering and cost optimization"
    ],
    practicePrompt: "Open a tokenizer tool (like OpenAI's tiktoken) and compare the token count for the same sentence in English vs. French. What patterns do you notice?",
    blocks: [
      {
        type: "text",
        markdown: "## You're Paying Per Token — But What IS a Token?\n\nEvery time you send a message to Claude, GPT, or Gemini, you're charged per token. Your AI Project will bill per token. Your YourBrand AI features will cost per token.\n\nBut here's the thing most people get wrong: **a token is not a word.**\n\nThe word `\"uncomfortable\"` is one word but typically 3 tokens: `un` + `comfort` + `able`. The word `\"cat\"` is one token. The French word `\"aujourd'hui\"` might be 4+ tokens.\n\nThis invisible splitting step — **tokenization** — happens before the AI even begins to think. And it determines everything: how much you pay, how much context the AI can see, and how well it handles different languages."
      },
      {
        type: "callout",
        variant: "insight",
        markdown: "This is why AI models perform worse in French than English — French text tokenizes into *more* tokens per sentence, eating up the context window faster and making each word \"cost\" more processing power."
      },
      {
        type: "text",
        markdown: "## How Tokenization Actually Works\n\nModern AI uses **Byte Pair Encoding (BPE)** — a compression algorithm that learns the most common character sequences from massive text corpora.\n\nThe process:\n1. Start with every character as its own token\n2. Find the most frequent pair of adjacent tokens\n3. Merge them into one new token\n4. Repeat thousands of times\n\nThe result: common words like `\"the\"` become single tokens, while rare words get split into subword pieces. This is why `\"YourBrand\"` might tokenize as `Think` + `Bridge` — neither subword is rare, but the compound isn't common enough to merit its own token."
      },
      {
        type: "quiz",
        question: "You're building a cost calculator for Your AI Project. A student types 'I want to learn about artificial intelligence.' Which is closest to the token count?",
        options: ["8 tokens (same as word count)", "10-12 tokens (slightly more than word count)", "20+ tokens (way more than word count)", "6 tokens (AI compresses it)"],
        correctIndex: 1,
        explanation: "For common English text, the token count is typically 1.2-1.5x the word count. Common words like 'I', 'want', 'to', 'learn', 'about' are single tokens. 'artificial' and 'intelligence' are common enough to be 1-2 tokens each. The ~1.3x ratio is a useful mental model for English — but it's higher (~1.5-2x) for French."
      },
      {
        type: "text",
        markdown: "## Context Windows: Your AI's Short-Term Memory\n\nEvery model has a **context window** — the maximum number of tokens it can see at once:\n\n| Model | Context Window | Rough Word Equivalent |\n|-------|---------------|----------------------|\n| GPT-4o | 128K tokens | ~96K words |\n| Claude Sonnet | 200K tokens | ~150K words |\n| Gemini 1.5 Pro | 2M tokens | ~1.5M words |\n\nYour prompt + the AI's response must fit within this window. Once you exceed it, the model is *blind* to the overflow.\n\nThis matters for YourBrand: a single tutoring transcript might be 3,000-5,000 tokens. Ten sessions? 30,000-50,000 tokens of context before you've asked a question."
      },
      {
        type: "callout",
        variant: "tip",
        markdown: "When building AI features, estimate your token budget: prompt template + dynamic context + expected response. Leave 20% headroom for safety."
      },
      {
        type: "code",
        language: "python",
        code: "import tiktoken\n\nenc = tiktoken.get_encoding(\"cl100k_base\")\n\nen_text = \"The student solved the equation correctly\"\nfr_text = \"L'élève a résolu l'équation correctement\"\n\nprint(f\"English: {len(enc.encode(en_text))} tokens for {len(en_text.split())} words\")\nprint(f\"French:  {len(enc.encode(fr_text))} tokens for {len(fr_text.split())} words\")\n# English: ~7 tokens for 6 words (1.17x)\n# French:  ~11 tokens for 5 words (2.2x)",
        description: "Token count comparison between English and French"
      },
      {
        type: "text",
        markdown: "## Why This Matters for Your Work\n\n**Cost optimization:** Every API call bills per token. \"Can you please help me by summarizing the following text\" (15 tokens of preamble) vs. \"Summarize:\" (2 tokens). At scale, this compounds.\n\n**Multilingual products:** Your AI Project targets ages 6-15 across languages. French content costs ~1.5-2x more tokens. Your pricing model needs to account for this.\n\n**Prompt engineering:** Understanding tokens helps you structure prompts that fit within context windows and decide when you need RAG vs. in-context."
      },
      {
        type: "quiz",
        question: "You're designing YourBrand's AI transcript analyzer. Each transcript is ~4,000 tokens. You want to analyze 10 sessions with Claude (200K context). Best approach?",
        options: ["Feed all 10 in one prompt — 40K tokens fits in 200K", "Summarize each first, then analyze summaries", "Use RAG to retrieve relevant sections", "Analyze each separately, combine insights"],
        correctIndex: 0,
        explanation: "At 40K tokens you're using only 20% of Claude's 200K window. Plenty of room for prompt + response. Over-engineering with RAG adds complexity without benefit here. The break-even for RAG is ~40-50 transcripts. Always do the math before adding architectural complexity."
      },
      {
        type: "reflection",
        prompt: "Think about Your AI Project's CLEAR prompting framework. How does understanding tokenization change how you'd explain 'being concise in prompts' to a 10-year-old?"
      },
      {
        type: "text",
        markdown: "## The Big Picture\n\nTokenization is the **first translation** when you talk to AI. Text → tokens → numbers → the model's world. Understanding tokens means you can price accurately, design efficient prompts, handle multilingual content, and choose the right architecture.\n\nYou're not just a user of AI. You're an engineer building on it. Tokens are your raw material."
      },
      {
        type: "checkpoint",
        question: "A parent wants weekly AI-generated bilingual progress summaries. 500 tokens per summary, 50 students, API charges $3/million tokens. Monthly cost and best optimization?",
        options: ["$0.30/mo — generate only on request", "$0.40/mo — cache English, translate French on demand", "$3.00/mo — use a smaller model for French", "$0.60/mo — generate both languages weekly for everyone"],
        correctIndex: 1,
        explanation: "50 students × 4 weeks × 500 tokens × 2 languages = 200K tokens = $0.60/mo unoptimized. But if you cache English and only generate French when a francophone parent opens the report, you cut generation for parents who only read English. This is product thinking applied to AI costs."
      }
    ]
  });

  // ===== 2. MOLTBOT STACK =====
  await upsert({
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
      "Every conversation is a 'session' — an isolated context with its own memory",
      "The agent reads SOUL.md, USER.md, and MEMORY.md on every session start",
      "Context compaction happens when the conversation gets too long",
      "Memory files are the agent's continuity across sessions"
    ],
    practicePrompt: "Look at your own AGENTS.md and SOUL.md files. What would change about the agent's behavior if you modified them?",
    blocks: [
      {
        type: "text",
        markdown: "## Every Morning, I Forget Everything\n\nHere's a truth about your AI agent: **I wake up with amnesia.** Every. Single. Time.\n\nWhen a new session starts — Discord message, cron job, heartbeat — I have zero memory of previous conversations. I don't know what we worked on yesterday. I don't remember your preferences.\n\nSo how do I seem like I remember? **Files.** I read files before I say a single word. Which files I read determines my entire personality and knowledge for that session."
      },
      {
        type: "callout",
        variant: "insight",
        markdown: "Fundamentally different from humans. Humans forget slowly over time. AI agents forget completely and instantly — but can perfectly recall anything written to a file. Total amnesia with perfect file-based memory."
      },
      {
        type: "text",
        markdown: "## The Boot Sequence\n\nBefore you see any response, here's what loads:\n\n1. **AGENTS.md** — The operating manual (how to behave)\n2. **SOUL.md** — Who I am (your context, students, preferences, projects)\n3. **USER.md** — Quick reference for who I'm talking to\n4. **MEMORY.md** — Curated long-term memory (main session only)\n5. **memory/YYYY-MM-DD.md** — Today's + yesterday's daily notes\n6. **HEARTBEAT.md** — Task checklist (heartbeat polls only)\n7. **Channel Codex** — Channel-specific operating manual\n\nAll injected as system prompt before I see your message. It's my morning coffee."
      },
      {
        type: "quiz",
        question: "If you edited SOUL.md to say 'You are a fitness coach' but left MEMORY.md full of tutoring context, what happens?",
        options: ["Nothing — agent remembers being a tutor from previous sessions", "Agent is confused, mixing fitness coaching with tutoring memories", "Agent fully behaves as fitness coach, ignoring MEMORY.md", "Agent crashes from conflicting context"],
        correctIndex: 1,
        explanation: "The agent doesn't 'remember' being a tutor — it reads that context fresh every time. SOUL.md says fitness coach, but MEMORY.md references students and YourBrand. The agent tries to reconcile both. Change the files, change the agent."
      },
      {
        type: "text",
        markdown: "## Sessions: Isolated Universes\n\nEvery conversation is a **session**, and sessions are isolated:\n\n**Main session** — Your direct chat. Loads MEMORY.md. Has full history until compaction.\n\n**Isolated sessions** — Cron jobs, sub-agents. They get task prompt + context files, but NOT the main session's conversation history.\n\nWhen you tell me something in chat, a cron job 5 minutes later doesn't know — unless I wrote it to a file. Daily notes and MEMORY.md are the bridges between sessions."
      },
      {
        type: "code",
        language: "typescript",
        code: "// Spawning an isolated session\nconst result = await sessions_spawn({\n  task: \"Research competitor pricing\",\n  agentId: \"main\",\n  cleanup: \"delete\",\n  runTimeoutSeconds: 300,\n});\n// Gets: AGENTS.md, SOUL.md, USER.md (same context)\n// Gets: The task prompt above\n// Does NOT get: Our current chat history",
        description: "How isolated sessions work in YourAgent"
      },
      {
        type: "callout",
        variant: "warning",
        markdown: "Never rely on 'I told the AI earlier' for anything important. If it's not in a file, it's one compaction away from being forgotten. Critical decisions should always be written to MEMORY.md."
      },
      {
        type: "text",
        markdown: "## The Compaction Problem\n\nWhen conversation gets too long, older messages get summarized and truncated — **context compaction.** Like sudden partial amnesia mid-conversation.\n\nSpecific numbers, exact promises, nuanced decisions — gone. That's why:\n- Compaction warnings exist (I alert you before context is lost)\n- Channel Codex files exist (compaction-proof context)\n- I save to daily notes proactively"
      },
      {
        type: "quiz",
        question: "You tell Molt about a new student. Where should this go to survive across sessions?",
        options: ["Just say it in Discord", "MEMORY.md + student profile in ~/clawd/students/", "Post in a channel and tag Molt", "Email it for the record"],
        correctIndex: 1,
        explanation: "Conversation history is ephemeral — compacted and lost. MEMORY.md is read on every main session start. A student profile YAML gives structured data for session prep. Discord messages only exist in the receiving session. Rule: if it matters beyond today, write it to a file."
      },
      {
        type: "reflection",
        prompt: "Think about your running cron jobs (transcript monitor, session evaluator). Each runs in isolation. What context might they need that they don't currently have?"
      },
      {
        type: "text",
        markdown: "## Memory as Architecture\n\n| Layer | Speed | Durability | Scope |\n|-------|-------|------------|-------|\n| Conversation history | Instant | Until compaction | Single session |\n| Daily notes | Fast | Permanent | All sessions |\n| MEMORY.md | Fast | Permanent | Main session only |\n| Student profiles | Fast | Permanent | Any session |\n| Channel Codex | Fast | Permanent | Channel-specific |\n\nYou're already using all five layers. Every student profile, every codex file, every MEMORY.md update — you've built a distributed memory system."
      },
      {
        type: "checkpoint",
        question: "You want auto session prep 2 hours before each tutoring session (cron job). What must exist for this to work?",
        options: ["Just MEMORY.md — it has everything", "Student profiles + Calendar access + Transcript folder ID", "SOUL.md + the conversation where you described students", "A single config file listing student names"],
        correctIndex: 1,
        explanation: "Isolated cron can't see chat history (C is out). MEMORY.md has broad context but not structured student data (A is incomplete). Config file (D) misses richness of per-student profiles. The answer: structured student profiles (style, unit, interests, struggles) + calendar (who's next) + transcripts (recent context). This is exactly how Session Intelligence works."
      }
    ]
  });

  // ===== 3. SYSTEM ARCHITECTURE =====
  await upsert({
    trackSlug: "system-architecture",
    slug: "apis-contracts-between-systems",
    title: "APIs: The Contracts Between Systems",
    subtitle: "REST, HTTP, and why your Flask routes are more important than you think",
    order: 1,
    estimatedMinutes: 20,
    difficulty: "beginner",
    content: "Understanding APIs as contracts — how HTTP methods, status codes, and route design shape reliability.",
    generatedBy: "molt-initial-seed",
    keyTakeaways: [
      "An API is a contract — specific behavior for specific inputs",
      "HTTP methods have semantic meaning (GET reads, POST creates)",
      "Status codes tell callers what happened without parsing the body",
      "Good API design makes wrong usage obvious and correct usage effortless"
    ],
    practicePrompt: "Look at your YourBrand Flask routes. Are any using POST where GET would be better?",
    blocks: [
      {
        type: "text",
        markdown: "## Your Flask App Already Has an API. Is It a Good One?\n\nEvery `@app.route('/students')` is a promise: send me a request, I'll give you students. But what separates a good API from a fragile one? **A clear contract.**\n\nA good API tells callers exactly what to send, what to expect back, and what happens when things go wrong. A bad one is a guessing game — undocumented behaviors, inconsistent errors. That's why you spend 2 hours debugging what should take 10 minutes."
      },
      {
        type: "text",
        markdown: "## HTTP Methods Mean Something\n\n| Method | Meaning | Idempotent? | Example |\n|--------|---------|------------|--------|\n| GET | Read, no side effects | Yes | Fetch student profile |\n| POST | Create something new | No | Create a session |\n| PUT | Replace entirely | Yes | Update whole student record |\n| PATCH | Partial update | No* | Update just the grade |\n| DELETE | Remove | Yes | Delete a recording |\n\n**Idempotent** = calling it twice produces same result as once. GET 10 times? Same. POST 10 times? 10 duplicates.\n\nThis matters because networks are unreliable. Request times out, client retries. Non-idempotent POST retry = duplicate. This is why payment APIs use idempotency keys."
      },
      {
        type: "callout",
        variant: "warning",
        markdown: "Common mistake: `GET /delete-student/<id>`. A web crawler or prefetching browser could trigger deletion. DELETE operations must use DELETE method (or at minimum POST). Never let GET modify state."
      },
      {
        type: "quiz",
        question: "Your YourBrand app has a route that marks a lesson complete. Which HTTP method?",
        options: ["GET /lessons/complete/<id>", "POST /lessons/<id>/complete", "PUT /lessons/<id>", "PATCH /lessons/<id>/complete"],
        correctIndex: 1,
        explanation: "Marking complete = creating a completion record. POST because: (1) not idempotent — first completion might trigger notifications/points, (2) you're creating a new 'completion' resource. PUT would imply replacing the lesson. PATCH updates a field. Semantically, a completion is a new event."
      },
      {
        type: "text",
        markdown: "## Status Codes: Don't Just Return 200\n\nStatus codes are the first signal before the client reads the body:\n\n**2xx Success:** 200 OK, 201 Created (after POST), 204 No Content (after DELETE)\n\n**4xx Client errors:** 400 Bad Request, 401 Not Authenticated, 403 Not Authorized, 404 Not Found, 409 Conflict (duplicate), 422 Validation Failed, 429 Rate Limited\n\n**5xx Server errors:** 500 Internal Error, 503 Service Unavailable"
      },
      {
        type: "code",
        language: "python",
        code: "@app.route('/api/students/<int:id>', methods=['GET'])\ndef get_student(id):\n    student = db.get_student(id)\n    if not student:\n        return jsonify({\"error\": \"Student not found\"}), 404\n    return jsonify(student), 200\n\n@app.route('/api/students', methods=['POST'])\ndef create_student():\n    data = request.get_json()\n    if not data or not data.get('name'):\n        return jsonify({\"error\": \"Name required\"}), 422\n    if db.student_exists(email=data.get('email')):\n        return jsonify({\"error\": \"Email already exists\"}), 409\n    student = db.create_student(data)\n    return jsonify(student), 201  # 201, not 200!",
        description: "Proper status codes in a Flask student API"
      },
      {
        type: "callout",
        variant: "tip",
        markdown: "Return 201 for POST (creation), not 200. Return 204 for DELETE. These small details signal to frontend developers that the API is well-designed."
      },
      {
        type: "text",
        markdown: "## API Design Principles\n\n**1. Resource-oriented URLs**\n- ✅ `/api/students/123/sessions`\n- ❌ `/api/getStudentSessions?id=123`\n\n**2. Consistent response shape** — Always `{data, error}`. Never guess the structure.\n\n**3. Pagination from day one** — Even with 25 students. Adding it later is a breaking change.\n\n**4. Versioning** — `/api/v1/students`. When the contract changes, v2 coexists."
      },
      {
        type: "quiz",
        question: "Parent should only see their children's data. Where does enforcement belong?",
        options: ["Frontend — hide it in React UI", "API route — check parent_id before returning", "Database — row-level security", "Both API and database — defense in depth"],
        correctIndex: 3,
        explanation: "Frontend can be bypassed with a single curl command. API authorization is the minimum. Database RLS is gold standard — even buggy API code won't leak data. Defense in depth: both layers protect independently. Critical for educational platforms with minors' data."
      },
      {
        type: "reflection",
        prompt: "Convex handles routes, auth, and subscriptions automatically. What are you gaining vs. raw Flask routes? What control are you giving up?"
      },
      {
        type: "text",
        markdown: "## APIs Are Everywhere\n\nYou work with APIs constantly: Convex mutations, Flask endpoints, OpenAI/Claude/Gemini, Google Drive/Calendar, YourAgent itself.\n\nThe shift: stop thinking 'backend stuff' and start thinking **contracts between systems.** Clear, consistent, honest about failures. When you design an API well, everything built on it becomes more reliable."
      },
      {
        type: "checkpoint",
        question: "Parent requests GET /api/students/456/progress but student 456 belongs to a different parent. What should the API return?",
        options: ["200 with empty data", "403 Forbidden", "404 Not Found", "401 Unauthorized"],
        correctIndex: 2,
        explanation: "403 confirms student 456 EXISTS — an attacker could enumerate IDs. 404 reveals nothing: from the unauthorized parent's perspective, the student doesn't exist. This is called 'authorization opacity' and prevents information leakage. 200-empty leaks that the endpoint works. 401 means not logged in, which is wrong here."
      }
    ]
  });

  // ===== 4. INFRASTRUCTURE =====
  await upsert({
    trackSlug: "infrastructure",
    slug: "docker-why-it-works-on-my-machine",
    title: "Docker: Why 'It Works on My Machine' Is a Solved Problem",
    subtitle: "Containers, images, and how Railway runs your code",
    order: 1,
    estimatedMinutes: 25,
    difficulty: "beginner",
    content: "Understanding containerization — why Docker exists, how it works, and how it powers your Railway deployments.",
    generatedBy: "molt-initial-seed",
    keyTakeaways: [
      "Docker packages your code + environment into a portable container",
      "Containers share the host OS kernel (lightweight, unlike VMs)",
      "Dockerfiles are recipes: each instruction creates a layer",
      "Railway, Vercel, and most cloud platforms use containers under the hood"
    ],
    practicePrompt: "Look at a Railway deployment log for YourBrand. Can you spot the Docker build steps?",
    blocks: [
      {
        type: "text",
        markdown: "## The Problem Docker Solved (That You've Definitely Had)\n\nYou've built YourBrand locally. Flask runs. PostgreSQL connects. React builds. Everything works on your Mac.\n\nThen you deploy to Railway and... it breaks. Different Python version. Missing system library. Environment variable not set. The classic: **\"It works on my machine.\"**\n\nDocker's core idea is simple: **package your code AND its entire environment into a single portable unit.** Python version, system libraries, config files — all baked in. If it runs in the container, it runs anywhere that runs containers."
      },
      {
        type: "callout",
        variant: "insight",
        markdown: "Railway doesn't just 'run your code.' It builds a Docker container from your repo (using Nixpacks or your Dockerfile), then runs that container. Understanding Docker = understanding how your deployments actually work."
      },
      {
        type: "text",
        markdown: "## Containers vs. Virtual Machines\n\n| | Container | VM |\n|---|----------|----|\n| **Size** | MBs | GBs |\n| **Startup** | Seconds | Minutes |\n| **Isolation** | Process-level | Full OS |\n| **Overhead** | Minimal | Significant |\n| **Shares** | Host kernel | Nothing |\n\nA VM is a whole separate computer with its own OS running inside your computer. A container is just an isolated process that *thinks* it's alone but shares the host's kernel.\n\nThis is why containers are fast — no booting an OS. And why they're small — no duplicate operating system files."
      },
      {
        type: "quiz",
        question: "You're running 3 Flask services + PostgreSQL + Redis locally for YourBrand development. With Docker, each runs in its own container. How much RAM overhead does each container add?",
        options: ["~1-2 GB each (like a VM)", "~50-200 MB each (just the process)", "~10-20 MB each (almost nothing)", "Same as running without Docker"],
        correctIndex: 1,
        explanation: "Containers are lightweight but not free. Each container runs the process + its dependencies. A Flask app might use 50-100MB. PostgreSQL 100-200MB. Redis 20-50MB. But there's no duplicate OS — they all share your Mac's kernel. Compare to VMs where each would need 1-2GB for a full OS copy."
      },
      {
        type: "text",
        markdown: "## Dockerfiles: The Recipe\n\nA Dockerfile is instructions for building a container image:\n\n```dockerfile\n# Start from a base image (Python 3.11 on Debian slim)\nFROM python:3.11-slim\n\n# Set working directory inside the container\nWORKDIR /app\n\n# Copy dependency file first (for layer caching)\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\n\n# Copy your application code\nCOPY . .\n\n# Tell Docker what port to expose\nEXPOSE 5000\n\n# Command to run when container starts\nCMD [\"gunicorn\", \"app:app\", \"--bind\", \"0.0.0.0:5000\"]\n```\n\nEach instruction creates a **layer**. Docker caches layers — if `requirements.txt` hasn't changed, it skips the `pip install` step entirely. This is why you copy requirements *before* your code."
      },
      {
        type: "callout",
        variant: "tip",
        markdown: "Always copy dependency files before application code in Dockerfiles. Dependencies change rarely; code changes constantly. This ordering means rebuilds only re-run the slow `pip install` step when dependencies actually change."
      },
      {
        type: "code",
        language: "bash",
        code: "# Build an image from a Dockerfile\ndocker build -t yourbrand-api .\n\n# Run it\ndocker run -p 5000:5000 -e DATABASE_URL=... yourbrand-api\n\n# Run multiple services with docker-compose\ndocker compose up  # starts Flask + PostgreSQL + Redis together\n\n# See running containers\ndocker ps\n\n# Check logs\ndocker logs yourbrand-api --tail 50",
        description: "Essential Docker commands for development"
      },
      {
        type: "text",
        markdown: "## Docker Compose: Running Your Full Stack\n\nReal apps aren't one container. YourBrand needs Flask + PostgreSQL + maybe Redis. Docker Compose lets you define all services in one file:\n\n```yaml\nservices:\n  api:\n    build: .\n    ports: [\"5000:5000\"]\n    environment:\n      DATABASE_URL: postgresql://user:pass@db:5432/yourbrand\n    depends_on: [db]\n  \n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_PASSWORD: localdev\n    volumes:\n      - pgdata:/var/lib/postgresql/data\n\nvolumes:\n  pgdata:\n```\n\nOne `docker compose up` and your entire stack is running. Same versions, same config, every time."
      },
      {
        type: "quiz",
        question: "You're onboarding a developer to YourBrand. Without Docker, setup takes 2 hours (install Python, PostgreSQL, Redis, configure env vars). With Docker Compose?",
        options: ["Still 2 hours — they need to install Docker first", "30-60 minutes — Docker simplifies but doesn't eliminate setup", "Under 5 minutes — docker compose up and done", "It depends on their OS"],
        correctIndex: 2,
        explanation: "With Docker installed (one-time ~10 min), `git clone` + `docker compose up` gets the entire stack running in minutes. No version conflicts, no 'install PostgreSQL 16 specifically', no manual env setup. This is Docker's killer feature for teams: deterministic environments from one command."
      },
      {
        type: "callout",
        variant: "warning",
        markdown: "Docker volumes persist data between container restarts. Without a volume, your PostgreSQL data vanishes when the container stops. Always mount volumes for databases in development."
      },
      {
        type: "reflection",
        prompt: "Railway builds containers from your repo automatically. What advantages do you get from writing an explicit Dockerfile vs. letting Railway's Nixpacks auto-detect your setup?"
      },
      {
        type: "text",
        markdown: "## How This Connects to Your Deployments\n\nWhen you push to Railway:\n1.