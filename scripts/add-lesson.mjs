#!/usr/bin/env node
/**
 * add-lesson.mjs — CLI to add a lesson to the Classroom via Convex
 * 
 * Usage (pipe JSON):
 *   echo '{"trackSlug":"ai-models","slug":"embeddings-101",...}' | node scripts/add-lesson.mjs
 * 
 * Or with a file:
 *   node scripts/add-lesson.mjs < lesson.json
 * 
 * Required fields: trackSlug, slug, title, order, estimatedMinutes, difficulty, content
 * Optional: subtitle, codeExamples, keyTakeaways, practicePrompt, furtherReading, generatedBy
 */

import { ConvexHttpClient } from "convex/browser";

const CONVEX_URL = process.env.CONVEX_URL || "http://127.0.0.1:3210";
const client = new ConvexHttpClient(CONVEX_URL);

async function main() {
  // Read JSON from stdin
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  const input = Buffer.concat(chunks).toString().trim();
  
  if (!input) {
    console.error("Error: No JSON input provided on stdin");
    process.exit(1);
  }
  
  let lesson;
  try {
    lesson = JSON.parse(input);
  } catch (e) {
    console.error("Error: Invalid JSON:", e.message);
    process.exit(1);
  }
  
  // Validate required fields
  const required = ["trackSlug", "slug", "title", "order", "estimatedMinutes", "difficulty", "content"];
  for (const field of required) {
    if (!lesson[field] && lesson[field] !== 0) {
      console.error(`Error: Missing required field: ${field}`);
      process.exit(1);
    }
  }
  
  // Validate difficulty
  const validDifficulty = ["beginner", "intermediate", "advanced"];
  if (!validDifficulty.includes(lesson.difficulty)) {
    console.error(`Error: difficulty must be one of: ${validDifficulty.join(", ")}`);
    process.exit(1);
  }
  
  try {
    const id = await client.mutation("classroom:upsertLesson", lesson);
    console.log(JSON.stringify({ ok: true, id, slug: lesson.slug, title: lesson.title }));
  } catch (e) {
    console.error("Error creating lesson:", e.message);
    process.exit(1);
  }
}

main();
