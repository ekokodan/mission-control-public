import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";

const client = new ConvexHttpClient("process.env.CONVEX_URL");

const cronJobs = [
  { jobId: "0b21a993-cdbf-4b8e-84dc-8eea758e16f3", name: "Data Moat Quick Scan", schedule: "cron: 0 */6 * * *", enabled: true },
  { jobId: "642e15db-ff20-45ff-8408-030ef0af5379", name: "Mission Control Sync", schedule: "cron: 0 */2 * * *", enabled: true },
  { jobId: "82961620-95b7-4b7f-b0d7-640f50be3f94", name: "Brain Dump Evening Digest", schedule: "cron: 0 21 * * *", enabled: true },
  { jobId: "7af7598a-9416-4d90-9126-828f39f577cf", name: "Brain Dump Daily Extraction", schedule: "cron: 0 21 * * *", enabled: true },
  { jobId: "48faa9fe-ad62-466e-bc32-918527b0fb9b", name: "Nightly Content Research", schedule: "cron: 0 22 */3 * *", enabled: true },
  { jobId: "6e369266-cdfd-420c-b4c5-e89b7f53dc7d", name: "Daily Transcript Monitor", schedule: "cron: 30 22 * * *", enabled: true },
  { jobId: "e2655639-df89-4e63-94b3-245e2952a511", name: "Daily Session Evaluator", schedule: "cron: 0 23 * * *", enabled: true },
  { jobId: "8591dbf4-e80a-4fd5-aed2-7ae37e8a188c", name: "Nightly AI Educator Research", schedule: "cron: 30 23 */3 * *", enabled: true },
  { jobId: "ba04880e-93f7-4b5f-b917-ff96ad597596", name: "Discord Activity Sync", schedule: "cron: 0 6 * * *", enabled: true },
  { jobId: "d8986e48-5feb-4035-bd2c-db566c72c030", name: "Classroom Lesson Generator", schedule: "cron: 0 6 */2 * *", enabled: true },
  { jobId: "a5397748-2bfe-456d-a572-2e03a8dcf56e", name: "AI Use Case Daily Scan", schedule: "cron: 0 7 * * *", enabled: true },
  { jobId: "385f7bb3-9014-41a4-bec9-708535011fd5", name: "Daily Data Moat Intelligence", schedule: "cron: 30 7 * * *", enabled: true },
  { jobId: "8ea90f11-5b77-454b-812c-aedc6a0368d7", name: "Classroom Daily Briefing", schedule: "cron: 0 8 * * *", enabled: true },
  { jobId: "31dca3b3-c3f0-4c5d-8d51-7044ec1592a6", name: "Daily Public Speaking Exercise", schedule: "cron: 0 9 * * *", enabled: true },
  { jobId: "99c8e3a8-284b-411e-b95a-b6b001315ea8", name: "Teaching Growth Daily", schedule: "cron: 30 9 */4 * *", enabled: true },
  { jobId: "632ffb91-1769-4f8f-9d8d-2030d26b69e4", name: "Mission Control Capabilities Reminder", schedule: "cron: 0 10 * * *", enabled: true },
  { jobId: "591785dd-4d18-456b-b0f6-acc8c944ffb8", name: "Flow Intelligence Scan", schedule: "cron: 0 11 * * *", enabled: true },
  { jobId: "9c37b8d5-af3d-4be2-8721-ba55c2672a58", name: "Daily Business Briefing", schedule: "cron: 0 14 * * *", enabled: true },
  { jobId: "7300ad0a-a494-484a-9739-6cf686bd38d9", name: "ThinkFirst Meeting Follow-up - Feb 19", schedule: "cron: 0 10 19 2 *", enabled: true },
  { jobId: "d31f3945-0ae5-4c34-b928-1a376793fab3", name: "Teaching Growth Weekly Digest", schedule: "cron: 0 18 * * 0", enabled: true },
  { jobId: "e24f3e1e-37e7-4fd2-ac70-3bfe1b82ca01", name: "ThinkFirst Demo Reminder - Feb 16", schedule: "cron: 0 10 16 2 *", enabled: true },
];

async function seed() {
  console.log("Seeding cron jobs to prod...");
  
  for (const job of cronJobs) {
    try {
      // Check if exists
      const existing = await client.query(api.cronJobs.getByJobId, { jobId: job.jobId });
      if (existing) {
        console.log(`  ✓ ${job.name} (already exists)`);
        continue;
      }
      
      await client.mutation(api.cronJobs.create, {
        jobId: job.jobId,
        name: job.name,
        description: "Synced from YourAgent",
        schedule: job.schedule,
        enabled: job.enabled,
      });
      console.log(`  + ${job.name}`);
    } catch (e) {
      console.error(`  ✗ ${job.name}: ${e.message}`);
    }
  }
  
  // Also seed agents
  const agents = [
    { sessionKey: "main", label: "Molt (Main)", model: "claude-opus-4-6" },
    { sessionKey: "discord:#general", label: "Discord #general", model: "claude-opus-4-6" },
    { sessionKey: "discord:#think-first-ai", label: "Discord #think-first-ai", model: "claude-opus-4-6" },
    { sessionKey: "discord:#tb-artifact-helper", label: "Discord #tb-artifact-helper", model: "claude-opus-4-6" },
  ];
  
  console.log("\nSeeding agents...");
  for (const agent of agents) {
    try {
      const existing = await client.query(api.agents.getBySessionKey, { sessionKey: agent.sessionKey });
      if (existing) {
        console.log(`  ✓ ${agent.label} (already exists)`);
        continue;
      }
      
      await client.mutation(api.agents.create, {
        sessionKey: agent.sessionKey,
        label: agent.label,
        model: agent.model,
      });
      console.log(`  + ${agent.label}`);
    } catch (e) {
      console.error(`  ✗ ${agent.label}: ${e.message}`);
    }
  }
  
  console.log("\nDone!");
}

seed();
