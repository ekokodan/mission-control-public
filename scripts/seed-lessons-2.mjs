import { ConvexHttpClient } from "convex/browser";

const client = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

async function createLesson(lesson) {
  try {
    const id = await client.mutation("classroom:createLesson", lesson);
    console.log(`  ✓ ${lesson.title}`);
    return id;
  } catch (e) {
    console.error(`  ✗ ${lesson.title}: ${e.message}`);
  }
}

// ─── TRACK 3: System Architecture 101 ───
const track3Lessons = [
  {
    trackSlug: "system-architecture",
    slug: "apis-rest-graphql",
    title: "APIs: REST, GraphQL & Beyond",
    subtitle: "How applications talk to each other",
    order: 1,
    estimatedMinutes: 14,
    difficulty: "beginner",
    content: `Every modern application is built on APIs — Application Programming Interfaces. They're the contracts between systems.

WHAT'S AN API?

An API defines how one piece of software requests something from another. When your React frontend fetches student data, it calls an API. When YourAgent sends a Discord message, it calls Discord's API.

Think of it like a restaurant:
• You (client) read the menu (API documentation)
• You place an order (API request)
• The kitchen (server) prepares your food (processes the request)
• The waiter brings your plate (API response)

You don't need to know HOW the kitchen works. You just need to know the menu.

REST: THE STANDARD

REST (Representational State Transfer) is the most common API style. It uses HTTP methods:

• GET /students — Fetch all students
• GET /students/123 — Fetch student 123
• POST /students — Create a new student
• PUT /students/123 — Update student 123
• DELETE /students/123 — Remove student 123

REST APIs are:
• Stateless: Each request contains everything needed (no session memory)
• Resource-based: URLs represent things (nouns), methods represent actions (verbs)
• Cacheable: GET responses can be cached for performance

GRAPHQL: THE FLEXIBLE ALTERNATIVE

GraphQL (created by Facebook) lets the client specify exactly what data it wants:

Instead of:
  GET /students/123 → returns EVERYTHING about the student
  GET /students/123/grades → separate call for grades

GraphQL:
  query { student(id: 123) { name, grade, currentUnit } }

You get exactly what you asked for. No over-fetching, no under-fetching.

Trade-offs:
• REST: Simpler, more cacheable, better for public APIs
• GraphQL: More flexible, fewer requests, better for complex frontends

WEBHOOKS: PUSH VS PULL

Regular APIs are "pull" — you ask for data when you want it. Webhooks are "push" — the server tells YOU when something happens.

Example: Stripe sends a webhook to your server when a payment succeeds. You don't poll Stripe every second asking "any payments yet?"

Your YourAgent uses webhooks — Discord pushes messages to the gateway rather than the gateway polling Discord.

AUTHENTICATION

APIs need to know who's calling:
• API Keys: Simple strings (like a password). Used by Brave Search, OpenAI, etc.
• OAuth 2.0: Token-based, allows scoped access. Used by Google, Discord, GitHub.
• JWT (JSON Web Tokens): Self-contained tokens with user info encoded inside.

Never put API keys in frontend code. They go in environment variables on the server.`,
    codeExamples: [
      {
        language: "python",
        code: `# REST API example with Flask (your stack)
from flask import Flask, jsonify, request

app = Flask(__name__)

students = {}  # In-memory store (use PostgreSQL in real app)

@app.route("/api/students", methods=["GET"])
def list_students():
    return jsonify(list(students.values()))

@app.route("/api/students/<student_id>", methods=["GET"])
def get_student(student_id):
    student = students.get(student_id)
    if not student:
        return jsonify({"error": "Not found"}), 404
    return jsonify(student)

@app.route("/api/students", methods=["POST"])
def create_student():
    data = request.json
    student_id = str(len(students) + 1)
    students[student_id] = {**data, "id": student_id}
    return jsonify(students[student_id]), 201`,
        description: "A basic REST API in Flask — your backend stack",
      },
    ],
    keyTakeaways: [
      "APIs are contracts between systems — request format in, response format out",
      "REST uses HTTP methods (GET/POST/PUT/DELETE) on resource URLs",
      "GraphQL lets clients request exactly the fields they need",
      "Webhooks push data to you instead of you polling for it",
      "Never expose API keys in frontend code",
    ],
    practicePrompt: "Open your terminal and run: curl https://api.github.com/users/octocat — this is a REST API call. Look at the JSON response. What HTTP method did curl use by default?",
    generatedBy: "manual",
  },
  {
    trackSlug: "system-architecture",
    slug: "databases-sql-nosql",
    title: "Databases: SQL vs NoSQL",
    subtitle: "PostgreSQL, MongoDB, Redis, and when to use each",
    order: 2,
    estimatedMinutes: 16,
    difficulty: "beginner",
    content: `Every application needs to store data somewhere. The database you choose shapes your entire architecture.

SQL DATABASES (RELATIONAL)

SQL databases store data in tables with predefined schemas — rows and columns, like a spreadsheet.

PostgreSQL (your stack), MySQL, SQLite are all SQL databases.

Key concepts:
• Tables: Students, Sessions, Grades — each is a table
• Rows: Each student is a row
• Columns: name, email, grade — defined in advance
• Schema: The structure is fixed. Every student row has the same columns.
• Relations: Tables link to each other (a Grade belongs to a Student)

SQL databases guarantee ACID properties:
• Atomicity: Transactions are all-or-nothing
• Consistency: Data always follows the rules
• Isolation: Concurrent transactions don't interfere
• Durability: Once committed, data survives crashes

This matters when you're handling money, grades, or anything where "partial updates" would be catastrophic.

NOSQL DATABASES (DOCUMENT / KEY-VALUE)

NoSQL databases trade rigid structure for flexibility.

Document stores (MongoDB, Convex):
• Data stored as JSON-like documents
• Schema is flexible — each document can have different fields
• Great for: rapidly changing data models, nested data, prototyping

Key-value stores (Redis, DynamoDB):
• Simple: store a value, retrieve by key
• Blazing fast (in-memory)
• Great for: caching, sessions, rate limiting, leaderboards

Graph databases (Neo4j):
• Data stored as nodes and relationships
• Great for: social networks, recommendation engines

CONVEX: YOUR REAL-TIME DATABASE

Your Mission Control app uses Convex — a reactive document database:
• Define schema in TypeScript
• Write queries and mutations as functions
• UI automatically updates when data changes (reactive)
• No REST API needed — Convex handles the transport

It's similar to Firebase but with a better developer experience and strong typing.

WHEN TO USE WHAT

• PostgreSQL: Structured data, complex queries, financial data, reporting
• Convex/Firebase: Real-time apps, rapid prototyping, reactive UIs
• MongoDB: Flexible schemas, content management, logging
• Redis: Caching, session storage, rate limiting, real-time leaderboards
• SQLite: Local storage, mobile apps, embedded systems

Your YourBrand platform uses PostgreSQL (structured student data + grades). Mission Control uses Convex (real-time dashboard). Both are correct choices for their use cases.`,
    codeExamples: [
      {
        language: "sql",
        code: `-- PostgreSQL: Your YourBrand stack
CREATE TABLE students (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  grade INT,
  region TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE sessions (
  id SERIAL PRIMARY KEY,
  student_id INT REFERENCES students(id),
  subject TEXT NOT NULL,
  date DATE NOT NULL,
  duration_min INT,
  notes TEXT
);

-- "Give me all students in California with their session count"
SELECT s.name, s.region, COUNT(sess.id) as session_count
FROM students s
LEFT JOIN sessions sess ON s.id = sess.student_id
WHERE s.region = 'California'
GROUP BY s.id
ORDER BY session_count DESC;`,
        description: "SQL gives you powerful querying with JOINs and aggregations",
      },
    ],
    keyTakeaways: [
      "SQL (PostgreSQL) = structured data, ACID guarantees, complex queries",
      "NoSQL (MongoDB, Convex) = flexible schemas, rapid prototyping, nested data",
      "Key-value (Redis) = ultra-fast caching and simple lookups",
      "Convex = reactive document DB with real-time UI updates (your dashboard)",
      "Choose based on your data model and query patterns, not hype",
    ],
    practicePrompt: "Look at your Convex schema (convex/schema.ts). Identify three tables. For each, ask: 'Would this be better as SQL or NoSQL?' and justify your answer.",
    generatedBy: "manual",
  },
  {
    trackSlug: "system-architecture",
    slug: "caching-queues-pubsub",
    title: "Caching, Queues & Pub/Sub",
    subtitle: "Making systems fast, reliable, and decoupled",
    order: 3,
    estimatedMinutes: 14,
    difficulty: "intermediate",
    content: `Three architectural patterns that separate toy projects from production systems.

CACHING: SPEED THROUGH MEMORY

Caching stores frequently accessed data in a faster location.

Without cache:
  User request → Server → Database query (50ms) → Response
  1000 users = 1000 database queries

With cache:
  User request → Server → Check Redis cache (1ms) → Cache hit? Return instantly
  Cache miss? → Database query → Store in cache → Response
  1000 users = maybe 50 database queries + 950 cache hits

Cache strategies:
• Cache-aside: App checks cache first, falls back to DB
• Write-through: Every write goes to cache AND DB simultaneously
• TTL (Time To Live): Cache expires after N seconds/minutes

What to cache:
• API responses that don't change often
• Database queries that are expensive
• Session data
• Computed values (like student progress percentages)

QUEUES: RELIABILITY THROUGH DEFERRAL

A queue lets you defer work to be processed later.

Without queue:
  User uploads transcript → Server processes it (30 sec) → User waits 30 seconds

With queue:
  User uploads transcript → Server adds job to queue → "Processing!" (instant)
  Background worker picks up job → Processes transcript → Notifies when done

Benefits:
• Users don't wait for slow operations
• If processing fails, the job stays in the queue (retry)
• You can scale workers independently from the web server

Real example: Your teaching growth cron job generates lessons. If it wrote directly to the database during a user request, the user would wait forever. Instead, it runs in the background (like a queue).

PUB/SUB: DECOUPLING THROUGH EVENTS

Pub/Sub (Publish/Subscribe) lets systems communicate without knowing about each other.

Publisher: "A student completed a lesson" (broadcasts event)
Subscribers:
  → Progress tracker updates the percentage
  → Achievement system checks for badges
  → Analytics logs the completion
  → Parent notification sends an email

The publisher doesn't know or care who's listening. New subscribers can be added without changing the publisher.

Convex's reactive queries are a form of pub/sub — when data changes, all subscribed components automatically re-render.

PUTTING IT TOGETHER

A production request might flow through all three:
1. User requests their dashboard
2. Server checks cache for pre-computed data
3. Cache miss → queries database
4. Results cached for next time
5. User updates something → mutation goes to queue
6. Queue processes the update → publishes event
7. Event triggers cache invalidation + UI update`,
    keyTakeaways: [
      "Caching = store frequent data in fast memory (Redis). Huge performance gains.",
      "Queues = defer slow work to background workers. Users don't wait.",
      "Pub/Sub = broadcast events without coupling systems together.",
      "Convex reactive queries are a built-in form of pub/sub.",
      "These three patterns are what make production systems feel fast and reliable.",
    ],
    practicePrompt: "Think about YourBrand: what data would you cache? (Hint: student profiles change rarely but are fetched every session.) What operations would you queue? (Hint: generating progress reports takes time.)",
    generatedBy: "manual",
  },
];

// ─── TRACK 4: Cloud & Infrastructure ───
const track4Lessons = [
  {
    trackSlug: "cloud-infrastructure",
    slug: "docker-containers-101",
    title: "Docker & Containers 101",
    subtitle: "Package once, run anywhere",
    order: 1,
    estimatedMinutes: 15,
    difficulty: "beginner",
    content: `"It works on my machine" is the oldest problem in software. Docker solves it.

THE PROBLEM

You build an app on your Mac. It works perfectly. You deploy to a Linux server. It crashes. Why?
• Different OS versions
• Different Python/Node versions
• Missing dependencies
• Different environment variables
• Different file paths

Every environment is slightly different, and those differences cause bugs.

CONTAINERS: THE SOLUTION

A container packages your app + ALL its dependencies into a single, portable unit.

Think of it like shipping containers (that's literally the inspiration):
• Before containers: Every shipment was unique. Different sizes, handling, requirements.
• After containers: Standard 40-foot boxes. Any ship, any truck, any crane can handle them.

Docker containers do the same for software:
• Your code
• Your dependencies (Python packages, Node modules)
• Your runtime (Python 3.11, Node 22)
• Your config (env vars, files)

All bundled into one standard format that runs identically everywhere.

IMAGES VS CONTAINERS

An image is a blueprint. A container is a running instance of that image.

Like: A class (image) vs an object (container). You can run many containers from one image.

DOCKERFILE: THE RECIPE

A Dockerfile is the recipe for building an image:

FROM python:3.11-slim          # Start from Python base image
WORKDIR /app                    # Set working directory
COPY requirements.txt .         # Copy dependency list
RUN pip install -r requirements.txt  # Install dependencies
COPY . .                        # Copy your code
EXPOSE 5000                     # Declare the port
CMD ["python", "app.py"]        # Start command

Build it: docker build -t myapp .
Run it: docker run -p 5000:5000 myapp

The same image runs on your Mac, your server, Railway, AWS — anywhere Docker runs.

DOCKER COMPOSE: MULTIPLE SERVICES

Real apps need multiple services:
• Web server (Flask)
• Database (PostgreSQL)
• Cache (Redis)
• Background worker

Docker Compose lets you define all of them in one file and start everything with docker compose up.

WHY THIS MATTERS

Railway (your deployment platform) uses containers under the hood. When you push code, Railway:
1. Detects your stack (Python/Node)
2. Builds a container image
3. Deploys the container
4. Routes traffic to it

Understanding containers = understanding your deployment pipeline.`,
    codeExamples: [
      {
        language: "yaml",
        code: `# docker-compose.yml — YourBrand stack
version: "3.8"

services:
  web:
    build: .
    ports:
      - "5000:5000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/yourbrand
      - REDIS_URL=redis://cache:6379
    depends_on:
      - db
      - cache

  db:
    image: postgres:16-alpine
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      - POSTGRES_DB=yourbrand
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass

  cache:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  postgres_data:`,
        description: "Docker Compose for a Flask + PostgreSQL + Redis stack",
      },
    ],
    keyTakeaways: [
      "Docker packages your app + all dependencies into a portable container",
      "Images are blueprints, containers are running instances",
      "Dockerfiles define how to build an image (FROM → COPY → RUN → CMD)",
      "Docker Compose orchestrates multiple services together",
      "Railway uses containers under the hood — this is your deployment model",
    ],
    practicePrompt: "Check if Docker is installed on your machine: run 'docker --version'. If it is, try: docker run hello-world. This pulls a tiny image and runs it — your first container.",
    generatedBy: "manual",
  },
  {
    trackSlug: "cloud-infrastructure",
    slug: "deployment-railway-vercel",
    title: "Deploying with Railway & Vercel",
    subtitle: "Push code, get a live URL — how modern deployment works",
    order: 2,
    estimatedMinutes: 12,
    difficulty: "beginner",
    content: `You write code locally. How does it become a live website? Let's trace the entire journey.

THE OLD WAY (PAIN)

1. Buy or rent a server (VPS)
2. SSH into it
3. Install Node/Python, Nginx, SSL certificates
4. Clone your repo
5. Install dependencies
6. Configure environment variables
7. Set up a process manager (PM2, systemd)
8. Configure a reverse proxy
9. Set up SSL with Let's Encrypt
10. Pray nothing breaks at 3 AM

THE NEW WAY: PLATFORM-AS-A-SERVICE

Railway and Vercel abstract ALL of that away. You push code → you get a URL.

VERCEL (YOUR FRONTEND)

Vercel is optimized for frontend frameworks (React, Next.js).

Deploy flow:
1. Push to GitHub
2. Vercel detects the framework
3. Runs build command (pnpm build / next build)
4. Deploys to global CDN (dozens of edge locations worldwide)
5. Assigns a URL: your-app.vercel.app

Features:
• Zero config for Next.js, React, Vue
• Preview deployments (every PR gets its own URL)
• Edge functions (server code runs close to users)
• Automatic HTTPS
• Built-in analytics

Best for: Static sites, SPAs, Next.js apps, Webflow-type projects

RAILWAY (YOUR BACKEND)

Railway runs anything — backend servers, databases, cron jobs.

Deploy flow:
1. Push to GitHub (or deploy via CLI)
2. Railway builds a container (auto-detects Python, Node, etc.)
3. Starts the container with your environment variables
4. Assigns a URL: your-app.up.railway.app
5. Manages scaling, logs, restarts

Features:
• PostgreSQL, Redis, MySQL as managed services
• Environment variable management
• Cron jobs
• Private networking between services
• Usage-based pricing (pay for what you use)

Best for: Flask APIs, databases, background workers, full-stack apps

YOUR CURRENT SETUP

• YourBrand Platform: Railway (Flask + PostgreSQL)
• Your AI Project: Likely Next.js on Vercel (or could be)
• GridCo (greco.ng): Webflow or Vercel
• Mission Control: Local (Vite + Convex) — could deploy to either

ENVIRONMENT VARIABLES

The #1 thing that trips people up: environment variables.

Local: stored in .env files
Railway: set in the dashboard (Settings → Variables)
Vercel: set in Project Settings → Environment Variables

NEVER commit .env files to git. Use .env.example as a template.

CUSTOM DOMAINS

Both platforms support custom domains:
1. Add domain in dashboard (e.g., app.yourbrandtutoring.ca)
2. Add DNS record (CNAME → your-app.vercel.app or your-app.up.railway.app)
3. SSL certificate is automatic

Your domain admin@example.com suggests you already have DNS access for yourbrandtutoring.ca.`,
    keyTakeaways: [
      "Vercel = frontend deployment (React, Next.js, static sites) on global CDN",
      "Railway = backend deployment (Flask, databases, workers) with containers",
      "Both: push code → get URL. No server management.",
      "Environment variables: .env locally, dashboard settings in production",
      "Never commit .env files to git — use .env.example as template",
    ],
    practicePrompt: "Log into Railway (railway.app) and check your YourBrand deployment. Find: (1) what services are running, (2) how many environment variables are set, (3) the deployment URL.",
    generatedBy: "manual",
  },
];

// ─── TRACK 5: Advanced AI Patterns ───
const track5Lessons = [
  {
    trackSlug: "advanced-ai",
    slug: "prompt-engineering-deep-dive",
    title: "Prompt Engineering Deep Dive",
    subtitle: "Systematic techniques for getting better outputs from LLMs",
    order: 1,
    estimatedMinutes: 20,
    difficulty: "intermediate",
    content: `Prompt engineering isn't magic — it's applied understanding of how language models process information.

THE FUNDAMENTAL PRINCIPLE

LLMs don't "understand" your intent. They predict what text should follow your input. Better input = better predictions.

This means:
• Ambiguous prompts → ambiguous outputs
• Specific prompts → specific outputs
• Structured prompts → structured outputs

TECHNIQUE 1: ROLE ASSIGNMENT

"You are a senior Python developer reviewing code for a junior."

This works because:
• Training data contains patterns of how senior developers communicate
• The role constrains the probability distribution toward expert-level responses
• It sets the tone, depth, and vocabulary

Not all roles are equal. "You are a helpful assistant" is nearly useless (it's already the default). Specific, unusual roles are powerful.

TECHNIQUE 2: FEW-SHOT EXAMPLES

Show the model what you want by example:

Input: "The food was terrible" → Sentiment: Negative
Input: "Best experience ever!" → Sentiment: Positive
Input: "It was okay, nothing special" → Sentiment: ?

The model recognizes the pattern and continues it. This is incredibly powerful for:
• Custom classification tasks
• Consistent formatting
• Domain-specific language

TECHNIQUE 3: CHAIN OF THOUGHT

"Think step by step."

This forces the model to show its reasoning, which:
• Reduces errors (intermediate steps catch mistakes)
• Makes outputs verifiable
• Works especially well for math, logic, and multi-step problems

Advanced version: "Before answering, consider three possible approaches, evaluate each, then pick the best one."

TECHNIQUE 4: OUTPUT FORMATTING

"Respond in JSON with the following structure: { name, score, reasoning }"

LLMs are excellent at following format specifications. Use this for:
• API responses (JSON)
• Structured data extraction
• Consistent report formats

TECHNIQUE 5: CONSTRAINT SPECIFICATION

"Do NOT include: code examples, more than 3 bullet points, or any text after the summary."

Negative instructions are powerful. Tell the model what to AVOID as much as what to include.

TECHNIQUE 6: ITERATIVE REFINEMENT

Don't try to get the perfect prompt on the first attempt:
1. Start broad → see what the model does
2. Identify gaps → add specificity
3. Add constraints → narrow the output
4. Add examples → establish patterns
5. Test edge cases → harden the prompt

YOUR SYSTEM PROMPTS

YourAgent's AGENTS.md and SOUL.md are sophisticated prompt engineering:
• Role: Defined personality and expertise areas
• Constraints: What not to do (no signatures, no fluff)
• Output format: Copy-paste ready, structured
• Context injection: Memory files, student profiles
• Few-shot: The communication style examples for Ana vs Eleanor

This is production-grade prompt engineering applied to a persistent agent.`,
    codeExamples: [
      {
        language: "python",
        code: `# Structured prompt engineering pattern
SYSTEM_PROMPT = """You are a YourBrand session analyst. 
Given a tutoring transcript, extract ONLY these fields in JSON:

{
  "student_engagement": "high" | "medium" | "low",
  "topics_covered": ["topic1", "topic2"],
  "struggles": [{"topic": "...", "description": "..."}],
  "wins": [{"topic": "...", "evidence": "..."}],
  "next_session_focus": "...",
  "homework_assigned": ["item1", "item2"]
}

Rules:
- Base engagement on question frequency and response quality, NOT attendance
- Each struggle must cite specific evidence from the transcript
- Wins must include what the student said/did (not tutor assessment)
- Do NOT evaluate pronunciation (transcripts are text-only)
"""

# This prompt is engineered to:
# 1. Set a specific role (session analyst)
# 2. Define exact output format (JSON schema)
# 3. Include domain rules (no pronunciation claims)
# 4. Require evidence (specific citations)`,
        description: "A production prompt template for YourBrand transcript analysis",
      },
    ],
    keyTakeaways: [
      "Better input = better output. Specificity beats cleverness.",
      "Role assignment constrains the model toward expert-level responses",
      "Few-shot examples are the most reliable way to establish patterns",
      "Chain of thought reduces errors by forcing intermediate reasoning",
      "Iterative refinement: start broad, test, narrow, harden",
      "Your AGENTS.md is production prompt engineering in action",
    ],
    practicePrompt: "Take one of your cron job prompts and rewrite it using all 6 techniques: role, examples, chain-of-thought, output format, constraints, and iterative testing. Compare the outputs.",
    generatedBy: "manual",
  },
  {
    trackSlug: "advanced-ai",
    slug: "rag-embeddings-retrieval",
    title: "RAG & Embeddings",
    subtitle: "Give LLMs access to your own data without fine-tuning",
    order: 2,
    estimatedMinutes: 18,
    difficulty: "advanced",
    content: `RAG (Retrieval-Augmented Generation) is the most important AI pattern for building real products. It lets LLMs use YOUR data without expensive fine-tuning.

THE PROBLEM

LLMs know what was in their training data. They DON'T know:
• Your student profiles
• Your session transcripts
• Your business documents
• Your codebase
• Anything after their training cutoff

Fine-tuning can add some knowledge, but it's expensive, slow, and doesn't work well for factual data that changes.

THE SOLUTION: RAG

Instead of training knowledge INTO the model, retrieve relevant context and inject it into the prompt.

RAG flow:
1. User asks a question
2. System searches your data for relevant documents
3. Relevant documents are added to the prompt as context
4. LLM generates answer using that context

Example:
  User: "What did Student B struggle with last session?"
  → System searches transcripts for "Student B" → finds recent transcript
  → Adds transcript text to prompt
  → Claude reads the transcript and answers specifically

EMBEDDINGS: THE SEARCH ENGINE

How does the system find "relevant documents"? Embeddings.

An embedding is a vector (array of numbers) that represents the MEANING of text:
• "The cat sat on the mat" → [0.12, -0.45, 0.78, ...] (1536 numbers)
• "A feline rested on a rug" → [0.11, -0.44, 0.77, ...] (very similar!)
• "Stock prices rose today" → [0.89, 0.12, -0.56, ...] (very different!)

Similar meanings = similar vectors. You can measure similarity with cosine distance.

VECTOR DATABASES

Store embeddings and search them:
• Pinecone: Managed vector database
• Chroma: Open source, local
• pgvector: PostgreSQL extension (works with your stack!)
• Weaviate: Open source, feature-rich

The workflow:
1. Chunk your documents into pieces (500-1000 tokens each)
2. Generate embeddings for each chunk
3. Store chunks + embeddings in vector database
4. At query time: embed the question, find nearest chunks, inject into prompt

CHUNKING STRATEGIES

How you split documents matters enormously:
• Fixed size: Every 500 tokens (simple but may split mid-sentence)
• Sentence-based: Split at sentence boundaries
• Semantic: Split at topic changes
• Recursive: Try large chunks first, split smaller if needed

Overlap: Include 50-100 tokens of overlap between chunks so context isn't lost at boundaries.

MOLTBOT'S RAG

Your memory_search tool IS a RAG system:
1. Query: "What did we decide about session prep?"
2. Searches MEMORY.md + memory/*.md using semantic similarity
3. Returns relevant snippets with file paths and line numbers
4. Agent reads the snippets and answers

The difference from a full RAG system: YourAgent searches markdown files instead of a vector database. For your scale, this works perfectly. For thousands of documents, you'd need a proper vector DB.

BUILDING A RAG SYSTEM

For YourBrand, a RAG system could:
1. Index ALL tutoring transcripts (embeddings stored in pgvector)
2. When prepping a session, retrieve the 5 most relevant past transcripts
3. Automatically identify patterns ("Student B always struggles with trig word problems")
4. Generate personalized lesson plans grounded in actual session history`,
    codeExamples: [
      {
        language: "python",
        code: `# Minimal RAG system with OpenAI embeddings + pgvector
import openai
import psycopg2

# Step 1: Generate embedding for a document chunk
def embed(text):
    response = openai.embeddings.create(
        model="text-embedding-3-small",
        input=text
    )
    return response.data[0].embedding  # List of 1536 floats

# Step 2: Store in PostgreSQL with pgvector
def store_chunk(conn, text, embedding, source):
    with conn.cursor() as cur:
        cur.execute(
            "INSERT INTO documents (content, embedding, source) VALUES (%s, %s, %s)",
            (text, embedding, source)
        )

# Step 3: Search for relevant chunks
def search(conn, query, top_k=5):
    query_embedding = embed(query)
    with conn.cursor() as cur:
        cur.execute("""
            SELECT content, source, 
                   1 - (embedding <=> %s) as similarity
            FROM documents
            ORDER BY embedding <=> %s
            LIMIT %s
        """, (query_embedding, query_embedding, top_k))
        return cur.fetchall()

# Step 4: RAG query
def rag_query(conn, question):
    chunks = search(conn, question, top_k=5)
    context = "\\n---\\n".join([c[0] for c in chunks])
    
    response = openai.chat.completions.create(
        model="claude-opus-4-6",
        messages=[
            {"role": "system", "content": f"Answer based on this context:\\n{context}"},
            {"role": "user", "content": question}
        ]
    )
    return response.choices[0].message.content`,
        description: "A complete RAG pipeline: embed → store → search → generate",
      },
    ],
    keyTakeaways: [
      "RAG retrieves relevant context and injects it into prompts — no fine-tuning needed",
      "Embeddings represent text meaning as vectors; similar meanings = similar vectors",
      "Vector databases (Pinecone, pgvector) enable fast semantic search",
      "Chunking strategy (size, overlap, boundaries) significantly affects quality",
      "YourAgent's memory_search is a lightweight RAG system for markdown files",
      "For YourBrand: RAG over transcripts could automate personalized session prep",
    ],
    practicePrompt: "Run memory_search with a query about a past student session. Look at the results. That's RAG in action — semantic search over your notes returning relevant context.",
    generatedBy: "manual",
  },
];

async function seedAll() {
  console.log("\n📚 Seeding Tracks 3-5...\n");
  
  console.log("Track 3: System Architecture 101");
  for (const lesson of track3Lessons) {
    await createLesson(lesson);
  }
  
  console.log("\nTrack 4: Cloud & Infrastructure");
  for (const lesson of track4Lessons) {
    await createLesson(lesson);
  }
  
  console.log("\nTrack 5: Advanced AI Patterns");
  for (const lesson of track5Lessons) {
    await createLesson(lesson);
  }
  
  console.log("\n✅ Done! Tracks 3-5 seeded.\n");
}

seedAll().catch(console.error);