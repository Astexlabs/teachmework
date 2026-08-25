"use client";

import { useRef, useState } from "react";

type Drag = { id: string; x: number; y: number } | null;

// Pointer-events rather than HTML5 drag-and-drop, which doesn't fire on touch.
// Drop targets are found by hit-testing under the pointer for [data-slot], so
// a widget just has to tag its slots.
export function useTokenDrag({
  onDrop,
  onTap,
}: {
  onDrop: (tokenId: string, slotId: string | null) => void;
  onTap?: (tokenId: string) => void;
}) {
  const [drag, setDrag] = useState<Drag>(null);
  const start = useRef({ x: 0, y: 0 });
  const moved = useRef(false);

  const handlers = (id: string, enabled = true) =>
    enabled
      ? {
          style: { touchAction: "none" as const },
          onPointerDown: (e: React.PointerEvent) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            start.current = { x: e.clientX, y: e.clientY };
            moved.current = false;
            setDrag({ id, x: e.clientX, y: e.clientY });
          },
          onPointerMove: (e: React.PointerEvent) => {
            if (!drag || drag.id !== id) return;
            const d = Math.hypot(
              e.clientX - start.current.x,
              e.clientY - start.current.y,
            );
            if (d > 6) moved.current = true;
            setDrag({ id, x: e.clientX, y: e.clientY });
          },
          onPointerUp: (e: React.PointerEvent) => {
            if (!drag || drag.id !== id) return;
            setDrag(null);
            if (!moved.current) return onTap?.(id);
            const hit = document
              .elementFromPoint(e.clientX, e.clientY)
              ?.closest("[data-slot]");
            onDrop(id, hit?.getAttribute("data-slot") ?? null);
          },
          onPointerCancel: () => setDrag(null),
        }
      : {};

  return { drag, handlers, dragging: drag?.id ?? null };
}
