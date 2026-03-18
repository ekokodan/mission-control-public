import { ConvexHttpClient } from "convex/browser";

const client = new ConvexHttpClient('https://YOUR_DEPLOYMENT.convex.cloud');

const lesson = {
  trackSlug: "advanced-ai",
  slug: "how-llms-generate-text",
  title: "How LLMs Actually Generate Text",
  subtitle: "The sampling problem: why temperature and top-p control creativity (and hallucinations)",
  order: 7,
  estimatedMinutes: 25,
  difficulty: "intermediate",
  content: "Understanding how language models choose words — and why that choice is never deterministic.",
  keyTakeaways: [
    "LLMs predict probability distributions, not specific words",
    "Sampling strategies (greedy, temperature, top-p) control creativity vs accuracy",
    "Temperature 0 is deterministic; temperature 1+ is creative (and risky)",
    "Top-p (nucleus sampling) is better than pure temperature for controlled randomness",
    "Every AI product decision involves a sampling tradeoff"
  ],
  generatedBy: "cron:classroom-lesson-gen",
  blocks: [
    {
      type: "text",
      markdown: `## You Don't Choose Words. You Sample Them.

When you type a prompt into Claude or GPT, you think: "The model will figure out the best response."

What actually happens: the model computes **probability scores** for every word in its vocabulary (50,000+ tokens), ranks them, and then… **rolls a weighted dice**.

LLMs don't write. They **sample**.

That's why the same prompt can produce different outputs. It's not a bug. It's the design.`
    },
    {
      type: "text",
      markdown: `## The Prediction is a Distribution

After processing your prompt, the model outputs a probability distribution:

\`\`\`
"The" → 35%
"A" → 18%
"In" → 12%
"For" → 8%
"But" → 6%
… (50,000 more tokens with smaller probabilities)
\`\`\`

It knows **every possible next token** and how likely each one is. But it has to pick **exactly one**.

How does it choose?`
    },
    {
      type: "quiz",
      question: "If the model always picks the token with the highest probability, what happens?",
      options: [
        "The output is maximally accurate and creative",
        "The output is deterministic and repetitive",
        "The model runs faster since it doesn't need to compute probabilities",
        "The output becomes unpredictable and hallucinatory"
      ],
      correctIndex: 1,
      explanation: "Always picking the highest probability token is called **greedy decoding**. It's fast and deterministic, but it makes the model boring and repetitive. Real language has variation — humans don't always say the most predictable thing. Greedy decoding produces stilted, mechanical text that loops into the same patterns."
    },
    {
      type: "text",
      markdown: `## Sampling Strategy #1: Greedy Decoding

**Rule:** Always pick the token with the highest probability.

**Pros:**
- Deterministic (same input = same output)
- Fast (no randomness = no sampling overhead)
- Safe (rarely hallucinates)

**Cons:**
- Repetitive and robotic
- Gets stuck in loops ("very very very very…")
- No creativity — feels like template text

**When to use it:** When accuracy matters more than style. Entity extraction, structured output, classification.`
    },
    {
      type: "callout",
      variant: "tip",
      markdown: "In OpenAI's API, set `temperature=0` to enable greedy decoding. In Claude, the closest equivalent is `temperature=0.0` (though true greedy isn't guaranteed)."
    },
    {
      type: "text",
      markdown: `## Sampling Strategy #2: Temperature Sampling

**Rule:** Apply a "temperature" to the probability distribution, then sample randomly.

Temperature is a number (usually 0 to 2):
- **Temperature 0:** Greedy (always pick the top token)
- **Temperature 1:** Sample from the raw distribution (normal creativity)
- **Temperature 1.5+:** Flatten the distribution (boost long-tail tokens, more creative/chaotic)

Here's what happens at temperature 1.5:

\`\`\`
Original probabilities:
"The" → 35%  →  becomes → 28%
"A" → 18%    →  becomes → 22%
"In" → 12%   →  becomes → 18%
"Banana" → 0.001% → becomes → 2%
\`\`\`

Higher temperature = more weight to unlikely tokens = more surprises (and hallucinations).`
    },
    {
      type: "code",
      language: "python",
      description: "Temperature in action (OpenAI API)",
      code: `import openai

# Conservative (factual, predictable)
response = openai.ChatCompletion.create(
    model="gpt-4",
    messages=[{"role": "user", "content": "Explain caching"}],
    temperature=0.3
)

# Creative (varied phrasing, more personality)
response = openai.ChatCompletion.create(
    model="gpt-4",
    messages=[{"role": "user", "content": "Explain caching"}],
    temperature=1.2
)

# Chaotic (hallucination risk increases)
response = openai.ChatCompletion.create(
    model="gpt-4",
    messages=[{"role": "user", "content": "Explain caching"}],
    temperature=2.0
)`
    },
    {
      type: "callout",
      variant: "warning",
      markdown: "Temperature above 1.5 is almost always a mistake. You'll get creative output, sure — but also nonsense, made-up facts, and broken reasoning. For production, stay between 0.2 and 1.2."
    },
    {
      type: "quiz",
      question: "You're building a student progress report generator. You want varied phrasing but zero factual errors. What's the best temperature?",
      options: [
        "0 (greedy decoding)",
        "0.5 (low creativity)",
        "1.0 (standard creativity)",
        "1.8 (high creativity)"
      ],
      correctIndex: 1,
      explanation: "Temperature 0.5 is the sweet spot for factual content with slight variation. It won't hallucinate student data (unlike 1.8), but it won't sound robotic (unlike 0). For any task involving user data or facts you can't afford to get wrong, stay in the 0.3-0.7 range."
    },
    {
      type: "text",
      markdown: `## Sampling Strategy #3: Top-P (Nucleus Sampling)

Temperature has a problem: it affects **all tokens equally**. Even at temperature 0.5, absurd tokens still get a tiny boost.

**Top-P** solves this by setting a **cumulative probability threshold**.

Instead of "boost low-probability tokens," it says: "Only sample from the smallest set of tokens whose probabilities add up to P."

Example with **top-p = 0.9**:

\`\`\`
"The" → 35%    ✅ (cumulative: 35%)
"A" → 18%      ✅ (cumulative: 53%)
"In" → 12%     ✅ (cumulative: 65%)
"For" → 8%     ✅ (cumulative: 73%)
"But" → 6%     ✅ (cumulative: 79%)
"However" → 5% ✅ (cumulative: 84%)
"Because" → 4% ✅ (cumulative: 88%)
"Although" → 3% ✅ (cumulative: 91%) — STOP, we hit 90%
"Banana" → 0.001% ❌ (excluded)
\`\`\`

Now sample randomly from that **nucleus** of high-probability tokens.`
    },
    {
      type: "callout",
      variant: "insight",
      markdown: "Top-p is better than temperature for most use cases because it adapts to the situation. When the model is confident (one clear best token), it acts conservatively. When the model is uncertain (many good options), it explores more."
    },
    {
      type: "text",
      markdown: `## Temperature vs Top-P: When to Use Each

| Scenario | Temperature | Top-P | Why |
|----------|-------------|-------|-----|
| Factual Q&A | 0 - 0.3 | 0.8 - 0.9 | Minimize hallucinations |
| Creative writing | 0.9 - 1.2 | 0.95 | Controlled creativity |
| Code generation | 0.2 - 0.5 | 0.9 | Syntax matters, small variation OK |
| Brainstorming | 1.0 - 1.5 | 0.95 - 1.0 | High variation, constrained to plausible ideas |
| Translation | 0.3 - 0.7 | 0.9 | Accuracy > creativity |

**General rule:** Use **top-p** by default (0.9 is a safe starting point). Reserve **temperature** for when you specifically want chaos or extreme determinism.`
    },
    {
      type: "reflection",
      prompt: "Think about ThinkBridge's Session Builder Pro — it generates lesson plans, worksheets, and interactive artifacts. What sampling settings would you use, and why? Where would you prioritize accuracy over creativity?"
    },
    {
      type: "text",
      markdown: `## The Sampling Tradeoff

Every AI product is built on this tension:

**High creativity = High hallucination risk**

You can't have a model that's wildly creative **and** perfectly factual. Sampling is always a compromise:

- Too conservative (low temp, low top-p) → Boring, repetitive, predictable
- Too creative (high temp, high top-p) → Surprising, varied, but occasionally nonsensical

The trick is knowing **where in your product** you can tolerate hallucinations.

Examples:
- **Email subject line generator:** High creativity OK (user will edit it)
- **Student grade calculator:** Zero tolerance for hallucinations (must be exact)
- **Lesson hook generator:** Medium creativity (engaging but not misleading)

You tune sampling per feature, not per product.`
    },
    {
      type: "callout",
      variant: "warning",
      markdown: "Never use high temperature with prompts that return structured data (JSON, SQL). The model might generate invalid syntax. For structured output, always use temperature ≤ 0.5 or constrained decoding."
    },
    {
      type: "quiz",
      question: "Daniel's ThinkChamber micro-coach generates motivational messages for students. He wants varied phrasing but no fake statistics. What's the safest approach?",
      options: [
        "Temperature 0, top-p 0.8 (deterministic base, slight variation)",
        "Temperature 1.2, top-p 0.95 (creative but constrained)",
        "Temperature 0.6, top-p 0.9 (moderate creativity, high-quality nucleus)",
        "Temperature 2.0, top-p 1.0 (maximum creativity)"
      ],
      correctIndex: 2,
      explanation: "Temperature 0.6 with top-p 0.9 gives you **controlled creativity**. The messages will sound varied and motivational (not robotic) but won't invent statistics or facts. Option A is too conservative (boring messages). Option B risks hallucinations. Option D is chaos."
    },
    {
      type: "text",
      markdown: `## Bonus: Why Repeating Prompts Give Different Outputs

Now you know the answer: **because sampling is random**.

Even at the same temperature and top-p, the model rolls a weighted dice each time. If "The" has a 35% chance of being chosen, that means **65% of the time it picks something else**.

This is why:
- Running the same prompt twice gives different essays
- Claude's "regenerate response" button exists
- AI systems need retry logic for edge cases

**Determinism requires temperature 0** (greedy decoding). Anything else is probabilistic.`
    },
    {
      type: "callout",
      variant: "info",
      markdown: "Some APIs offer a `seed` parameter for reproducible sampling (OpenAI GPT-4 Turbo). This lets you get the same random output across multiple runs — useful for debugging and testing."
    },
    {
      type: "text",
      markdown: `## Takeaways

You've learned the core sampling problem:

1. **LLMs predict probabilities, not words** — every token gets a score
2. **Greedy decoding** (temp 0) is deterministic but boring
3. **Temperature** flattens the distribution — higher temp = more creativity + more risk
4. **Top-p** (nucleus sampling) is smarter than raw temperature — it adapts to confidence
5. **Every AI product feature needs its own sampling tuning** — no one-size-fits-all

Next time you call an LLM API, you'll know exactly what those temperature and top_p parameters are doing under the hood.

And when someone asks "why did the AI say something different this time?" — you can explain the dice.`
    },
    {
      type: "checkpoint",
      question: "You're building an AI-powered flashcard generator for ThinkBridge. It takes a lesson transcript and generates question/answer pairs. Students will study from these cards, so factual accuracy is critical, but you want varied phrasing so cards don't feel repetitive. What's the best sampling configuration?",
      options: [
        "Temperature 0, top-p 0.8 — deterministic with slight token variation",
        "Temperature 0.4, top-p 0.85 — low creativity, high-quality nucleus",
        "Temperature 1.0, top-p 0.95 — standard creativity, wide nucleus",
        "Temperature 1.5, top-p 1.0 — high creativity, no token filtering"
      ],
      correctIndex: 1,
      explanation: "Temperature 0.4 with top-p 0.85 is the sweet spot for **factual content with variation**. It's creative enough that cards won't sound identical (avoiding robotic repetition), but conservative enough that it won't hallucinate fake math formulas or incorrect French conjugations. Option A is too deterministic (cards will feel samey). Option C risks occasional factual errors. Option D is dangerous — you'll get creative phrasing, sure, but also invented facts."
    }
  ]
};

async function insertLesson() {
  try {
    console.log("🎓 Inserting lesson:", lesson.title);
    const result = await client.mutation("classroom:upsertLesson", lesson);
    console.log("✅ Lesson inserted successfully!");
    console.log("📊 Result:", result);
  } catch (error) {
    console.error("❌ Failed to insert lesson:", error);
    process.exit(1);
  }
}

insertLesson();
