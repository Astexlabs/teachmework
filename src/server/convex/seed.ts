import { internalMutation } from "./_generated/server";

const yt = (id: string) => `https://www.youtube.com/embed/${id}`;

const catalogue = [
  {
    title: "JavaScript Fundamentals",
    description: "Go from zero to confident with JS — variables, functions, closures, async/await, and the DOM.",
    thumbnail: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800&auto=format&fit=crop",
    instructorName: "Sarah Kim",
    lessons: [
      {
        title: "The Language Basics",
        description: "Types, variables, operators, and how JS actually thinks.",
        videos: [
          { title: "JavaScript in 100 Seconds", url: yt("DHjqpvDnNGE"), duration: 141 },
          { title: "JS Crash Course — Variables & Types", url: yt("hdI2bqOjy3c"), duration: 5100 },
          { title: "Weird Parts: Coercion & Equality", url: yt("C5ZVC4HHgIg"), duration: 720 },
        ],
      },
      {
        title: "Functions, Scope & Closures",
        description: "How functions work, what scope means, and why closures are everywhere.",
        videos: [
          { title: "Functions Deep Dive", url: yt("iLWTnMzWtj4"), duration: 900 },
          { title: "Closures Explained", url: yt("3a0I8ICR1Vg"), duration: 600 },
          { title: "Higher Order Functions", url: yt("rRgD1yVwIvE"), duration: 540 },
        ],
      },
      {
        title: "Async JavaScript",
        description: "Promises, async/await, and fetching data from APIs without losing your mind.",
        videos: [
          { title: "The Event Loop Visualised", url: yt("8aGhZQkoFbQ"), duration: 1474 },
          { title: "Promises from Scratch", url: yt("DHvZLI3T_OA"), duration: 900 },
          { title: "Async / Await Crash Course", url: yt("V_Kr9OSfDeU"), duration: 1200 },
        ],
      },
    ],
  },
  {
    title: "React Essentials",
    description: "Build real UI with React. Components, hooks, state, effects, and working with APIs.",
    thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop",
    instructorName: "Marcus Lee",
    lessons: [
      {
        title: "Thinking in Components",
        description: "What React is for, how JSX works, and how to break UI into components.",
        videos: [
          { title: "React in 100 Seconds", url: yt("Tn6-PIqc4UM"), duration: 128 },
          { title: "React Crash Course 2024", url: yt("LDB4uaJ87e0"), duration: 4800 },
          { title: "JSX Under the Hood", url: yt("9dIzU9qrdek"), duration: 480 },
        ],
      },
      {
        title: "Hooks That Matter",
        description: "useState, useEffect, useRef, useMemo — when and why to use each one.",
        videos: [
          { title: "useState & useEffect — Full Guide", url: yt("O6P86uwfdR0"), duration: 1500 },
          { title: "useRef & useMemo Explained", url: yt("_C6GK56_1pY"), duration: 720 },
          { title: "Custom Hooks Pattern", url: yt("6ThXsUwLWvc"), duration: 600 },
        ],
      },
      {
        title: "Data Fetching & State",
        description: "Fetch, load, error states, and patterns for real app data management.",
        videos: [
          { title: "Data Fetching in React", url: yt("00lxm9doB10"), duration: 900 },
          { title: "React Query in 15 Minutes", url: yt("novnyCaa7To"), duration: 900 },
          { title: "Global State Without Redux", url: yt("5-1LM2NySR0"), duration: 720 },
        ],
      },
    ],
  },
  {
    title: "CSS & Modern Layouts",
    description: "Master Flexbox, Grid, and responsive design. Write CSS that actually makes sense.",
    thumbnail: "https://images.unsplash.com/photo-1523437113738-bbd3cc89fb19?w=800&auto=format&fit=crop",
    instructorName: "Priya Nair",
    lessons: [
      {
        title: "The Box Model & Selectors",
        description: "How browsers render elements, specificity wars, and the cascade.",
        videos: [
          { title: "CSS in 100 Seconds", url: yt("OEV8gMkCHXQ"), duration: 112 },
          { title: "The Box Model Explained", url: yt("rIO5326FgPE"), duration: 720 },
          { title: "Selectors & Specificity", url: yt("In78mSOHmls"), duration: 840 },
        ],
      },
      {
        title: "Flexbox from Zero",
        description: "One-dimensional layouts, alignment, wrapping — all the flex properties that matter.",
        videos: [
          { title: "Flexbox in 100 Seconds", url: yt("K74l26pE4YA"), duration: 120 },
          { title: "Flexbox Crash Course", url: yt("3YW65K6LcIA"), duration: 2400 },
          { title: "Flexbox Froggy Walkthrough", url: yt("kT4Yw6x8a0A"), duration: 660 },
        ],
      },
      {
        title: "CSS Grid & Responsive Design",
        description: "Two-dimensional layouts, media queries, and making things work on every screen.",
        videos: [
          { title: "CSS Grid in 100 Seconds", url: yt("uuOXPWCh-6o"), duration: 120 },
          { title: "CSS Grid Layout Crash Course", url: yt("jV8B24rSN5o"), duration: 2100 },
          { title: "Responsive Design — Mobile First", url: yt("srvUrASNj0s"), duration: 900 },
        ],
      },
    ],
  },
  {
    title: "Git & GitHub for Developers",
    description: "Version control from the ground up. Branches, merges, pull requests, and real team workflows.",
    thumbnail: "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=800&auto=format&fit=crop",
    instructorName: "James Okafor",
    lessons: [
      {
        title: "Git Core Concepts",
        description: "Commits, staging, and why git history matters more than you think.",
        videos: [
          { title: "Git in 100 Seconds", url: yt("hwP7WQkmECE"), duration: 112 },
          { title: "Git & GitHub Crash Course", url: yt("SWYqp7iY_Tc"), duration: 3600 },
          { title: "How Git Stores Data", url: yt("MyvyqdQ3OjI"), duration: 600 },
        ],
      },
      {
        title: "Branching & Merging",
        description: "Feature branches, merge conflicts, rebasing — the daily git workflow.",
        videos: [
          { title: "Git Branches Tutorial", url: yt("e2IbNHi4uCI"), duration: 900 },
          { title: "Merge vs Rebase — When to Use Which", url: yt("CRlGDDprdOQ"), duration: 720 },
          { title: "Resolving Merge Conflicts", url: yt("xNVM5UxlFSA"), duration: 540 },
        ],
      },
      {
        title: "GitHub & Team Workflows",
        description: "Pull requests, code review, forks, actions, and contributing to open source.",
        videos: [
          { title: "GitHub Pull Requests in 100 Seconds", url: yt("8lGpZkjnkt4"), duration: 120 },
          { title: "GitHub Actions CI/CD Crash Course", url: yt("R8_veQiYBjI"), duration: 2400 },
          { title: "Open Source Contribution Guide", url: yt("yzeVMecydCE"), duration: 1200 },
        ],
      },
    ],
  },
  {
    title: "Python for Beginners",
    description: "Start writing Python today. Data types, loops, functions, files, and a real project.",
    thumbnail: "https://images.unsplash.com/photo-1526379879527-8559ecfcaec0?w=800&auto=format&fit=crop",
    instructorName: "Amara Diallo",
    lessons: [
      {
        title: "Python Basics",
        description: "Syntax, types, variables, and why Python is so readable.",
        videos: [
          { title: "Python in 100 Seconds", url: yt("x7X9w_GIm1s"), duration: 114 },
          { title: "Python Crash Course for Beginners", url: yt("JJmcL1N2KQs"), duration: 4200 },
          { title: "Lists, Dicts & Tuples", url: yt("gH1D9qQkLa8"), duration: 900 },
        ],
      },
      {
        title: "Control Flow & Functions",
        description: "Conditionals, loops, defining functions, and thinking in algorithms.",
        videos: [
          { title: "If Statements & Loops", url: yt("Zp5MuPOtsSY"), duration: 720 },
          { title: "Functions & Arguments Deep Dive", url: yt("9Os0o3wzS_I"), duration: 840 },
          { title: "List Comprehensions", url: yt("3dt4OGnU5sM"), duration: 480 },
        ],
      },
      {
        title: "Files, Modules & a Real Project",
        description: "Read and write files, use modules, and build something you can actually run.",
        videos: [
          { title: "Reading & Writing Files in Python", url: yt("Uh2ebFW8OYM"), duration: 660 },
          { title: "Python Modules & Packages", url: yt("_wRMWqHFXno"), duration: 600 },
          { title: "Build a CLI Todo App", url: yt("yriw5Zhd5-o"), duration: 1800 },
        ],
      },
    ],
  },
  {
    title: "TypeScript in Practice",
    description: "Stop guessing what your code does. Types, interfaces, generics, and TS in real projects.",
    thumbnail: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&auto=format&fit=crop",
    instructorName: "Sarah Kim",
    lessons: [
      {
        title: "Types & Interfaces",
        description: "Basic types, type aliases, interfaces, and the union/intersection patterns.",
        videos: [
          { title: "TypeScript in 100 Seconds", url: yt("zQnBQ4tB3ZA"), duration: 132 },
          { title: "TypeScript Crash Course", url: yt("BCg4U1FzfuA"), duration: 3600 },
          { title: "Interface vs Type Alias", url: yt("crjIMmuvgS4"), duration: 540 },
        ],
      },
      {
        title: "Generics & Utility Types",
        description: "Writing reusable, flexible code with generics and the built-in utility types.",
        videos: [
          { title: "Generics Explained Simply", url: yt("EcCTIExsqmI"), duration: 900 },
          { title: "Utility Types — Pick, Omit, Partial", url: yt("IFVI_hMOrBE"), duration: 720 },
          { title: "Generics in React Components", url: yt("MFmGZJ0hHSA"), duration: 600 },
        ],
      },
      {
        title: "TS in a Real Next.js Project",
        description: "End-to-end types across components, API routes, and data fetching.",
        videos: [
          { title: "TypeScript with Next.js App Router", url: yt("_FSHQIwITic"), duration: 3600 },
          { title: "Type-Safe API Routes", url: yt("QVgSMGg9ess"), duration: 840 },
          { title: "Zod — Runtime Type Validation", url: yt("L6BE-U3oy80"), duration: 900 },
        ],
      },
    ],
  },
];

export const run = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("courses").collect();
    for (const c of existing) await ctx.db.delete(c._id);
    const existingLessons = await ctx.db.query("lessons").collect();
    for (const l of existingLessons) await ctx.db.delete(l._id);
    const existingVideos = await ctx.db.query("videos").collect();
    for (const v of existingVideos) await ctx.db.delete(v._id);

    for (const course of catalogue) {
      const courseId = await ctx.db.insert("courses", {
        title: course.title,
        description: course.description,
        thumbnail: course.thumbnail,
        instructorId: "seed",
        instructorName: course.instructorName,
        published: true,
      });

      for (let li = 0; li < course.lessons.length; li++) {
        const lesson = course.lessons[li];
        const lessonId = await ctx.db.insert("lessons", {
          courseId,
          title: lesson.title,
          description: lesson.description,
          order: li,
        });

        for (let vi = 0; vi < lesson.videos.length; vi++) {
          const vid = lesson.videos[vi];
          await ctx.db.insert("videos", {
            lessonId,
            title: vid.title,
            url: vid.url,
            duration: vid.duration,
            order: vi,
          });
        }
      }
    }
  },
});
