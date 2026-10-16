/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as agent from "../agent.js";
import type * as chat from "../chat.js";
import type * as chatGen from "../chatGen.js";
import type * as comments from "../comments.js";
import type * as courses from "../courses.js";
import type * as crons from "../crons.js";
import type * as data_model from "../data_model.js";
import type * as learnerProfiles from "../learnerProfiles.js";
import type * as learning from "../learning.js";
import type * as lessonGen from "../lessonGen.js";
import type * as lessonGenWrite from "../lessonGenWrite.js";
import type * as lessonJobs from "../lessonJobs.js";
import type * as lessons from "../lessons.js";
import type * as notifPrefs from "../notifPrefs.js";
import type * as progress from "../progress.js";
import type * as push from "../push.js";
import type * as pushSubscriptions from "../pushSubscriptions.js";
import type * as reminders from "../reminders.js";
import type * as seed from "../seed.js";
import type * as seedLearning from "../seedLearning.js";
import type * as videos from "../videos.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  agent: typeof agent;
  chat: typeof chat;
  chatGen: typeof chatGen;
  comments: typeof comments;
  courses: typeof courses;
  crons: typeof crons;
  data_model: typeof data_model;
  learnerProfiles: typeof learnerProfiles;
  learning: typeof learning;
  lessonGen: typeof lessonGen;
  lessonGenWrite: typeof lessonGenWrite;
  lessonJobs: typeof lessonJobs;
  lessons: typeof lessons;
  notifPrefs: typeof notifPrefs;
  progress: typeof progress;
  push: typeof push;
  pushSubscriptions: typeof pushSubscriptions;
  reminders: typeof reminders;
  seed: typeof seed;
  seedLearning: typeof seedLearning;
  videos: typeof videos;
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
