import { cronJobs } from "convex/server";

import { internal } from "./_generated/api";

const crons = cronJobs();

crons.interval("study reminders", { minutes: 15 }, internal.reminders.sweep, {});

export default crons;
