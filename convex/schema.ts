import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ==================== AUTHENTICATION ====================
  sessions: defineTable({
    token: v.string(),
    createdAt: v.number(),
    expiresAt: v.number(),
    role: v.optional(v.union(v.literal("admin"), v.literal("viewer"))),
  }).index("by_token", ["token"]),

  // ==================== USER PREFERENCES ====================
  userPreferences: defineTable({
    name: v.string(),
    timezone: v.string(),
    modules: v.object({
      teaching: v.boolean(),
      aiOps: v.boolean(),
      ventures: v.boolean(),
      growth: v.boolean(),
      creative: v.boolean(),
    }),
    theme: v.optional(v.union(v.literal("dark"), v.literal("light"))),
    createdAt: v.number(),
    updatedAt: v.number(),
  }),

  // ==================== AGENTS ====================
  agents: defineTable({
    sessionKey: v.string(),
    label: v.optional(v.string()),
    status: v.union(
      v.literal("active"),
      v.literal("running"),
      v.literal("idle"),
      v.literal("done"),
      v.literal("error")
    ),
    model: v.string(),
    cost: v.number(),
    tokenCount: v.number(),
    messageCount: v.number(),
    startedAt: v.number(),
    lastActivity: v.number(),
    endedAt: v.optional(v.number()),
    duration: v.optional(v.number()),
    error: v.optional(v.string()),
    // Config & Documentation
    description: v.optional(v.string()),
    config: v.optional(v.object({
      schedule: v.optional(v.string()),
      prompt: v.optional(v.string()),
      channelId: v.optional(v.string()),
      sessionTarget: v.optional(v.string()),
    })),
    linkedDocs: v.optional(v.array(v.object({
      name: v.string(),
      path: v.string(),
      type: v.union(
        v.literal("config"),
        v.literal("codex"),
        v.literal("skill"),
        v.literal("memory"),
        v.literal("prompt"),
        v.literal("other")
      ),
    }))),
  })
    .index("by_session_key", ["sessionKey"])
    .index("by_status", ["status"])
    .index("by_last_activity", ["lastActivity"]),

  // ==================== TASKS ====================
  tasks: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    status: v.union(
      v.literal("inbox"),
      v.literal("assigned"),
      v.literal("running"),
      v.literal("review"),
      v.literal("done")
    ),
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("urgent")
    ),
    agentId: v.optional(v.id("agents")),
    projectId: v.optional(v.id("projects")),
    studentId: v.optional(v.id("students")),
    dueAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
    completedAt: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
    domainTag: v.optional(v.union(v.literal("command"), v.literal("teaching"), v.literal("ventures"), v.literal("growth"), v.literal("creative"))),
  })
    .index("by_status", ["status"])
    .index("by_project", ["projectId"])
    .index("by_student", ["studentId"])
    .index("by_agent", ["agentId"]),

  // ==================== CRON JOBS ====================
  cronJobs: defineTable({
    jobId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    schedule: v.string(), // e.g., "every 2h", "at 8:00am", "cron: 0 8 * * *"
    enabled: v.boolean(),
    lastRunAt: v.optional(v.number()),
    nextRunAt: v.optional(v.number()),
    lastStatus: v.optional(
      v.union(v.literal("success"), v.literal("failed"), v.literal("skipped"))
    ),
    lastError: v.optional(v.string()),
    lastDurationMs: v.optional(v.number()),
    // Payload details
    model: v.optional(v.string()),
    sessionTarget: v.optional(v.string()),
    payloadMessage: v.optional(v.string()),
    deliverChannel: v.optional(v.string()),
    deliverTo: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_job_id", ["jobId"])
    .index("by_enabled", ["enabled"]),

  cronRuns: defineTable({
    jobId: v.id("cronJobs"),
    jobName: v.string(),
    status: v.union(
      v.literal("running"),
      v.literal("success"),
      v.literal("failed"),
      v.literal("skipped")
    ),
    startedAt: v.number(),
    completedAt: v.optional(v.number()),
    duration: v.optional(v.number()),
    output: v.optional(v.string()),
    error: v.optional(v.string()),
  })
    .index("by_job", ["jobId"])
    .index("by_started", ["startedAt"]),

  // ==================== PROJECTS ====================
  projects: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    status: v.union(
      v.literal("active"),
      v.literal("paused"),
      v.literal("blocked"),
      v.literal("completed")
    ),
    color: v.string(), // Tailwind color name: blue, purple, pink, etc.
    nextAction: v.optional(v.string()),
    blockedBy: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
    // v2 fields
    tags: v.optional(v.array(v.string())),
    milestones: v.optional(v.array(v.object({
      title: v.string(),
      status: v.union(v.literal("todo"), v.literal("in-progress"), v.literal("done")),
      dueAt: v.optional(v.number()),
    }))),
    revenueTotal: v.optional(v.number()),
    linkedAgents: v.optional(v.array(v.string())),
    url: v.optional(v.string()),
  })
    .index("by_status", ["status"])
    .index("by_name", ["name"]),

  // ==================== STUDENTS ====================
  students: defineTable({
    name: v.string(),
    subjects: v.array(v.string()),
    grade: v.optional(v.string()),
    region: v.optional(v.string()),
    parentName: v.optional(v.string()),
    parentEmail: v.optional(v.string()),
    notes: v.optional(v.string()),
    color: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_name", ["name"]),

  // ==================== TUTORING SESSIONS ====================
  tutoringSessions: defineTable({
    studentId: v.id("students"),
    studentName: v.string(),
    subject: v.string(),
    scheduledAt: v.number(),
    duration: v.number(), // in minutes
    status: v.union(
      v.literal("scheduled"),
      v.literal("prep_needed"),
      v.literal("prep_ready"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    prepStatus: v.object({
      transcriptFound: v.boolean(),
      promptGenerated: v.boolean(),
      artifactsReady: v.boolean(),
    }),
    transcriptId: v.optional(v.string()), // Google Drive file ID
    calendarEventId: v.optional(v.string()),
    notes: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_student", ["studentId"])
    .index("by_scheduled", ["scheduledAt"])
    .index("by_status", ["status"]),

  // ==================== ACTIVITY FEED ====================
  activities: defineTable({
    type: v.union(
      v.literal("agent_started"),
      v.literal("agent_message"),
      v.literal("agent_completed"),
      v.literal("agent_error"),
      v.literal("task_created"),
      v.literal("task_updated"),
      v.literal("task_completed"),
      v.literal("cron_started"),
      v.literal("cron_completed"),
      v.literal("cron_failed"),
      v.literal("session_prep"),
      v.literal("memory_update"),
      v.literal("system")
    ),
    title: v.string(),
    description: v.optional(v.string()),
    agentId: v.optional(v.id("agents")),
    taskId: v.optional(v.id("tasks")),
    cronJobId: v.optional(v.id("cronJobs")),
    sessionId: v.optional(v.id("tutoringSessions")),
    metadata: v.optional(v.any()),
    createdAt: v.number(),
    domainTag: v.optional(v.union(v.literal("command"), v.literal("teaching"), v.literal("ventures"), v.literal("growth"), v.literal("creative"))),
  })
    .index("by_type", ["type"])
    .index("by_created", ["createdAt"])
    .index("by_agent", ["agentId"]),

  // ==================== COMMENTS ====================
  comments: defineTable({
    taskId: v.id("tasks"),
    content: v.string(),
    author: v.string(), // "user" or agent session key
    createdAt: v.number(),
  })
    .index("by_task", ["taskId"]),

  // ==================== DAILY STATS ====================
  dailyStats: defineTable({
    date: v.string(), // YYYY-MM-DD
    totalCost: v.number(),
    totalTokens: v.number(),
    agentSessions: v.number(),
    tasksCompleted: v.number(),
    tutoringMinutes: v.number(),
    cronRunsSuccess: v.number(),
    cronRunsFailed: v.number(),
  })
    .index("by_date", ["date"]),

  // ==================== DISCORD CHANNELS ====================
  channels: defineTable({
    channelId: v.string(), // Discord channel ID
    name: v.string(),
    type: v.union(
      v.literal("text"),
      v.literal("voice"),
      v.literal("dm"),
      v.literal("group"),
      v.literal("thread")
    ),
    guildId: v.optional(v.string()),
    guildName: v.optional(v.string()),
    parentId: v.optional(v.string()), // Category or parent channel
    lastMessageAt: v.optional(v.number()),
    messageCount: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_channel_id", ["channelId"])
    .index("by_guild", ["guildId"])
    .index("by_last_message", ["lastMessageAt"]),

  // ==================== CLASSROOM ====================
  curriculumTracks: defineTable({
    slug: v.string(), // e.g., "ai-models", "system-architecture"
    name: v.string(),
    description: v.string(),
    icon: v.string(), // emoji
    color: v.string(), // tailwind color
    order: v.number(),
    totalLessons: v.number(),
    estimatedHours: v.number(),
    prerequisites: v.optional(v.array(v.string())), // track slugs
    category: v.optional(v.union(v.literal("technical"), v.literal("tutoring"), v.literal("health"))),
    createdAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_order", ["order"])
    .index("by_category", ["category"]),

  lessons: defineTable({
    trackSlug: v.string(),
    slug: v.string(), // e.g., "transformers-101"
    title: v.string(),
    subtitle: v.optional(v.string()),
    order: v.number(),
    estimatedMinutes: v.number(),
    difficulty: v.union(
      v.literal("beginner"),
      v.literal("intermediate"),
      v.literal("advanced")
    ),
    // Content
    content: v.string(), // Markdown content (legacy / fallback)
    codeExamples: v.optional(v.array(v.object({
      language: v.string(),
      code: v.string(),
      description: v.optional(v.string()),
    }))),
    keyTakeaways: v.optional(v.array(v.string())),
    practicePrompt: v.optional(v.string()), // Interactive exercise
    // Block-based content (replaces plain content when present)
    blocks: v.optional(v.array(v.object({
      type: v.union(
        v.literal("text"),        // Markdown text block
        v.literal("quiz"),        // Multiple choice quiz
        v.literal("code"),        // Code example with syntax highlighting
        v.literal("reflection"),  // Open-ended reflection prompt
        v.literal("poll"),        // Quick poll / agreement scale
        v.literal("checkpoint"),  // Knowledge check gate
        v.literal("callout")      // Highlighted info/warning/tip box
      ),
      // Text block
      markdown: v.optional(v.string()),
      // Quiz block
      question: v.optional(v.string()),
      options: v.optional(v.array(v.string())),
      correctIndex: v.optional(v.number()),
      explanation: v.optional(v.string()),
      // Code block
      language: v.optional(v.string()),
      code: v.optional(v.string()),
      description: v.optional(v.string()),
      // Reflection/poll
      prompt: v.optional(v.string()),
      // Callout
      variant: v.optional(v.union(
        v.literal("info"),
        v.literal("warning"),
        v.literal("tip"),
        v.literal("insight")
      )),
    }))),
    furtherReading: v.optional(v.array(v.object({
      title: v.string(),
      url: v.string(),
    }))),
    // Meta
    generatedBy: v.optional(v.string()), // "manual" | "cron" | session key
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_track", ["trackSlug"])
    .index("by_slug", ["slug"])
    .index("by_track_order", ["trackSlug", "order"]),

  lessonProgress: defineTable({
    lessonId: v.id("lessons"),
    lessonSlug: v.string(),
    trackSlug: v.string(),
    status: v.union(
      v.literal("not_started"),
      v.literal("in_progress"),
      v.literal("completed")
    ),
    startedAt: v.optional(v.number()),
    completedAt: v.optional(v.number()),
    timeSpentMs: v.number(),
    notes: v.optional(v.string()), // Personal notes
    rating: v.optional(v.number()), // 1-5 how useful
  })
    .index("by_lesson", ["lessonId"])
    .index("by_track", ["trackSlug"])
    .index("by_status", ["status"]),

  // ==================== CHANNEL MESSAGES ====================
  channelMessages: defineTable({
    channelId: v.id("channels"),
    discordChannelId: v.string(),
    messageId: v.string(), // Discord message ID
    authorId: v.string(),
    authorName: v.string(),
    isBot: v.boolean(),
    isAgent: v.boolean(), // Is this from Molt/an agent?
    agentId: v.optional(v.id("agents")),
    content: v.string(), // Truncated/summarized content
    hasAttachments: v.boolean(),
    replyToId: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_channel", ["channelId"])
    .index("by_discord_channel", ["discordChannelId"])
    .index("by_message_id", ["messageId"])
    .index("by_created", ["createdAt"])
    .index("by_agent", ["agentId"]),

  // ==================== ORCHESTRATOR ====================
  pipelines: defineTable({
    pipelineId: v.string(),
    name: v.string(),
    description: v.string(),
    trigger: v.string(),
    steps: v.array(v.object({
      id: v.string(),
      action: v.string(),
      description: v.string(),
    })),
    enabled: v.boolean(),
    sourceAgent: v.optional(v.string()),
    targetAgent: v.optional(v.string()),
    runCount: v.number(),
    lastRun: v.optional(v.union(v.number(), v.null())),
    lastStatus: v.optional(v.union(v.string(), v.null())),
    createdAt: v.number(),
  }).index("by_pipeline_id", ["pipelineId"]),

  pipelineRuns: defineTable({
    pipelineId: v.string(),
    pipelineName: v.string(),
    trigger: v.string(),
    status: v.union(
      v.literal("running"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("awaiting-approval")
    ),
    steps: v.array(v.object({
      id: v.string(),
      status: v.string(),
      output: v.optional(v.string()),
      startedAt: v.optional(v.number()),
      completedAt: v.optional(v.number()),
    })),
    context: v.optional(v.object({
      student: v.optional(v.string()),
      transcript: v.optional(v.string()),
      initiatedBy: v.optional(v.string()),
    })),
    startedAt: v.number(),
    completedAt: v.optional(v.union(v.number(), v.null())),
  })
    .index("by_pipeline", ["pipelineId"])
    .index("by_status", ["status"])
    .index("by_started", ["startedAt"]),

  // ==================== KNOWLEDGE GRAPH ====================
  topics: defineTable({
    name: v.string(),
    subject: v.string(),
    category: v.string(),
    difficulty: v.union(v.literal("foundational"), v.literal("intermediate"), v.literal("advanced")),
    prerequisites: v.optional(v.array(v.string())),
    totalEncounters: v.number(),
    avgMastery: v.number(),
    struggleRate: v.number(),
    createdAt: v.number(),
  }).index("by_subject", ["subject"]).index("by_name", ["name"]),

  learningEdges: defineTable({
    studentName: v.string(),
    topicName: v.string(),
    subject: v.string(),
    mastery: v.number(),
    confidence: v.number(),
    encounters: v.number(),
    lastSeen: v.number(),
    trend: v.union(v.literal("improving"), v.literal("stable"), v.literal("declining")),
    struggles: v.optional(v.array(v.string())),
    breakthroughs: v.optional(v.array(v.string())),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_student", ["studentName"])
    .index("by_topic", ["topicName"])
    .index("by_student_topic", ["studentName", "topicName"]),

  teachingMethods: defineTable({
    name: v.string(),
    description: v.string(),
    bestFor: v.array(v.string()),
    avgEffectiveness: v.number(),
    timesUsed: v.number(),
    successRate: v.number(),
    createdAt: v.number(),
  }),

  sessionRecords: defineTable({
    studentName: v.string(),
    date: v.number(),
    subject: v.string(),
    topicsCovered: v.array(v.string()),
    evaluationScore: v.optional(v.number()),
    engagementScore: v.optional(v.number()),
    gapsIdentified: v.optional(v.array(v.object({
      topic: v.string(),
      type: v.string(),
      severity: v.string(),
    }))),
    methodsUsed: v.optional(v.array(v.string())),
    breakthroughs: v.optional(v.array(v.string())),
    duration: v.optional(v.number()),
    transcriptId: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_student", ["studentName"])
    .index("by_date", ["date"])
    .index("by_subject", ["subject"]),

  // ==================== PREDICTIONS ====================
  predictions: defineTable({
    studentName: v.string(),
    type: v.union(
      v.literal("struggle-forecast"),
      v.literal("engagement-alert"),
      v.literal("readiness-signal"),
      v.literal("churn-risk")
    ),
    subject: v.string(),
    topic: v.optional(v.string()),
    confidence: v.number(),
    prediction: v.string(),
    reasoning: v.string(),
    actionSuggestion: v.string(),
    resolved: v.boolean(),
    createdAt: v.number(),
    expiresAt: v.optional(v.number()),
  })
    .index("by_student", ["studentName"])
    .index("by_type", ["type"])
    .index("by_resolved", ["resolved"]),

  // ==================== BRAIN DUMP ====================
  thoughts: defineTable({
    rawText: v.string(),
    processedSummary: v.optional(v.string()),
    timestamp: v.number(),
    domains: v.array(v.string()),
    tags: v.array(v.string()),
    status: v.union(
      v.literal("raw"),
      v.literal("processed"),
      v.literal("starred"),
      v.literal("task"),
      v.literal("done"),
      v.literal("archived")
    ),
    sentiment: v.union(
      v.literal("excited"),
      v.literal("exploratory"),
      v.literal("frustrated"),
      v.literal("neutral")
    ),
    contentHash: v.optional(v.string()),
    connections: v.array(v.string()),
    source: v.optional(v.string()),
    capturedDate: v.string(), // YYYY-MM-DD
    // Triage fields (integrated directly into thought for efficiency)
    triageState: v.union(
      v.literal("inbox"),
      v.literal("act-now"),
      v.literal("scheduled"),
      v.literal("someday"),
      v.literal("incubate"),
      v.literal("killed")
    ),
    energy: v.union(
      v.literal("quick"),
      v.literal("medium"),
      v.literal("heavy")
    ),
    lastReviewed: v.optional(v.number()),
    scheduledDate: v.optional(v.string()),
    decayDate: v.optional(v.number()),
    createdAt: v.number(),
    // v2 promotion links
    promotedToTaskId: v.optional(v.id("tasks")),
    promotedToProjectId: v.optional(v.id("projects")),
    promotedToContentId: v.optional(v.id("contentIdeas")),
  })
    .index("by_captured_date", ["capturedDate"])
    .index("by_content_hash", ["contentHash"])
    .index("by_status", ["status"])
    .index("by_triage_state", ["triageState"])
    .index("by_timestamp", ["timestamp"])
    .index("by_created", ["createdAt"]),

  quarterlyGoals: defineTable({
    title: v.string(),
    quarter: v.string(), // "2026-Q1"
    status: v.union(
      v.literal("active"),
      v.literal("completed"),
      v.literal("dropped"),
      v.literal("paused")
    ),
    description: v.optional(v.string()),
    color: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_quarter", ["quarter"])
    .index("by_status", ["status"]),

  monthlyMilestones: defineTable({
    goalId: v.id("quarterlyGoals"),
    title: v.string(),
    month: v.string(), // "2026-02"
    status: v.union(
      v.literal("todo"),
      v.literal("in-progress"),
      v.literal("done"),
      v.literal("dropped")
    ),
    completedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_goal", ["goalId"])
    .index("by_month", ["month"])
    .index("by_status", ["status"]),

  weeklyStretches: defineTable({
    title: v.string(),
    week: v.string(), // "2026-W08"
    goalId: v.optional(v.id("quarterlyGoals")),
    status: v.union(
      v.literal("committed"),
      v.literal("completed"),
      v.literal("missed"),
      v.literal("dropped")
    ),
    linkedThoughts: v.array(v.string()),
    completedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_week", ["week"])
    .index("by_goal", ["goalId"])
    .index("by_status", ["status"]),

  accomplishments: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    completedAt: v.string(), // ISO string
    source: v.union(
      v.literal("manual"),
      v.literal("extraction"),
      v.literal("triage"),
      v.literal("thought-promoted"),
      v.literal("stretch-goal"),
      v.literal("milestone")
    ),
    sourceId: v.optional(v.string()),
    domains: v.array(v.string()),
    goalId: v.optional(v.id("quarterlyGoals")),
    impact: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_completed", ["completedAt"])
    .index("by_goal", ["goalId"])
    .index("by_source", ["source"]),

  monthlyReports: defineTable({
    month: v.string(), // "2026-02"
    data: v.any(), // Full report object
    createdAt: v.number(),
  })
    .index("by_month", ["month"]),

  // ==================== PORTFOLIO TRACKER ====================
  portfolioPositions: defineTable({
    ticker: v.string(),
    name: v.string(),
    type: v.union(v.literal("stock"), v.literal("etf"), v.literal("leveraged"), v.literal("commodity")),
    exchange: v.string(),
    status: v.union(v.literal("watching"), v.literal("planned"), v.literal("active"), v.literal("closed")),
    shares: v.optional(v.number()),
    avgCost: v.optional(v.number()),
    currentPrice: v.optional(v.number()),
    currency: v.string(),
    thesis: v.string(),
    sector: v.string(),
    timeHorizon: v.optional(v.union(v.literal("day"), v.literal("swing"), v.literal("position"), v.literal("long"))),
    stopLoss: v.optional(v.number()),
    targetPrice: v.optional(v.number()),
    riskLevel: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    tags: v.optional(v.array(v.string())),
    notes: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
    closedAt: v.optional(v.number()),
    closedPrice: v.optional(v.number()),
    closedReason: v.optional(v.string()),
  }).index("by_ticker", ["ticker"]).index("by_status", ["status"]).index("by_sector", ["sector"]),

  portfolioPriceHistory: defineTable({
    ticker: v.string(),
    price: v.number(),
    change: v.optional(v.number()),
    changePercent: v.optional(v.number()),
    volume: v.optional(v.number()),
    source: v.string(),
    timestamp: v.number(),
  }).index("by_ticker", ["ticker"]).index("by_timestamp", ["timestamp"]).index("by_ticker_timestamp", ["ticker", "timestamp"]),

  macroSignals: defineTable({
    title: v.string(),
    category: v.union(
      v.literal("geopolitical"),
      v.literal("monetary"),
      v.literal("commodity"),
      v.literal("regulatory"),
      v.literal("earnings"),
      v.literal("sentiment")
    ),
    impact: v.union(v.literal("bullish"), v.literal("bearish"), v.literal("neutral"), v.literal("uncertain")),
    severity: v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("critical")),
    description: v.string(),
    affectedTickers: v.optional(v.array(v.string())),
    affectedSectors: v.optional(v.array(v.string())),
    source: v.optional(v.string()),
    sourceUrl: v.optional(v.string()),
    active: v.boolean(),
    createdAt: v.number(),
    expiresAt: v.optional(v.number()),
  }).index("by_category", ["category"]).index("by_active", ["active"]).index("by_created", ["createdAt"]),

  portfolioScenarios: defineTable({
    name: v.string(),
    description: v.string(),
    probability: v.number(),
    oilPriceRange: v.string(),
    impacts: v.array(v.object({
      ticker: v.string(),
      impact: v.union(v.literal("strong-bull"), v.literal("bull"), v.literal("neutral"), v.literal("bear"), v.literal("strong-bear")),
      note: v.string(),
    })),
    active: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_active", ["active"]),

  portfolioAlerts: defineTable({
    positionId: v.optional(v.id("portfolioPositions")),
    ticker: v.string(),
    type: v.union(v.literal("price-above"), v.literal("price-below"), v.literal("stop-loss"), v.literal("target-hit"), v.literal("custom")),
    threshold: v.optional(v.number()),
    message: v.string(),
    triggered: v.boolean(),
    triggeredAt: v.optional(v.number()),
    dismissed: v.boolean(),
    createdAt: v.number(),
  }).index("by_ticker", ["ticker"]).index("by_triggered", ["triggered"]),

  // ==================== REVENUE ====================
  revenue: defineTable({
    projectId: v.optional(v.id("projects")),
    studentId: v.optional(v.id("students")),
    amount: v.number(),
    currency: v.string(),
    type: v.union(v.literal("tutoring"), v.literal("project"), v.literal("consulting"), v.literal("other")),
    description: v.optional(v.string()),
    date: v.string(), // YYYY-MM-DD
    createdAt: v.number(),
  }).index("by_project", ["projectId"]).index("by_student", ["studentId"]).index("by_date", ["date"]),

  // ==================== CONTENT IDEAS ====================
  contentIdeas: defineTable({
    title: v.string(),
    hook: v.optional(v.string()),
    category: v.union(v.literal("french"), v.literal("ai"), v.literal("neuroscience"), v.literal("education"), v.literal("other")),
    format: v.optional(v.union(v.literal("short"), v.literal("medium"), v.literal("long"))),
    platform: v.optional(v.array(v.string())),
    status: v.union(v.literal("idea"), v.literal("scripted"), v.literal("filmed"), v.literal("edited"), v.literal("published")),
    source: v.optional(v.string()),
    sourceUrl: v.optional(v.string()),
    notes: v.optional(v.string()),
    publishedUrl: v.optional(v.string()),
    thoughtId: v.optional(v.id("thoughts")),
    projectId: v.optional(v.id("projects")),
    // v2 fields — Bridgecraft expansion
    stream: v.optional(v.string()),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("urgent"))),
    dueDate: v.optional(v.number()),
    platforms: v.optional(v.array(v.string())),
    script: v.optional(v.string()),
    researchId: v.optional(v.id("contentResearch")),
    videoPath: v.optional(v.string()),
    thumbnailPath: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_status", ["status"]).index("by_category", ["category"]),

  // ==================== CONTENT RESEARCH ====================
  contentResearch: defineTable({
    title: v.string(),
    summary: v.string(),
    category: v.string(),
    source: v.string(),
    sourceUrl: v.optional(v.string()),
    hookSuggestion: v.optional(v.string()),
    emotionalTrigger: v.optional(v.string()),
    formatSuggestion: v.optional(v.string()),
    relevanceScore: v.optional(v.number()),
    // Rich detail fields
    filmingNotes: v.optional(v.string()),
    ctaSuggestion: v.optional(v.string()),
    dynamicBreakdown: v.optional(v.string()),
    trendingSounds: v.optional(v.string()),
    timelinessWindow: v.optional(v.string()),
    competitorContext: v.optional(v.string()),
    audienceInsight: v.optional(v.string()),
    fullBrief: v.optional(v.string()),
    // Meta
    status: v.union(v.literal("new"), v.literal("reviewed"), v.literal("promoted"), v.literal("dismissed")),
    promotedToId: v.optional(v.id("contentIdeas")),
    cronJobName: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_status", ["status"]).index("by_category", ["category"]).index("by_created", ["createdAt"]),

  // ==================== FLOWCANVAS DIAGRAMS ====================
  diagrams: defineTable({
    name: v.string(),
    project: v.optional(v.string()),
    description: v.optional(v.string()),
    direction: v.optional(v.string()),
    nodes: v.string(),      // JSON stringified (nodes can be complex)
    edges: v.string(),      // JSON stringified
    groups: v.optional(v.string()),  // JSON stringified
    presentation: v.optional(v.string()), // JSON stringified
    thumbnail: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_project", ["project"])
    .index("by_updated", ["updatedAt"]),

  // ==================== MORNING BRIEFS ====================
  morningBriefs: defineTable({
    date: v.string(), // YYYY-MM-DD
    generatedAt: v.number(), // timestamp
    
    // Schedule
    schedule: v.object({
      totalSessions: v.number(),
      sessions: v.array(v.object({
        student: v.string(),
        subject: v.string(),
        time: v.string(), // "4:00 PM"
        duration: v.number(), // minutes
        prepStatus: v.optional(v.string()), // "ready" | "needs-prep" | "none"
      })),
    }),
    
    // Cron Deliveries — THE BIG ADDITION
    // Every cron job output stored with full content
    cronDeliveries: v.optional(v.array(v.object({
      cronJobId: v.optional(v.string()),
      cronJobName: v.string(),
      channel: v.string(), // Discord channel name
      channelId: v.string(), // Discord channel ID
      deliveredAt: v.number(),
      domain: v.union(
        v.literal("command"),
        v.literal("teaching"),
        v.literal("ventures"),
        v.literal("growth"),
        v.literal("creative")
      ),
      summary: v.string(), // One-line summary
      fullContent: v.string(), // Full Discord message content
      messageId: v.optional(v.string()),
      starred: v.boolean(),
    }))),
    
    // Action Items
    actionItems: v.array(v.object({
      id: v.string(),
      text: v.string(),
      source: v.string(), // "transcript" | "brain-dump" | "cron" | "manual"
      priority: v.union(v.literal("high"), v.literal("medium"), v.literal("low")),
      dueDate: v.optional(v.string()),
      completed: v.boolean(),
      studentId: v.optional(v.string()),
    })),
    
    // Brain Dump Highlights
        // Flexible shape: cron agent may send different formats
    brainDump: v.optional(v.any()),
    
    // Legacy fields (kept for backward compatibility during migration)
    overnightIntel: v.optional(v.any()),
    businessOps: v.optional(v.any()),
    selfImprovement: v.optional(v.any()),
    weather: v.optional(v.any()),
    
    // Status
    status: v.union(v.literal("generating"), v.literal("ready"), v.literal("read")),
    readAt: v.optional(v.number()),
    
    // Favorites
    starred: v.optional(v.boolean()),
  })
    .index("by_date", ["date"])
    .index("by_status", ["status"])
    .index("by_starred", ["starred"]),
});
