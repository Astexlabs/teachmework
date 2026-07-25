"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Faculty_Glyphic } from "next/font/google";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  Atom01Icon,
  ChartLineData01Icon,
  ChartLineData02Icon,
  Chemistry01Icon,
  CodeIcon,
  DnaIcon,
  FallingStarIcon,
  GridIcon,
  LeftToRightListDashIcon,
  PiIcon,
  Robot01Icon,
  RulerIcon,
  SearchIcon,
} from "@hugeicons/core-free-icons";

const serif = Faculty_Glyphic({ weight: "400", subsets: ["latin"] });

type Course = {
  title: string;
  category: string;
  level: string;
  icon: typeof Atom01Icon;
  tint: string;
  img: string;
};

const unsplash = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=1200&auto=format&fit=crop`;

const courses: Course[] = [
  {
    title: "How circuits actually work",
    category: "Physics",
    level: "Beginner",
    icon: Atom01Icon,
    tint: "#b9bde0",
    img: unsplash("photo-1518770660439-4636190af475"),
  },
  {
    title: "Chemical bonds, visualized",
    category: "Chemistry",
    level: "Beginner",
    icon: Chemistry01Icon,
    tint: "#9fc3a8",
    img: unsplash("photo-1532094349884-543bc11b234d"),
  },
  {
    title: "Linear algebra from zero",
    category: "Mathematics",
    level: "Intermediate",
    icon: PiIcon,
    tint: "#f2d4c0",
    img: unsplash("photo-1509228468518-180dd4864904"),
  },
  {
    title: "Statistics for messy data",
    category: "Data Science",
    level: "Intermediate",
    icon: ChartLineData01Icon,
    tint: "#a79fe0",
    img: unsplash("photo-1551288049-bebda4e38f71"),
  },
  {
    title: "Robotics: first movements",
    category: "Robotics",
    level: "Beginner",
    icon: Robot01Icon,
    tint: "#e8927c",
    img: unsplash("photo-1485827404703-89b55fcc595e"),
  },
  {
    title: "Biology: inside the cell",
    category: "Biology",
    level: "Beginner",
    icon: DnaIcon,
    tint: "#b8dcc8",
    img: unsplash("photo-1532187863486-abf9dbad1b69"),
  },
  {
    title: "Python from first principles",
    category: "Computer Science",
    level: "Beginner",
    icon: CodeIcon,
    tint: "#a9c8e8",
    img: unsplash("photo-1461749280684-dccba630e2f6"),
  },
  {
    title: "Bridges, forces & structures",
    category: "Engineering",
    level: "Intermediate",
    icon: RulerIcon,
    tint: "#e8c9a9",
    img: unsplash("photo-1503387762-592deb58ef4e"),
  },
  {
    title: "The night sky, decoded",
    category: "Astronomy",
    level: "Beginner",
    icon: FallingStarIcon,
    tint: "#8fa3d9",
    img: unsplash("photo-1462331940025-496dfbfc7564"),
  },
  {
    title: "Probability, from dice to data",
    category: "Statistics",
    level: "Intermediate",
    icon: ChartLineData02Icon,
    tint: "#d9a8c0",
    img: unsplash("photo-1543286386-713bdd548da4"),
  },
  {
    title: "Organic chemistry survival kit",
    category: "Chemistry",
    level: "Advanced",
    icon: Chemistry01Icon,
    tint: "#a8bf9e",
    img: unsplash("photo-1532634922-8fe0b757fb13"),
  },
  {
    title: "Calculus, visually",
    category: "Mathematics",
    level: "Intermediate",
    icon: PiIcon,
    tint: "#ecc9ae",
    img: unsplash("photo-1454165804606-c3d57bc86b40"),
  },
  {
    title: "Build your first robot arm",
    category: "Robotics",
    level: "Advanced",
    icon: Robot01Icon,
    tint: "#dd9d88",
    img: unsplash("photo-1581091226825-a6a2a5aee158"),
  },
  {
    title: "Machine learning foundations",
    category: "Computer Science",
    level: "Advanced",
    icon: CodeIcon,
    tint: "#9fb4e0",
    img: unsplash("photo-1620712943543-bcc4688e7485"),
  },
];

const categories = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "Engineering",
  "Data Science",
  "Robotics",
  "Astronomy",
  "Statistics",
];

const levels = ["Beginner", "Intermediate", "Advanced"];

const PAGE = 6;

export default function LandingCourses() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlQ = searchParams.get("q") ?? "";
  const catKey = searchParams.get("cat") ?? "";
  const levelKey = searchParams.get("level") ?? "";
  const activeCats = catKey ? catKey.split(",") : [];
  const activeLevels = levelKey ? levelKey.split(",") : [];
  const view = searchParams.get("view") === "list" ? "list" : "grid";
  const filtering = Boolean(urlQ || catKey || levelKey);

  const [q, setQ] = useState(urlQ);
  const [open, setOpen] = useState({ cat: true, level: true });
  const [limit, setLimit] = useState(PAGE);

  // Adjusting state when a prop changes - conditional setState during render,
  // not inside an effect. See https://react.dev/learn/you-might-not-need-an-effect
  const [prevUrlQ, setPrevUrlQ] = useState(urlQ);
  if (urlQ !== prevUrlQ) {
    setPrevUrlQ(urlQ);
    setQ(urlQ);
  }

  const filterKey = `${urlQ}|${catKey}|${levelKey}`;
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setLimit(PAGE);
  }

  const update = useCallback((patch: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  const toggle = (key: string, list: string[], val: string) => {
    const next = list.includes(val)
      ? list.filter((x) => x !== val)
      : [...list, val];
    update({ [key]: next.length ? next.join(",") : null });
  };

  useEffect(() => {
    if (q === urlQ) return;
    const t = setTimeout(() => update({ q: q.trim() || null }), 300);
    return () => clearTimeout(t);
  }, [q, update, urlQ]);

  const filtered = useMemo(() => {
    const needle = urlQ.trim().toLowerCase();
    return courses.filter(
      (c) =>
        (activeCats.length === 0 || activeCats.includes(c.category)) &&
        (activeLevels.length === 0 || activeLevels.includes(c.level)) &&
        (!needle ||
          c.title.toLowerCase().includes(needle) ||
          c.category.toLowerCase().includes(needle)),
    );
  }, [urlQ, activeCats, activeLevels]);

  const visible = filtered.slice(0, limit);
  const countFor = (key: "category" | "level", val: string) =>
    courses.filter((c) => c[key] === val).length;

  const groups = [
    {
      key: "cat",
      openKey: "cat" as const,
      label: "Category",
      options: categories,
      active: activeCats,
    },
    {
      key: "level",
      openKey: "level" as const,
      label: "Level",
      options: levels,
      active: activeLevels,
    },
  ];

  return (
    <section
      id="courses"
      className="scroll-mt-24 px-6 py-20 lg:px-12 lg:py-28 border-b"
    >
      <div className="flex flex-col w-full h-[40dvh] border-dashed items-center">
        <div>
          <h1
            className={`${serif.className} max-w-4xl text-5xl leading-[1.05] md:text-7xl font-black`}
          >
            Learn on{" "}
            {/* <span className="inline-block rounded-md bg-[#a3e635] px-3 text-[#141412]">
              TeachMeWork
            </span>{" "} */}
            <span>
              teach
              <span className="inline-block text-[#a3e635]">me</span>work{" "}
            </span>
            <span className="block">with hands-on tutorials</span>
          </h1>
          <p className="mt-8 max-w-2xl text-base leading-relaxed text-foreground/60 md:text-lg">
            Build your skills through written guides, and video lessons covering
            everything from quick tasks to complex workflows and best practices.
          </p>
        </div>
      </div>

      <div className="mt-16 flex gap-12 lg:mt-24 min-h-screen">
        <aside className="hidden w-52 shrink-0 lg:block">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <p className="text-sm font-medium">Filter</p>
            {filtering && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  update({ q: null, cat: null, level: null });
                }}
                className="text-xs text-foreground/50 underline underline-offset-2 hover:text-foreground"
              >
                Clear all
              </button>
            )}
          </div>
          {groups.map((g, i) => (
            <div
              key={g.key}
              className={i > 0 ? "border-t border-white/10" : ""}
            >
              <button
                type="button"
                onClick={() =>
                  setOpen((o) => ({ ...o, [g.openKey]: !o[g.openKey] }))
                }
                className="flex w-full items-center justify-between py-4 text-sm text-foreground/70"
              >
                {g.label}
                <HugeiconsIcon
                  icon={ArrowDown01Icon}
                  size={16}
                  strokeWidth={1.5}
                  className={`transition-transform ${open[g.openKey] ? "" : "-rotate-90"}`}
                />
              </button>
              {open[g.openKey] && (
                <div className="flex flex-col gap-4 pb-6 pt-1">
                  {g.options.map((opt) => {
                    const count = countFor(
                      g.key === "cat" ? "category" : "level",
                      opt,
                    );
                    const checked = g.active.includes(opt);
                    return (
                      <label
                        key={opt}
                        className="flex cursor-pointer items-center gap-3 text-sm text-foreground/80"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggle(g.key, g.active, opt)}
                          className="size-4 cursor-pointer appearance-none rounded border border-white/25 bg-transparent transition-colors checked:border-[#a3e635] checked:bg-[#a3e635]"
                        />
                        <span className={checked ? "text-foreground" : ""}>
                          {opt}
                        </span>
                        <span className="ml-auto text-xs text-foreground/40">
                          {count}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </aside>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="relative w-full max-w-sm">
              <HugeiconsIcon
                icon={SearchIcon}
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/50"
              />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search tutorials"
                className="w-full rounded-full border border-white/15 bg-white/5 py-2.5 pl-11 pr-5 text-sm outline-none placeholder:text-foreground/40 focus:border-white/40"
              />
            </div>
            <div className="flex items-center border rounded-xl overflow-clip">
              {(["grid", "list"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => update({ view: v === "grid" ? null : v })}
                  className={`flex items-center gap-2 px-4 py-2.5 text-sm capitalize transition-colors cursor-pointer ${
                    view === v
                      ? "bg-white/10"
                      : "text-foreground/60 hover:bg-white/5 hover:text-foreground"
                  }`}
                >
                  <HugeiconsIcon
                    icon={v === "grid" ? GridIcon : LeftToRightListDashIcon}
                    size={16}
                  />
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2 lg:hidden">
            {[...categories, ...levels].map((opt) => {
              const isCat = categories.includes(opt);
              const activeList = isCat ? activeCats : activeLevels;
              const on = activeList.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() =>
                    toggle(isCat ? "cat" : "level", activeList, opt)
                  }
                  className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                    on
                      ? "border-[#a3e635] bg-[#a3e635] text-[#141412]"
                      : "border-white/15 text-foreground/70 hover:bg-white/5"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          <p className="mt-6 text-sm text-foreground/50">
            {filtered.length} tutorial{filtered.length === 1 ? "" : "s"}
          </p>

          {visible.length === 0 ? (
            <div className="mt-16 flex flex-col items-center gap-4 text-center">
              <p className="text-foreground/60">
                No tutorials match your filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  update({ q: null, cat: null, level: null });
                }}
                className="rounded-full bg-white/10 px-5 py-2.5 text-sm hover:bg-white/15"
              >
                Clear filters
              </button>
            </div>
          ) : view === "grid" ? (
            <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((course) => (
                <article
                  key={course.title}
                  className="flex flex-col overflow-hidden rounded-3xl border border-white/10"
                >
                  <div className="p-5" style={{ backgroundColor: course.tint }}>
                    <img
                      src={course.img}
                      alt={course.title}
                      className="aspect-[4/3] w-full rounded-xl object-cover"
                    />
                  </div>
                  <div className="flex min-h-52 flex-1 flex-col p-6">
                    <h3 className={`${serif.className} text-2xl leading-snug`}>
                      {course.title}
                    </h3>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-8 text-sm text-foreground/80">
                      <span className="flex items-center gap-2">
                        <HugeiconsIcon
                          icon={course.icon}
                          size={16}
                          strokeWidth={1.5}
                        />
                        {course.category}
                      </span>
                      <span className="text-xs text-foreground/50">
                        {course.level}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-3">
              {visible.map((course) => (
                <article
                  key={course.title}
                  className="flex items-center gap-5 rounded-2xl border border-white/10 p-4 transition-colors hover:bg-white/5"
                >
                  <div
                    className="shrink-0 rounded-xl p-2"
                    style={{ backgroundColor: course.tint }}
                  >
                    <img
                      src={course.img}
                      alt={course.title}
                      className="size-20 rounded-lg object-cover sm:size-24"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className={`${serif.className} truncate text-xl`}>
                      {course.title}
                    </h3>
                    <div className="mt-2 flex items-center gap-2 text-sm text-foreground/70">
                      <HugeiconsIcon
                        icon={course.icon}
                        size={15}
                        strokeWidth={1.5}
                      />
                      {course.category}
                    </div>
                  </div>
                  <span className="ml-auto hidden shrink-0 text-sm text-foreground/50 sm:block">
                    {course.level}
                  </span>
                </article>
              ))}
            </div>
          )}

          {filtered.length > limit && (
            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={() => setLimit((l) => l + PAGE)}
                className="flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm transition-colors hover:bg-white/5"
              >
                View more
                <HugeiconsIcon
                  icon={ArrowDown01Icon}
                  size={16}
                  strokeWidth={1.5}
                />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
