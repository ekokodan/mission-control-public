#!/usr/bin/env node
/**
 * Migrate BrainDump data from JSON files into Convex
 * 
 * Source: ~/clawd/brain-dump/
 * Target: Convex tables (thoughts, quarterlyGoals, monthlyMilestones, weeklyStretches, accomplishments)
 * 
 * Run: npx convex dev --once && node scripts/migrate-braindump.mjs
 */

import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";
import fs from "fs";
import path from "path";

const CONVEX_URL = process.env.VITE_CONVEX_URL || "http://127.0.0.1:3210";
const BRAIN_DUMP_DIR = path.resolve(process.env.HOME, "clawd/brain-dump");

const client = new ConvexHttpClient(CONVEX_URL);

async function migrateThoughts() {
  const processedDir = path.join(BRAIN_DUMP_DIR, "processed");
  const triagePath = path.join(BRAIN_DUMP_DIR, "triage/triage-state.json");
  
  // Load triage states
  let triageStates = {};
  if (fs.existsSync(triagePath)) {
    triageStates = JSON.parse(fs.readFileSync(triagePath, "utf-8"));
    // triageStates is an object keyed by thought id
    if (Array.isArray(triageStates)) {
      const map = {};
      triageStates.forEach(t => { if (t.id) map[t.id] = t; });
      triageStates = map;
    }
  }
  
  const files = fs.readdirSync(processedDir).filter(f => f.endsWith(".json"));
  let totalThoughts = 0;
  
  for (const file of files) {
    const filePath = path.join(processedDir, file);
    const thoughts = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    const date = file.replace(".json", "");
    
    for (const thought of thoughts) {
      const triage = triageStates[thought.id] || {};
      
      try {
        await client.mutation(api.braindump.create, {
          rawText: thought.rawText || "",
          processedSummary: thought.processedSummary || undefined,
          domains: thought.domains || [],
          tags: thought.tags || [],
          status: thought.status || "raw",
          sentiment: thought.sentiment || "neutral",
          energy: thought.energy || triage.energy || "medium",
          capturedDate: date,
          source: thought.source || "apple-notes",
        });
        totalThoughts++;
      } catch (err) {
        console.error(`  ✗ Failed to migrate thought ${thought.id}:`, err.message);
      }
    }
    console.log(`  ✓ ${file}: ${thoughts.length} thoughts`);
  }
  
  console.log(`\n✅ Migrated ${totalThoughts} thoughts total\n`);
}

async function migrateGoals() {
  const goalsPath = path.join(BRAIN_DUMP_DIR, "planning/goals.json");
  if (!fs.existsSync(goalsPath)) { console.log("⏭ No goals file found"); return; }
  
  const goals = JSON.parse(fs.readFileSync(goalsPath, "utf-8"));
  let totalGoals = 0;
  let totalMilestones = 0;
  
  for (const goal of goals) {
    try {
      const goalId = await client.mutation(api.planning.createGoal, {
        title: goal.title,
        quarter: goal.quarter || "2026-Q1",
        description: goal.description || undefined,
        color: goal.color || undefined,
      });
      totalGoals++;
      
      // Migrate milestones
      if (goal.milestones) {
        for (const ms of goal.milestones) {
          try {
            await client.mutation(api.planning.createMilestone, {
              goalId,
              title: ms.title,
              month: ms.month || "2026-02",
            });
            totalMilestones++;
          } catch (err) {
            console.error(`  ✗ Failed to migrate milestone ${ms.id}:`, err.message);
          }
        }
      }
      console.log(`  ✓ Goal: ${goal.title} (${goal.milestones?.length || 0} milestones)`);
    } catch (err) {
      console.error(`  ✗ Failed to migrate goal ${goal.id}:`, err.message);
    }
  }
  
  console.log(`\n✅ Migrated ${totalGoals} goals, ${totalMilestones} milestones\n`);
}

async function migrateStretches() {
  const stretchesPath = path.join(BRAIN_DUMP_DIR, "planning/stretches.json");
  if (!fs.existsSync(stretchesPath)) { console.log("⏭ No stretches file found"); return; }
  
  const stretches = JSON.parse(fs.readFileSync(stretchesPath, "utf-8"));
  let total = 0;
  
  for (const stretch of stretches) {
    try {
      await client.mutation(api.planning.createStretch, {
        title: stretch.title,
        week: stretch.week || "2026-W07",
      });
      total++;
      console.log(`  ✓ Stretch: ${stretch.title}`);
    } catch (err) {
      console.error(`  ✗ Failed to migrate stretch ${stretch.id}:`, err.message);
    }
  }
  
  console.log(`\n✅ Migrated ${total} stretches\n`);
}

async function migrateAccomplishments() {
  const accPath = path.join(BRAIN_DUMP_DIR, "accomplishments/accomplishments.json");
  if (!fs.existsSync(accPath)) { console.log("⏭ No accomplishments file found"); return; }
  
  const accomplishments = JSON.parse(fs.readFileSync(accPath, "utf-8"));
  let total = 0;
  
  for (const acc of accomplishments) {
    try {
      await client.mutation(api.accomplishments.create, {
        title: acc.title,
        description: acc.description || undefined,
        domains: acc.domains || ["personal"],
        source: acc.source || "manual",
      });
      total++;
      console.log(`  ✓ Accomplishment: ${acc.title}`);
    } catch (err) {
      console.error(`  ✗ Failed to migrate accomplishment ${acc.id}:`, err.message);
    }
  }
  
  console.log(`\n✅ Migrated ${total} accomplishments\n`);
}

async function main() {
  console.log("🧠 BrainDump Data Migration");
  console.log(`Source: ${BRAIN_DUMP_DIR}`);
  console.log(`Target: ${CONVEX_URL}`);
  console.log("─".repeat(50));
  
  console.log("\n📝 Migrating thoughts...");
  await migrateThoughts();
  
  console.log("🎯 Migrating goals & milestones...");
  await migrateGoals();
  
  console.log("🏃 Migrating weekly stretches...");
  await migrateStretches();
  
  console.log("🏆 Migrating accomplishments...");
  await migrateAccomplishments();
  
  console.log("─".repeat(50));
  console.log("✅ Migration complete!");
}

main().catch(console.error);
