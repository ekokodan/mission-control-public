import { ConvexHttpClient } from "convex/browser";
const client = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

async function main() {
  await client.mutation("classroom:upsertLesson", {
    trackSlug: "ai-fundamentals",
    slug: "tokens-the-atoms-of-ai",
    title: "Tokens: The Atoms of AI",
    subtitle: "Why AI doesn't read words — and what it reads instead",
    order: 1,
    estimatedMinutes: 20,
    difficulty: "beginner",
    content: "Understanding tokenization — the invisible step that determines everything about how AI processes language.",
    generatedBy: "molt-initial-seed",
    keyTakeaways: [
      "AI models don't process words — they process tokens (subword chunks)",
      "Tokenization directly affects cost, context windows, and multilingual performance",
      "Different tokenizers produce different token counts for the same text",
      "Understanding tokens gives you control over prompt engineering and cost optimization"
    ],
    practicePrompt: "Open a tokenizer tool and compare token counts for English vs. French. What patterns do you notice?",
    blocks: [
      { type: "text", markdown: "## You're Paying Per Token — But What IS a Token?\n\nEvery time you send a message to Claude, GPT, or Gemini, you're charged per token. Your AI Project will bill per token. YourBrand AI features will cost per token.\n\nBut **a token is not a word.** The word \"uncomfortable\" is one word but typically 3 tokens: un + comfort + able. \"cat\" is one token. The French \"aujourd'hui\" might be 4+ tokens.\n\nThis invisible splitting — **tokenization** — happens before the AI begins to think. It determines how much you pay, how much context the AI sees, and how well it handles different languages." },
      { type: "callout", variant: "insight", markdown: "This is why AI performs worse in French than English — French tokenizes into *more* tokens per sentence, eating up context faster and costing more processing power per word." },
      { type: "text", markdown: "## How Tokenization Works\n\nModern AI uses **Byte Pair Encoding (BPE)** — a compression algorithm that learns common character sequences:\n\n1. Start with every character as its own token\n2. Find the most frequent adjacent pair\n3. Merge them into one new token\n4. Repeat thousands of times\n\nResult: common words like \"the\" become single tokens. Rare words get split into pieces. \"YourBrand\" might tokenize as Think + Bridge — neither part is rare, but the compound isn't common enough for its own token." },
      { type: "quiz", question: "Building a Your AI Project cost calculator. Student types 'I want to learn about artificial intelligence.' Token count?", options: ["8 (same as word count)", "10-12 (slightly more)", "20+ (way more)", "6 (AI compresses it)"], correctIndex: 1, explanation: "Common English text is typically 1.2-1.5x the word count in tokens. Common words are single tokens. 'artificial' and 'intelligence' are common enough to be 1-2 tokens each. Useful mental model: ~1.3x for English, ~1.5-2x for French." },
      { type: "text", markdown: "## Context Windows: AI's Short-Term Memory\n\nEvery model has a max token count it can see at once:\n\n| Model | Window | ~Words |\n|-------|--------|--------|\n| GPT-4o | 128K | ~96K |\n| Claude Sonnet | 200K | ~150K |\n| Gemini 1.5 Pro | 2M | ~1.5M |\n\nPrompt + response must fit. Exceed it and the model is *blind* to the overflow.\n\nFor YourBrand: one tutoring transcript = 3,000-5,000 tokens. Ten sessions = 30-50K tokens of context before you've asked a question." },
      { type: "callout", variant: "tip", markdown: "Estimate token budgets: prompt template + dynamic context + expected response. Leave 20% headroom." },
      { type: "code", language: "python", code: "import tiktoken\nenc = tiktoken.get_encoding(\"cl100k_base\")\n\nen = \"The student solved the equation correctly\"\nfr = \"L'eleve a resolu l'equation correctement\"\n\nprint(f\"English: {len(enc.encode(en))} tokens / {len(en.split())} words\")\nprint(f\"French:  {len(enc.encode(fr))} tokens / {len(fr.split())} words\")\n# English: ~7 tokens for 6 words (1.17x)\n# French:  ~11 tokens for 5 words (2.2x)", description: "Comparing token counts between English and French" },
      { type: "text", markdown: "## Why This Matters\n\n**Cost:** \"Can you please help me summarize...\" (15 tokens of preamble) vs \"Summarize:\" (2 tokens). At scale, this compounds.\n\n**Multilingual:** French costs ~1.5-2x more tokens. Your pricing needs to account for this.\n\n**Architecture:** Understanding tokens tells you when you need RAG vs. in-context. Can your data fit? Math it out." },
      { type: "quiz", question: "YourBrand transcript analyzer. Each transcript ~4,000 tokens. Want to analyze 10 sessions with Claude (200K context). Approach?", options: ["All 10 in one prompt — 40K fits in 200K", "Summarize each first, then analyze", "RAG for relevant sections only", "Analyze each separately, combine"], correctIndex: 0, explanation: "40K tokens = 20% of Claude's window. Plenty of room. RAG adds complexity without benefit here. Break-even for RAG: ~40-50 transcripts. Do the math before adding architecture." },
      { type: "reflection", prompt: "Your AI Project's CLEAR framework teaches kids to be concise in prompts. How does tokenization change how you'd explain that to a 10-year-old?" },
      { type: "text", markdown: "## The Big Picture\n\nTokenization is the first translation: Text -> tokens -> numbers -> the model's world. Understanding tokens = pricing accurately, efficient prompts, handling multilingual content, choosing the right architecture.\n\nYou're not just a user. You're an engineer building on AI. Tokens are your raw material." },
      { type: "checkpoint", question: "Weekly bilingual progress summaries: 500 tokens each, 50 students, $3/M tokens. Monthly cost and best optimization?", options: ["$0.30 — generate only on request", "$0.40 — cache English, translate French on demand", "$3.00 — smaller model for French", "$0.60 — both languages weekly for all"], correctIndex: 1, explanation: "50 x 4 weeks x 500 tokens x 2 languages = 200K tokens = $0.60 unoptimized. Cache English, generate French only when francophone parents open it. Product thinking + token economics." }
    ]
  });
  console.log("✅ ai-fundamentals/tokens-the-atoms-of-ai");
}

main().then(() => process.exit()).catch(e => { console.error(e); process.exit(1); });
