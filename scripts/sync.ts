#!/usr/bin/env npx tsx
/**
 * Mission Control Sync Script
 * 
 * Syncs data from Moltbot and Google Calendar to Convex:
 * - Cron jobs from Moltbot
 * - Tutoring sessions from Google Calendar
 * - Registers main session as agent
 * 
 * Run manually: npx tsx scripts/sync.ts
 * Or via Moltbot cron for periodic sync
 */

import { execSync } from "child_process";

const CONVEX_SITE_URL = process.env.CONVEX_SITE_URL || "http://127.0.0.1:3211";
const SYNC_SECRET = process.env.SYNC_SECRET || "mission-control-sync-2026";
const TUTORING_CALENDAR_ID = "YOUR_CALENDAR_ID";

interface CronJob {
  id: string;
  name: string;
  enabled: boolean;
  schedule: {
    kind: string;
    expr?: string;
    tz?: string;
  };
  state?: {
    nextRunAtMs?: number;
    lastRunAtMs?: number;
    lastStatus?: string;
    lastError?: string;
  };
}

async function syncRequest(type: string, data: Record<string, unknown>) {
  const response = await fetch(`${CONVEX_SITE_URL}/sync`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SYNC_SECRET}`,
    },
    body: JSON.stringify({ type, data }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Sync request failed: ${response.status} - ${text}`);
  }

  return response.json();
}

function execCommand(cmd: string): string {
  try {
    return execSync(cmd, { encoding: "utf-8", maxBuffer: 10 * 1024 * 1024 });
  } catch (error) {
    console.error(`Command failed: ${cmd}`);
    throw error;
  }
}

async function syncCronJobs() {
  console.log("📅 Syncing cron jobs from Moltbot...");

  // Try to get cron jobs from Moltbot gateway API
  try {
    const response = await fetch("http://localhost:18789/api/cron/list", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    
    if (!response.ok) {
      console.log("  ⚠️ Could not connect to Moltbot gateway API");
      return;
    }
    
    const data = await response.json();
    const jobs: CronJob[] = data.jobs || [];

    console.log(`  Found ${jobs.length} cron jobs`);
    
    if (jobs.length > 0) {
      await syncRequest("cron.sync", { jobs });
      console.log("  ✓ Cron jobs synced");
    }
  } catch (error) {
    console.log("  ⚠️ Could not sync cron jobs:", (error as Error).message);
  }
}

async function syncCalendar() {
  console.log("📆 Syncing tutoring sessions from Google Calendar...");

  // Get today's date range
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split("T")[0];

  const endDate = new Date(today);
  endDate.setDate(endDate.getDate() + 7); // Get next 7 days
  const endStr = endDate.toISOString().split("T")[0];

  // Get calendar events using gog CLI
  let events: any[] = [];
  try {
    const output = execCommand(
      `gog calendar events "${TUTORING_CALENDAR_ID}" --from "${todayStr}" --to "${endStr}" --json 2>/dev/null || echo "[]"`
    );
    events = JSON.parse(output.trim() || "[]");
  } catch (error) {
    console.log("  ⚠️ Could not fetch calendar events");
    return;
  }

  if (!Array.isArray(events)) {
    console.log("  ⚠️ Invalid calendar response");
    return;
  }

  console.log(`  Found ${events.length} events in next 7 days`);

  // Transform events to sessions
  const sessions = events.map((event) => {
    // Parse student name from event title
    // Common formats: "Tutoring - [Name]", "[Name] - Math", "ThinkBridge - [Name]"
    const title = event.summary || "";
    let studentName = "Unknown";
    
    const patterns = [
      /Tutoring\s*[-–—]\s*(\w+)/i,
      /ThinkBridge\s*[-–—]?\s*Tutoring\s*[-–—]?\s*(\w+)/i,
      /(\w+)\s*[-–—]\s*(?:Math|French|Calc|Trig|ACT)/i,
      /^(\w+)\s+/,
    ];

    for (const pattern of patterns) {
      const match = title.match(pattern);
      if (match) {
        studentName = match[1];
        break;
      }
    }

    const startTime = event.start?.dateTime
      ? new Date(event.start.dateTime).getTime()
      : event.start?.date
      ? new Date(event.start.date + "T00:00:00").getTime()
      : Date.now();

    const endTime = event.end?.dateTime
      ? new Date(event.end.dateTime).getTime()
      : event.end?.date
      ? new Date(event.end.date + "T00:00:00").getTime()
      : startTime + 60 * 60 * 1000;

    const duration = Math.round((endTime - startTime) / (1000 * 60));

    return {
      studentName,
      subject: extractSubject(title),
      scheduledAt: startTime,
      duration: duration || 60,
      calendarEventId: event.id,
    };
  });

  if (sessions.length > 0) {
    await syncRequest("session.sync", { sessions });
    console.log("  ✓ Sessions synced");
  }
}

function extractSubject(title: string): string {
  const subjects: Record<string, string[]> = {
    "AP Calculus": ["ap calc", "calculus bc", "calc bc"],
    "Math": ["math", "geometry", "algebra"],
    "French": ["french", "français"],
    "ACT Prep": ["act"],
    "Pre-Calculus": ["precalc", "pre-calc", "trig"],
    "Python": ["python", "programming", "code"],
  };

  const lower = title.toLowerCase();
  for (const [subject, keywords] of Object.entries(subjects)) {
    if (keywords.some((k) => lower.includes(k))) {
      return subject;
    }
  }
  return "General";
}

async function registerMainAgent() {
  console.log("🤖 Registering main Moltbot session...");

  await syncRequest("agent.register", {
    sessionKey: "main",
    label: "Molt (Main)",
    model: "claude-opus-4-5",
  });

  console.log("  ✓ Main agent registered");
}

async function logSyncActivity() {
  await syncRequest("activity", {
    activityType: "system",
    title: "Sync completed",
    description: `Automatic sync at ${new Date().toLocaleString()}`,
  });
}

async function main() {
  console.log("🔄 Mission Control Sync");
  console.log("========================\n");

  try {
    await registerMainAgent();
    await syncCronJobs();
    await syncCalendar();
    await logSyncActivity();

    console.log("\n✅ Sync complete!");
  } catch (error) {
    console.error("\n❌ Sync failed:", error);
    process.exit(1);
  }
}

main();
