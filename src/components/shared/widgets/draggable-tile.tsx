"use client";

import { motion } from "motion/react";
import { useRef } from "react";

import { MathText } from "#/components/shared/math-text";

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
      onDragEnd={(e) => {
        const { clientX, clientY } = e as PointerEvent;
        const hit = document.elementFromPoint(clientX, clientY)?.closest("[data-slot]");
        if (node.current) node.current.style.pointerEvents = "";
        onDropAt(hit?.getAttribute("data-slot") ?? null);
      }}
      onClick={onTap}
      className={`cursor-grab touch-none select-none active:cursor-grabbing ${className}`}
    >
      <MathText>{label}</MathText>
    </motion.div>
  );
}
