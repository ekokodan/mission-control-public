#!/usr/bin/env node
/**
 * Backfill Morning Briefs — scans ALL Discord channels for bot messages
 * and pushes enriched briefs to Convex for the last N days.
 */

import { execSync } from "child_process";

const SYNC_URL = "https://YOUR_DEPLOYMENT.convex.site/morning-brief";
const AUTH = "Bearer mission-control-sync-2026";
const BOT_ID = "YOUR_BOT_USER_ID"; // Moltbot user ID

// ALL channels where cron jobs deliver
const CHANNELS = [
  { id: "1466704399526133862", name: "#transcript-monitor", domain: "teaching" },
  { id: "1467772359753863209", name: "#session-eval", domain: "teaching" },
  { id: "1466971379349065809", name: "#content-creation", domain: "creative" },
  { id: "1469265800530759751", name: "#investing", domain: "ventures" },
  { id: "1469170054531776604", name: "#self-improvent", domain: "growth" },
  { id: "1467425174516404409", name: "#adhoc", domain: "ventures" },
  { id: "1467244964386963686", name: "#flow-project", domain: "creative" },
  { id: "1469366738931155196", name: "#brain-dump", domain: "growth" },
  { id: "1467380864496177163", name: "#improving-my-teaching", domain: "teaching" },
  { id: "1051705228250062931", name: "#general", domain: "command" },
  { id: "1466678797956022283", name: "#tb-artifact-helper", domain: "teaching" },
  { id: "1480349423690055823", name: "#profile-enrichment", domain: "teaching" },
  { id: "1466348410440257546", name: "#bridgecraft", domain: "creative" },
];

// Known cron job name patterns by channel
const CRON_NAME_MAP = {
  "#transcript-monitor": "Daily Transcript Monitor",
  "#session-eval": "Daily Session Evaluator",
  "#content-creation": "Content Research",
  "#investing": "Data Moat Intelligence",
  "#self-improvent": "Growth & Learning",
  "#adhoc": "Daily Business Briefing",
  "#flow-project": "Flow Intelligence Scan",
  "#brain-dump": "Brain Dump Digest",
  "#improving-my-teaching": "Teaching Growth",
  "#general": "Command / Research",
  "#tb-artifact-helper": "Session Prep Intel",
  "#profile-enrichment": "Nightly Profile Enrichment",
  "#bridgecraft": "Revolution Series / Bridgecraft",
};

function getDateStr(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

function readMessages(channelId, limit = 30) {
  try {
    const raw = execSync(
      `openclaw message read --channel discord --target ${channelId} --limit ${limit} --json 2>/dev/null`,
      { encoding: "utf-8", timeout: 15000 }
    );
    return JSON.parse(raw);
  } catch {
    // Fallback: try without --json
    try {
      const raw = execSync(
        `openclaw message read --channel discord --target ${channelId} --limit ${limit} 2>/dev/null`,
        { encoding: "utf-8", timeout: 15000 }
      );
      return raw;
    } catch {
      return null;
    }
  }
}

function getSchedule(dateStr) {
  try {
    const calId = "YOUR_CALENDAR_ID";
    const raw = execSync(
      `gog calendar events "${calId}" --from "${dateStr}" --to "${dateStr}T23:59:59" --max 30 --json`,
      { encoding: "utf-8", timeout: 15000 }
    );
    const parsed = JSON.parse(raw);
    const events = Array.isArray(parsed) ? parsed : (parsed.events || []);
    const sessions = events.map(e => {
      const start = new Date(e.start?.dateTime || e.start);
      return {
        student: (e.summary || "").replace(/ThinkBridge\s*[-–—]\s*Tutoring\s*/i, "").replace(/\s*[-–—].*$/, "").trim() || e.summary,
        subject: "Session",
        time: start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        duration: 60,
        prepStatus: "none",
      };
    });
    return { totalSessions: sessions.length, sessions };
  } catch {
    return { totalSessions: 0, sessions: [] };
  }
}

async function main() {
  const days = parseInt(process.argv[2] || "7");
  console.log(`📅 Backfilling ${days} days of Morning Briefs...\n`);

  for (let i = 0; i < days; i++) {
    const dateStr = getDateStr(i);
    console.log(`\n${"=".repeat(60)}`);
    console.log(`📆 ${dateStr}`);
    console.log(`${"=".repeat(60)}`);

    const deliveries = [];

    // Scan each channel for bot messages on this date
    for (const ch of CHANNELS) {
      try {
        const raw = execSync(
          `openclaw message search --channel discord --target ${ch.id} --author-id ${BOT_ID} --limit 20 --json 2>/dev/null || true`,
          { encoding: "utf-8", timeout: 20000 }
        );

        let messages;
        try {
          messages = JSON.parse(raw);
          if (!Array.isArray(messages)) messages = messages.messages || messages.results || [];
        } catch {
          continue;
        }

        // Filter to messages from this date
        const dayMessages = messages.filter(m => {
          const ts = m.timestamp || m.createdAt || m.created_at;
          if (!ts) return false;
          const msgDate = new Date(typeof ts === "number" ? ts : ts).toISOString().slice(0, 10);
          return msgDate === dateStr;
        });

        for (const msg of dayMessages) {
          const content = msg.content || msg.text || "";
          if (content.length < 50) continue; // Skip short messages (reactions, etc.)

          deliveries.push({
            cronJobName: CRON_NAME_MAP[ch.name] || ch.name,
            channel: ch.name,
            channelId: ch.id,
            deliveredAt: new Date(msg.timestamp || msg.createdAt || msg.created_at).getTime(),
            domain: ch.domain,
            summary: content.slice(0, 120).replace(/\n/g, " "),
            fullContent: content.slice(0, 4000),
            messageId: msg.id || msg.messageId || "",
            starred: false,
          });
        }
      } catch (e) {
        // Channel read failed, skip
      }
    }

    console.log(`  Found ${deliveries.length} deliveries`);

    if (deliveries.length === 0) {
      console.log("  ⏭️  Skipping (no deliveries found)");
      continue;
    }

    // Get schedule for this date
    const schedule = getSchedule(dateStr);

    const brief = {
      date: dateStr,
      schedule,
      cronDeliveries: deliveries,
      actionItems: [],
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
        console.log(`  ✅ Pushed ${deliveries.length} deliveries, ${schedule.totalSessions} sessions`);
      } else {
        console.error(`  ❌ Push failed: ${res.status} ${await res.text()}`);
      }
    } catch (e) {
      console.error(`  ❌ Push error: ${e.message}`);
    }
  }
}

main().catch(console.error);
