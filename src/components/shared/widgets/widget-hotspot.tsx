"use client";

export function WidgetHotspot({
  viewBox,
  multi,
  regions,
  selected,
  locked,
  onChange,
}: {
  viewBox: string;
  multi: boolean;
  regions: { id: string; d: string; label?: string }[];
  selected: string[];
  locked: boolean;
  onChange: (next: string[]) => void;
}) {
  const tap = (id: string) => {
    if (locked) return;
    if (!multi) return onChange([id]);
    onChange(
      selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id],
    );
  };

  return (
    <svg
      viewBox={viewBox}
      className="w-full max-w-[360px] overflow-visible"
      role="group"
    >
      {regions.map((r) => {
        const on = selected.includes(r.id);
        return (
          <g key={r.id} className={locked ? "" : "cursor-pointer"}>
            <path
              d={r.d}
              onClick={() => tap(r.id)}
              aria-label={r.label ?? r.id}
              className={`transition-colors ${
                on ? "fill-blue-600" : "fill-white/10 hover:fill-white/20"
              }`}
              stroke="#f5f4ef"
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
            />
          </g>
        );
      })}
    </svg>
  );
}
