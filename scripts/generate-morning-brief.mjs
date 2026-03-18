#!/usr/bin/env node
/**
 * Morning Brief Aggregator
 * Generates the daily command brief for Mission Control
 * Called by Moltbot cron at 7:30 AM daily
 */

import { execSync } from "child_process";
import { readFileSync, existsSync } from "fs";

const CONVEX_URL = "https://YOUR_DEPLOYMENT.convex.cloud";
const SYNC_URL = "https://YOUR_DEPLOYMENT.convex.site/morning-brief";
const AUTH = "Bearer mission-control-sync-2026";

const today = new Date().toISOString().slice(0, 10);
const todayFormatted = new Date().toLocaleDateString("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

console.log(`☀️ Generating Morning Brief — ${todayFormatted}`);

// ── 1. Schedule (Google Calendar) ────────────────────────────

function getSchedule() {
  try {
    const calId = "YOUR_CALENDAR_ID";
    const raw = execSync(
      `gog calendar events "${calId}" --today --max 30 --json`,
      { encoding: "utf-8", timeout: 15000 }
    );
    const parsed = JSON.parse(raw);
    // gog returns { events: [...] } not a bare array
    const eventList = Array.isArray(parsed) ? parsed : (parsed.events || []);
    
    const sessions = eventList.map((e) => {
      const startTime = e.start?.dateTime || e.start;
      const endTime = e.end?.dateTime || e.end;
      const start = new Date(startTime);
      const end = new Date(endTime);
      const time = start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
      const duration = Math.round((end - start) / 60000);
      
      // Extract student name from summary
      const summary = e.summary || "";
      const studentMatch = summary.match(/(?:Tutoring|with)\s+(.+?)(?:\s*[-–—]|\s*$)/i);
      const student = studentMatch ? studentMatch[1].trim() : summary;
      
      // Guess subject from summary
      const subject = summary.toLowerCase().includes("french") ? "French" :
                      summary.toLowerCase().includes("math") ? "Math" :
                      summary.toLowerCase().includes("calc") ? "Calculus" :
                      summary.toLowerCase().includes("python") ? "Python" :
                      summary.toLowerCase().includes("act") ? "ACT Prep" :
                      "Session";

      return { student, subject, time, duration, prepStatus: "none" };
    });

    return { totalSessions: sessions.length, sessions };
  } catch (e) {
    console.error("⚠️ Calendar fetch failed:", e.message);
    return { totalSessions: 0, sessions: [] };
  }
}

// ── 2. Brain Dump ─────────────────────────────────────────────

function getBrainDump() {
  try {
    // Check processed thoughts
    const processedPath = `${process.env.HOME}/clawd/brain-dump/processed/${today}.json`;
    const yesterdayPath = `${process.env.HOME}/clawd/brain-dump/processed/${getYesterday()}.json`;
    
    let thoughts = [];
    if (existsSync(processedPath)) {
      thoughts = thoughts.concat(JSON.parse(readFileSync(processedPath, "utf-8")));
    }
    if (existsSync(yesterdayPath)) {
      thoughts = thoughts.concat(JSON.parse(readFileSync(yesterdayPath, "utf-8")));
    }

    const domains = [...new Set(thoughts.flatMap((t) => t.domains || []))];
    const gems = thoughts
      .filter((t) => t.sentiment === "exploratory" || t.rawText.length > 100)
      .slice(0, 3)
      .map((t) => ({
        text: t.processedSummary || t.rawText.slice(0, 120),
        domain: (t.domains || ["general"])[0],
      }));

    return {
      newThoughts: thoughts.length,
      themes: domains,
      gems,
      unresolvedItems: [],
    };
  } catch (e) {
    console.error("⚠️ Brain dump read failed:", e.message);
    return { newThoughts: 0, themes: [], gems: [], unresolvedItems: [] };
  }
}

function getYesterday() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

// ── 3. Compile & Push ─────────────────────────────────────────

async function main() {
  const schedule = getSchedule();
  const brainDump = getBrainDump();

  const brief = {
    date: today,
    schedule,
    cronDeliveries: [], // Will be enriched by Moltbot cron
    actionItems: [],
    brainDump,
    status: "ready",
  };

  // Push to Convex
  try {
    const res = await fetch(SYNC_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: AUTH,
      },
      body: JSON.stringify(brief),
    });

    if (res.ok) {
      console.log("✅ Brief pushed to Mission Control");
    } else {
      console.error("❌ Push failed:", res.status, await res.text());
    }
  } catch (e) {
    console.error("❌ Push failed:", e.message);
  }
}

main().catch(console.error);
