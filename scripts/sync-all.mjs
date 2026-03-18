#!/usr/bin/env node
/**
 * Universal Mission Control Data Sync
 * Reads local data sources and pushes to Convex cloud.
 * Run: node scripts/sync-all.mjs
 *
 * No LLM needed — pure deterministic data pipeline.
 */

import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const HOME = process.env.HOME || "process.env.HOME";
const SYNC_URL = "https://YOUR_DEPLOYMENT.convex.site/sync";
const SYNC_SECRET = "mission-control-sync-2026";

// ==================== HELPERS ====================

async function postSync(type, data) {
  const res = await fetch(SYNC_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${SYNC_SECRET}`,
    },
    body: JSON.stringify({ type, data }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  return await res.json();
}

async function logActivity(title, description, metadata) {
  try {
    await postSync("activity", {
      activityType: "system",
      title,
      description,
      metadata,
    });
  } catch (e) {
    // Activity logging is best-effort — don't block on failure
    console.warn(`  ⚠️  Activity log failed: ${e.message}`);
  }
}

// ==================== BRAINDUMP SYNC ====================

async function syncBrainDump() {
  console.log("\n📝 Syncing BrainDump thoughts...");

  const processedDir = path.join(HOME, "clawd/brain-dump/processed");
  if (!fs.existsSync(processedDir)) {
    console.log("  ⚠️  No processed dir found:", processedDir);
    return 0;
  }

  const files = fs.readdirSync(processedDir).filter((f) => f.endsWith(".json"));
  if (files.length === 0) {
    console.log("  ℹ️  No JSON files found in processed/");
    return 0;
  }

  let totalSynced = 0;
  let totalErrors = 0;

  for (const file of files) {
    const date = file.replace(".json", ""); // YYYY-MM-DD
    const filePath = path.join(processedDir, file);

    let thoughts;
    try {
      const raw = fs.readFileSync(filePath, "utf-8");
      thoughts = JSON.parse(raw);
      if (!Array.isArray(thoughts)) {
        console.warn(`  ⚠️  ${file}: expected array, got ${typeof thoughts}`);
        continue;
      }
    } catch (e) {
      console.error(`  ❌ ${file}: parse error — ${e.message}`);
      totalErrors++;
      continue;
    }

    // Map local thought format → Convex format
    const mapped = thoughts.map((t) => ({
      rawText: t.rawText || t.text || "",
      processedSummary: t.processedSummary || t.summary || undefined,
      timestamp: t.timestamp
        ? new Date(t.timestamp).getTime()
        : Date.now(),
      domains: Array.isArray(t.domains) ? t.domains : [],
      tags: Array.isArray(t.tags) ? t.tags : [],
      status: t.status || "processed",
      sentiment: t.sentiment || "neutral",
      contentHash: t.contentHash || t.id || undefined,
      connections: Array.isArray(t.connections) ? t.connections : [],
      source: t.source || "apple-notes",
      capturedDate: date,
    })).filter((t) => t.rawText.trim() !== "");

    if (mapped.length === 0) {
      console.log(`  ℹ️  ${date}: no thoughts to sync`);
      continue;
    }

    try {
      await postSync("braindump.sync", { thoughts: mapped });
      totalSynced += mapped.length;
      console.log(`  ✅ ${date}: ${mapped.length} thoughts`);
    } catch (e) {
      console.error(`  ❌ ${date}: ${e.message}`);
      totalErrors++;
    }
  }

  console.log(`  → Total: ${totalSynced} thoughts synced, ${totalErrors} errors`);

  if (totalSynced > 0) {
    await logActivity(
      "BrainDump sync complete",
      `Synced ${totalSynced} thoughts from ${files.length} files`,
      { synced: totalSynced, files: files.length }
    );
  }

  return totalSynced;
}

// ==================== EVALUATION SYNC ====================

/**
 * Parse student name + subject from evaluation filename.
 * Handles patterns like:
 *   jaden-math-1700.md         → { student: "Student", subject: "Math" }
 *   02-caleb-math-daniel.md    → { student: "Student", subject: "Math" }
 *   caleb-geometry-0500pm.md   → { student: "Student", subject: "Geometry" }
 *   student-math.md            → { student: "Student", subject: "Math" }
 *   caleb.md                   → { student: "Student", subject: "General" }
 *   DAILY_DIGEST.md            → skip
 */
function parseEvalFilename(filename) {
  const base = filename.replace(/\.md$/i, "");

  // Skip digest/summary files
  const skipPatterns = [
    /^daily.?digest/i,
    /^digest/i,
    /^summary/i,
    /^daily.?summary/i,
    /^reports?$/i,
  ];
  if (skipPatterns.some((p) => p.test(base))) return null;

  // Strip leading numeric prefix like "02-"
  const stripped = base.replace(/^\d+-/, "");

  // Split by dash or underscore
  const parts = stripped.split(/[-_]+/);

  // Filter out time patterns (1700, 0500pm, 1200pm, etc.) and known tutor names
  const tutorNames = new Set(["daniel", "abigail", "matthew"]);
  const timePattern = /^\d{3,4}(am|pm)?$/i;

  const meaningful = parts.filter(
    (p) => !timePattern.test(p) && !tutorNames.has(p.toLowerCase())
  );

  if (meaningful.length === 0) return null;

  const student = capitalize(meaningful[0]);

  // Subject is the second part after student if it exists
  // But filter out parts that look like secondary student name identifiers (e.g. "mackenzie" in "isaac-mackenzie")
  let subject = "General";
  if (meaningful.length >= 2) {
    subject = capitalize(meaningful[1]);
  }

  return { student, subject };
}

function capitalize(str) {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Extract an overall score from markdown eval content.
 * Looks for patterns like "Weighted: 3.9", "Overall: 8.5/10", "Score: 85%", etc.
 */
function extractScore(content) {
  // Try "Weighted | X.X" pattern (table format)
  let m = content.match(/weighted.*?[\|:]\s*\*?\*?(\d+\.?\d*)\*?\*?/i);
  if (m) {
    const v = parseFloat(m[1]);
    if (v <= 5) return Math.round((v / 5) * 100) / 10; // Normalize 0-5 → keep as is
    if (v <= 10) return v;
  }

  // "Overall Score: X.X/5" or "X.X/10"
  m = content.match(/overall\s+score.*?(\d+\.?\d*)\/(\d+)/i);
  if (m) {
    const num = parseFloat(m[1]);
    const denom = parseFloat(m[2]);
    return Math.round((num / denom) * 100) / 10;
  }

  // "Score: X/10" or "Score: X%"
  m = content.match(/score.*?(\d+\.?\d*)(?:\/(\d+)|%)/i);
  if (m) {
    const num = parseFloat(m[1]);
    const denom = m[2] ? parseFloat(m[2]) : 100;
    return Math.round((num / denom) * 100) / 10;
  }

  return undefined;
}

/**
 * Extract topics covered from content (look for "Topics Covered" section or bullet lists).
 */
function extractTopics(content) {
  const topics = [];

  // Look for a "Topics Covered" section
  const sectionMatch = content.match(/topics?\s+covered[:\s]*\n([\s\S]*?)(?:\n##|\n---|\n\*\*|$)/i);
  if (sectionMatch) {
    const lines = sectionMatch[1].split("\n");
    for (const line of lines) {
      const item = line.replace(/^[-*•]\s*/, "").trim();
      if (item && item.length > 2 && item.length < 100) {
        topics.push(item);
      }
    }
  }

  return topics.slice(0, 10); // Cap at 10
}

async function syncEvaluations() {
  console.log("\n📊 Syncing evaluation session records...");

  const evalRoot = path.join(HOME, "clawd/tutoring-evaluator/evaluations");
  if (!fs.existsSync(evalRoot)) {
    console.log("  ⚠️  No evaluations dir found:", evalRoot);
    return 0;
  }

  const dateDirs = fs
    .readdirSync(evalRoot)
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort();

  let totalSynced = 0;
  let totalErrors = 0;
  const allRecords = [];

  for (const dateDir of dateDirs) {
    const dirPath = path.join(evalRoot, dateDir);
    const stat = fs.statSync(dirPath);
    if (!stat.isDirectory()) continue;

    // Parse date as Unix timestamp (noon UTC to avoid timezone issues)
    const dateParts = dateDir.split("-");
    const dateTs = new Date(
      `${dateDir}T12:00:00.000Z`
    ).getTime();

    const evalFiles = fs
      .readdirSync(dirPath)
      .filter((f) => f.endsWith(".md") || f.endsWith(".yaml") || f.endsWith(".yml"));

    for (const evalFile of evalFiles) {
      // Skip .yaml (student profile files) and digest/summary files
      if (evalFile.endsWith(".yaml") || evalFile.endsWith(".yml")) continue;

      const parsed = parseEvalFilename(evalFile);
      if (!parsed) continue; // Skip digests/summaries

      const filePath = path.join(dirPath, evalFile);
      let content = "";
      try {
        content = fs.readFileSync(filePath, "utf-8");
      } catch (e) {
        console.warn(`  ⚠️  Could not read ${dateDir}/${evalFile}: ${e.message}`);
        continue;
      }

      const score = extractScore(content);
      const topicsCovered = extractTopics(content);

      allRecords.push({
        studentName: parsed.student,
        date: dateTs,
        subject: parsed.subject,
        topicsCovered,
        evaluationScore: score,
        engagementScore: undefined,
        gapsIdentified: [],
        methodsUsed: [],
        breakthroughs: [],
        duration: undefined,
        transcriptId: undefined,
        _sourceFile: `${dateDir}/${evalFile}`, // For logging only
      });
    }
  }

  if (allRecords.length === 0) {
    console.log("  ℹ️  No evaluation records to sync");
    return 0;
  }

  // Sync in batches of 20 to avoid oversized requests
  const BATCH_SIZE = 20;
  for (let i = 0; i < allRecords.length; i += BATCH_SIZE) {
    const batch = allRecords.slice(i, i + BATCH_SIZE);
    // Strip internal _sourceFile field
    const records = batch.map(({ _sourceFile, ...r }) => r);

    try {
      await postSync("evaluation.sync", { records });
      totalSynced += batch.length;
      const names = batch.map((r) => `${r._sourceFile}`).join(", ");
      console.log(`  ✅ Batch ${Math.floor(i / BATCH_SIZE) + 1}: ${batch.length} records (${batch.map(r => r._sourceFile).join(", ")})`);
    } catch (e) {
      console.error(`  ❌ Batch ${Math.floor(i / BATCH_SIZE) + 1}: ${e.message}`);
      totalErrors++;
    }
  }

  console.log(`  → Total: ${totalSynced} session records synced, ${totalErrors} errors`);

  if (totalSynced > 0) {
    await logActivity(
      "Evaluation sync complete",
      `Synced ${totalSynced} session records from ${dateDirs.length} date folders`,
      { synced: totalSynced, dateDirs: dateDirs.length }
    );
  }

  return totalSynced;
}

// ==================== CONTENT IDEAS SYNC ====================

/**
 * Map a pillar emoji/label to a Convex category.
 */
function mapCategory(text = "") {
  const t = text.toLowerCase();
  if (t.includes("french") || t.includes("🇫🇷") || t.includes("pensées")) return "french";
  if (t.includes("ai") || t.includes("claude") || t.includes("moltbot") || t.includes("deepseek")) return "ai";
  if (t.includes("neuro") || t.includes("brain")) return "neuroscience";
  if (t.includes("educat") || t.includes("tutor") || t.includes("teach") || t.includes("student")) return "education";
  return "other";
}

/**
 * Parse markdown idea-bank into an array of content ideas.
 * Handles table rows like: | Title | Angle | Hook Draft | Pillar | Priority |
 */
function parseIdeaBank(content) {
  const ideas = [];

  // Split into sections
  const sections = content.split(/^##\s+/m);

  for (const section of sections) {
    const lines = section.split("\n");
    const sectionTitle = lines[0].trim();
    if (!sectionTitle) continue;

    // Find table rows: lines starting with |
    const tableLines = lines.filter(
      (l) =>
        l.startsWith("|") &&
        !l.match(/^[\|\s\-:]+$/) && // skip separator rows
        !l.toLowerCase().includes("idea") && // skip header row with "Idea"
        !l.toLowerCase().match(/\|\s*idea\s*\|/) // more specific header skip
    );

    for (const row of tableLines) {
      const cells = row
        .split("|")
        .map((c) => c.trim())
        .filter((c) => c.length > 0);

      if (cells.length < 2) continue;

      const title = cells[0]
        .replace(/\*+/g, "")
        .trim();
      const hook = cells[2] || cells[1] || undefined;
      const pillarCell = cells[3] || "";
      const category = mapCategory(sectionTitle + " " + pillarCell);

      // Skip empty or header rows
      if (!title || title.toLowerCase() === "idea" || title.startsWith("---")) continue;
      // Skip the "Capture Queue" empty entries
      if (title === "-" || title === "") continue;

      ideas.push({
        title,
        hook: hook && hook !== title ? hook.replace(/^"(.*)"$/, "$1") : undefined,
        category,
        format: "short",
        status: "idea",
        source: "idea-bank",
        notes: `Section: ${sectionTitle}`,
      });
    }
  }

  return ideas;
}

/**
 * Parse scan files (2026-02-*.md) for video concepts.
 */
function parseScanFile(content, filename) {
  const ideas = [];

  // Extract numbered sections like "### 1. Title"
  const sectionMatches = content.matchAll(/###\s+\d+\.\s+(.+)\n([\s\S]*?)(?=###\s+\d+\.|$)/g);

  for (const match of sectionMatches) {
    const title = match[1].trim();
    const body = match[2];

    // Extract hook from "Hook options:" list
    const hookMatch = body.match(/hook.*?:\s*\n(?:.*?"(.+?)")/i);
    const hook = hookMatch ? hookMatch[1] : undefined;

    // Extract source URL
    const urlMatch = body.match(/source:\s*(https?:\/\/\S+)/i);
    const sourceUrl = urlMatch ? urlMatch[1] : undefined;

    // Categorize based on content
    const category = mapCategory(title + " " + body);

    ideas.push({
      title,
      hook,
      category,
      format: "short",
      status: "idea",
      source: filename,
      sourceUrl,
      notes: body.slice(0, 200).replace(/\n/g, " ").trim(),
    });
  }

  return ideas;
}

async function syncContentIdeas() {
  console.log("\n🎬 Syncing content ideas...");

  const allIdeas = [];

  // 1. Parse idea-bank.md
  const ideaBankPath = path.join(HOME, "clawd/content-engine/ideas/idea-bank.md");
  if (fs.existsSync(ideaBankPath)) {
    const content = fs.readFileSync(ideaBankPath, "utf-8");
    const ideas = parseIdeaBank(content);
    console.log(`  📄 idea-bank.md: ${ideas.length} ideas parsed`);
    allIdeas.push(...ideas);
  } else {
    console.log("  ⚠️  idea-bank.md not found");
  }

  // 2. Parse scan files
  const scansDir = path.join(HOME, "clawd/content-engine/scans");
  if (fs.existsSync(scansDir)) {
    const scanFiles = fs
      .readdirSync(scansDir)
      .filter((f) => f.endsWith(".md"));
    for (const scanFile of scanFiles) {
      const content = fs.readFileSync(path.join(scansDir, scanFile), "utf-8");
      const ideas = parseScanFile(content, scanFile);
      console.log(`  📄 ${scanFile}: ${ideas.length} ideas parsed`);
      allIdeas.push(...ideas);
    }
  }

  if (allIdeas.length === 0) {
    console.log("  ℹ️  No content ideas to sync");
    return 0;
  }

  let totalSynced = 0;
  let totalErrors = 0;

  // Sync in batches
  const BATCH_SIZE = 25;
  for (let i = 0; i < allIdeas.length; i += BATCH_SIZE) {
    const batch = allIdeas.slice(i, i + BATCH_SIZE);
    try {
      await postSync("content.sync", { ideas: batch });
      totalSynced += batch.length;
      console.log(
        `  ✅ Batch ${Math.floor(i / BATCH_SIZE) + 1}: ${batch.length} ideas`
      );
    } catch (e) {
      console.error(
        `  ❌ Batch ${Math.floor(i / BATCH_SIZE) + 1}: ${e.message}`
      );
      totalErrors++;
    }
  }

  console.log(
    `  → Total: ${totalSynced} content ideas synced, ${totalErrors} errors`
  );

  if (totalSynced > 0) {
    await logActivity(
      "Content ideas sync complete",
      `Synced ${totalSynced} content ideas from idea bank + scans`,
      { synced: totalSynced }
    );
  }

  return totalSynced;
}

// ==================== CALENDAR SYNC ====================

/**
 * Known student names for fuzzy matching against calendar event titles.
 * These are matched case-insensitively against event summaries.
 */
const KNOWN_STUDENTS = [
  "Student", "Student", "Student", "Student", "Student", "Student",
  "Student", "Student", "Student", "Student", "Student",
  "Student", "Student", "Student", "Student", "Student",
  "Student", "Student", "Student", "Student", "Student",
  "Rojan", "Aliya",
];

/**
 * Subject keywords to extract from event titles.
 */
const SUBJECT_KEYWORDS = [
  "Math", "English", "French", "Science", "History",
  "ACT", "SAT", "Algebra", "Geometry", "Calculus",
  "Writing", "Reading", "Grammar",
];

/**
 * Try to extract a student name from an event title.
 * Handles patterns like:
 *   "YourBrand - Tutoring Student/Mathew" → ["Student", "Student"]
 *   "YourBrand - Tutoring Student"          → ["Student"]
 *   "Math Tutoring with Jaden – YourBrand" → ["Student"]
 *   "Math Tutoring with Caleb – YourBrand" → ["Student"]
 *   "Jaden - Math"                           → ["Student"]
 */
function extractStudentNames(title) {
  const matched = [];

  // Direct name matching (case-insensitive) against known students
  for (const name of KNOWN_STUDENTS) {
    if (new RegExp(`\\b${name}\\b`, "i").test(title)) {
      matched.push(name);
    }
  }

  // "YourBrand - Tutoring X/Y" — split slash
  // Also handles "Math Tutoring with X – YourBrand"
  const STOP_WORDS = new Set([
    "with", "the", "and", "for", "from", "this", "that", "math",
    "french", "english", "science", "programming", "tutoring",
    "yourbrand", "session", "class", "lesson", "review",
  ]);
  const tutoringMatch = title.match(/tutoring\s+(?:with\s+)?(.+?)(?:\s*[-–—]|\s*\(|$)/i);
  if (tutoringMatch && matched.length === 0) {
    const namePart = tutoringMatch[1].trim();
    const parts = namePart.split(/[/,&\s+]+/).map((n) => n.trim()).filter(Boolean);
    for (const p of parts) {
      const capitalized = p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
      if (
        !matched.includes(capitalized) &&
        /^[A-Z][a-z]+$/.test(capitalized) &&
        !STOP_WORDS.has(p.toLowerCase())
      ) {
        matched.push(capitalized);
      }
    }
  }

  return matched;
}

/**
 * Try to extract a subject from an event title.
 */
function extractSubject(title) {
  for (const subject of SUBJECT_KEYWORDS) {
    if (new RegExp(`\\b${subject}\\b`, "i").test(title)) {
      return subject.charAt(0).toUpperCase() + subject.slice(1);
    }
  }
  return null;
}

/**
 * Determine if an event is a tutoring session (not a reminder/task/meeting).
 * Filters out reminders, ThinkFirst meetings, and task-only events.
 */
function isTutoringEvent(title) {
  // Must mention YourBrand tutoring OR match "X Tutoring with Y" pattern
  // Exclude: reminders, ThinkFirst, task events
  if (/thinkfirst/i.test(title)) return false;
  if (/retake|prep|scaffold|brainstorm|map user/i.test(title)) return false;

  const hasTutoringKeyword =
    /tutoring/i.test(title) ||
    /\btutoring\s+with\b/i.test(title) ||
    /\bmath\s+tutoring\b/i.test(title) ||
    /\byourbrand\b/i.test(title);

  return hasTutoringKeyword;
}

async function syncCalendar() {
  console.log("\n📅 Syncing tutoring sessions from Google Calendar...");

  const calendarId =
    "YOUR_CALENDAR_ID";

  let output;
  try {
    output = execSync(
      `gog calendar events "${calendarId}" --today --max 30 --json`,
      { encoding: "utf-8", timeout: 15000 }
    );
  } catch (e) {
    console.log("  ⚠️  Calendar unavailable:", e.message.slice(0, 120));
    return 0;
  }

  let parsed;
  try {
    parsed = JSON.parse(output);
  } catch (e) {
    console.log("  ⚠️  Calendar JSON parse failed:", e.message);
    return 0;
  }

  const events = parsed.events || parsed || [];
  if (!Array.isArray(events) || events.length === 0) {
    console.log("  ℹ️  No calendar events returned");
    return 0;
  }

  console.log(`  📥 ${events.length} raw events from calendar`);

  // Filter to tutoring sessions only and build session objects
  const sessions = [];

  for (const event of events) {
    const title = event.summary || "";
    if (!isTutoringEvent(title)) {
      console.log(`  ⏭️  Skipping: "${title}"`);
      continue;
    }

    const studentNames = extractStudentNames(title);
    if (studentNames.length === 0) {
      console.log(`  ⚠️  No student found in: "${title}"`);
      continue;
    }

    // Parse start/end times
    const startStr = event.start?.dateTime || event.start?.date;
    const endStr = event.end?.dateTime || event.end?.date;

    if (!startStr) {
      console.log(`  ⚠️  No start time for: "${title}"`);
      continue;
    }

    const startMs = new Date(startStr).getTime();
    const endMs = endStr ? new Date(endStr).getTime() : startMs + 60 * 60 * 1000;
    const durationMinutes = Math.round((endMs - startMs) / 60000);

    const subject = extractSubject(title) || null; // null = server will use student's primary subject

    // If multiple students in one event (e.g., Nethan/Mathew), create a session per student
    for (const studentName of studentNames) {
      sessions.push({
        studentName,
        subject: subject || "Math", // fallback — server will override with student's primary subject
        scheduledAt: startMs,
        duration: durationMinutes > 0 ? durationMinutes : 60,
        calendarEventId: event.id,
        status: "scheduled",
      });
      console.log(`  ✅ "${title}" → ${studentName} (${subject || "auto"}, ${durationMinutes}min)`);
    }
  }

  if (sessions.length === 0) {
    console.log("  ℹ️  No tutoring sessions found in today's calendar");
    return 0;
  }

  try {
    await postSync("session.sync", { sessions });
    console.log(`  → Synced ${sessions.length} sessions to Convex`);

    await logActivity(
      "Calendar sync complete",
      `Synced ${sessions.length} tutoring sessions from Google Calendar`,
      { synced: sessions.length }
    );

    return sessions.length;
  } catch (e) {
    console.error(`  ❌ Session sync failed: ${e.message}`);
    return 0;
  }
}

// ==================== CRON SYNC ====================

async function syncCronJobs() {
  console.log("\n⏰ Syncing cron jobs from Moltbot gateway...");

  let jobs = [];

  // Use moltbot CLI to get cron list (reliable — the HTTP API path is unreliable)
  try {
    const output = execSync(
      'curl -sf http://localhost:18789/api/cron/list --max-time 5 2>/dev/null || echo "FAIL"',
      { encoding: "utf-8", timeout: 10000 }
    );
    if (output.trim() !== "FAIL") {
      const data = JSON.parse(output);
      jobs = Array.isArray(data) ? data : data.jobs || data.crons || [];
    }
  } catch {
    // HTTP API failed — try reading from the cron state file
    try {
      const cronStatePath = path.join(HOME, ".moltbot", "state", "crons.json");
      if (fs.existsSync(cronStatePath)) {
        const data = JSON.parse(fs.readFileSync(cronStatePath, "utf-8"));
        jobs = Array.isArray(data) ? data : data.jobs || [];
        console.log("  ℹ️  Using cached cron state file");
      }
    } catch {
      // Also failed
    }
  }

  // If still no jobs, try the moltbot config directly
  if (jobs.length === 0) {
    try {
      const configPath = path.join(HOME, ".moltbot", "moltbot.json");
      if (fs.existsSync(configPath)) {
        const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
        // Crons might be under agents.main.crons or similar
        const agentCrons = config.agents?.main?.crons || config.crons || [];
        if (Array.isArray(agentCrons) && agentCrons.length > 0) {
          jobs = agentCrons;
          console.log("  ℹ️  Using cron data from moltbot.json config");
        }
      }
    } catch {
      // Config parse failed
    }
  }

  if (jobs.length === 0) {
    console.log("  ⚠️  No cron jobs found from any source — skipping cron sync");
    return 0;
  }

  try {
    await postSync("cron.sync", { jobs });
    console.log(`  ✅ ${jobs.length} cron jobs synced (with model + payload data)`);
    return jobs.length;
  } catch (e) {
    console.error(`  ❌ Cron sync failed: ${e.message}`);
    return 0;
  }
}

// ==================== DISCORD ACTIVITY SYNC ====================

const DISCORD_CHANNELS = [
  { id: "1467244964386963686", name: "flow-project" },
  { id: "1051705228250062930", name: "general" },
  { id: "1467025910183104664", name: "think-first-ai" },
  { id: "1466678797956022283", name: "tb-artifact-helper" },
  { id: "1467425174516404409", name: "adhoc" },
];

function getDiscordToken() {
  try {
    const configPath = path.join(
      HOME,
      ".moltbot/moltbot.json"
    );
    const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    return config?.channels?.discord?.token;
  } catch {
    return null;
  }
}

async function fetchDiscordMessages(channelId, token, limit = 20) {
  const res = await fetch(
    `https://discord.com/api/v10/channels/${channelId}/messages?limit=${limit}`,
    { headers: { Authorization: `Bot ${token}` } }
  );
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Discord API ${res.status}: ${text}`);
  }
  return await res.json();
}

async function syncDiscord() {
  console.log("\n💬 Syncing Discord activity...");

  const token = getDiscordToken();
  if (!token) {
    console.log("  ⚠️  No Discord bot token found in moltbot.json");
    return 0;
  }

  let totalSynced = 0;

  for (const channel of DISCORD_CHANNELS) {
    try {
      const messages = await fetchDiscordMessages(channel.id, token);
      if (!messages.length) {
        console.log(`  ℹ️  #${channel.name}: no messages`);
        continue;
      }

      const formatted = messages.map((msg) => ({
        channelId: channel.id,
        channelName: channel.name,
        channelType: "text",
        guildId: msg.guild_id || "",
        guildName: "",
        messageId: msg.id,
        authorId: msg.author?.id || "",
        authorName: msg.author?.username || "unknown",
        isBot: msg.author?.bot || false,
        isAgent: msg.author?.bot || false,
        content: (msg.content || "").slice(0, 2000),
        hasAttachments: (msg.attachments?.length || 0) > 0,
        replyToId: msg.message_reference?.message_id || undefined,
        createdAt: new Date(msg.timestamp).getTime(),
      }));

      await postSync("discord.bulk", { messages: formatted });
      console.log(`  ✅ #${channel.name}: ${formatted.length} messages`);
      totalSynced += formatted.length;
    } catch (e) {
      console.error(`  ❌ #${channel.name}: ${e.message}`);
    }
  }

  console.log(`  📊 Total: ${totalSynced} Discord messages synced`);
  return totalSynced;
}

// ==================== MAIN ====================

async function main() {
  console.log("🚀 Mission Control Universal Sync");
  console.log("==================================");
  console.log(`Endpoint: ${SYNC_URL}`);
  console.log(`Started:  ${new Date().toISOString()}`);

  const results = {
    thoughts: 0,
    evaluations: 0,
    contentIdeas: 0,
    sessions: 0,
    cronJobs: 0,
    discordMessages: 0,
    errors: [],
  };

  // Run each sync independently — failures don't block others
  try {
    results.thoughts = await syncBrainDump();
  } catch (e) {
    console.error(`\n❌ BrainDump sync crashed: ${e.message}`);
    results.errors.push(`braindump: ${e.message}`);
  }

  try {
    results.evaluations = await syncEvaluations();
  } catch (e) {
    console.error(`\n❌ Evaluation sync crashed: ${e.message}`);
    results.errors.push(`evaluations: ${e.message}`);
  }

  try {
    results.contentIdeas = await syncContentIdeas();
  } catch (e) {
    console.error(`\n❌ Content ideas sync crashed: ${e.message}`);
    results.errors.push(`content: ${e.message}`);
  }

  try {
    results.sessions = await syncCalendar();
  } catch (e) {
    console.error(`\n❌ Calendar sync crashed: ${e.message}`);
    results.errors.push(`calendar: ${e.message}`);
  }

  try {
    results.cronJobs = await syncCronJobs();
  } catch (e) {
    console.error(`\n❌ Cron sync crashed: ${e.message}`);
    results.errors.push(`crons: ${e.message}`);
  }

  try {
    results.discordMessages = await syncDiscord();
  } catch (e) {
    console.error(`\n❌ Discord sync crashed: ${e.message}`);
    results.errors.push(`discord: ${e.message}`);
  }

  // Final summary
  console.log("\n==================================");
  console.log("✅ Sync Complete");
  console.log(`   Thoughts:      ${results.thoughts}`);
  console.log(`   Evaluations:   ${results.evaluations}`);
  console.log(`   Content Ideas: ${results.contentIdeas}`);
  console.log(`   Sessions:      ${results.sessions}`);
  console.log(`   Cron Jobs:     ${results.cronJobs}`);
  console.log(`   Discord Msgs:  ${results.discordMessages}`);
  if (results.errors.length > 0) {
    console.log(`   Errors:        ${results.errors.length}`);
    results.errors.forEach((e) => console.log(`     - ${e}`));
  }
  console.log(`Finished: ${new Date().toISOString()}`);

  // Log final summary as activity
  const total =
    results.thoughts + results.evaluations + results.contentIdeas + results.sessions + results.discordMessages;
  if (total > 0) {
    await logActivity(
      "Universal sync complete",
      `Synced ${results.thoughts} thoughts, ${results.evaluations} evaluations, ${results.contentIdeas} content ideas, ${results.sessions} sessions, ${results.cronJobs} cron jobs, ${results.discordMessages} discord messages`,
      results
    );
  }
}

main().catch((e) => {
  console.error("Fatal error:", e);
  process.exit(1);
});
