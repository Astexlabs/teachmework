"use client";

import { motion, type PanInfo } from "motion/react";
import { useRef } from "react";

import { MathText } from "#/components/shared/math-text";

/**
 * Where the finger actually let go, in viewport coordinates.
 *
 * A touchend carries no clientX - the coordinates live on changedTouches, and
 * reading clientX off it gives undefined, which makes every drop miss and
 * leaves tapping as the only thing that works. motion's own point is a fallback
 * for both, but it's page-relative, so it needs the scroll taking back off.
 */
function endPoint(e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
  const touch = "changedTouches" in e ? e.changedTouches[0] : null;
  if (touch) return { x: touch.clientX, y: touch.clientY };

  const { clientX, clientY } = e as PointerEvent;
  if (Number.isFinite(clientX) && Number.isFinite(clientY)) {
    return { x: clientX, y: clientY };
  }
  return { x: info.point.x - window.scrollX, y: info.point.y - window.scrollY };
}

/**
 * One tile, wherever it currently lives. The layoutId is the trick: the same id
 * rendering in the bank one frame and inside a blank the next makes motion fly
 * it across rather than teleport it, which is most of why it reads as an object
 * you moved instead of a value that changed.
 */
export function DraggableTile({
  id,
  label,
  armed,
  locked,
  className,
  onDropAt,
  onTap,
}: {
  id: string;
  label: string;
  armed: boolean;
  locked: boolean;
  className: string;
  onDropAt: (slotId: string | null) => void;
  onTap: () => void;
}) {
  const node = useRef<HTMLDivElement>(null);

  return (
    <motion.div
      ref={node}
      layoutId={id}
      role="button"
      tabIndex={locked ? -1 : 0}
      drag={!locked}
      dragSnapToOrigin
      dragElastic={0.1}
      dragMomentum={false}
      whileDrag={{ scale: 1.1, rotate: -1.5, zIndex: 50, cursor: "grabbing" }}
      whileTap={{ scale: 0.96 }}
      animate={armed ? { scale: 1.04 } : { scale: 1 }}
      transition={{ type: "spring", stiffness: 700, damping: 40, mass: 0.6 }}
      // the tile sits under the pointer, so it has to stop hit-testing itself
      // or every drop lands on whatever it is currently covering
      onDragStart={() => {
        if (node.current) node.current.style.pointerEvents = "none";
      }}
      onDragEnd={(e, info) => {
        if (node.current) node.current.style.pointerEvents = "";
        const { x, y } = endPoint(e, info);
        const hit = document.elementFromPoint(x, y)?.closest("[data-slot]");
        onDropAt(hit?.getAttribute("data-slot") ?? null);
      }}
      onClick={onTap}
      className={`cursor-grab touch-none select-none active:cursor-grabbing ${className}`}
    >
      <MathText>{label}</MathText>
    </motion.div>
  );
}
