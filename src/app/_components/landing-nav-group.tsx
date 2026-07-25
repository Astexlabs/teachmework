import Link from "next/link";

type NavLink = { label: string; href: string };

export function LandingNavGroup({
  label,
  links,
  moreHref,
  moreLabel,
}: {
  label: string;
  links: NavLink[];
  moreHref: string;
  moreLabel: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <p className="px-3 text-xs font-medium uppercase tracking-wide text-[#f5f4ef]/40">
        {label}
      </p>
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className="rounded-xl px-3 py-2 text-sm text-[#f5f4ef]/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          {l.label}
        </Link>
      ))}
      <Link
        href={moreHref}
        className="rounded-xl px-3 py-2 text-sm text-[#f5f4ef]/50 transition-colors hover:bg-white/10 hover:text-white"
      >
        {moreLabel}
      </Link>
    </div>
  );
}
