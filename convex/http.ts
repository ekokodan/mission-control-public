import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";

const http = httpRouter();

// Health check
http.route({
  path: "/health",
  method: "GET",
  handler: httpAction(async () => {
    return new Response(JSON.stringify({ status: "ok", timestamp: Date.now() }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }),
});

// Sync endpoint for external scripts
http.route({
  path: "/sync",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    // Verify sync secret (SYNC_SECRET env var required in production)
    const authHeader = request.headers.get("Authorization");
    const expectedSecret = process.env.SYNC_SECRET;
    if (!expectedSecret) {
      console.warn("SYNC_SECRET not set — using fallback. Set this in production!");
    }
    const secret = expectedSecret || "mission-control-sync-2026";

    if (authHeader !== `Bearer ${secret}`) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    try {
      const body = await request.json();
      const { type, data: explicitData, ...rest } = body;
      // Support both { type, data: { ... } } and flat { type, items, ... } formats
      const data = explicitData || rest;

      switch (type) {
        // ==================== CRON SYNC ====================
        case "cron.sync":
          for (const job of data.jobs || []) {
            const existing = await ctx.runQuery(api.cronJobs.getByJobId, {
              jobId: job.id,
            });

            // Parse schedule from either raw Moltbot format or pre-formatted string
            let scheduleStr: string;
            if (typeof job.schedule === "string") {
              scheduleStr = job.schedule;
            } else if (job.schedule?.kind === "cron") {
              scheduleStr = job.schedule.expr;
            } else if (job.schedule?.kind === "every") {
              const mins = Math.round((job.schedule.everyMs || 0) / 60000);
              scheduleStr = `every ${mins}m`;
            } else if (job.schedule?.kind === "at") {
              const d = new Date(job.schedule.atMs);
              scheduleStr = `at ${d.toISOString().slice(0, 16).replace("T", " ")}`;
            } else {
              scheduleStr = "unknown";
            }

            // Extract payload details
            const payload = job.payload || {};
            const model = payload.model || undefined;
            const sessionTarget = job.sessionTarget || undefined;
            const payloadMessage = payload.message || payload.text || undefined;
            const deliverChannel = payload.channel || undefined;
            const deliverTo = payload.to || undefined;
            const lastError = job.state?.lastError || undefined;
            const lastDurationMs = job.state?.lastDurationMs || undefined;
            const nextRunAt = job.state?.nextRunAtMs || undefined;
            const lastRunAt = job.state?.lastRunAtMs || job.lastRunAt || undefined;
            const rawStatus = job.state?.lastStatus || job.lastStatus;
            const lastStatus = rawStatus === "ok" ? "success" : rawStatus === "error" ? "failed" : rawStatus === "skipped" ? "skipped" : undefined;

            if (existing) {
              await ctx.runMutation(api.cronJobs.update, {
                id: existing._id,
                name: job.name,
                description: job.description,
                schedule: scheduleStr,
                enabled: job.enabled,
                model,
                sessionTarget,
                payloadMessage: payloadMessage ? payloadMessage.slice(0, 2000) : undefined,
                deliverChannel,
                deliverTo,
                lastError,
                lastDurationMs,
                nextRunAt,
              });
              // Sync last run status if available
              if (lastRunAt || lastStatus) {
                await ctx.runMutation(api.cronJobs.syncRunState, {
                  id: existing._id,
                  lastRunAt,
                  lastStatus,
                });
              }
            } else {
              await ctx.runMutation(api.cronJobs.create, {
                jobId: job.id,
                name: job.name,
                description: job.description || "Synced from Moltbot",
                schedule: scheduleStr,
                enabled: job.enabled,
                model,
                sessionTarget,
                payloadMessage: payloadMessage ? payloadMessage.slice(0, 2000) : undefined,
                deliverChannel,
                deliverTo,
              });
              // Sync last run status for new jobs too
              if (lastRunAt || lastStatus) {
                const newJob = await ctx.runQuery(api.cronJobs.getByJobId, { jobId: job.id });
                if (newJob) {
                  await ctx.runMutation(api.cronJobs.syncRunState, {
                    id: newJob._id,
                    lastRunAt,
                    lastStatus,
                  });
                }
              }
            }
          }
          break;

        // ==================== AGENT SYNC ====================
        case "agent.register":
          const existingAgent = await ctx.runQuery(api.agents.getBySessionKey, {
            sessionKey: data.sessionKey,
          });

          if (existingAgent) {
            await ctx.runMutation(api.agents.recordMessage, {
              id: existingAgent._id,
              tokens: 0,
              cost: 0,
            });
          } else {
            await ctx.runMutation(api.agents.create, {
              sessionKey: data.sessionKey,
              label: data.label || data.sessionKey,
              model: data.model || "unknown",
            });
          }
          break;

        // ==================== AGENT CONFIG UPDATE ====================
        case "agent.updateConfig": {
          const agentToUpdate = await ctx.runQuery(api.agents.getBySessionKey, {
            sessionKey: data.sessionKey,
          });
          if (agentToUpdate) {
            await ctx.runMutation(api.agents.updateConfig, {
              id: agentToUpdate._id,
              description: data.description,
              config: data.config,
              linkedDocs: data.linkedDocs,
            });
          }
          break;
        }

        // ==================== SESSION SYNC ====================
        case "session.sync":
          for (const session of data.sessions || []) {
            // Find student by name
            const students = await ctx.runQuery(api.students.list);
            const student = students.find(
              (s: any) => s.name.toLowerCase() === session.studentName.toLowerCase()
            );

            if (!student) continue;

            // Check if session exists
            const existingSessions = await ctx.runQuery(api.tutoringSessions.listByStudent, {
              studentId: student._id,
            });

            const exists = existingSessions.some(
              (s: any) => Math.abs(s.scheduledAt - session.scheduledAt) < 60000
            );

            if (!exists) {
              await ctx.runMutation(api.tutoringSessions.create, {
                studentId: student._id,
                studentName: student.name,
                subject: session.subject || student.subjects[0] || "General",
                scheduledAt: session.scheduledAt,
                duration: session.duration || 60,
                calendarEventId: session.calendarEventId,
              });
            }
          }
          break;

        // ==================== ACTIVITY LOG ====================
        case "activity":
          await ctx.runMutation(api.activities.create, {
            type: data.activityType || "system",
            title: data.title,
            description: data.description,
            metadata: data.metadata,
          });
          break;

        // ==================== DISCORD CHANNEL SYNC ====================
        case "discord.channel":
          await ctx.runMutation(api.channels.upsertChannel, {
            channelId: data.channelId,
            name: data.name,
            type: data.type || "text",
            guildId: data.guildId,
            guildName: data.guildName,
            parentId: data.parentId,
          });
          break;

        case "discord.message":
          await ctx.runMutation(api.channels.recordMessage, {
            discordChannelId: data.channelId,
            channelName: data.channelName,
            channelType: data.channelType,
            guildId: data.guildId,
            guildName: data.guildName,
            messageId: data.messageId,
            authorId: data.authorId,
            authorName: data.authorName,
            isBot: data.isBot || false,
            isAgent: data.isAgent || false,
            agentSessionKey: data.agentSessionKey,
            content: data.content || "",
            hasAttachments: data.hasAttachments || false,
            replyToId: data.replyToId,
            createdAt: data.createdAt || Date.now(),
          });
          break;

        // ==================== CLASSROOM SYNC ====================
        case "classroom.lesson":
          await ctx.runMutation(api.classroom.createLesson, {
            trackSlug: data.trackSlug,
            slug: data.slug,
            title: data.title,
            subtitle: data.subtitle,
            order: data.order || 99,
            estimatedMinutes: data.estimatedMinutes || 15,
            difficulty: data.difficulty || "intermediate",
            content: data.content,
            codeExamples: data.codeExamples,
            keyTakeaways: data.keyTakeaways,
            practicePrompt: data.practicePrompt,
            furtherReading: data.furtherReading,
            generatedBy: data.generatedBy || "cron",
          });
          break;

        // ==================== ORCHESTRATOR SYNC ====================
        case "pipeline.register": {
          const existingPipeline = await ctx.runQuery(api.orchestrator.listPipelines);
          const found = existingPipeline.find((p: any) => p.pipelineId === data.pipelineId);
          if (!found) {
            await ctx.runMutation(api.orchestrator.createPipeline, {
              pipelineId: data.pipelineId,
              name: data.name,
              description: data.description,
              trigger: data.trigger,
              steps: data.steps || [],
              enabled: data.enabled !== false,
              sourceAgent: data.sourceAgent,
              targetAgent: data.targetAgent,
            });
          }
          break;
        }

        case "pipeline.run": {
          await ctx.runMutation(api.orchestrator.createRun, {
            pipelineId: data.pipelineId,
            pipelineName: data.pipelineName,
            trigger: data.trigger,
            status: data.status || "running",
            steps: data.steps || [],
            context: data.context,
          });
          break;
        }

        // ==================== KNOWLEDGE GRAPH SYNC ====================
        case "graph.topic":
          await ctx.runMutation(api.knowledgeGraph.createTopic, data);
          break;

        case "graph.edge":
          await ctx.runMutation(api.knowledgeGraph.upsertLearningEdge, data);
          break;

        case "graph.session":
          await ctx.runMutation(api.knowledgeGraph.recordSessionData, data);
          break;

        case "prediction.create":
          await ctx.runMutation(api.predictions.create, data);
          break;

        // ==================== BRAINDUMP SYNC ====================
        case "braindump.sync":
          for (const thought of data.thoughts || []) {
            // Deduplicate by contentHash if provided
            const existing = thought.contentHash
              ? await ctx.runQuery(api.braindump.getByHash, { hash: thought.contentHash })
              : null;
            if (!existing) {
              await ctx.runMutation(api.braindump.create, {
                rawText: thought.rawText,
                processedSummary: thought.processedSummary || undefined,
                domains: thought.domains || [],
                tags: thought.tags || [],
                status: thought.status || "processed",
                sentiment: thought.sentiment || "neutral",
                source: thought.source || "apple-notes",
                capturedDate: thought.capturedDate,
              });
            }
          }
          break;

        // ==================== EVALUATION SYNC ====================
        case "evaluation.sync": {
          let evalInserted = 0;
          let evalSkipped = 0;
          for (const record of data.records || []) {
            // Dedup: skip if a session record already exists for this student on the same date
            const existing = await ctx.runQuery(api.knowledgeGraph.getByStudentDate, {
              studentName: record.studentName,
              date: record.date,
            });
            if (existing) {
              evalSkipped++;
              continue;
            }
            await ctx.runMutation(api.knowledgeGraph.recordSessionData, {
              studentName: record.studentName,
              date: record.date,
              subject: record.subject,
              topicsCovered: record.topicsCovered || [],
              evaluationScore: record.evaluationScore,
              engagementScore: record.engagementScore,
              gapsIdentified: record.gapsIdentified || [],
              methodsUsed: record.methodsUsed || [],
              breakthroughs: record.breakthroughs || [],
              duration: record.duration,
              transcriptId: record.transcriptId,
            });
            evalInserted++;
          }
          return new Response(
            JSON.stringify({ success: true, inserted: evalInserted, skipped: evalSkipped }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }

        // ==================== CONTENT IDEAS SYNC ====================
        case "content.sync": {
          let contentInserted = 0;
          let contentSkipped = 0;
          // Fetch all existing titles once for batch dedup
          const existingIdeas = await ctx.runQuery(api.contentIdeas.list);
          const existingTitles = new Set(
            existingIdeas.map((i: any) => i.title.toLowerCase().trim())
          );
          for (const idea of data.ideas || []) {
            const normalizedTitle = (idea.title || "").toLowerCase().trim();
            if (!normalizedTitle || existingTitles.has(normalizedTitle)) {
              contentSkipped++;
              continue;
            }
            await ctx.runMutation(api.contentIdeas.create, {
              title: idea.title,
              hook: idea.hook,
              category: idea.category || "other",
              format: idea.format || "short",
              status: idea.status || "idea",
              source: idea.source,
              sourceUrl: idea.sourceUrl,
              notes: idea.notes,
            });
            existingTitles.add(normalizedTitle); // prevent duplicates within same batch
            contentInserted++;
          }
          return new Response(
            JSON.stringify({ success: true, inserted: contentInserted, skipped: contentSkipped }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }

        // ==================== CONTENT RESEARCH SYNC ====================
        case "content-research.bulk": {
          const itemsArray = data.items || body.items || [];
          if (itemsArray.length === 0) {
            return new Response(
              JSON.stringify({ error: "No items found" }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            );
          }
          
          // Normalize items for the bulkCreate mutation
          const normalizedItems = itemsArray.map((item: any) => ({
            title: item.title || "Untitled",
            summary: item.summary || "",
            category: item.category || "other",
            source: item.source || "cron",
            sourceUrl: item.sourceUrl,
            hookSuggestion: item.hookSuggestion,
            emotionalTrigger: item.emotionalTrigger,
            formatSuggestion: item.formatSuggestion,
            relevanceScore: item.relevanceScore,
            filmingNotes: item.filmingNotes,
            ctaSuggestion: item.ctaSuggestion,
            dynamicBreakdown: item.dynamicBreakdown,
            trendingSounds: item.trendingSounds,
            timelinessWindow: item.timelinessWindow,
            competitorContext: item.competitorContext,
            audienceInsight: item.audienceInsight,
            fullBrief: item.fullBrief,
            cronJobName: item.cronJobName,
          }));
          
          // Use bulkCreate mutation (single transaction, handles dedup internally)
          const result = await ctx.runMutation(api.contentResearch.bulkCreate, {
            items: normalizedItems,
          });
          
          return new Response(
            JSON.stringify({ success: true, ...result }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }

        case "discord.bulk":
          for (const msg of data.messages || []) {
            await ctx.runMutation(api.channels.recordMessage, {
              discordChannelId: msg.channelId,
              channelName: msg.channelName,
              channelType: msg.channelType,
              guildId: msg.guildId,
              guildName: msg.guildName,
              messageId: msg.messageId,
              authorId: msg.authorId,
              authorName: msg.authorName,
              isBot: msg.isBot || false,
              isAgent: msg.isAgent || false,
              agentSessionKey: msg.agentSessionKey,
              content: msg.content || "",
              hasAttachments: msg.hasAttachments || false,
              replyToId: msg.replyToId,
              createdAt: msg.createdAt || Date.now(),
            });
          }
          break;

        default:
          return new Response(
            JSON.stringify({ error: `Unknown sync type: ${type}` }),
            { status: 400, headers: { "Content-Type": "application/json" } }
          );
      }

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("Sync error:", error);
      return new Response(
        JSON.stringify({ error: "Internal server error" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }),
});

// Morning Brief sync endpoint
http.route({
  path: "/morning-brief",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    // Auth check (use SYNC_SECRET env var in production)
    const auth = request.headers.get("Authorization");
    const briefSecret = process.env.SYNC_SECRET || "mission-control-sync-2026";
    if (auth !== `Bearer ${briefSecret}`) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await request.json();
    
    await ctx.runMutation(api.morningBrief.upsert, body);
    
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }),
});

// Moltbot webhook receiver
http.route({
  path: "/webhook/moltbot",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    // Verify webhook secret
    const authHeader = request.headers.get("Authorization");
    const expectedSecret = process.env.WEBHOOK_SECRET || "mission-control-2026";

    if (authHeader !== `Bearer ${expectedSecret}`) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    try {
      const body = await request.json();
      const { type, data } = body;

      switch (type) {
        // ==================== AGENT EVENTS ====================
        case "session.started":
          await ctx.runMutation(api.agents.create, {
            sessionKey: data.sessionKey,
            label: data.label,
            model: data.model || "unknown",
          });
          break;

        case "session.message":
          const agent = await ctx.runQuery(api.agents.getBySessionKey, {
            sessionKey: data.sessionKey,
          });
          if (agent) {
            await ctx.runMutation(api.agents.recordMessage, {
              id: agent._id,
              tokens: data.tokens || 0,
              cost: data.cost || 0,
            });
          }
          break;

        case "session.ended":
          const endingAgent = await ctx.runQuery(api.agents.getBySessionKey, {
            sessionKey: data.sessionKey,
          });
          if (endingAgent) {
            await ctx.runMutation(api.agents.updateStatus, {
              id: endingAgent._id,
              status: "done",
            });
          }
          break;

        case "session.error":
          const errorAgent = await ctx.runQuery(api.agents.getBySessionKey, {
            sessionKey: data.sessionKey,
          });
          if (errorAgent) {
            await ctx.runMutation(api.agents.setError, {
              id: errorAgent._id,
              error: data.error || "Unknown error",
            });
          }
          break;

        // ==================== CRON EVENTS ====================
        case "cron.started":
          const cronJob = await ctx.runQuery(api.cronJobs.getByJobId, {
            jobId: data.jobId,
          });
          if (cronJob) {
            await ctx.runMutation(api.cronJobs.recordRunStart, {
              jobId: cronJob._id,
            });
          }
          break;

        case "cron.completed":
          // Find the most recent running run for this job
          const completedJob = await ctx.runQuery(api.cronJobs.getByJobId, {
            jobId: data.jobId,
          });
          if (completedJob) {
            const runs = await ctx.runQuery(api.cronJobs.getRecentRuns, {
              jobId: completedJob._id,
              limit: 1,
            });
            if (runs.length > 0 && runs[0].status === "running") {
              await ctx.runMutation(api.cronJobs.recordRunComplete, {
                runId: runs[0]._id,
                status: "success",
                output: data.output,
              });
            }
          }
          break;

        case "cron.failed":
          const failedJob = await ctx.runQuery(api.cronJobs.getByJobId, {
            jobId: data.jobId,
          });
          if (failedJob) {
            const failedRuns = await ctx.runQuery(api.cronJobs.getRecentRuns, {
              jobId: failedJob._id,
              limit: 1,
            });
            if (failedRuns.length > 0 && failedRuns[0].status === "running") {
              await ctx.runMutation(api.cronJobs.recordRunComplete, {
                runId: failedRuns[0]._id,
                status: "failed",
                error: data.error,
              });
            }
          }
          break;

        // ==================== TASK EVENTS ====================
        case "task.created":
          await ctx.runMutation(api.tasks.create, {
            title: data.title,
            description: data.description,
            status: data.status || "inbox",
            priority: data.priority || "medium",
            tags: data.tags,
          });
          break;

        case "task.completed":
          if (data.taskId) {
            await ctx.runMutation(api.tasks.updateStatus, {
              id: data.taskId,
              status: "done",
            });
          }
          break;

        // ==================== ACTIVITY EVENTS ====================
        case "activity":
          await ctx.runMutation(api.activities.create, {
            type: data.activityType || "system",
            title: data.title,
            description: data.description,
            metadata: data.metadata,
          });
          break;

        default:
          console.log("Unknown event type:", type);
      }

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("Webhook error:", error);
      return new Response(
        JSON.stringify({ error: "Internal server error" }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
  }),
});

// Portfolio price update endpoint
http.route({
  path: "/api/portfolio/update-prices",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const authHeader = request.headers.get("Authorization");
    const secret = process.env.SYNC_SECRET || "mission-control-sync-2026";
    if (authHeader !== `Bearer ${secret}`) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    try {
      const body = await request.json();
      const { prices } = body as {
        prices: Array<{
          ticker: string;
          price: number;
          change?: number;
          changePercent?: number;
        }>;
      };

      if (!Array.isArray(prices)) {
        return new Response(JSON.stringify({ error: "prices must be an array" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }

      let updated = 0;
      for (const item of prices) {
        await ctx.runMutation(api.portfolio.updatePrice, {
          ticker: item.ticker,
          price: item.price,
          change: item.change,
          changePercent: item.changePercent,
          source: "cron",
        });
        updated++;
      }

      return new Response(JSON.stringify({ success: true, updated }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("Portfolio price update error:", error);
      return new Response(JSON.stringify({ error: "Internal server error" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }),
});

export default http;
