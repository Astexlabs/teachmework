"use client";

import {
  ArrowDown01Icon,
  BookIcon,
  GridIcon,
  LeftToRightListDashIcon,
  SearchIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "convex/react";
import { Faculty_Glyphic } from "next/font/google";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { courseIcon } from "#/lib/course-icons";
import { api } from "@teachmework/backend/api";

const serif = Faculty_Glyphic({ weight: "400", subsets: ["latin"] });

const levels = ["Beginner", "Intermediate", "Advanced"];
const PAGE = 6;

export default function LandingCourses() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tracks = useQuery(api.learning.paths, {});

  const urlQ = searchParams.get("q") ?? "";
  const catKey = searchParams.get("cat") ?? "";
  const levelKey = searchParams.get("level") ?? "";
  const activeCats = useMemo(() => catKey ? catKey.split(",") : [], [catKey]);
  const activeLevels = useMemo(() => levelKey ? levelKey.split(",") : [], [levelKey]);
  const view = searchParams.get("view") === "list" ? "list" : "grid";
  const filtering = Boolean(urlQ || catKey || levelKey);

  const [q, setQ] = useState(urlQ);
  const [open, setOpen] = useState({ cat: true, level: true });
  const [limit, setLimit] = useState(PAGE);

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

  const update = useCallback(
    (patch: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v) params.set(k, v);
        else params.delete(k);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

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

  const categories = useMemo(
    () => Array.from(new Set((tracks ?? []).map((t) => t.category))),
    [tracks],
  );

  const filtered = useMemo(() => {
    const needle = urlQ.trim().toLowerCase();
    return (tracks ?? []).filter(
      (t) =>
        (activeCats.length === 0 || activeCats.includes(t.category)) &&
        (activeLevels.length === 0 || activeLevels.includes(t.level)) &&
        (!needle ||
          t.title.toLowerCase().includes(needle) ||
          t.category.toLowerCase().includes(needle)),
    );
  }, [tracks, urlQ, activeCats, activeLevels]);

  const visible = filtered.slice(0, limit);
  const countFor = (key: "category" | "level", val: string) =>
    (tracks ?? []).filter((t) => t[key] === val).length;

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
          <HugeiconsIcon
            icon={BookIcon}
            className="fill-primary/20 text-neutral-400 size-16 mb-2"
          />
          <h1
            className={`${serif.className} max-w-4xl text-5xl leading-[1.05] md:text-7xl font-black`}
          >
            Learn on{" "}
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

      <div className="mt-16 flex gap-12 lg:mt-24 min-h-screen px-8">
        <aside className="hidden w-xs  shrink-0 lg:block">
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
                          suppressHydrationWarning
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
                suppressHydrationWarning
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

          {tracks === undefined ? (
            <div className="mt-16 flex justify-center">
              <div className="size-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
            </div>
          ) : (
            <>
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
                  {visible.map((track) => (
                    <article
                      key={track._id}
                      className="flex flex-col overflow-hidden rounded-3xl border border-white/10"
                    >
                      <div
                        className="flex aspect-4/3 items-center justify-center p-5"
                        style={{ backgroundColor: track.tint }}
                      >
                        <HugeiconsIcon
                          icon={courseIcon(track.icon)}
                          size={64}
                          strokeWidth={1.5}
                          className="text-[#141412]"
                        />
                      </div>
                      <div className="flex min-h-52 flex-1 flex-col p-6">
                        <h3
                          className={`${serif.className} text-2xl leading-snug`}
                        >
                          {track.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                          {track.description}
                        </p>
                        <div className="mt-auto flex items-center justify-between gap-2 pt-8 text-sm text-foreground/80">
                          <span>{track.category}</span>
                          <span className="text-xs text-foreground/50">
                            {track.level}
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="mt-4 flex flex-col gap-3">
                  {visible.map((track) => (
                    <article
                      key={track._id}
                      className="flex items-center gap-5 rounded-2xl border border-white/10 p-4 transition-colors hover:bg-white/5"
                    >
                      <div
                        className="flex size-20 shrink-0 items-center justify-center rounded-xl sm:size-24"
                        style={{ backgroundColor: track.tint }}
                      >
                        <HugeiconsIcon
                          icon={courseIcon(track.icon)}
                          size={36}
                          strokeWidth={1.5}
                          className="text-[#141412]"
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className={`${serif.className} truncate text-xl`}>
                          {track.title}
                        </h3>
                        <p className="mt-1 truncate text-sm text-foreground/60">
                          {track.category}
                        </p>
                      </div>
                      <span className="ml-auto hidden shrink-0 text-sm text-foreground/50 sm:block">
                        {track.level}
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
            </>
          )}
        </div>
      </div>
    </section>
  );
}
