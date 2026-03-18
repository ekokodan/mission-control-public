import { ConvexHttpClient } from "convex/browser";
const c = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

async function main() {
  const all = await c.query("classroom:listAllLessons");
  
  // Delete orphaned lessons (wrong trackSlug)
  const orphanedTrackSlugs = ["ai-models", "cloud-infrastructure"];
  
  // Delete duplicate moltbot-stack lessons (keep originals)
  // Originals: "Moltbot Architecture Overview" + "Cron Jobs: Scheduled Intelligence"
  // Dupes: "How Moltbot Works" + "Cron Jobs & Automation"
  const dupeNames = ["How Moltbot Works", "Cron Jobs & Automation"];
  
  for (const lesson of all) {
    const isOrphan = orphanedTrackSlugs.includes(lesson.trackSlug);
    const isDupe = lesson.trackSlug === "moltbot-stack" && dupeNames.includes(lesson.title);
    
    if (isOrphan || isDupe) {
      await c.mutation("classroom:deleteLesson", { id: lesson._id });
      console.log(`  🗑️  ${isOrphan ? "orphan" : "dupe"}: ${lesson.title} (${lesson.trackSlug})`);
    }
  }
  
  // Now re-seed infrastructure track with correct slug
  const infraLessons = [
    {
      trackSlug: "infrastructure",
      slug: "docker-containers-101",
      title: "Docker & Containers 101",
      subtitle: "Package once, run anywhere",
      order: 1,
      estimatedMinutes: 15,
      difficulty: "beginner",
      content: "Docker packages your app + all dependencies into a portable container. Railway uses containers under the hood.",
      keyTakeaways: [
        "Docker packages your app + all dependencies into a portable container",
        "Images are blueprints, containers are running instances",
        "Dockerfiles define how to build an image (FROM → COPY → RUN → CMD)",
        "Docker Compose orchestrates multiple services together",
        "Railway uses containers under the hood — this is your deployment model",
      ],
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
      content: "Railway and Vercel abstract server management. Push code, get a URL. Railway for backends, Vercel for frontends.",
      keyTakeaways: [
        "Vercel = frontend deployment (React, Next.js, static sites) on global CDN",
        "Railway = backend deployment (Flask, databases, workers) with containers",
        "Both: push code → get URL. No server management.",
        "Environment variables: .env locally, dashboard settings in production",
        "Never commit .env files to git — use .env.example as template",
      ],
      generatedBy: "manual",
    },
  ];
  
  console.log("\n  Re-seeding infrastructure track...");
  for (const l of infraLessons) {
    await c.mutation("classroom:createLesson", l);
    console.log(`  ✓ ${l.title}`);
  }
  
  // Verify final state
  const final = await c.query("classroom:listAllLessons");
  console.log(`\n  Final count: ${final.length} lessons`);
  const byTrack = {};
  for (const l of final) {
    byTrack[l.trackSlug] = (byTrack[l.trackSlug] || 0) + 1;
  }
  for (const [t, count] of Object.entries(byTrack)) {
    console.log(`    ${t}: ${count} lessons`);
  }
}

main().catch(console.error);
