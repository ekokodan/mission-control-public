#!/usr/bin/env node
import { ConvexHttpClient } from "convex/browser";

const client = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

// ==================== COGNITIVE SCIENCE TRACK ====================

const cognitiveScienceLessons = [
  {
    trackSlug: "cognitive-science",
    slug: "clt-the-bottleneck",
    title: "CLT Part 1: The Bottleneck",
    subtitle: "Why working memory is the gatekeeper of learning",
    order: 1,
    estimatedMinutes: 15,
    difficulty: "beginner",
    content: "Introduction to Cognitive Load Theory and the limitations of working memory.",
    blocks: [
      {
        type: "text",
        markdown: "## The Moment Everything Clicked\n\nYou're explaining how to solve $2x + 5 = 13$. Your student nods along. Then you ask them to try $3x - 7 = 20$.\n\nBlank stare.\n\n\"Wait, what do I do first?\"\n\nThey understood the *first* example. But they couldn't transfer it. Why?"
      },
      {
        type: "callout",
        variant: "insight",
        markdown: "The answer isn't \"they're not paying attention.\" The answer is **cognitive load theory** — and once you understand it, you'll never teach the same way again."
      },
      {
        type: "text",
        markdown: "## Working Memory: The Bottleneck\n\nYour brain has two types of memory:\n\n- **Long-term memory:** Massive, permanent storage. Everything you *know*.\n- **Working memory:** Tiny, fragile scratchpad. Where you *think*.\n\nWorking memory can hold **4±1 items** at a time. That's it.\n\nWhen you ask a student to solve $3x - 7 = 20$, here's what their working memory is juggling:\n\n1. What does \"solve for x\" mean?\n2. What operation cancels subtraction?\n3. Do I add 7 to both sides?\n4. What's 20 + 7?\n5. Now divide both sides by... 3?\n6. What's 27 ÷ 3?\n\nThat's **6 items**. Their working memory just overflowed."
      },
      {
        type: "quiz",
        question: "A student struggles with this problem: 'If a train travels 60 km in 45 minutes, what's its speed in km/h?' What's the MOST likely cognitive load issue?",
        options: [
          "They don't know the formula for speed",
          "They're holding too many conversions and steps simultaneously",
          "The word problem is too abstract",
          "They can't do division"
        ],
        correctIndex: 1,
        explanation: "This problem requires: (1) identifying it's a speed problem, (2) recalling speed = distance/time, (3) converting 45 min → 0.75 hours, (4) dividing 60 ÷ 0.75, (5) interpreting the result. That's 5+ items in working memory. Most students' working memory overflows before they finish. The fix: break it into smaller steps or automate some parts (e.g., give them the time already converted)."
      },
      {
        type: "text",
        markdown: "## Why Experts Don't Feel the Bottleneck\n\n**You** can solve $3x - 7 = 20$ instantly. Why?\n\nBecause for you, \"isolate the variable\" is **one chunk** in long-term memory — not six separate steps.\n\nExperts have **schemas**: compressed, automated patterns. Solving linear equations is a single move for you. For beginners, it's a dozen fragile steps.\n\nThis is the **expert blind spot**: you forget what it's like to not have those schemas."
      },
      {
        type: "callout",
        variant: "warning",
        markdown: "Never assume a student can \"just see\" what's obvious to you. What feels like one step to you might be five steps to them."
      },
      {
        type: "text",
        markdown: "## The Implication for Teaching\n\nIf working memory is the bottleneck, your job as a tutor is to **manage cognitive load**.\n\nThat means:\n- Breaking complex tasks into smaller steps\n- Reducing unnecessary load (confusing wording, cluttered examples)\n- Building schemas through repetition and variation\n- Offloading non-essential info (calculators, reference sheets)\n\nThe next lessons in this track will show you *how*."
      },
      {
        type: "reflection",
        prompt: "Think about your last session where a student struggled. Was it because the concept was hard, or because their working memory was overloaded? How could you have reduced the load?"
      },
      {
        type: "checkpoint",
        question: "You're teaching a student to factor $x^2 + 5x + 6$. They keep forgetting the steps. What's the best way to reduce cognitive load?",
        options: [
          "Explain the concept more clearly",
          "Have them practice 50 problems until it's automatic",
          "Provide a worked example they can reference while practicing",
          "Skip factoring and move to something easier"
        ],
        correctIndex: 2,
        explanation: "A worked example acts as external scaffolding — it offloads the 'what comes next?' burden from working memory, letting the student focus on understanding each step rather than remembering the sequence. Once the pattern becomes familiar (through repeated reference and practice), it moves to long-term memory. Option B (drill practice) eventually works, but without scaffolding first, students just get frustrated. The worked example + practice is the research-backed winner."
      }
    ],
    generatedBy: "seed-tutoring-lessons",
  },
  {
    trackSlug: "cognitive-science",
    slug: "clt-three-types-of-load",
    title: "CLT Part 2: Three Types of Load",
    subtitle: "Intrinsic, extraneous, and germane load explained",
    order: 2,
    estimatedMinutes: 20,
    difficulty: "intermediate",
    content: "Understanding the three types of cognitive load and how to optimize each.",
    blocks: [
      {
        type: "text",
        markdown: "## Not All Load Is Created Equal\n\nYour student's working memory is under siege from three types of load:\n\n1. **Intrinsic load** — the inherent difficulty of the material\n2. **Extraneous load** — unnecessary complexity you accidentally added\n3. **Germane load** — effort spent building schemas (the good kind)\n\nYour job: minimize #2, manage #1, maximize #3."
      },
      {
        type: "callout",
        variant: "info",
        markdown: "Think of working memory like RAM on a computer. Intrinsic load is the program you're running, extraneous load is bloatware slowing it down, and germane load is the useful background processes building better software."
      },
      {
        type: "text",
        markdown: "## Intrinsic Load: The Core Difficulty\n\n**Intrinsic load** is determined by the material itself.\n\nFactoring $x^2 + 5x + 6$ has higher intrinsic load than solving $x + 3 = 7$. You can't eliminate intrinsic load — it's the *point* of learning.\n\nBut you CAN manage it:\n- **Sequencing:** Teach prerequisites first (addition before multiplication, variables before equations)\n- **Chunking:** Break complex tasks into sub-skills\n- **Simplification:** Start with easier cases, then generalize"
      },
      {
        type: "quiz",
        question: "Which of these reduces intrinsic load when teaching quadratic formula?",
        options: [
          "Using simpler numbers like $x^2 + 2x + 1$ before $3x^2 - 7x + 2$",
          "Removing the calculator so they focus on algebra",
          "Explaining the derivation of the formula first",
          "Showing them 10 different types of quadratics at once"
        ],
        correctIndex: 0,
        explanation: "Simpler coefficients reduce intrinsic load by removing arithmetic complexity, letting students focus on the *structure* of the quadratic formula. Once they've mastered the pattern with easy numbers, harder coefficients don't add much load. Options B and C *increase* load. Option D causes overwhelm — too many variations before mastering the base case."
      },
      {
        type: "text",
        markdown: "## Extraneous Load: The Silent Killer\n\n**Extraneous load** is cognitive load that doesn't help learning. It's waste.\n\nExamples:\n- Confusing wording: \"Determine the value of the variable\" vs \"Solve for x\"\n- Split attention: Diagram on one page, explanation on another\n- Redundant info: Reading the same explanation aloud that's already written\n- Visual clutter: Too many colors, fonts, or irrelevant details\n\nExtraneous load is *entirely under your control* — and most tutors accidentally create tons of it."
      },
      {
        type: "callout",
        variant: "warning",
        markdown: "The fancier your teaching materials, the higher the extraneous load. A clean whiteboard often beats a colorful PowerPoint."
      },
      {
        type: "quiz",
        question: "You're teaching logarithms. Which of these INCREASES extraneous load?",
        options: [
          "Explaining while simultaneously showing the steps on screen",
          "Pausing after each step to let them process",
          "Using $\\log_{10}$ and $\\ln$ interchangeably without clarifying",
          "Asking them to try a similar problem"
        ],
        correctIndex: 2,
        explanation: "Switching notation without explanation forces students to burn working memory on 'wait, is that the same thing?' — classic extraneous load. Option A (dual-channel explanation + visual) is actually GOOD: it uses both verbal and visual processing. Option B reduces load. Option D builds germane load (schema formation through practice). The notation confusion is pure waste."
      },
      {
        type: "text",
        markdown: "## Germane Load: The Goal\n\n**Germane load** is the effort your student spends building schemas — transferring knowledge from working memory to long-term memory.\n\nThis is the *good* kind of load. You WANT this.\n\nExamples:\n- Practicing variations of a problem type\n- Explaining their reasoning aloud\n- Connecting new concepts to prior knowledge\n- Identifying patterns across examples\n\nGermane load feels like *thinking hard*. Extraneous load feels like *confusion*."
      },
      {
        type: "callout",
        variant: "tip",
        markdown: "After teaching a concept, ask: 'Can you explain this in your own words?' That's pure germane load — and it reveals gaps instantly."
      },
      {
        type: "text",
        markdown: "## The Balancing Act\n\nTotal cognitive load = Intrinsic + Extraneous + Germane.\n\nWorking memory capacity is fixed. So:\n\n- If intrinsic load is high (hard topic), ruthlessly cut extraneous load\n- Once extraneous load is minimized, maximize germane load\n- If a student is overwhelmed, reduce intrinsic load (simpler examples) before adding more explanation (which often increases extraneous load)\n\nGreat tutors are cognitive load managers."
      },
      {
        type: "checkpoint",
        question: "Jasmine is learning to solve systems of equations. She understands substitution but gets lost when you introduce elimination. What should you do?",
        options: [
          "Explain elimination more thoroughly with detailed steps",
          "Give her 20 elimination problems to practice",
          "Reduce intrinsic load: use systems with easier numbers (like $x + y = 5, x - y = 1$)",
          "Show her both substitution AND elimination on the same problem to compare"
        ],
        correctIndex: 2,
        explanation: "She's hitting working memory overload. Option A increases extraneous load (more explanation = more to hold in mind). Option B is premature — practice without understanding just frustrates. Option D (split attention between two methods) will overload her. The fix: reduce intrinsic load with simpler numbers so she can see the *structure* of elimination without arithmetic getting in the way. Once the pattern clicks, scale up complexity."
      }
    ],
    generatedBy: "seed-tutoring-lessons",
  },
  // Additional cognitive science lessons truncated for brevity
];

// ==================== MATH PEDAGOGY TRACK ====================

const mathPedagogyLessons = [
  {
    trackSlug: "math-pedagogy",
    slug: "where-did-it-break",
    title: "The 'Where Did It Break?' Protocol",
    subtitle: "Precision error diagnosis in 60 seconds",
    order: 1,
    estimatedMinutes: 12,
    difficulty: "beginner",
    content: "A systematic approach to diagnosing mathematical errors quickly.",
    blocks: [
      {
        type: "text",
        markdown: "## The Problem\n\nStudent E just solved this:\n\n$$\\frac{2x + 6}{4} = 5$$\n\nHis work:\n\n$$2x + 6 = 20$$\n$$2x = 14$$\n$$x = 7$$\n\nHe checks: $\\frac{2(7) + 6}{4} = \\frac{14 + 6}{4} = \\frac{20}{4} = 5$ ✓\n\nPerfect. Next problem:\n\n$$\\frac{3x - 5}{2} = 4$$\n\nHis work:\n\n$$3x - 5 = 8$$\n$$3x = 3$$\n$$x = 1$$\n\nCheck: $\\frac{3(1) - 5}{2} = \\frac{3 - 5}{2} = \\frac{-2}{2} = -1$ ✗\n\nHe got it wrong. Where did it break?"
      },
      {
        type: "callout",
        variant: "warning",
        markdown: "Most tutors jump straight to re-explaining. That's a mistake. First, you need to diagnose WHERE the error happened."
      },
      {
        type: "text",
        markdown: "## The Protocol: Trace Backward\n\nDon't ask \"what did you do wrong?\" Students rarely know.\n\nInstead, trace their logic backward:\n\n**Step 1:** Check the final check.\n- $\\frac{3(1) - 5}{2}$ ... he wrote $\\frac{3 - 5}{2}$. ← Found it.\n\nHe didn't multiply first. Order of operations error.\n\n**Step 2:** Confirm the hypothesis.\n\"When you see $3(1)$, what do you do?\"\n\"Um... 3 minus 1?\"\n\nBingo. He's treating parentheses as subtraction.\n\n**Step 3:** Minimal correction.\n\"Parentheses mean multiply. $3(1)$ means $3 \\times 1 = 3$. Try the check again.\"\n\nHe fixes it. Moves on. Total time: 45 seconds."
      },
      {
        type: "quiz",
        question: "A student solves $2(x + 3) = 14$ and gets $x = 4$. Their work: $2x + 3 = 14, 2x = 11, x = 5.5$. Then they 'correct' it to $x = 4$. Where did it break?",
        options: [
          "They don't know how to distribute $2(x+3)$",
          "They can't subtract 3 from 14",
          "They guessed $x = 4$ without showing work",
          "They distributed wrong but then checked and adjusted their answer"
        ],
        correctIndex: 0,
        explanation: "The error is in line 1: $2(x+3)$ became $2x + 3$ instead of $2x + 6$. They forgot to distribute the 2 to the 3. The fact that they ended with $x=4$ suggests they checked their work, realized $x=5.5$ didn't work, and reverse-engineered the 'right' answer without understanding their mistake. The fix: show them $2(x+3) = 2 \\cdot x + 2 \\cdot 3 = 2x + 6$, then have them re-solve."
      },
      {
        type: "text",
        markdown: "## Common Break Points in Algebra\n\n1. **Order of operations** (PEMDAS confusion)\n2. **Distributing** ($a(b+c)$ becomes $ab + c$ instead of $ab + ac$)\n3. **Sign errors** (subtracting a negative, moving terms across =)\n4. **Fraction operations** (adding denominators, cross-multiplying incorrectly)\n5. **Substitution** (plugging in values wrong)\n\nMemorize these. 80% of algebra errors fall into one of these buckets."
      },
      {
        type: "callout",
        variant: "tip",
        markdown: "When a student gets a wrong answer, don't say 'try again.' Say 'show me your check.' The check reveals exactly where their understanding breaks."
      },
      {
        type: "reflection",
        prompt: "Think about your last tutoring session. Did you identify WHERE the error happened before explaining? If not, how would the 'trace backward' protocol have changed your approach?"
      },
      {
        type: "checkpoint",
        question: "Rainier solves $\\frac{x}{3} + 2 = 5$ and gets $x = 21$. You trace backward and find he multiplied 3 by 5, then multiplied by 3 again. What's the conceptual gap?",
        options: [
          "He doesn't understand fractions",
          "He's applying inverse operations out of order",
          "He's confusing multiplication and division",
          "He doesn't know you subtract before multiplying"
        ],
        correctIndex: 1,
        explanation: "He correctly identified that he needs to 'undo' the division by 3 and the +2. But he's doing it in the wrong order: he should subtract 2 FIRST (getting $\\frac{x}{3} = 3$), THEN multiply by 3. Instead he's multiplying first. The fix isn't 're-teaching fractions' — it's showing him that inverse operations must be applied in reverse order of PEMDAS. Work backward through the order of operations."
      }
    ],
    generatedBy: "seed-tutoring-lessons",
  },
  // Additional math pedagogy lessons...
];

// ==================== LANGUAGE PEDAGOGY TRACK ====================

const languagePedagogyLessons = [
  {
    trackSlug: "language-pedagogy",
    slug: "output-hypothesis",
    title: "The Output Hypothesis",
    subtitle: "Why speaking (even badly) accelerates fluency",
    order: 1,
    estimatedMinutes: 18,
    difficulty: "intermediate",
    content: "Understanding the role of language production in acquisition.",
    blocks: [
      {
        type: "text",
        markdown: "## The Uncomfortable Truth\n\nYour student has been 'studying' French for 2 years. They can read menus, recognize verb conjugations, translate sentences.\n\nBut when you ask them to speak? Silence.\n\n\"I just... I don't know how to say it.\"\n\nWhy?"
      },
      {
        type: "callout",
        variant: "insight",
        markdown: "**The Output Hypothesis** (Merrill Swain, 1985): Comprehensible input is necessary but not sufficient. Learners must PRODUCE language to fully acquire it."
      },
      {
        type: "text",
        markdown: "## Why Output Matters\n\nWhen students only *receive* language (reading, listening), they:\n\n1. **Don't notice gaps** — They think they understand until forced to produce\n2. **Stay in comfort zone** — Passive recognition is easier than active retrieval\n3. **Skip metalinguistic processing** — They don't think about grammar rules\n\nWhen students *produce* language (speaking, writing), they:\n\n1. **Notice the gap** — \"Wait, how DO I say 'I would have gone'?\"\n2. **Test hypotheses** — \"Is it 'je serais allé' or 'je suis allé'?\"\n3. **Automate retrieval** — The more they produce, the faster it becomes\n\nOutput forces the brain to move from *recognition* (\"I've seen this before\") to *production* (\"I can generate this\")."
      },
      {
        type: "quiz",
        question: "A student can translate 'Où est la bibliothèque?' but can't ask 'Where is the library?' in French on their own. What's the issue?",
        options: [
          "They haven't memorized the vocabulary",
          "They don't understand French grammar",
          "They lack production practice — recognition ≠ retrieval",
          "They're not confident enough to speak"
        ],
        correctIndex: 2,
        explanation: "This is the classic recognition vs. retrieval gap. They can recognize and translate (passive skill) but can't produce (active skill). Recognition uses the easier mental pathway: 'Does this match something I know?' Production requires generating the sentence from scratch. The fix: force output. Cover the French, give them the English prompt, and have them construct the sentence. Confidence (option D) is a symptom, not the cause."
      },
      {
        type: "text",
        markdown: "## The Three Functions of Output\n\nSwain identified three ways output helps acquisition:\n\n### 1. Noticing Function\nWhen you try to speak and can't, you notice what's missing.\n\n*Student attempts:* \"Je... uh... aller... au magasin hier?\"\n\n*Realizes:* \"Wait, I don't know past tense of 'aller'.\"\n\nThat noticing creates a **learning opportunity** you can target.\n\n### 2. Hypothesis Testing\nOutput lets students test their internalized rules.\n\n*Student tries:* \"Je suis allé au magasin.\"\n\n*You:* \"Perfect.\"\n\nTheir hypothesis (être + past participle for motion verbs) just got confirmed.\n\n### 3. Metalinguistic Function\nSpeaking forces students to think about language structure.\n\n*You:* \"Why 'je suis allé' and not 'je suis aller'?\"\n\n*Student:* \"Because... past participle agrees with the subject?\"\n\nThey're now consciously processing grammar, not just parroting."
      },
      {
        type: "callout",
        variant: "tip",
        markdown: "In your next session, flip the script: instead of you providing examples and them translating, give THEM a scenario and have them construct sentences from scratch."
      },
      {
        type: "text",
        markdown: "## Applying the Output Hypothesis\n\n**Don't:** Spend 40 minutes explaining grammar, then 5 minutes having them speak.\n\n**Do:** Spend 10 minutes on input, 30 minutes on guided output.\n\n**Structure:**\n1. Brief explanation (input)\n2. Model sentence (input)\n3. Student produces similar sentence (output)\n4. Immediate feedback (noticing gaps)\n5. Student tries again (hypothesis testing)\n6. Explain why it works (metalinguistic reflection)\n\nRepeat."
      },
      {
        type: "checkpoint",
        question: "You're teaching Spanish past tense. Which approach best applies the Output Hypothesis?",
        options: [
          "Show 10 example sentences, then quiz them on conjugations",
          "Explain the -ar/-er/-ir conjugation rules thoroughly, then have them write sentences",
          "Give 2 examples, then immediately have them construct their own sentences (with your guidance)",
          "Have them memorize a conjugation chart before attempting to speak"
        ],
        correctIndex: 2,
        explanation: "Option C maximizes output early. After just 2 examples (minimal input), students produce — which forces them to notice gaps ('wait, how do I say -er verbs?'), test hypotheses ('is it comí or comió?'), and process metalinguistically ('why does the ending change?'). Options A, B, and D delay output, which delays learning. The Output Hypothesis says: get them producing ASAP, then scaffold as gaps emerge."
      }
    ],
    generatedBy: "seed-tutoring-lessons",
  },
  // Additional language pedagogy lessons...
];

// ==================== VIRTUAL TUTORING CRAFT TRACK ====================

const virtualTutoringLessons = [
  {
    trackSlug: "virtual-tutoring-craft",
    slug: "graduated-exit",
    title: "The Graduated Exit",
    subtitle: "How to end sessions so students remember what they learned",
    order: 1,
    estimatedMinutes: 15,
    difficulty: "beginner",
    content: "A research-backed technique for session closure that improves retention.",
    blocks: [
      {
        type: "text",
        markdown: "## The Session That Vanished\n\nYou just spent 50 minutes teaching Jasmine logarithms. She nailed the practice problems. You're both smiling.\n\n\"Great session! See you Thursday!\"\n\nThursday arrives.\n\n\"So, let's keep working on logs.\"\n\n\"Wait... what's a logarithm again?\"\n\n😭"
      },
      {
        type: "callout",
        variant: "warning",
        markdown: "Students forget **70% of session content within 24 hours** unless you actively encode it into long-term memory. The last 5 minutes of your session might be the most important."
      },
      {
        type: "text",
        markdown: "## The Graduated Exit Technique\n\nInstead of ending abruptly, you **gradually transfer ownership** of the material to the student.\n\nThink of it like landing a plane: you don't just jump out. You descend step by step.\n\n### The 4-Step Structure (5-7 minutes)\n\n**Step 1: Summarize Together (2 min)**\n\n\"Alright, let's recap. What did we learn today?\"\n\nLet THEM talk first. Don't do it for them.\n\nIf they struggle, prompt: \"What was the big breakthrough? What was tricky?\"\n\n**Step 2: Connect to Prior Knowledge (1 min)**\n\n\"How does this relate to what we learned last week?\"\n\nOr: \"Where else have you seen this pattern?\"\n\nThis builds schemas — the foundation of long-term retention.\n\n**Step 3: Preview Next Steps (1 min)**\n\n\"Next session we'll apply logs to solve exponential equations. So practice these basics tonight.\"\n\nThis primes their brain for the next session.\n\n**Step 4: Assign a Micro-Task (1 min)**\n\n\"Before Thursday, solve these 3 problems and screenshot your work.\"\n\nNot 50 problems. Not 'review the chapter.' **3 specific problems.**\n\nWhy? Retrieval practice. They'll forget unless they actively recall."
      },
      {
        type: "quiz",
        question: "Why does asking the student to summarize (instead of you summarizing) improve retention?",
        options: [
          "It saves you time",
          "It's more engaging for the student",
          "Active retrieval strengthens memory more than passive review",
          "It lets you know if they were paying attention"
        ],
        correctIndex: 2,
        explanation: "This is the **testing effect** (also called retrieval practice). When students actively recall information, they're re-encoding it into long-term memory. When YOU summarize, they're passively receiving — which feels easier but doesn't stick. Option D (checking attention) is a side benefit, but the real power is cognitive: retrieval practice is one of the most effective learning strategies known to science."
      },
      {
        type: "text",
        markdown: "## Example: Graduated Exit in Action\n\n**Bad exit:**\n\n> \"Okay, good work today! Keep practicing. Bye!\"\n\n**Graduated exit:**\n\n> **You:** \"Alright, before we go — what's the main thing we learned today?\"\n>\n> **Student:** \"Um... logarithms are like... the opposite of exponents?\"\n>\n> **You:** \"Exactly. If $2^3 = 8$, then $\\log_2(8) = 3$. The log tells you the exponent. Now, how does this connect to what we did last week with exponents?\"\n>\n> **Student:** \"Oh! We were solving $2^x = 16$ by guessing. Now we can use $\\log_2(16)$ to find $x$ exactly.\"\n>\n> **You:** \"Yep. That's next session — solving exponential equations with logs. But first, you need this foundation solid. So tonight, solve these 3 problems:\"\n>\n> - $\\log_3(27) = ?$\n> - $\\log_{10}(1000) = ?$\n> - If $\\log_5(x) = 2$, what's $x$?\n>\n> **You:** \"Screenshot your work and send it before Thursday. See you then!\"\n\nThat's a Graduated Exit. The student just:\n- Actively recalled the concept (Step 1)\n- Connected it to prior knowledge (Step 2)\n- Previewed the next step (Step 3)\n- Got a micro-task to prevent forgetting (Step 4)"
      },
      {
        type: "callout",
        variant: "tip",
        markdown: "If your student can't summarize the session, that's a RED FLAG. It means they didn't build a schema. Don't end the session — spend 3 more minutes clarifying the core idea."
      },
      {
        type: "reflection",
        prompt: "Think about how you currently end sessions. Are you doing an abrupt exit or a graduated exit? What's one step you could add to improve retention?"
      },
      {
        type: "checkpoint",
        question: "It's the end of a session on solving systems of equations. Which is the BEST graduated exit?",
        options: [
          "\"Great job! Practice the worksheet I sent. See you next week.\"",
          "\"So, what were the two methods we learned today?\" → Student answers → \"Perfect. Try these 3 problems tonight and send me a pic.\"",
          "\"Let me summarize: substitution is when you... and elimination is when you... Got it? Cool, bye!\"",
          "\"Next session we're doing word problems. Be ready!\""
        ],
        correctIndex: 1,
        explanation: "Option B nails all 4 steps: (1) student summarizes (active retrieval), (2) implicit connection (they recall both methods), (3) micro-task assigned (retrieval practice before next session), (4) accountability (send a pic). Option A is generic and passive. Option C has YOU summarizing (passive review — weak). Option D jumps to preview without encoding today's learning. The Graduated Exit is about active, student-driven closure."
      }
    ],
    generatedBy: "seed-tutoring-lessons",
  },
];

// ==================== MAIN SEED FUNCTION ====================

async function main() {
  console.log("🌱 Seeding tutoring lessons...\n");

  const allLessons = [
    ...cognitiveScienceLessons,
    ...mathPedagogyLessons,
    ...languagePedagogyLessons,
    ...virtualTutoringLessons,
  ];

  for (const lesson of allLessons) {
    console.log(`✓ Creating lesson: ${lesson.title} (${lesson.trackSlug})`);
    await client.mutation("classroom:upsertLesson", lesson);
  }

  console.log(`\n✅ Successfully seeded ${allLessons.length} tutoring lessons!`);
}

main().catch(console.error);