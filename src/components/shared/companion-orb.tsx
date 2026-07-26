"use client";

import { cn } from "#/lib/utils";

/**
 * The companion, drawn after Lyra: white fur, tall pink-lined ears, the tabby
 * smudge between them, and those big dark eyes. Shaded with radial gradients so
 * it has volume rather than reading as a flat icon. She blinks, glances about
 * and tilts her head on her own, on mismatched timings so the loops never
 * visibly line up.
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
        <radialGradient id="lyra-fur" cx="0.36" cy="0.26" r="0.9">
          <stop offset="0%" stopColor="#fffefb" />
          <stop offset="55%" stopColor="#f4efe4" />
          <stop offset="100%" stopColor="#d8d0c2" />
        </radialGradient>
        <radialGradient id="lyra-ear" cx="0.5" cy="0.75" r="0.75">
          <stop offset="0%" stopColor="#f5bcc7" />
          <stop offset="100%" stopColor="#dc93a4" />
        </radialGradient>
        <radialGradient id="lyra-eye" cx="0.36" cy="0.3" r="0.85">
          <stop offset="0%" stopColor="#5c5a53" />
          <stop offset="45%" stopColor="#23221c" />
          <stop offset="100%" stopColor="#080807" />
        </radialGradient>
        <clipPath id="lyra-eye-l">
          <ellipse cx="35" cy="57" rx="12.5" ry="13.5" />
        </clipPath>
        <clipPath id="lyra-eye-r">
          <ellipse cx="65" cy="57" rx="12.5" ry="13.5" />
        </clipPath>
      </defs>

      <g className="lyra-tilt">
        {/* tall upright ears, angled out, drawn behind the head */}
        <path d="M19 48 L26 6 L47 35 Z" fill="url(#lyra-fur)" />
        <path d="M24 43 L28 16 L41 35 Z" fill="url(#lyra-ear)" />
        <path d="M81 48 L74 6 L53 35 Z" fill="url(#lyra-fur)" />
        <path d="M76 43 L72 16 L59 35 Z" fill="url(#lyra-ear)" />

        {/* wide cheeks tapering to a small chin */}
        <path
          d="M50 23C70 23 85 34 87 53C89 72 74 91 50 91C26 91 11 72 13 53C15 34 30 23 50 23Z"
          fill="url(#lyra-fur)"
        />

        {/* the tabby smudge she has between the ears */}
        <g fill="#a08d70" opacity="0.5">
          <path d="M44 30C46 26 49 25 50 28C51 31 49 34 46 35Z" />
          <path d="M54 29C57 26 60 27 60 30C60 33 57 35 54 34Z" />
          <path d="M49 36C52 34 56 35 56 37C56 39 52 40 49 39Z" />
        </g>

        <ellipse cx="41" cy="36" rx="19" ry="9" fill="#fff" opacity="0.35" />

        <g className="lyra-blink">
          <ellipse cx="35" cy="57" rx="12.5" ry="13.5" fill="url(#lyra-eye)" />
          <ellipse cx="65" cy="57" rx="12.5" ry="13.5" fill="url(#lyra-eye)" />
          <g className="lyra-glance">
            <g clipPath="url(#lyra-eye-l)">
              <circle cx="31" cy="51" r="4.2" fill="#fff" opacity="0.96" />
              <circle cx="40" cy="63" r="1.9" fill="#fff" opacity="0.35" />
            </g>
            <g clipPath="url(#lyra-eye-r)">
              <circle cx="61" cy="51" r="4.2" fill="#fff" opacity="0.96" />
              <circle cx="70" cy="63" r="1.9" fill="#fff" opacity="0.35" />
            </g>
          </g>
        </g>

        <path
          d="M45.5 72C45.5 70.2 54.5 70.2 54.5 72C54.5 74.6 51.6 76.6 50 76.6C48.4 76.6 45.5 74.6 45.5 72Z"
          fill="#eda6b4"
        />
        <path
          d="M50 76.6V79.4M50 79.4C50 82 46.2 83.2 43.4 81.4M50 79.4C50 82 53.8 83.2 56.6 81.4"
          stroke="#23221c"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
          opacity="0.5"
        />

        <g
          stroke="#fffdf8"
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.75"
          fill="none"
        >
          <path d="M22 70L4 66M23 76L6 77M25 81L10 87" />
          <path d="M78 70L96 66M77 76L94 77M75 81L90 87" />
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
        .lyra-blink { transform-origin: 50px 57px; animation: lyra-blink 3.5s ease-in-out infinite; }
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
