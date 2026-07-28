"use client";

import { cn } from "#/lib/utils";

/**
 * The companion, drawn as an illustration rather than a cat: flat fills, one
 * weight of outline, and shapes simple enough to read at 28px. No gradients -
 * they were doing volume and shading, which is what made her look like a render
 * of a cat instead of a drawing of one.
 *
 * She blinks, glances about and tilts her head on her own, on mismatched
 * timings so the loops never visibly line up.
 */
export function CompanionOrb({
  size = 56,
  pulsing = false,
  onClick,
  className,
  label = "Ask your companion",
}: {
  size?: number;
  pulsing?: boolean;
  onClick?: () => void;
  className?: string;
  label?: string;
}) {
  const face = (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <defs>
        <clipPath id="lyra-eye-l">
          <ellipse cx="35" cy="55" rx="11" ry="12" />
        </clipPath>
        <clipPath id="lyra-eye-r">
          <ellipse cx="65" cy="55" rx="11" ry="12" />
        </clipPath>
      </defs>

      {/* one outline weight over flat fills - the whole look in two rules */}
      <g
        className="lyra-tilt"
        stroke="#2a2721"
        strokeWidth="3.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {/* ears: blunt triangles behind the head, drawn first */}
        <path d="M20 47 L27 11 L48 33 Z" fill="#f7f3ea" />
        <path d="M80 47 L73 11 L52 33 Z" fill="#f7f3ea" />
        <path d="M26 42 L30 20 L41 33 Z" fill="#f0a8b8" strokeWidth="2.4" />
        <path d="M74 42 L70 20 L59 33 Z" fill="#f0a8b8" strokeWidth="2.4" />

        {/* one rounded shape - no cheek taper, no chin */}
        <path
          d="M50 24C72 24 88 38 88 56C88 76 71 90 50 90C29 90 12 76 12 56C12 38 28 24 50 24Z"
          fill="#f7f3ea"
        />

        <g className="lyra-blink">
          <ellipse cx="35" cy="55" rx="11" ry="12" fill="#2a2721" strokeWidth="0" />
          <ellipse cx="65" cy="55" rx="11" ry="12" fill="#2a2721" strokeWidth="0" />
          {/* a single hard dot each - two highlights read as a lens */}
          <g className="lyra-glance" strokeWidth="0">
            <g clipPath="url(#lyra-eye-l)">
              <circle cx="31" cy="50" r="3.6" fill="#fff" />
            </g>
            <g clipPath="url(#lyra-eye-r)">
              <circle cx="61" cy="50" r="3.6" fill="#fff" />
            </g>
          </g>
        </g>

        {/* nose and mouth as one drawn line, at full strength */}
        <path
          d="M45.5 70C45.5 68.4 54.5 68.4 54.5 70C54.5 72.4 51.6 74.4 50 74.4C48.4 74.4 45.5 72.4 45.5 70Z"
          fill="#f0a8b8"
          strokeWidth="2.4"
        />
        <path
          d="M50 74.4V77.5M50 77.5C50 80.4 45.8 81.6 43 79.5M50 77.5C50 80.4 54.2 81.6 57 79.5"
          strokeWidth="2.6"
          fill="none"
        />

        {/* short, on the cheek - long ones vanish against a dark background */}
        <g strokeWidth="2.2" opacity="0.35" fill="none">
          <path d="M17 60H27M18 68H28" />
          <path d="M83 60H73M82 68H72" />
        </g>
      </g>

      <style>{`
        @keyframes lyra-blink {
          0%, 90%, 100% { transform: scaleY(1); }
          93%, 95% { transform: scaleY(0.06); }
        }
        @keyframes lyra-glance {
          0%, 38% { transform: translate(0, 0); }
          46%, 60% { transform: translate(3.5px, -1px); }
          68%, 82% { transform: translate(-3.5px, 1px); }
          90%, 100% { transform: translate(0, 0); }
        }
        @keyframes lyra-tilt {
          0%, 100% { transform: rotate(-5deg); }
          32% { transform: rotate(-5deg); }
          44%, 58% { transform: rotate(4deg); }
          74% { transform: rotate(-7deg); }
        }
        .lyra-blink { transform-origin: 50px 55px; animation: lyra-blink 3.5s ease-in-out infinite; }
        .lyra-glance { animation: lyra-glance 9s ease-in-out infinite; }
        .lyra-tilt { transform-origin: 50px 72px; animation: lyra-tilt 11s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .lyra-blink, .lyra-glance, .lyra-tilt { animation: none; }
          .lyra-tilt { transform: rotate(-5deg); }
        }
      `}</style>
    </svg>
  );

  if (!onClick) return <span className={className}>{face}</span>;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "relative shrink-0 transition-transform active:scale-90",
        className,
      )}
    >
      {pulsing && (
        <span
          className="absolute inset-1 animate-ping rounded-full bg-primary/25"
          aria-hidden
        />
      )}
      <span className="relative block">{face}</span>
    </button>
  );
}
