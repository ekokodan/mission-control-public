#!/usr/bin/env node
/**
 * seed-more-lessons.mjs — Seed 8 additional lessons into the Classroom.
 * Uses ConvexHttpClient to call classroom:upsertLesson for each.
 */
import { ConvexHttpClient } from "convex/browser";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const CONVEX_URL = process.env.CONVEX_URL || "http://127.0.0.1:3210";
const client = new ConvexHttpClient(CONVEX_URL);

const lessons = JSON.parse(readFileSync(join(__dirname, "seed-lessons-data.json"), "utf-8"));

async function main() {
  console.log(`Seeding ${lessons.length} lessons into Convex at ${CONVEX_URL}...`);
  let ok = 0;
  for (const lesson of lessons) {
    try {
      const id = await client.mutation("classroom:upsertLesson", lesson);
      console.log(`  ✅ [${lesson.trackSlug}] ${lesson.title} → ${id}`);
      ok++;
    } catch (err) {
      console.error(`  ❌ [${lesson.trackSlug}] ${lesson.title}: ${err.message}`);
    }
  }
  console.log(`\nDone: ${ok}/${lessons.length} lessons seeded.`);
}

main();
