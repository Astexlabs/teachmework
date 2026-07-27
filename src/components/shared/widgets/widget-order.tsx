"use client";

import { Reorder } from "motion/react";

import { play } from "#/lib/sound";

import { OrderRow } from "./order-row";

export function WidgetOrder({
  items,
  sequence,
  locked,
  onChange,
}: {
  items: { id: string; label: string }[];
  sequence: string[];
  locked: boolean;
  onChange: (next: string[]) => void;
}) {
  const labels = new Map(items.map((i) => [i.id, i.label]));

  return (
    <Reorder.Group
      axis="y"
      values={sequence}
      onReorder={
        locked
          ? () => {}
          : (next: string[]) => {
              play("drop");
              onChange(next);
            }
      }
      className="flex w-full flex-col gap-3"
    >
      {sequence.map((id, i) => (
        <OrderRow
          key={id}
          id={id}
          n={i + 1}
          label={labels.get(id) ?? id}
          locked={locked}
        />
      ))}
    </Reorder.Group>
  );
}
