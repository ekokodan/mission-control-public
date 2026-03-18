#!/usr/bin/env node
import { ConvexHttpClient } from "convex/browser";
const client = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

// Upgrade "Prompt Engineering That Actually Works" with interactive blocks
const blocks = [
  {
    type: "text",
    markdown: `# Prompt Engineering That Actually Works

Most "prompt engineering" advice boils down to "be specific." That's true but useless — like telling a chef to "use good ingredients." This lesson covers the structural patterns that produce reliable, repeatable AI output.

## The Three Layers of a Prompt

Every effective prompt has three layers, whether explicit or implied:

**1. Context (Who)** — What role should the AI play? What constraints exist?
**2. Task (What)** — What specific output do you need?
**3. Format (How)** — What structure should the response take?

Most people only specify layer 2 and wonder why results are inconsistent.`
  },
  {
    type: "quiz",
    question: "A user types: \"Write me a blog post about AI.\" Which layers of a good prompt are they missing?",
    options: [
      "Context and Format — they didn't specify role or output structure",
      "Only Format — the task is clear enough",
      "Only Context — the format is implied",
      "None — this is a perfectly good prompt"
    ],
    correctIndex: 0,
    explanation: "The prompt only specifies the task (\"write a blog post about AI\"). It's missing Context (who should the AI be? an expert? a beginner-friendly writer?) and Format (how long? what structure? headers? conversational or formal?). Adding these layers would dramatically improve output quality."
  },
  {
    type: "text",
    markdown: `## Pattern 1: Chain-of-Thought (CoT)

Instead of asking for an answer, ask for the reasoning process:

- Bad: "What's the best database for this use case?"
- Good: "Analyze this use case step by step. Consider read/write patterns, scale requirements, consistency needs, and team expertise. Then recommend a database with your reasoning."

CoT works because it forces the model to decompose complex problems rather than pattern-matching to a cached answer.

## Pattern 2: Few-Shot Examples

When you need a specific output format, show 2-3 examples instead of describing the format:

\`\`\`
Convert these descriptions to structured data:

"Sarah, 28, from Toronto, works in finance" →
{"name": "Sarah", "age": 28, "city": "Toronto", "industry": "finance"}

"Marcus, senior dev, Bay Area, 5 years experience" →
{"name": "Marcus", "role": "senior dev", "location": "Bay Area", "experience": "5 years"}

Now convert: "Jennifer, product manager, NYC, ex-Google"
\`\`\`

The model infers your schema from examples more reliably than from descriptions.`
  },
  {
    type: "callout",
    variant: "insight",
    markdown: "Few-shot examples are the single most underused prompting technique. People write 3 paragraphs explaining their desired format when 2 examples would do the job better and use fewer tokens."
  },
  {
    type: "quiz",
    question: "Why does Chain-of-Thought (CoT) prompting produce better results?",
    options: [
      "It uses more tokens, so the model tries harder",
      "It forces step-by-step reasoning instead of pattern-matching",
      "It activates a special reasoning mode in the model",
      "It works better because longer prompts are always better"
    ],
    correctIndex: 1,
    explanation: "CoT forces the model to decompose complex problems into steps rather than jumping to a cached pattern. By explicitly asking for reasoning, you make the model show its work — which both improves accuracy and helps you spot where reasoning goes wrong."
  },
  {
    type: "text",
    markdown: `## Pattern 3: System vs User Prompts

In API usage, system prompts set *persistent behavior* while user prompts set *task-specific intent*:

- **System:** "You are a code reviewer. Always check for: security vulnerabilities, performance issues, readability. Format findings as a table with severity, location, and fix."
- **User:** "Review this Python function: [code]"

This separation lets you reuse system prompts across many tasks.

## Pattern 4: Structured Output

When you need parseable data, use JSON mode or explicitly request structure:

"Respond ONLY with valid JSON matching this schema: { analysis: string, score: number, recommendations: string[] }"

This eliminates the need to parse natural language responses and makes AI output programmatically useful.`
  },
  {
    type: "reflection",
    prompt: "Think about your last 3 interactions with an AI. Did you specify all three layers (Context, Task, Format)? Which layer do you most often skip?"
  },
  {
    type: "text",
    markdown: `## Pattern 5: Constraint Stacking

Layer multiple constraints to narrow the output space:

"Write a product description that:
- Is exactly 3 sentences
- Mentions the price ($49) naturally
- Uses no adjectives with more than 2 syllables
- Ends with a call to action"

More constraints = more predictable output. This is counterintuitive — people think constraints limit creativity, but they actually channel it.

## When Prompts Fail

If a prompt consistently produces bad output:
1. Check if the task is actually within the model's capability
2. Add more examples (few-shot)
3. Break the task into smaller sub-tasks (decomposition)
4. Try a different model (some are better at certain tasks)
5. Check your temperature setting (lower = more deterministic)`
  },
  {
    type: "callout",
    variant: "tip",
    markdown: "When debugging a prompt, change ONE thing at a time. If you change the system prompt, add examples, AND switch models simultaneously, you won't know what fixed (or broke) it."
  },
  {
    type: "checkpoint",
    question: "You need an AI to generate 10 product names that are exactly 2 words each, all starting with the letter 'B'. Which prompting pattern is most important here?",
    options: [
      "Chain-of-Thought — ask it to reason through each name",
      "Few-Shot — show 2-3 example names that match",
      "Constraint Stacking — list all requirements explicitly",
      "System Prompt — set a naming expert role"
    ],
    correctIndex: 2,
    explanation: "When you have multiple specific format requirements (2 words, starts with 'B', exactly 10), Constraint Stacking is the key pattern. List every requirement explicitly and the model will try to satisfy all of them. Few-shot could help too, but the constraints themselves are what matter most here."
  },
  {
    type: "text",
    markdown: `## The Meta-Skill

The real skill isn't writing one perfect prompt — it's building a *library* of reliable prompts for your recurring tasks, testing them against edge cases, and iterating. Treat prompts like code: version them, test them, and refactor them.`
  }
];

async function main() {
  try {
    const id = await client.mutation("classroom:upsertLesson", {
      trackSlug: "ai-fundamentals",
      slug: "prompt-engineering-patterns",
      title: "Prompt Engineering That Actually Works",
      subtitle: "Beyond 'be specific' — structural patterns for reliable AI output",
      order: 4,
      estimatedMinutes: 45,
      difficulty: "intermediate",
      generatedBy: "manual",
      blocks: blocks,
      content: "See blocks for interactive content.",
      keyTakeaways: [
        "Chain-of-thought prompting forces step-by-step reasoning",
        "Few-shot examples beat long instructions for format control",
        "System prompts set persistent behavior; user prompts set task-specific intent",
        "Temperature and top-p control creativity vs determinism",
        "Structured output (JSON mode) eliminates parsing headaches"
      ],
      practicePrompt: "Take a task you regularly do with AI. Write 3 different prompts: zero-shot, few-shot, and chain-of-thought. Compare outputs. Which produced the most reliable result?"
    });
    console.log("✅ Upgraded lesson with blocks →", id);
  } catch (err) {
    console.error("❌ Failed:", err.message);
  }
}

main();
