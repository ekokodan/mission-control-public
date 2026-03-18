import { ConvexHttpClient } from "convex/browser";
const client = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

async function seed() {
  // Lesson 1: The Hook
  await client.mutation("classroom:upsertLesson", {
    trackSlug: "public-speaking",
    slug: "the-hook",
    title: "The Hook: How to Open So People Don't Scroll",
    subtitle: "Why the first 3 seconds determine everything on social media",
    order: 1,
    estimatedMinutes: 20,
    difficulty: "beginner",
    content: "Master the art of opening hooks for short-form video content.",
    generatedBy: "molt-manual",
    keyTakeaways: [
      "The first 3 seconds determine 80% of your video's performance",
      "Four hook formulas: curiosity gap, bold claim, pattern interrupt, direct address",
      "Opening energy sets the ceiling for the entire video",
      "Test hooks by reading them aloud — if they don't grab YOU, they won't grab anyone"
    ],
    blocks: [
      { type: "text", markdown: "## You Have 3 Seconds. That's It.\n\nOn TikTok, the average viewer decides whether to keep watching or scroll in **1.7 seconds**. YouTube Shorts gives you slightly more — about 3 seconds. Instagram Reels? Somewhere in between.\n\nThis isn't just a social media stat. It's a fundamental truth about attention: **people decide fast**. Whether you're opening a tutoring session, starting a presentation, or recording a 60-second explainer video — your opening is either a door or a wall." },
      { type: "text", markdown: "## The Four Hook Formulas\n\nEvery great opening falls into one of four patterns:\n\n### 1. Curiosity Gap\n\"Most people think learning French takes years. It doesn't.\"\n\nYou create a gap between what they know and what they *want* to know.\n\n### 2. Bold Claim\n\"I taught a 4th grader to solve algebra problems in one session.\"\n\nMake a specific, surprising claim. Specificity is key.\n\n### 3. Pattern Interrupt\n\"Stop. Don't say 'je suis' one more time.\"\n\nSay something unexpected. Break the pattern of what educational content usually sounds like.\n\n### 4. Direct Address\n\"If you're learning French and still can't hold a conversation — this is why.\"\n\nCall out your exact audience and their exact pain." },
      { type: "callout", variant: "tip", markdown: "Write 5 hooks before filming anything. Pick the one that makes YOU want to watch. Your gut reaction is the best test." },
      { type: "quiz", question: "Which hook would perform best for a 60-second video about the French subjunctive?", options: ["\"Let me explain the French subjunctive\"", "\"The #1 grammar mistake even advanced French speakers make\"", "\"French grammar lesson: subjunctive mood\"", "\"Hey guys, today we're covering the subjunctive\""], correctIndex: 1, explanation: "Option B uses a curiosity gap + bold claim combo — it implies a common mistake and positions the content as relevant even to advanced speakers. The other options are descriptive titles, not hooks." },
      { type: "text", markdown: "## Opening Energy vs. Sustaining Energy\n\nHere's a mistake most new creators make: they open at 100% energy thinking that's what 'engaging' means. Then they can't sustain it.\n\nThe truth:\n- **Opening energy** should be **confident and clear**, not manic\n- Your first line sets the **emotional ceiling** for the video\n- If you open screaming, you have nowhere to go\n- If you open calm but compelling, you can build\n\nThink of it like teaching. You don't walk into a tutoring session yelling. You walk in with presence." },
      { type: "callout", variant: "warning", markdown: "The 'YouTube voice' — that over-energized, performative tone — actually hurts retention on short-form. Viewers have developed antibodies to it. Authentic energy outperforms performed energy every time." },
      { type: "reflection", prompt: "Think about your last 3 videos or tutoring session openings. What did you say in the first 5 seconds? Would a stranger keep watching?" },
      { type: "text", markdown: "## Structuring a 60-Second Educational Video\n\nOnce you've hooked them:\n\n1. **Hook** (0-3 sec) — One of the four formulas above\n2. **Context** (3-8 sec) — Quick setup: why this matters\n3. **Core Content** (8-45 sec) — ONE idea, explained clearly\n4. **Payoff** (45-55 sec) — The insight, the 'aha'\n5. **Close** (55-60 sec) — CTA or open loop\n\nNotice: ONE idea. Not three tips. Not a listicle. One clear, complete thought." },
      { type: "quiz", question: "You're filming a video about why French costs more to process in AI models. Which element should take the MOST time?", options: ["The hook — you need to really sell it", "The context — people need background on AI pricing", "The core content — the actual explanation", "The close — you need a strong CTA"], correctIndex: 2, explanation: "Core content gets 35-40 seconds of a 60-second video. The hook should be 3 seconds, context 5 seconds, close 5 seconds. People came for the explanation." },
      { type: "checkpoint", question: "You're creating a video about the 3-Box System. Which hook + structure combo is most effective?", options: ["'Let me show you a trick' then explain the system then 'Subscribe'", "'My students went from failing to A's using 3 boxes' then ONE worked example then 'Try it on your next problem'", "'Math study tips!' then overview of all methods then 'Like and follow'", "'The 3-Box System explained' then detailed walkthrough then open loop"], correctIndex: 1, explanation: "Option B wins: specific bold claim hook, minimal personal context, ONE clear example (not the whole system), and an actionable close. The other options use generic hooks, try to cover too much, or have weak closes." }
    ]
  });
  console.log("✅ Lesson 1: The Hook");

  // Lesson 2: Vocal Control
  await client.mutation("classroom:upsertLesson", {
    trackSlug: "public-speaking",
    slug: "vocal-control",
    title: "Vocal Control: Speed, Tone, and the Power of the Pause",
    subtitle: "Your voice is an instrument — learn to play it",
    order: 2,
    estimatedMinutes: 25,
    difficulty: "beginner",
    content: "Master the three vocal levers that separate amateur from professional delivery.",
    generatedBy: "molt-manual",
    keyTakeaways: [
      "Three vocal levers: pace, pitch, volume",
      "Strategic pausing is more powerful than speaking faster",
      "Matching vocal energy to content type prevents monotone",
      "Warm up your voice before filming"
    ],
    blocks: [
      { type: "text", markdown: "## Why Monotone Kills (Even When Content Is Great)\n\nYou can have the most insightful explanation in the world. If you deliver it in one flat tone at one constant speed, people check out.\n\nYour auditory cortex responds to **change**, not to constants. A monotone voice literally becomes background noise — your brain treats it like a fan humming." },
      { type: "text", markdown: "## The Three Vocal Levers\n\n### 1. Pace\n- **Fast:** Excitement, urgency, momentum\n- **Slow:** Weight, importance, emphasis\n- The **contrast** between fast and slow creates rhythm\n\n### 2. Pitch\n- **Higher:** Enthusiasm, curiosity, surprise\n- **Lower:** Authority, certainty, seriousness\n- Flat pitch = reading. Varied pitch = conversation.\n\n### 3. Volume\n- **Louder:** Emphasis, energy\n- **Softer:** Intimacy, drawing people in\n- Dropping volume before a key point forces people to lean in" },
      { type: "callout", variant: "tip", markdown: "Record yourself for 30 seconds. Play it back. If you can't hear clear shifts in pace, pitch, or volume — you're monotone. Most people are shocked by how flat they sound." },
      { type: "quiz", question: "Your student just had an 'aha' moment in a tutoring session. Which vocal shift reinforces that breakthrough?", options: ["Speed up to maintain momentum", "Drop your volume and slow down: 'That's it. That's exactly right.'", "Raise your pitch and get excited: 'YES! Amazing!'", "Keep the same tone to stay professional"], correctIndex: 1, explanation: "Dropping volume and slowing down gives the moment WEIGHT. High energy excitement can feel performative and rushes past the learning moment. The monotone option misses the opportunity entirely." },
      { type: "text", markdown: "## The Power of the Pause\n\nStrategic silence does three things:\n\n1. **Creates anticipation.** Pause before a key point and the audience leans forward.\n2. **Allows processing.** After something important, a pause lets it absorb.\n3. **Projects confidence.** People who pause are perceived as more authoritative.\n\n**The 2-second rule:** After an important statement, count to 2 in your head before continuing. It feels like an eternity to you. To your audience, it feels like confidence." },
      { type: "callout", variant: "warning", markdown: "Filler words ('um,' 'uh,' 'like') actively erode authority. The fix isn't to stop saying them — it's to replace filler with silence. Embrace the pause." },
      { type: "reflection", prompt: "Record yourself teaching a concept for 60 seconds. Count your filler words. Then record again, replacing every filler with a 1-second pause. Compare." },
      { type: "text", markdown: "## Warm-Up Routine (2 Minutes)\n\n1. **Lip trills** (20 sec) — Blow air through closed lips while humming\n2. **Humming scales** (20 sec) — Low to high, opens your range\n3. **Tongue twisters** (30 sec) — 'Red lorry, yellow lorry'\n4. **Exaggerated reading** (30 sec) — Read anything like Shakespeare\n5. **One deep breath** (10 sec) — Diaphragm, exhale slowly\n\nDo this before every recording session." },
      { type: "checkpoint", question: "You're recording a 60-second video explaining French gendered nouns. You want authority then curiosity then insight. Which vocal strategy?", options: ["High energy throughout, end with quick CTA", "Lower pitch + medium pace (authority), speed up during examples (curiosity), slow down + drop volume for final insight", "Start slow, get progressively faster, end at peak speed", "Same conversational tone throughout"], correctIndex: 1, explanation: "Maps the three content phases to vocal shifts: lower pitch for authority, faster pace for curiosity, slow-down + volume drop for the insight. The other options are either monotone, exhausting, or purposeless." }
    ]
  });
  console.log("✅ Lesson 2: Vocal Control");

  // Lesson 3: Body Language
  await client.mutation("classroom:upsertLesson", {
    trackSlug: "public-speaking",
    slug: "body-language-on-camera",
    title: "Body Language on Camera: What Your Hands and Eyes Are Saying",
    subtitle: "The camera sees everything — make sure it sees confidence",
    order: 3,
    estimatedMinutes: 20,
    difficulty: "beginner",
    content: "Master physical presence that separates amateur from professional on-camera.",
    generatedBy: "molt-manual",
    keyTakeaways: [
      "Look at the lens, not the screen",
      "Gestures live in the power zone (chest to waist)",
      "Eyes, hands, and energy form a triangle of trust",
      "Never watch your own preview while recording"
    ],
    blocks: [
      { type: "text", markdown: "## The Lens Is the Person\n\nThe single biggest difference between amateur and professional on-camera presence: **where you look.**\n\nAmateurs look at the screen. Professionals look at the **lens**.\n\nWhen you look at the lens, the viewer feels eye contact. When you look at the screen, you appear slightly off — and that tiny shift breaks connection.\n\nThis matters more than lighting, audio quality, or your background." },
      { type: "callout", variant: "tip", markdown: "Put a small sticker next to your camera lens. Glance at it instead of the screen. After a few sessions, looking at the lens becomes automatic." },
      { type: "text", markdown: "## Hand Gestures: The Sweet Spot\n\n**The Power Zone:** Keep gestures between chest and waist.\n\n**Three types that work:**\n1. **Counting** — Hold up fingers when listing. Adds visual structure.\n2. **Sizing** — Show concept 'size' with hands. Small change (hands close) vs. huge impact (hands wide).\n3. **Directing** — Point toward where text appears, or toward camera for emphasis.\n\n**Avoid:** Hands in pockets, arms crossed, fidgeting, constant purposeless movement." },
      { type: "quiz", question: "You're recording a video about the 3-Box System. When you say 'Given, Find, Process,' what's the best gesture?", options: ["Keep hands still", "Hold up three fingers, tapping each one as you name each box", "Wave hands for emphasis", "Point at camera on each word"], correctIndex: 1, explanation: "Counting gestures give visual structure to verbal lists. The viewer's brain maps each finger to each concept, improving retention." },
      { type: "text", markdown: "## Framing and Positioning\n\n- **Frame from mid-chest up** — Captures face and gesture zone\n- **Leave headroom** — Small gap above your head\n- **Rule of thirds** — Eyes on the upper third line\n- **Slight angle** — Not dead-on straight, more natural\n- **Stay planted** — Swaying and rocking is incredibly distracting on camera" },
      { type: "callout", variant: "warning", markdown: "Never watch your own preview while recording. The moment you see yourself, your brain splits between performing and monitoring. You lose all natural presence. Turn off the preview or tape over it." },
      { type: "reflection", prompt: "Film yourself explaining one concept with hands behind your back, then again with natural gestures. Watch both. What's the difference in how authoritative you appear?" },
      { type: "text", markdown: "## The Triangle: Eyes, Hands, Energy\n\nGreat presence is the alignment of three things:\n\n1. **Eyes** — Looking at the lens, conveying connection\n2. **Hands** — Reinforcing words with purposeful gestures\n3. **Energy** — Matching physical presence to vocal delivery\n\nWhen all three align, you look confident and engaging. When any one is off, the viewer senses something is wrong.\n\n**Pre-record triangle check:**\n- Where are my eyes? (Lens)\n- Where are my hands? (Power zone)\n- What's my energy? (Matches the content)" },
      { type: "checkpoint", question: "You're about to record 5 French teaching videos. Which pre-recording setup is best?", options: ["Screen preview on, look at screen, hands at sides", "Frame mid-chest up, sticker by lens, preview off, one practice take, hands in power zone", "Dead-center in frame, memorize script, stay perfectly still", "Selfie mode to see yourself, big gestures, high energy throughout"], correctIndex: 1, explanation: "Option B nails every principle: proper framing, lens focus aid, eliminated self-monitoring, warm-up take, and hands positioned for natural gestures." }
    ]
  });
  console.log("✅ Lesson 3: Body Language");

  // Lesson 4: Structure
  await client.mutation("classroom:upsertLesson", {
    trackSlug: "public-speaking",
    slug: "structuring-explanations",
    title: "Structure: How to Explain Anything Clearly in 60 Seconds",
    subtitle: "Clarity isn't a talent — it's a framework",
    order: 4,
    estimatedMinutes: 25,
    difficulty: "intermediate",
    content: "Master frameworks that make complex topics simple and compelling.",
    generatedBy: "molt-manual",
    keyTakeaways: [
      "WHAT-WHY-HOW is the universal framework for educational content",
      "One idea per video — not a suggestion, a rule",
      "Script the structure, not the words",
      "The best explainers make viewers feel smart, not lectured at"
    ],
    blocks: [
      { type: "text", markdown: "## Why Smart People Give Bad Explanations\n\nThe curse of knowledge: the more you know, the worse you explain it. You skip steps that feel obvious. You use jargon you've forgotten is jargon. You try to be comprehensive instead of clear.\n\nThe best explainers aren't the ones who know the most — they're the ones who can **compress** what they know into what the audience needs." },
      { type: "text", markdown: "## The WHAT-WHY-HOW Framework\n\n### WHAT (5-10 seconds)\nName the thing. Define it in one sentence.\n\n*\"The subjunctive is a verb form French uses for uncertainty, desire, and emotion.\"*\n\n### WHY (10-15 seconds)\nWhy should they care?\n\n*\"If you skip it, you'll sound like a textbook to every French speaker you meet.\"*\n\n### HOW (30-40 seconds)\nONE example, walked through clearly.\n\n*\"Instead of 'Je pense qu'il est malade,' say 'Je veux qu'il soit la.' See the shift?\"*\n\nWHAT gives the container. WHY gives motivation. HOW gives the skill." },
      { type: "callout", variant: "insight", markdown: "The WHY section should be about the VIEWER, not the topic. 'The subjunctive is an important grammatical structure' = about the topic. 'You'll sound like a textbook' = about THEM. Always frame WHY in terms of the viewer's life." },
      { type: "quiz", question: "You're explaining tokenization in AI for TikTok. Which WHY statement is most effective?", options: ["Tokenization is important because it's how language models process text", "Understanding tokens helps you optimize prompts and save money on API costs", "Tokenization is fundamental to NLP", "Every AI developer needs to know about tokenization"], correctIndex: 1, explanation: "Option B is viewer-centric — tangible benefits (better prompts, save money). The others are topic-centric (telling you it's important without saying why it matters to YOU)." },
      { type: "text", markdown: "## The One Idea Rule\n\nEvery 60-second video should orbit **one idea**.\n\n**Test:** Can you state your video's idea in one sentence? If you need two sentences, you have two ideas. Make two videos.\n\n- ✅ \"Why French gendered nouns aren't random — they follow patterns\"\n- ✅ \"The one prompt structure that stops ChatGPT being vague\"\n- ❌ \"French gendered nouns and also pronunciation tips\"\n- ❌ \"How to use ChatGPT for writing, research, and coding\"" },
      { type: "callout", variant: "warning", markdown: "Listicles ('5 tips for...') can work, but only when all 5 tips serve ONE theme. If your tips don't share a transformation, they're 5 separate videos stuffed into one." },
      { type: "reflection", prompt: "Pick a concept you teach regularly. Explain it in exactly 60 seconds using WHAT-WHY-HOW. Record it. Where did you run over? What should you have cut?" },
      { type: "text", markdown: "## Script the Structure, Not the Words\n\nFully scripted = robotic. Fully unscripted = rambling. The fix: **script the structure, improvise the words.**\n\nBefore recording, write:\n1. Your hook (exact words — too important to improvise)\n2. Your WHAT statement (one sentence)\n3. Your WHY framing (one sentence)\n4. Your example/HOW (bullet points, not full sentences)\n5. Your close (exact words)\n\nThen record and talk through those bullets naturally. Prepared but not rehearsed." },
      { type: "checkpoint", question: "You need to explain 'spaced repetition' to parents considering YourBrand tutoring. Which approach is clearest in 60 seconds?", options: ["Explain the history of spaced repetition, the science, and three techniques", "WHAT: 'Spaced repetition means reviewing material at growing intervals.' WHY: 'It's why your child forgets everything the day after cramming.' HOW: Walk through one example of a 3-day review schedule.", "Start with a personal story about forgetting, then explain the concept, then give tips", "Give 5 quick tips about study habits including spaced repetition"], correctIndex: 1, explanation: "Option B follows WHAT-WHY-HOW perfectly: clear definition, viewer-centric WHY (their child's experience), one concrete example. Option A covers too much. Option C wastes time on setup. Option D dilutes the focus." }
    ]
  });
  console.log("✅ Lesson 4: Structuring Explanations");

  // Lesson 5: Energy Management
  await client.mutation("classroom:upsertLesson", {
    trackSlug: "public-speaking",
    slug: "energy-management",
    title: "Energy Management: Performing Without Burning Out",
    subtitle: "Batch filming, perfectionism, and the pre-recording ritual",
    order: 5,
    estimatedMinutes: 20,
    difficulty: "intermediate",
    content: "Sustain high-quality delivery across batch filming sessions.",
    generatedBy: "molt-manual",
    keyTakeaways: [
      "Camera energy needs to be 20% higher than real-life energy",
      "Batch filming requires energy management, not just time management",
      "Perfectionism kills output — set a take limit and stick to it",
      "A pre-recording ritual primes your energy better than caffeine"
    ],
    blocks: [
      { type: "text", markdown: "## The Camera Energy Tax\n\nHere's something nobody tells new creators: the camera flattens your energy by about 20%.\n\nWhat feels 'enthusiastic' in person comes across as 'normal' on camera. What feels 'normal' comes across as 'low energy.' What feels 'low energy' comes across as 'I don't want to be here.'\n\nThis means you need to intentionally dial your energy **up** about 20% from your natural conversational level. Not 200% — that's the YouTube voice trap. Just enough that the camera captures what you're actually feeling." },
      { type: "callout", variant: "info", markdown: "This is why people say 'I look so boring on camera but I feel so animated.' You're not boring — the camera just compresses your energy. Once you learn to calibrate, it stops being a problem." },
      { type: "text", markdown: "## Batch Filming: The Energy Arc\n\nWhen you're recording 5-10 videos in one session, your energy follows a predictable curve:\n\n- **Videos 1-2:** Warming up. Slightly stiff, finding your rhythm.\n- **Videos 3-6:** Peak zone. You're warmed up, natural, in flow.\n- **Videos 7-8:** Energy dipping. Still good but the edge is softer.\n- **Videos 9+:** Diminishing returns. Vocal fatigue, flat delivery.\n\n**Strategy:** Start with your least important content (warm-up), put your best content in the middle (peak), and save easy/casual content for the end (wind-down).\n\nDon't save your best video idea for last. You won't have the energy for it." },
      { type: "quiz", question: "You have 8 videos to record today. Your most important piece is a French pronunciation lesson. When should you film it?", options: ["First — knock out the hardest one while you're fresh", "Third or fourth — after warm-up but before fatigue", "Last — build up to it so you're fully warmed up", "It doesn't matter — professional consistency means every take should be equal"], correctIndex: 1, explanation: "Videos 3-4 are your peak zone: warmed up but not fatigued. Going first means you're still stiff. Going last means vocal fatigue. And the idea that every take should be 'equal' ignores the reality of human energy — managing it is part of the craft." },
      { type: "text", markdown: "## The Pre-Recording Ritual\n\nEvery successful creator has a pre-recording ritual. Not superstition — priming.\n\n**A 5-minute ritual:**\n1. **Physical** (1 min) — Shake out your hands, roll your shoulders, jump in place. Get blood moving.\n2. **Vocal** (2 min) — The warm-up from the vocal control lesson (lip trills, scales, tongue twisters).\n3. **Mental** (1 min) — Review your content outline. Not the script — just the structure.\n4. **Energy set** (1 min) — Watch 30 seconds of a creator whose energy you admire. It's contagious.\n\nThis ritual is the difference between a cold first take and a hot first take." },
      { type: "callout", variant: "tip", markdown: "Set a **3-take maximum** per video. If you don't have it in 3 takes, move on and come back to it. Chasing the 'perfect' take after take 3 produces worse results, not better ones — your energy deflates with each retry." },
      { type: "text", markdown: "## Dealing with Perfectionism\n\nPerfectionism is the #1 reason creators don't post. Not equipment. Not ideas. Not time.\n\n**The perfectionism loop:**\n1. Record a take\n2. Watch it back\n3. Notice a small flaw\n4. Record again\n5. Now you're in your head\n6. Next take is worse\n7. Repeat until frustrated\n\n**The fix:** Stop watching playback between takes. Record all 3 takes back-to-back WITHOUT reviewing. Then watch all 3 and pick the best one. You'll be surprised — take 1 or 2 is usually the winner because you weren't overthinking yet." },
      { type: "reflection", prompt: "How many takes do you typically do per video? What's driving the retakes — actual quality issues or perfectionism? Would anyone besides you notice the 'flaws' you're fixing?" },
      { type: "text", markdown: "## When to Push Through vs. When to Stop\n\n**Push through when:**\n- You're nervous but the content is coming out fine\n- You stumbled on one word but the rest was good\n- You're 'not feeling it' but you committed to filming today\n\n**Stop when:**\n- Your voice is physically fatigued (hoarse, thin)\n- You've done 3 takes of the same video and each is worse\n- You're getting frustrated — frustration shows on camera\n- You've hit your planned batch number\n\nThe discipline isn't just in starting — it's in knowing when continuing hurts more than it helps." },
      { type: "checkpoint", question: "You planned to film 8 videos today. By video 5, you notice your voice is getting thin and your energy is dropping. You still have 3 French pronunciation videos left. Best move?", options: ["Push through all 8 — you committed to this batch", "Take a 15-minute break with water and vocal warm-up, then film the remaining 3", "Stop for the day — the pronunciation videos need your best energy, reschedule them", "Lower your energy intentionally and film them as 'chill' versions"], correctIndex: 1, explanation: "A 15-minute break with hydration and warm-up can reset vocal fatigue enough for 3 more videos. Pushing through produces audibly tired content. Stopping entirely wastes the setup time and momentum. 'Chill versions' of pronunciation content — where clarity matters most — is a compromise that hurts quality." }
    ]
  });
  console.log("✅ Lesson 5: Energy Management");

  // Lesson 6: Advanced Delivery
  await client.mutation("classroom:upsertLesson", {
    trackSlug: "public-speaking",
    slug: "advanced-delivery",
    title: "Advanced Delivery: Storytelling, Analogies, and Making People Feel Smart",
    subtitle: "The difference between explaining and teaching",
    order: 6,
    estimatedMinutes: 30,
    difficulty: "advanced",
    content: "Master advanced delivery techniques that separate good explainers from great educators.",
    generatedBy: "molt-manual",
    keyTakeaways: [
      "The best educators make viewers feel intelligent, not lectured at",
      "Analogies are the fastest path to understanding",
      "Micro-storytelling works in 15-second chunks",
      "Your signature style emerges from consistent practice, not from copying others"
    ],
    blocks: [
      { type: "text", markdown: "## The Educator's Secret: Make Them Feel Smart\n\nThere are two kinds of explainers:\n\n1. **\"Look how much I know\"** — They demonstrate their expertise. The viewer feels smaller.\n2. **\"Look how much you now understand\"** — They transfer understanding. The viewer feels smarter.\n\nEvery great educator — from Richard Feynman to 3Blue1Brown to your favorite professor — does the second one. The content isn't about them. It's about the transformation in the viewer's mind.\n\nOn camera, this means: your job isn't to say smart things. It's to make the viewer think smart things." },
      { type: "text", markdown: "## The Analogy Engine\n\nAnalogies are the fastest path from confusion to clarity. They work because they connect new concepts to existing knowledge.\n\n**The formula:** [New concept] is like [familiar thing] because [specific parallel].\n\n**Examples from your world:**\n- \"Tokenization is like breaking a sentence into Scrabble tiles — each tile has a point value, and some words cost more tiles than others.\"\n- \"The French subjunctive is like using 'would' in English — it signals that something isn't certain.\"\n- \"Caching is like keeping a photo of the menu on your phone instead of asking the waiter every time.\"\n\n**What makes an analogy great:**\n1. The familiar thing is genuinely familiar (not another technical concept)\n2. The parallel is specific (not just 'it's similar')\n3. It breaks when pushed too far (acknowledge the limits)" },
      { type: "callout", variant: "warning", markdown: "Bad analogies are worse than no analogy. If the familiar thing isn't actually familiar to your audience, you've just added confusion. Know your audience — a caching analogy using 'restaurant menus' works for everyone. One using 'L1 cache hierarchies' only works for hardware engineers." },
      { type: "quiz", question: "You're explaining the concept of 'context windows' in AI to a non-technical audience. Which analogy is most effective?", options: ["A context window is like RAM in a computer — it determines how much can be processed at once", "A context window is like a desk — there's only so much you can spread out before things start falling off the edge", "A context window is similar to a buffer in streaming", "A context window is the model's attention span"], correctIndex: 1, explanation: "The desk analogy is visual, universally familiar, and maps precisely: limited space (context limit), things falling off (forgotten context), and the need to organize what's on it (prompt design). RAM is technical jargon for non-tech audiences. Buffer is even more technical. 'Attention span' is close but lacks the specificity of a physical metaphor." },
      { type: "text", markdown: "## Micro-Storytelling in 15 Seconds\n\nYou don't need 5 minutes to tell a story. The micro-story format:\n\n**Setup** (3 sec): Situation + character.\n**Tension** (5 sec): What went wrong or what was surprising.\n**Resolution** (7 sec): What happened and the lesson.\n\nExample: 'A student told me French gendered nouns are random. I asked her to guess the gender of 10 words — she got 7 right. Turns out her brain had already found the patterns. She just didn't know she knew.'\n\nThat's 12 seconds. It teaches the same concept as a 2-minute explanation but with emotional resonance." },
      { type: "reflection", prompt: "Think about a recent tutoring moment that surprised you. Can you compress it into a 15-second micro-story using setup-tension-resolution?" },
      { type: "text", markdown: "## Conversational vs. Presentational Tone\n\nTwo modes of speaking on camera:\n\n**Presentational:** Structured, polished, slightly elevated energy. Works for explainers, tutorials, and formatted content.\n\n**Conversational:** Relaxed, direct, feels like a FaceTime call. Works for stories, opinions, and casual tips.\n\nMost creators default to presentational. But the content that performs best on short-form is usually conversational. Why? Because it feels real. The viewer's guard drops.\n\nThe skill is knowing which mode fits which content — and being able to switch." },
      { type: "poll", question: "When you record content, which mode do you naturally default to?", options: ["Presentational — I go into 'teaching mode'", "Conversational — I just talk like normal", "It depends on the topic", "I haven't thought about it before"] },
      { type: "text", markdown: "## Building Your Signature Style\n\nYour delivery style isn't something you design — it's something that emerges. It comes from:\n\n1. **Volume of reps** — You need 50+ videos before your style starts to crystallize\n2. **Reviewing your own footage** — Watch for moments where you look most natural and engaging. That's your style trying to emerge.\n3. **Audience feedback** — What do people comment on? What moments get saved/shared?\n4. **Honesty** — The most magnetic creators are the ones who stopped trying to be someone else\n\nDon't copy another creator's style. Study what makes YOURS work, then amplify it." },
      { type: "checkpoint", question: "You're creating a 60-second video explaining why AI makes mistakes (hallucinations). You want maximum impact and retention. Which delivery approach?", options: ["Full presentational mode: structured WHAT-WHY-HOW, clean delivery, polished close", "Open conversational with a micro-story ('I asked Claude a question yesterday and it confidently gave me a completely wrong answer'), use a desk analogy for context windows, close with one clear takeaway", "Start with a bold statistic, list 5 types of AI errors, close with 'follow for more'", "Casual vlog style, long personal story about an AI fail, no structure"], correctIndex: 1, explanation: "Option B combines multiple advanced techniques: conversational opening (relatable), micro-story (emotional hook), analogy (clarity), and one takeaway (memorable). Option A would work but lacks the human touch. Option C is a listicle trap. Option D is engaging but unstructured." }
    ]
  });
  console.log("✅ Lesson 6: Advanced Delivery");

  console.log("\n🎤 All 6 public speaking lessons seeded!");
}

seed().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });