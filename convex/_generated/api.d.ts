/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as accomplishments from "../accomplishments.js";
import type * as activities from "../activities.js";
import type * as agents from "../agents.js";
import type * as auth from "../auth.js";
import type * as braindump from "../braindump.js";
import type * as channels from "../channels.js";
import type * as classroom from "../classroom.js";
import type * as comments from "../comments.js";
import type * as contentIdeas from "../contentIdeas.js";
import type * as contentResearch from "../contentResearch.js";
import type * as cronJobs from "../cronJobs.js";
import type * as demoSeed from "../demoSeed.js";
import type * as diagrams from "../diagrams.js";
import type * as geminiToken from "../geminiToken.js";
import type * as http from "../http.js";
import type * as knowledgeGraph from "../knowledgeGraph.js";
import type * as morningBrief from "../morningBrief.js";
import type * as orchestrator from "../orchestrator.js";
import type * as planning from "../planning.js";
import type * as portfolio from "../portfolio.js";
import type * as predictions from "../predictions.js";
import type * as projects from "../projects.js";
import type * as revenue from "../revenue.js";
import type * as seed from "../seed.js";
import type * as seedClassroom from "../seedClassroom.js";
import type * as stats from "../stats.js";
import type * as students from "../students.js";
import type * as tasks from "../tasks.js";
import type * as tutoringSessions from "../tutoringSessions.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  accomplishments: typeof accomplishments;
  activities: typeof activities;
  agents: typeof agents;
  auth: typeof auth;
  braindump: typeof braindump;
  channels: typeof channels;
  classroom: typeof classroom;
  comments: typeof comments;
  contentIdeas: typeof contentIdeas;
  contentResearch: typeof contentResearch;
  cronJobs: typeof cronJobs;
  demoSeed: typeof demoSeed;
  diagrams: typeof diagrams;
  geminiToken: typeof geminiToken;
  http: typeof http;
  knowledgeGraph: typeof knowledgeGraph;
  morningBrief: typeof morningBrief;
  orchestrator: typeof orchestrator;
  planning: typeof planning;
  portfolio: typeof portfolio;
  predictions: typeof predictions;
  projects: typeof projects;
  revenue: typeof revenue;
  seed: typeof seed;
  seedClassroom: typeof seedClassroom;
  stats: typeof stats;
  students: typeof students;
  tasks: typeof tasks;
  tutoringSessions: typeof tutoringSessions;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
