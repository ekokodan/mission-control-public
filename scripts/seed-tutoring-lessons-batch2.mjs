import { ConvexHttpClient } from "convex/browser";

const client = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

const lessons = [
  // ─── CLT Part 3: Worked Examples & Fading ───
  {
    trackSlug: "cognitive-science",
    slug: "clt-worked-examples-fading",
    title: "CLT Part 3: Worked Examples & Fading",
    subtitle: "The most research-backed technique for managing cognitive load",
    order: 3,
    estimatedMinutes: 25,
    difficulty: "intermediate",
    content: "Worked examples and the fading protocol for transferring ownership from tutor to student.",
    keyTakeaways: [
      "Novices learn better by studying worked examples than struggling independently",
      "The fading protocol transfers ownership gradually: Full Model → Completion → Coached → Independent",
      "Most tutors either over-help (stuck at Stage 1) or abandon too early (jump to Stage 4)",
      "Narration makes worked examples effective — think aloud, don't just write silently"
    ],
    practicePrompt: "In your next session, try the 4-stage fading protocol on a new problem type. Track which stage the student needed most time at.",
    blocks: [
      {
        type: "text",
        markdown: "## The Counter-Intuitive Truth\n\nHere's something that feels wrong but is backed by decades of research: **novices learn better by watching you solve problems than by struggling through them independently.**\n\nThis contradicts the \"productive struggle\" mantra. But Cognitive Load Theory explains why: when a novice faces a new problem type, their working memory is consumed by *searching* for a solution path. There's nothing left for actually *learning* the method."
      },
      {
        type: "callout",
        variant: "insight",
        markdown: "Sweller & Cooper (1985) found students who studied worked examples outperformed students who solved equivalent problems — even when the problem-solvers spent 5x more time practicing."
      },
      {
        type: "text",
        markdown: "## Why Worked Examples Work\n\nWhen you solve a problem while narrating your thinking:\n\n- ✅ You control the cognitive load\n- ✅ Student's working memory focuses on *understanding*, not *searching*\n- ✅ They see the expert's mental model directly\n- ✅ Schema formation happens during observation\n\nWhen a novice solves independently too early:\n\n- ❌ Working memory overloaded by trial-and-error\n- ❌ No capacity left for pattern recognition\n- ❌ May encode incorrect procedures\n- ❌ Frustration adds emotional load"
      },
      {
        type: "quiz",
        question: "A student is learning to solve systems of equations for the first time. According to CLT research, what should you do FIRST?",
        options: [
          "Give them a problem and let them struggle productively",
          "Solve a complete example while narrating your thinking process",
          "Give them a partially completed problem to finish",
          "Have them watch a YouTube video on the topic"
        ],
        correctIndex: 1,
        explanation: "For novices encountering a new problem type, a fully worked example with narration is the optimal starting point. It lets their working memory focus on understanding the method rather than searching for a solution path. Productive struggle works for students who already have partial schemas — not for complete beginners on a new concept."
      },
      {
        type: "text",
        markdown: "## The Fading Protocol\n\nWorked examples aren't the end goal — they're the *on-ramp*. The goal is independence. Here's the 4-stage fading protocol:\n\n**Stage 1: Full Worked Example**\nYou do everything. Student watches and asks questions.\n> *\"Watch how I set this up. Notice I'm writing what I know first...\"*\n\n**Stage 2: Completion Problem**\nYou do 70%, student finishes 30%.\n> *\"I've set up the equation and isolated x. Now you finish — what's x equal to?\"*\n\n**Stage 3: Coached Problem**\nStudent does 70%, you guide 30%.\n> *\"Go ahead and start. I'll jump in if you get stuck on the setup.\"*\n\n**Stage 4: Independent Problem**\nStudent does 100%. You observe silently, intervene only if requested."
      },
      {
        type: "callout",
        variant: "warning",
        markdown: "The most common failure: alternating between Stage 1 and Stage 4. \"Let me show you again... okay now you try!\" That's not scaffolding — that's alternating between doing it for them and abandoning them."
      },
      {
        type: "text",
        markdown: "## Virtual Session Application\n\nIn a 1-hour session:\n\n| Time | Activity | Stage |\n|------|----------|-------|\n| 0:00-0:15 | You solve Problem A, narrating everything | Stage 1 |\n| 0:15-0:25 | You set up Problem B, student completes | Stage 2 |\n| 0:25-0:40 | Student attempts Problem C, you coach | Stage 3 |\n| 0:40-0:55 | Student solves Problem D independently | Stage 4 |\n| 0:55-1:00 | Recap the method together | — |\n\n**The magic is in Stages 2-3**, where ownership transfers gradually."
      },
      {
        type: "text",
        markdown: "## The Narration Matters\n\nA worked example without narration is just watching someone write.\n\n❌ *Writes: $x^2 + 5x + 6 = 0$... factors it silently*\n\n✅ *\"I need to factor this quadratic. I'm looking for two numbers that multiply to 6 and add to 5. Let me list factor pairs of 6: 1 and 6... that's 7. 2 and 3... yes, that's 5. So $(x + 2)(x + 3) = 0$.\"*\n\nThe second version makes your *thinking* visible, not just your *doing*."
      },
      {
        type: "reflection",
        prompt: "Think about your last session teaching a new concept. Which fading stage did you spend the most time at? Did you skip any stages?"
      },
      {
        type: "quiz",
        question: "A student successfully completed a Stage 2 problem (you set up, they finished). What should happen next?",
        options: [
          "Repeat Stage 2 with a harder problem to make sure",
          "Move to Stage 3 — student leads, you coach",
          "Jump to Stage 4 — they clearly understand",
          "Go back to Stage 1 with a different problem type"
        ],
        correctIndex: 1,
        explanation: "Drop one level per successful attempt. After succeeding at Stage 2, move to Stage 3 where the student takes the lead and you provide guidance. Jumping to Stage 4 skips the critical coached practice. Repeating Stage 2 wastes the momentum if they were successful."
      },
      {
        type: "checkpoint",
        question: "You're teaching Jasmine inverse trig functions. She's never seen them before. You work through arcsin(0.5) = 30° fully narrated (Stage 1). She seems to follow. On the next problem, arccos(0) = ?, you set up the unit circle reference and ask her to find the angle. She freezes. What's the best response?",
        options: [
          "Move back to Stage 1 — she needs another full example",
          "Stay at Stage 2 but give a smaller completion task (e.g., 'the angle where cosine = 0 is at the top of the circle — what degree is that?')",
          "Switch to a different topic since she's not ready",
          "Let her struggle — productive struggle builds resilience"
        ],
        correctIndex: 1,
        explanation: "She's at Stage 2 but the completion portion was still too large. Instead of retreating all the way to Stage 1, narrow the completion task. This keeps her in the ownership-building zone while reducing the cognitive load of the specific step she's stuck on. Going back to Stage 1 loses momentum; letting a novice struggle on brand-new material wastes working memory on searching rather than learning."
      }
    ],
    generatedBy: "tutoring-hub-seed"
  },

  // ─── CLT Part 4: Split Attention & Redundancy ───
  {
    trackSlug: "cognitive-science",
    slug: "clt-split-attention-redundancy",
    title: "CLT Part 4: Split Attention & Redundancy",
    subtitle: "Two invisible load killers hiding in your materials",
    order: 4,
    estimatedMinutes: 20,
    difficulty: "intermediate",
    content: "How split attention and redundancy silently burn cognitive capacity.",
    keyTakeaways: [
      "Split attention occurs when students must mentally integrate physically separated information",
      "The fix: put information WHERE it's needed, WHEN it's needed",
      "Redundancy effect: presenting the same info in multiple formats simultaneously hurts learning",
      "Ask: 'Is my verbal adding something the visual doesn't already say?'"
    ],
    blocks: [
      {
        type: "text",
        markdown: "## The Split Attention Effect\n\n**What it is:** When students must mentally integrate multiple sources of information that are physically separated, working memory burns capacity just holding pieces together.\n\n**Classic example:** A geometry diagram on one side of the page, step-by-step solution text on the other. The student's eyes bounce back and forth, holding \"angle ABC\" in memory while scanning the diagram to find it. That's cognitive effort spent on *navigation*, not *learning*."
      },
      {
        type: "callout",
        variant: "insight",
        markdown: "Sweller & Chandler (1994) found students learned significantly better when text was physically integrated INTO diagrams rather than placed separately. Same information. Different load."
      },
      {
        type: "text",
        markdown: "### Virtual Tutoring Manifestations\n\n- **Screen-sharing code** while verbally explaining what it does (student must hold your words while scanning lines)\n- **Pointing to \"over here\"** on a shared screen when student is looking elsewhere\n- **Separate formula sheet** from the problem you're working\n- **Diagram in one corner**, labels in another corner, explanation in chat\n\n### The Fix: Integration Principle\n\n**Put information where it's needed, when it's needed.**\n\n- Use drawing/annotation tools to label directly ON diagrams\n- Paste formulas into the chat *right before* applying them\n- Build solutions step-by-step in one location\n- For code: highlight the specific line while explaining it"
      },
      {
        type: "quiz",
        question: "You're teaching a student about triangle congruence. Your slide has the triangle diagram on the left and the proof steps listed on the right. According to CLT, what should you change?",
        options: [
          "Make the diagram larger so it's easier to see",
          "Add color coding to make it more engaging",
          "Integrate the proof step annotations directly onto the diagram",
          "Read the proof steps aloud while pointing to the diagram"
        ],
        correctIndex: 2,
        explanation: "This is a textbook split attention scenario. The student must bounce between the diagram and the proof text, mentally mapping 'side AB' to the actual line on the diagram. Integrating annotations directly onto the diagram eliminates this mapping effort. Reading aloud while pointing actually adds redundancy if they can already read the steps."
      },
      {
        type: "text",
        markdown: "## The Redundancy Effect\n\n**What it is:** When the same information is presented in multiple formats simultaneously, processing the redundant version *adds* load instead of helping.\n\nThe counterintuitive finding: Having students read text on screen *while you read it aloud* is worse than either alone. Their brain tries to process both streams, notices they're the same, but still burns resources on the comparison.\n\n### Where This Sneaks In\n\n- **Reading slides aloud verbatim** while students read them\n- **Having formula on screen + saying the formula + writing the formula**\n- **Showing a worked example while simultaneously explaining every step** (if the example is clear on its own)"
      },
      {
        type: "callout",
        variant: "tip",
        markdown: "The practical rule: Ask yourself — \"Is my verbal adding something the visual doesn't already say?\" If yes, keep it. If no, either say it OR show it, not both."
      },
      {
        type: "text",
        markdown: "### Good vs Bad Redundancy\n\n**Good:** Visual + verbal presenting *different* information\n- Diagram shows the shape (visual), you explain the *why* (verbal)\n- Screen shows the problem, you voice the *thinking process*\n\n**Bad:** Visual + verbal presenting the *same* information\n- Slide shows bullet point, you read the bullet point"
      },
      {
        type: "reflection",
        prompt: "Think about your screen-sharing setup. Where might split attention be happening? Is there a formula sheet or reference your students constantly flip to that could be integrated?"
      },
      {
        type: "checkpoint",
        question: "You're screen-sharing a coding lesson. The Python code is on screen, and you're explaining each line aloud as the student reads along. The student seems to be processing slowly. What's likely happening according to CLT?",
        options: [
          "The intrinsic load of the code is too high",
          "The redundancy effect — your verbal explanation duplicates what the code already shows",
          "Split attention — the code and your face are in different places",
          "The student needs more background knowledge"
        ],
        correctIndex: 1,
        explanation: "If the code is readable on its own, narrating what each line does creates redundancy — the student processes both your voice and the text, compares them, and wastes working memory on that comparison. Better approach: show the code silently, then explain the WHY behind the design choices (complementary information, not duplicate). If the code isn't self-explanatory, your narration adds value — but narrate the reasoning, not the syntax."
      }
    ],
    generatedBy: "tutoring-hub-seed"
  },

  // ─── CLT Part 5: Designing Low-Load Sessions ───
  {
    trackSlug: "cognitive-science",
    slug: "clt-designing-low-load-sessions",
    title: "CLT Part 5: Designing Low-Load Sessions",
    subtitle: "Pulling the entire CLT series together into a practical framework",
    order: 5,
    estimatedMinutes: 30,
    difficulty: "advanced",
    content: "The CLT session design checklist — auditing and improving any session using cognitive load principles.",
    keyTakeaways: [
      "Audit intrinsic load first — how complex is the material inherently?",
      "Hunt extraneous load ruthlessly — if you have to explain how to use the material, it has too much",
      "Invest freed capacity in germane load — comparisons, self-explanation, varied practice",
      "The session arc: Warm-up → Instruction (worked examples) → Practice (varied, faded) → Consolidation"
    ],
    blocks: [
      {
        type: "text",
        markdown: "## The CLT Session Design Checklist\n\nThis is the synthesis of everything from Parts 1-4. Before every session, run through this mental filter."
      },
      {
        type: "text",
        markdown: "### 1. Audit the Intrinsic Load\n\nAsk: *How complex is this concept inherently?*\n\n**High element interactivity** (many interconnected pieces):\n- Solving multi-step equations\n- French passé composé with agreement rules\n- Optimization problems\n\n**Low element interactivity** (can be learned piece by piece):\n- Vocabulary items\n- Single arithmetic operations\n- Identifying parts of speech\n\n**Design implication:** High interactivity → break into sub-goals, use worked examples heavily. Low interactivity → can drill in parallel, faster pacing."
      },
      {
        type: "text",
        markdown: "### 2. Hunt and Eliminate Extraneous Load\n\nThese are the silent killers. Scan for:\n\n| Source | Fix |\n|--------|-----|\n| Split attention | Integrate labels INTO diagrams |\n| Redundancy | Don't read what's on screen |\n| Seductive details | Cut the \"fun facts\" that don't serve the goal |\n| Unclear goals | State the objective in 10 words or less |\n| Messy artifacts | White space > decoration |\n\n**Rule of thumb:** If you have to explain how to use the learning material, it has too much extraneous load."
      },
      {
        type: "quiz",
        question: "You're preparing a session on solving quadratic equations by factoring. The concept has HIGH intrinsic load. What should you do with your session design?",
        options: [
          "Add gamification elements to keep the student engaged through difficulty",
          "Minimize extraneous load aggressively — clean materials, integrated diagrams, no decorative elements",
          "Give the student extra time to struggle through problems independently",
          "Cover it quickly and move on to the next topic"
        ],
        correctIndex: 1,
        explanation: "When intrinsic load is already high (Intrinsic + Extraneous + Germane ≤ Working Memory), you MUST slash extraneous load or there's no room for learning. Gamification can actually add extraneous load. Independent struggle on high-intrinsic content overloads working memory. Speed doesn't help — it just ensures nothing sticks."
      },
      {
        type: "text",
        markdown: "### 3. Invest the Freed Capacity in Germane Load\n\nOnce you've cut the waste, reinvest that cognitive budget in actual learning:\n\n**High-germane activities:**\n- Comparing worked examples (\"What's different about these two?\")\n- Self-explanation prompts (\"Why did we do that step?\")\n- Varied practice (same concept, different surface features)\n- Making connections to prior knowledge\n\n**Low-germane activities (avoid):**\n- Passive re-reading\n- Copying notes\n- Watching without doing\n- Repetitive identical problems"
      },
      {
        type: "text",
        markdown: "## The Session Arc\n\n```\nWARM-UP (2-3 min)\n├─ Activate prior knowledge (reduces intrinsic load)\n└─ State today's ONE objective\n\nINSTRUCTION (8-12 min)\n├─ Worked example → narrate your thinking\n├─ Partial example → student completes final steps\n└─ Check: \"What's the pattern you're seeing?\"\n\nPRACTICE (15-20 min)\n├─ Varied problems (same concept, new contexts)\n├─ Interleave with self-explanation\n└─ You: scaffold, then fade\n\nCONSOLIDATION (3-5 min)\n├─ Student summarizes in their own words\n└─ Preview connection to next session\n```"
      },
      {
        type: "callout",
        variant: "tip",
        markdown: "The Mental Load Monitor: Long pauses, random guessing, 'I don't know where to start', forgetting recently covered steps → student is overloaded. Quick responses, 'why' questions, noticing patterns → bandwidth available, push harder."
      },
      {
        type: "text",
        markdown: "## The One-Page Summary\n\n| Principle | What It Means | What You Do |\n|-----------|--------------|-------------|\n| Working memory is tiny | 4±1 chunks max | Chunk, sequence, don't rush |\n| Intrinsic load is fixed | Complexity is inherent | Manage it, don't ignore it |\n| Extraneous load is waste | Bad design burns capacity | Hunt it, kill it |\n| Germane load is learning | Mental effort on schemas | Invest freed capacity here |\n| Worked examples work | Studying > struggling (for novices) | Show first, fade gradually |\n| Split attention hurts | Separate sources = integration cost | Integrate everything |\n| Redundancy hurts | Same info twice = processing cost | Say OR show, not both |"
      },
      {
        type: "reflection",
        prompt: "Pick your next session. Identify ONE source of extraneous load you can eliminate before the session starts. What is it?"
      },
      {
        type: "checkpoint",
        question: "You're designing a session on the passé composé for a French student. The concept has high intrinsic load (auxiliary choice, past participle formation, agreement rules). Your slide deck has colorful illustrations, the grammar rules listed on a separate reference sheet, and you plan to read each rule aloud while the student reads along. According to CLT, which change would have the BIGGEST impact?",
        options: [
          "Add a quiz game to make it more engaging",
          "Integrate the grammar rules directly into the example sentences and eliminate the separate reference sheet",
          "Slow down your pacing to give the student more processing time",
          "Break the session into shorter 15-minute blocks with breaks"
        ],
        correctIndex: 1,
        explanation: "The separate reference sheet creates split attention (bouncing between rules and examples), and reading rules aloud while the student reads creates redundancy. Integrating rules directly into examples eliminates BOTH effects simultaneously — the biggest bang for your design effort. Slowing down helps but doesn't address the structural extraneous load. Breaks help fatigue but not load per se. Gamification adds yet more extraneous load on an already high-intrinsic topic."
      }
    ],
    generatedBy: "tutoring-hub-seed"
  },

  // ─── The Visual Anchor ───
  {
    trackSlug: "math-pedagogy",
    slug: "visual-anchor-abstract-math",
    title: "The Visual Anchor",
    subtitle: "Making abstract math concrete through generative visuals",
    order: 2,
    estimatedMinutes: 20,
    difficulty: "intermediate",
    content: "Dual coding theory applied to math teaching — building visual anchors that illuminate WHY procedures work.",
    keyTakeaways: [
      "Visual anchors must be generative (show WHY), not decorative (show WHAT)",
      "Three phases: Build collaboratively → Use as thinking tool → Fade to internalization",
      "The student draws it, not you — guide with questions, their hand moves",
      "Warning signs you need a visual: 'I forgot the steps', can't explain WHY, panics at format changes"
    ],
    blocks: [
      {
        type: "text",
        markdown: "## The Problem\n\nStudents memorize procedures but freeze when problems look different. They know *how* to factor, but can't recognize *when* to factor. The algorithm lives in isolation, disconnected from meaning."
      },
      {
        type: "callout",
        variant: "insight",
        markdown: "Dual Coding Theory (Paivio, 1971; updated by Mayer, 2009): concepts encoded both verbally AND visually create stronger, more flexible mental models. Students with visual anchors transfer knowledge to novel problems 23% more often (Booth & Koedinger, 2012)."
      },
      {
        type: "text",
        markdown: "## Three-Phase Visual Anchoring\n\n### Phase 1: Build the Visual (Session 1)\n\nConstruct the anchor *with* the student. Don't hand them a pre-made diagram.\n\n**Example: Factoring quadratics as \"unFOIL\"**\n\n1. Draw two sets of parentheses: $(\\quad)(\\quad)$\n2. \"We're looking for what goes in these blanks to give us $x^2 + 7x + 12$\"\n3. Draw arrows showing FOIL: First → $x^2$, Outer + Inner → $7x$, Last → $12$\n4. Build a factor tree for 12, highlighting pairs that sum to 7\n5. Test candidates visually before writing algebra\n\n**Key move:** The student draws it. Not you. Guide with questions, but their hand moves the pencil."
      },
      {
        type: "quiz",
        question: "A student can successfully factor quadratics using the 'find two numbers that multiply to c and add to b' algorithm but can't explain WHY it works. What does this indicate?",
        options: [
          "They've mastered the concept — procedural fluency is sufficient",
          "They need a visual anchor connecting the algorithm to its meaning",
          "They need more practice problems to build confidence",
          "The algorithm is too advanced for their level"
        ],
        correctIndex: 1,
        explanation: "Procedural fluency without conceptual understanding is fragile — it breaks when problem formats change. A visual anchor (like the FOIL arrow diagram showing how the factors relate to the original quadratic) bridges the gap between 'how' and 'why'. More practice on the same procedure just reinforces the disconnected algorithm."
      },
      {
        type: "text",
        markdown: "### Phase 2: Use as Thinking Tool (Sessions 2-4)\n\nWhen stuck, *return to the visual*. It's not training wheels — it's the foundation.\n\n- Student attempts $x^2 - 5x - 14$\n- Gets stuck finding factors\n- You: \"Draw me the FOIL diagram. What are we hunting for?\"\n- Student sketches arrows, realizes: \"Two numbers that multiply to $-14$ and add to $-5$\"\n- Visual made the algebra make sense\n\n### Phase 3: Fade to Internalization (Sessions 5+)\n\nEventually, they stop drawing it. But you still reference it verbally:\n- \"Do you need to sketch the FOIL, or can you see it in your head?\"\n- \"What would the arrow diagram tell us here?\"\n\nThe visual transitions from external scaffold to internal schema."
      },
      {
        type: "text",
        markdown: "## Math-Specific Visual Anchors\n\n| Concept | Visual | Anchor Phrase |\n|---------|--------|---------------|\n| Fraction operations | Bar models or pizza slices | \"Same-size pieces\" |\n| Solving equations | Balance scale | \"Whatever we do to one side...\" |\n| Function transformations | Parent function as \"original shape\" | Inside = horizontal (opposite), outside = vertical |\n| Trigonometry | Unit circle with inscribed right triangle | \"SOH-CAH-TOA lives inside this circle\" |\n| Slope | Staircase overlaid on the line | \"Rise/run — steps up per step right\" |"
      },
      {
        type: "callout",
        variant: "warning",
        markdown: "Warning signs you need a visual anchor: Student says 'I forgot the steps', can do the algorithm but can't explain WHY, panics when problem format changes slightly, asks 'Which formula do I use?' If any of these happen, back up and build the visual."
      },
      {
        type: "checkpoint",
        question: "You're teaching slope to a student virtually. They can calculate rise/run when given two points but freeze when shown a graph and asked 'what's the slope?' Which visual anchoring approach would be most effective?",
        options: [
          "Show them a pre-made staircase diagram overlaid on several lines",
          "Have them draw a staircase on the graph themselves, counting steps up and steps right",
          "Give them the slope formula $m = \\frac{y_2 - y_1}{x_2 - x_1}$ and drill more problems",
          "Use an interactive graphing tool that calculates slope automatically"
        ],
        correctIndex: 1,
        explanation: "Phase 1 of visual anchoring: the student builds it. Having them physically draw the staircase creates the connection between the visual (graph) and the concept (rise/run). A pre-made diagram is decorative, not generative — they observe but don't construct. The formula is the exact procedural approach that's already failing. Auto-calculation removes the learning entirely."
      }
    ],
    generatedBy: "tutoring-hub-seed"
  },

  // ─── The 10-Second Pause ───
  {
    trackSlug: "math-pedagogy",
    slug: "ten-second-pause",
    title: "The 10-Second Pause",
    subtitle: "Why wait time transforms student responses",
    order: 3,
    estimatedMinutes: 10,
    difficulty: "beginner",
    content: "Wait time research — pausing 10 seconds after student answers increases elaboration, confidence, and retention.",
    keyTakeaways: [
      "Most tutors wait less than 1 second after asking a question",
      "Extending wait time to 3-10 seconds dramatically improves response quality",
      "Silence feels uncomfortable for the tutor, not the student",
      "Rowe (1986): increased wait time led to longer, more confident answers"
    ],
    blocks: [
      {
        type: "text",
        markdown: "## The Research\n\nMary Budd Rowe (1986) discovered something striking: the average teacher waits **less than 1 second** after asking a question before either repeating it, rephrasing it, or answering it themselves.\n\nWhen she trained teachers to wait **3-10 seconds**, the results were dramatic:\n\n- Student responses were **longer and more confident**\n- Students offered more **evidence and reasoning**\n- **More students volunteered** answers (not just the fast processors)\n- Student-to-student interactions increased\n- \"I don't know\" responses **decreased**"
      },
      {
        type: "callout",
        variant: "insight",
        markdown: "There are TWO types of wait time. Wait Time 1: after you ask a question. Wait Time 2: after a student answers. Both matter. Wait Time 2 signals 'I'm thinking about what you said' — which encourages elaboration."
      },
      {
        type: "quiz",
        question: "You ask a student 'What's the first step to solve this equation?' and they hesitate for 3 seconds. What's the best response?",
        options: [
          "Rephrase the question to help them understand",
          "Give them a hint to get them started",
          "Wait silently — they're processing",
          "Move on and come back to this later"
        ],
        correctIndex: 2,
        explanation: "3 seconds is barely enough processing time for a complex question. Most tutors break the silence too early because it feels uncomfortable to THEM, not to the student. The student is likely retrieving and organizing their thoughts. Interrupting that process (even helpfully) signals that you don't expect them to get there on their own."
      },
      {
        type: "text",
        markdown: "## Virtual Application\n\nOn video calls, silence feels even more awkward — there's no body language to read, no visual cues that the student is thinking.\n\n**Techniques:**\n- Count to 10 silently after asking (it will feel like an eternity — that's normal)\n- Say \"Take your time\" and then actually give them time\n- After they answer, pause 3-5 seconds before responding (Wait Time 2)\n- Resist the urge to fill silence with hints\n\nThe discomfort is yours, not theirs. Embrace it."
      },
      {
        type: "checkpoint",
        question: "You ask Student E 'Why did we multiply both sides by 3?' He says '...because... you have to?' and goes quiet. Which response best applies wait time research?",
        options: [
          "Immediately explain: 'We multiply to isolate x — the 3 is in the denominator'",
          "Say 'Take a moment to think about it' and wait 8-10 seconds",
          "Give a hint: 'Think about what's happening to x on the left side'",
          "Rephrase: 'What I mean is, what operation undoes division by 3?'"
        ],
        correctIndex: 1,
        explanation: "His answer ('because you have to') suggests he hasn't had time to think it through, not that he can't. Wait Time 2 after his initial attempt gives him space to self-correct and elaborate. Jumping in immediately robs him of the chance to process. A hint or rephrase after only 3 seconds is premature."
      }
    ],
    generatedBy: "tutoring-hub-seed"
  },

  // ─── The Recast ───
  {
    trackSlug: "language-pedagogy",
    slug: "the-recast-technique",
    title: "The Recast",
    subtitle: "Correcting errors naturally without breaking conversational flow",
    order: 2,
    estimatedMinutes: 15,
    difficulty: "beginner",
    content: "Reformulating student errors naturally instead of explicit correction — research shows recasts preserve flow and increase uptake.",
    keyTakeaways: [
      "A recast reformulates the student's error in correct form without explicitly flagging it",
      "Recasts preserve conversational flow and reduce anxiety",
      "Research shows higher uptake rates when the recast is focused (targets one error)",
      "Explicit correction has its place — but recasts should be the default"
    ],
    blocks: [
      {
        type: "text",
        markdown: "## What is a Recast?\n\nA recast is when you **reformulate** a student's error in the correct form, naturally, without explicitly pointing out the mistake.\n\n**Student:** \"Yesterday I go to the store.\"\n**Explicit correction:** \"No — you need past tense. It's 'went'.\"\n**Recast:** \"Oh, you *went* to the store? What did you buy?\"\n\nThe recast corrects the error *while continuing the conversation*. The student hears the correct form in a meaningful context."
      },
      {
        type: "callout",
        variant: "insight",
        markdown: "Lyster & Ranta (1997) found that recasts are the most common form of feedback in language classrooms — and when focused on a single error, they have strong uptake rates. The key is that they feel like natural conversation, not correction."
      },
      {
        type: "text",
        markdown: "## Why Recasts Work\n\n1. **Low affective filter** — Students don't feel \"wrong,\" so they stay engaged\n2. **Correct form in context** — The brain processes the right version in a meaningful sentence\n3. **Flow preservation** — The conversation doesn't stop, reducing awkwardness\n4. **Implicit learning** — Over time, patterns self-correct without explicit rule teaching\n\n## When Explicit Correction is Better\n\nRecasts aren't always enough:\n- When the error is **fossilized** (they've been making it for months)\n- When the student **doesn't notice** the recast (monitor their subsequent output)\n- When the error is **systematic** (reveals a rule they don't know, not just a slip)\n- When the student **asks** to be corrected"
      },
      {
        type: "quiz",
        question: "A French student says 'Je suis allé au magasin' (correct) but then says 'Elle est allé au parc' (missing feminine agreement). What's the best recast?",
        options: [
          "'Remember, with être verbs you need agreement — it's allée with an extra e'",
          "'Elle est allée au parc? C'est bien! Qu'est-ce qu'elle a fait là-bas?'",
          "'No — allé needs to agree. Elle est allée.'",
          "Ignore it — the meaning was clear enough"
        ],
        correctIndex: 1,
        explanation: "The recast naturally embeds the correct form (allée with feminine agreement) while continuing the conversation. The student hears the corrected version in context without being pulled out of their communicative flow. Option A and C are explicit corrections — useful sometimes, but they break the flow. Ignoring it misses a learning opportunity."
      },
      {
        type: "text",
        markdown: "## Virtual Tutoring Application\n\n**The Recast Cycle:**\n1. Student produces language with error\n2. You recast with slight emphasis on the corrected form\n3. Continue the conversation naturally\n4. Monitor: does the student self-correct in subsequent attempts?\n5. If the error persists after 3+ recasts → escalate to explicit correction\n\n**The Emphasis Trick:**\nIn speech, slightly stress the corrected element:\n> Student: \"J'ai allé...\"\n> You: \"Tu es ALLÉ, oui — continue!\"\n\nThe mild stress draws attention without stopping the flow."
      },
      {
        type: "checkpoint",
        question: "You've recast a student's être/avoir error three times across the session, but they keep saying 'j'ai allé' instead of 'je suis allé.' What should you do now?",
        options: [
          "Keep recasting — eventually it will click",
          "Escalate to explicit correction: explain the être verb rule directly",
          "Ignore it for now and address it in the next session",
          "Give them a worksheet on être/avoir to do as homework"
        ],
        correctIndex: 1,
        explanation: "After 3+ recasts without uptake, the error is likely systematic — the student is missing the rule, not just making slips. Time to escalate: explicitly teach the être verb list, explain the rule, and then return to communicative practice where you can recast again with more success. Continuing to recast without uptake is just hoping they'll notice. A worksheet alone without the explicit teaching won't address the gap."
      }
    ],
    generatedBy: "tutoring-hub-seed"
  }
];

async function seed() {
  console.log("🌱 Seeding tutoring lessons (batch 2)...\n");
  
  for (const lesson of lessons) {
    try {
      const { keyTakeaways, practicePrompt, ...rest } = lesson;
      await client.mutation("classroom:upsertLesson", {
        ...rest,
        ...(keyTakeaways ? { keyTakeaways } : {}),
        ...(practicePrompt ? { practicePrompt } : {}),
      });
      console.log(`✓ Created: ${lesson.title} (${lesson.trackSlug})`);
    } catch (e) {
      console.error(`✗ Failed: ${lesson.title} — ${e.message}`);
    }
  }
  
  console.log("\n✅ Batch 2 seeding complete!");
  process.exit();
}

seed();