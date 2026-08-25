"use client";

import { DragDropVerticalIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Reorder } from "motion/react";
import { useState } from "react";

import { MathText } from "#/components/shared/math-text";

export function OrderRow({
  id,
  n,
  label,
  locked,
}: {
  id: string;
  n: number;
  label: string;
  locked: boolean;
}) {
  const [lifted, setLifted] = useState(false);

  return (
    <Reorder.Item
      value={id}
      drag={locked ? false : "y"}
      onDragStart={() => setLifted(true)}
      onDragEnd={() => setLifted(false)}
      // an explicit animate rather than whileDrag: whileDrag hands the transform
      // back to the layout animation mid-flight and the row keeps the scale
      animate={{ scale: lifted ? 1.03 : 1 }}
      style={{ zIndex: lifted ? 10 : 0 }}
      transition={{ type: "spring", stiffness: 600, damping: 42 }}
      className={`relative flex touch-none items-center gap-3 rounded-3xl border-2 border-b-4 px-5 py-3 transition-colors ${
        lifted ? "border-white/25 bg-[#232320]" : "border-white/10 bg-[#1c1c1a]"
      } ${locked ? "" : "cursor-grab active:cursor-grabbing"}`}
    >
      <span className="w-6 shrink-0 font-bold text-[#f5f4ef]/30">{n}</span>
      <span className="flex-1 font-semibold">
        <MathText>{label}</MathText>
      </span>
      {/* an affordance now, not the handle - the whole row drags */}
      <HugeiconsIcon
        icon={DragDropVerticalIcon}
        size={20}
        strokeWidth={2.4}
        className={`shrink-0 ${locked ? "opacity-20" : "text-[#f5f4ef]/40"}`}
      />
    </Reorder.Item>
  );
}
