import { ConvexHttpClient } from "convex/browser";
const c = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

// Wait a moment for Convex to pick up the new upsertLesson mutation
await new Promise(r => setTimeout(r, 2000));

const lessons = [
  {
    trackSlug: "infrastructure",
    slug: "docker-containers-101",
    title: "Docker & Containers 101",
    subtitle: "Package once, run anywhere",
    order: 1,
    estimatedMinutes: 15,
    difficulty: "beginner",
    content: `"It works on my machine" is the oldest problem in software. Docker solves it.

THE PROBLEM

You build an app on your Mac. It works perfectly. You deploy to a Linux server. It crashes. Why?
- Different OS versions
- Different Python/Node versions
- Missing dependencies
- Different environment variables
- Different file paths

Every environment is slightly different, and those differences cause bugs.

CONTAINERS: THE SOLUTION

A container packages your app + ALL its dependencies into a single, portable unit.

Think of it like shipping containers (that's literally the inspiration):
- Before containers: Every shipment was unique. Different sizes, handling, requirements.
- After containers: Standard 40-foot boxes. Any ship, any truck, any crane can handle them.

Docker containers do the same for software:
- Your code
- Your dependencies (Python packages, Node modules)
- Your runtime (Python 3.11, Node 22)
- Your config (env vars, files)

All bundled into one standard format that runs identically everywhere.

IMAGES VS CONTAINERS

An image is a blueprint. A container is a running instance of that image.
Like: A class (image) vs an object (container). You can run many containers from one image.

DOCKERFILE: THE RECIPE

A Dockerfile is the recipe for building an image:

FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "app.py"]

Build: docker build -t myapp .
Run: docker run -p 5000:5000 myapp

The same image runs on your Mac, your server, Railway, AWS.

DOCKER COMPOSE

Real apps need multiple services (web server, database, cache). Docker Compose defines all of them in one file and starts everything with docker compose up.

WHY THIS MATTERS

Railway uses containers under the hood. When you push code, Railway:
1. Detects your stack (Python/Node)
2. Builds a container image
3. Deploys the container
4. Routes traffic to it

Understanding containers = understanding your deployment pipeline.`,
    codeExamples: [
      {
        language: "yaml",
        code: `# docker-compose.yml
version: "3.8"
services:
  web:
    build: .
    ports:
      - "5000:5000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/thinkbridge
    depends_on:
      - db
  db:
    image: postgres:16-alpine
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      - POSTGRES_DB=thinkbridge
volumes:
  postgres_data:`,
        description: "Docker Compose for Flask + PostgreSQL",
      },
    ],
    keyTakeaways: [
      "Docker packages your app + all dependencies into a portable container",
      "Images are blueprints, containers are running instances",
      "Dockerfiles define how to build an image (FROM, COPY, RUN, CMD)",
      "Docker Compose orchestrates multiple services together",
      "Railway uses containers under the hood",
    ],
    practicePrompt: "Run 'docker --version' to check if Docker is installed. If yes, try: docker run hello-world",
    generatedBy: "manual",
  },
  {
    trackSlug: "infrastructure",
    slug: "deployment-railway-vercel",
    title: "Deploying with Railway & Vercel",
    subtitle: "Push code, get a live URL",
    order: 2,
    estimatedMinutes: 12,
    difficulty: "beginner",
    content: `You write code locally. How does it become a live website?

THE OLD WAY

1. Buy a server (VPS)
2. SSH into it
3. Install Node/Python, Nginx, SSL certificates
4. Clone your repo, install deps
5. Set up a process manager
6. Configure reverse proxy + SSL
7. Pray nothing breaks at 3 AM

THE NEW WAY: PLATFORM-AS-A-SERVICE

Railway and Vercel abstract ALL of that. Push code -> get a URL.

VERCEL (FRONTEND)

Optimized for React, Next.js, static sites.

Deploy flow:
1. Push to GitHub
2. Vercel detects the framework
3. Runs build command (pnpm build)
4. Deploys to global CDN
5. URL: your-app.vercel.app

Features: Zero config, preview deployments (every PR gets a URL), edge functions, automatic HTTPS.

RAILWAY (BACKEND)

Runs anything: backend servers, databases, cron jobs.

Deploy flow:
1. Push to GitHub
2. Railway builds a container
3. Starts with your env vars
4. URL: your-app.up.railway.app

Features: Managed PostgreSQL/Redis, env var management, usage-based pricing.

YOUR SETUP

- ThinkBridge Platform: Railway (Flask + PostgreSQL)
- Mission Control: Local (Vite + Convex)
- Content sites: Vercel or Webflow

ENVIRONMENT VARIABLES

The #1 thing that trips people up.
Local: .env files
Railway: Dashboard -> Settings -> Variables
Vercel: Project Settings -> Environment Variables

NEVER commit .env files to git. Use .env.example as a template.

CUSTOM DOMAINS

Both platforms:
1. Add domain in dashboard
2. Add DNS record (CNAME)
3. SSL certificate is automatic`,
    keyTakeaways: [
      "Vercel = frontend (React, Next.js) on global CDN",
      "Railway = backend (Flask, databases, workers) with containers",
      "Both: push code -> get URL. No server management.",
      "Environment variables: .env locally, dashboard in production",
      "Never commit .env files to git",
    ],
    practicePrompt: "Log into Railway and check your ThinkBridge deployment. Find what services are running and how many env vars are set.",
    generatedBy: "manual",
  },
];

for (const lesson of lessons) {
  try {
    await c.mutation("classroom:upsertLesson", lesson);
    console.log(`  ✓ ${lesson.title}`);
  } catch (e) {
    console.log(`  ✗ ${lesson.title}: ${e.message}`);
  }
}

console.log("\nDone!");
