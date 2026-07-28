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
        {/* ears: blunt triangles behind the head. the left one twitches on its
            own clock, which is most of what stops her looking like a sticker */}
        <g className="lyra-ear-l">
          <path d="M20 47 L27 11 L48 33 Z" fill="#f7f3ea" />
          <path d="M26 42 L30 20 L41 33 Z" fill="#f0a8b8" strokeWidth="2.4" />
        </g>
        <g className="lyra-ear-r">
          <path d="M80 47 L73 11 L52 33 Z" fill="#f7f3ea" />
          <path d="M74 42 L70 20 L59 33 Z" fill="#f0a8b8" strokeWidth="2.4" />
        </g>

        {/* one rounded shape - no cheek taper, no chin */}
        <path
          d="M50 24C72 24 88 38 88 56C88 76 71 90 50 90C29 90 12 76 12 56C12 38 28 24 50 24Z"
          fill="#f7f3ea"
        />

        {/* three marks between the ears - flat, graphic, enough to say tabby
            without drawing fur */}
        <g stroke="none" fill="#2a2721" opacity="0.16">
          <path d="M50 30 L53 40 L50 43 L47 40 Z" />
          <path d="M39 33 L43 41 L40 43 Z" />
          <path d="M61 33 L57 41 L60 43 Z" />
        </g>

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

        {/* warmth, and it survives being shrunk to 28px where detail won't */}
        <g stroke="none" fill="#f0a8b8" opacity="0.5">
          <ellipse cx="24" cy="66" rx="7" ry="4.5" />
          <ellipse cx="76" cy="66" rx="7" ry="4.5" />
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

      {/* a four-point twinkle by her ear, off most of the time. she's a
          companion for figuring things out, so give her one idea */}
      <path
        className="lyra-spark"
        d="M84 18 L86.4 24.6 L93 27 L86.4 29.4 L84 36 L81.6 29.4 L75 27 L81.6 24.6 Z"
        fill="#a3e635"
      />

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
        @keyframes lyra-ear {
          0%, 62%, 100% { transform: rotate(0deg); }
          66% { transform: rotate(-9deg); }
          70% { transform: rotate(3deg); }
          74% { transform: rotate(0deg); }
        }
        @keyframes lyra-spark {
          0%, 84%, 100% { opacity: 0; transform: scale(0.2) rotate(-25deg); }
          89%, 93% { opacity: 1; transform: scale(1) rotate(0deg); }
        }
        .lyra-blink { transform-origin: 50px 55px; animation: lyra-blink 3.5s ease-in-out infinite; }
        .lyra-glance { animation: lyra-glance 9s ease-in-out infinite; }
        .lyra-tilt { transform-origin: 50px 72px; animation: lyra-tilt 11s ease-in-out infinite; }
        .lyra-ear-l { transform-origin: 34px 45px; animation: lyra-ear 7s ease-in-out infinite; }
        .lyra-ear-r { transform-origin: 66px 45px; animation: lyra-ear 13s ease-in-out infinite; }
        .lyra-spark { transform-origin: 84px 27px; animation: lyra-spark 8s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .lyra-blink, .lyra-glance, .lyra-tilt, .lyra-ear-l, .lyra-ear-r { animation: none; }
          .lyra-tilt { transform: rotate(-5deg); }
          .lyra-spark { animation: none; opacity: 0; }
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
