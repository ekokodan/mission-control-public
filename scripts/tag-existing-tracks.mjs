#!/usr/bin/env node
import { ConvexHttpClient } from "convex/browser";

const client = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

async function main() {
  console.log("🏷️  Tagging existing tracks as 'technical'...\n");

  // Get all tracks
  const tracks = await client.query("classroom:listTracks", {});

  let updated = 0;
  for (const track of tracks) {
    if (!track.category) {
      console.log(`✓ Tagging "${track.name}" as technical`);
      
      // Use internal patch API to update the track
      await client.mutation("classroom:patchTrack", {
        id: track._id,
        category: "technical",
      });
      
      updated++;
    } else {
      console.log(`  "${track.name}" already has category: ${track.category}`);
    }
  }

  console.log(`\n✅ Tagged ${updated} track${updated !== 1 ? 's' : ''} as technical`);
}

main().catch(console.error);
