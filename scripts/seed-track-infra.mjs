import { ConvexHttpClient } from "convex/browser";
const client = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

async function main() {
  await client.mutation("classroom:upsertLesson", {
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
      "Containers share the host OS kernel — lightweight, unlike VMs",
      "Dockerfiles are recipes: each instruction creates a layer",
      "Railway uses containers under the hood"
    ],
    practicePrompt: "Look at a Railway deployment log for YourBrand. Can you spot the Docker build steps?",
    blocks: [
      { type: "text", markdown: "## The Problem Docker Solved\n\nYou've built YourBrand locally. Flask runs. PostgreSQL connects. React builds. Everything works on your Mac.\n\nDeploy to Railway and... it breaks. Different Python version. Missing library. The classic: **\"It works on my machine.\"**\n\nDocker's idea: **package code AND its entire environment into one portable unit.** Python version, system libraries, config — all baked in. Runs in the container? Runs anywhere." },
      { type: "callout", variant: "insight", markdown: "Railway doesn't just 'run your code.' It builds a Docker container from your repo, then runs that container. Understanding Docker = understanding your deployments." },
      { type: "text", markdown: "## Containers vs VMs\n\n| | Container | VM |\n|---|----------|----|\n| Size | MBs | GBs |\n| Startup | Seconds | Minutes |\n| Isolation | Process-level | Full OS |\n| Shares | Host kernel | Nothing |\n\nA VM is a whole computer inside your computer. A container is an isolated process that *thinks* it's alone but shares the kernel. Fast startup, small footprint." },
      { type: "quiz", question: "3 Flask services + PostgreSQL + Redis in Docker containers. RAM overhead per container?", options: ["~1-2 GB each (VM-like)", "~50-200 MB each (just the process)", "~10 MB each (negligible)", "Same as without Docker"], correctIndex: 1, explanation: "Containers are lightweight but not free. Flask: 50-100MB. PostgreSQL: 100-200MB. Redis: 20-50MB. But no duplicate OS — they share your Mac's kernel. VMs would need 1-2GB each for a full OS copy." },
      { type: "text", markdown: "## Dockerfiles: The Recipe\n\n```dockerfile\nFROM python:3.11-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nEXPOSE 5000\nCMD [\"gunicorn\", \"app:app\", \"--bind\", \"0.0.0.0:5000\"]\n```\n\nEach instruction = a **layer.** Docker caches layers — if requirements.txt hasn't changed, pip install is skipped. That's why you copy requirements *before* code." },
      { type: "callout", variant: "tip", markdown: "Copy dependency files before application code. Dependencies change rarely; code changes constantly. Rebuilds only re-run the slow install when dependencies actually change." },
      { type: "code", language: "bash", code: "docker build -t yourbrand-api .\ndocker run -p 5000:5000 -e DATABASE_URL=... yourbrand-api\ndocker compose up        # Flask + PostgreSQL + Redis together\ndocker ps                # running containers\ndocker logs api --tail 50", description: "Essential Docker commands" },
      { type: "text", markdown: "## Docker Compose: Full Stack in One File\n\n```yaml\nservices:\n  api:\n    build: .\n    ports: [\"5000:5000\"]\n    environment:\n      DATABASE_URL: postgresql://user:pass@db:5432/yourbrand\n    depends_on: [db]\n  db:\n    image: postgres:16\n    volumes: [pgdata:/var/lib/postgresql/data]\nvolumes:\n  pgdata:\n```\n\nOne `docker compose up` = entire stack running. Same versions, same config, every time." },
      { type: "quiz", question: "Onboarding a dev to YourBrand. Without Docker: 2 hours setup. With Docker Compose?", options: ["Still 2 hours", "30-60 minutes", "Under 5 minutes", "Depends on OS"], correctIndex: 2, explanation: "With Docker installed, `git clone` + `docker compose up` = full stack in minutes. No version conflicts, no manual setup. That's Docker's killer feature for teams." },
      { type: "callout", variant: "warning", markdown: "Without volumes, PostgreSQL data vanishes when the container stops. Always mount volumes for databases in development." },
      { type: "reflection", prompt: "Railway builds containers automatically. What advantages do you get writing an explicit Dockerfile vs. letting Nixpacks auto-detect?" },
      { type: "text", markdown: "## How This Connects to Your Deployments\n\nWhen you push to Railway:\n1. Railway detects your code (Python/Flask)\n2. Builds a Docker image (using Nixpacks or your Dockerfile)\n3. Pushes the image to a container registry\n4. Starts the container with your env vars\n5. Routes traffic to it\n\nEvery deployment is a new container. The old one gets replaced. No leftover state, no 'restart and pray.' This is **immutable infrastructure** — you never patch a running server, you replace it." },
      { type: "checkpoint", question: "YourBrand deploys fine but users report the database is empty after every deploy. Most likely cause?", options: ["Railway deletes the database on deploy", "Docker container has no volume mount — data lives inside the container", "PostgreSQL version mismatch", "The Flask migration script has a bug"], correctIndex: 1, explanation: "Containers are ephemeral — everything inside them disappears when replaced. If PostgreSQL data is stored inside the container (no volume), every new deployment creates a fresh, empty database. The fix: mount a persistent volume (or use Railway's managed PostgreSQL, which is a separate service with persistent storage). This is the #1 Docker gotcha for beginners." }
    ]
  });
  console.log("✅ infrastructure/docker-why-it-works-on-my-machine");
}

main().then(() => process.exit()).catch(e => { console.error(e); process.exit(1); });
