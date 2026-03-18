#!/usr/bin/env node
/**
 * list-lessons.mjs — List all lessons or lessons for a track
 * 
 * Usage:
 *   node scripts/list-lessons.mjs                     # All lessons
 *   node scripts/list-lessons.mjs ai-models            # Lessons for a track
 */

import { ConvexHttpClient } from "convex/browser";

const CONVEX_URL = process.env.CONVEX_URL || "http://127.0.0.1:3210";
const client = new ConvexHttpClient(CONVEX_URL);

async function main() {
  const trackSlug = process.argv[2];
  
  // Get all tracks
  const tracks = await client.query("classroom:listTracks");
  
  if (trackSlug) {
    // Show lessons for specific track
    const track = await client.query("classroom:getTrack", { slug: trackSlug });
    if (!track) {
      console.error(`Track not found: ${trackSlug}`);
      process.exit(1);
    }
    console.log(`\n📚 ${track.name} (${track.slug})`);
    console.log(`   ${track.lessons.length} lessons\n`);
    for (const l of track.lessons) {
      const status = l.progress?.status === "completed" ? "✅" : "  ";
      console.log(`  ${status} ${String(l.order).padStart(2, "0")}. ${l.title} [${l.difficulty}] ~${l.estimatedMinutes}min`);
    }
  } else {
    // Show all tracks with lesson counts
    console.log("\n📚 Classroom Library\n");
    for (const t of tracks) {
      console.log(`  ${t.icon} ${t.name} (${t.slug}) — ${t.lessonsCount} lessons, ~${t.estimatedHours}h`);
    }
    console.log(`\n  Total: ${tracks.reduce((s, t) => s + t.lessonsCount, 0)} lessons across ${tracks.length} tracks\n`);
  }
}

main().catch(console.error);
