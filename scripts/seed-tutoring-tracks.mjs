#!/usr/bin/env node
import { ConvexHttpClient } from "convex/browser";

const client = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

const tracks = [
  {
    slug: "cognitive-science",
    name: "🧠 Cognitive Science of Learning",
    description: "How the brain learns — memory, attention, cognitive load, schema formation. The science behind effective teaching.",
    icon: "🧠",
    color: "purple",
    order: 1,
    estimatedHours: 8,
    category: "tutoring",
  },
  {
    slug: "math-pedagogy",
    name: "🔢 Math Teaching Mastery",
    description: "Specific techniques for teaching mathematics — error diagnosis, visual anchoring, procedural vs conceptual understanding.",
    icon: "🔢",
    color: "blue",
    order: 2,
    estimatedHours: 6,
    category: "tutoring",
  },
  {
    slug: "language-pedagogy",
    name: "🗣️ Language Teaching Methods",
    description: "Evidence-based approaches to teaching languages — output hypothesis, recasting, comprehensible input, and more.",
    icon: "🗣️",
    color: "teal",
    order: 3,
    estimatedHours: 6,
    category: "tutoring",
  },
  {
    slug: "virtual-tutoring-craft",
    name: "💡 Virtual Tutoring Craft",
    description: "The art of 1-on-1 virtual instruction — scaffolding, session design, student engagement, and assessment strategies.",
    icon: "💡",
    color: "orange",
    order: 4,
    estimatedHours: 10,
    category: "tutoring",
  },
];

async function main() {
  console.log("🌱 Seeding tutoring tracks...\n");

  for (const track of tracks) {
    console.log(`✓ Creating track: ${track.name}`);
    await client.mutation("classroom:createTrack", track);
  }

  console.log("\n✅ Successfully created 4 tutoring tracks!");
}

main().catch(console.error);
