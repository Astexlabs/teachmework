"use client";

import { Faculty_Glyphic } from "next/font/google";
import { useState } from "react";

const serif = Faculty_Glyphic({ weight: "400", subsets: ["latin"] });

const PlantIcon = ({ className = "size-10" }: { className?: string }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className}>
    <circle
      cx="20"
      cy="8"
      r="3.5"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="none"
    />
    <circle
      cx="12"
      cy="18"
      r="3"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="none"
    />
    <circle
      cx="28"
      cy="18"
      r="3"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="none"
    />
    <circle
      cx="20"
      cy="22"
      r="2.5"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="none"
    />
    <circle
      cx="20"
      cy="32"
      r="3.5"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="none"
    />
    <line
      x1="20"
      y1="11.5"
      x2="20"
      y2="19.5"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <line
      x1="15"
      y1="18"
      x2="20"
      y2="20"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <line
      x1="25"
      y1="18"
      x2="20"
      y2="20"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <line
      x1="20"
      y1="24.5"
      x2="20"
      y2="28.5"
      stroke="currentColor"
      strokeWidth="1.5"
    />
  </svg>
);

type Plan = {
  name: string;
  tagline: string;
  price: string;
  detail: string;
  cta: string;
  note?: string;
  includes?: string;
  features: string[];
};

const individualPlans: Plan[] = [
  {
    name: "Free",
    tagline: "Try TeachMeWork",
    price: "$0",
    detail: "Free for everyone",
    cta: "Start learning",
    features: [
      "Access all beginner tutorials",
      "Follow along with written guides",
      "Explore STEM subject overviews",
      "Track basic learning progress",
      "Community forum access",
      "Practice quizzes on core topics",
      "Unlock more with desktop extensions",
      "Integrate Google Workspace and Slack",
      "Connect external learning tools",
      "Extended thinking for complex problems",
    ],
  },
  {
    name: "Pro",
    tagline: "For everyday learning",
    price: "₦4,200",
    detail:
      "Per month with annual subscription discount (₦50,400 billed up front). ₦5,000 if billed monthly.",
    cta: "Start learning",
    note: "No commitment · Cancel anytime",
    includes: "Everything in Free, plus:",
    features: [
      "More usage*",
      "Includes interactive code labs",
      "Includes collaborative workspaces",
      "Includes visual design tools",
      "Includes STEM research tools",
      "Access to unlimited projects to organize courses and notes",
      "Access to Research mode",
      "Ability to use more advanced models",
      "Integrates with Microsoft 365",
    ],
  },
];

const teamPlans: Plan[] = [
  {
    name: "Group",
    tagline: "For study groups and clubs",
    price: "₦15,000",
    detail: "Per month for up to 5 members",
    cta: "Contact us",
    note: "Up to 5 members included",
    features: [
      "Everything in Pro for each member",
      "Shared group workspaces",
      "Admin dashboard and usage analytics",
      "Centralized billing and invoices",
      "Priority support for groups",
      "Custom onboarding sessions",
    ],
  },
  {
    name: "School",
    tagline: "For institutions at scale",
    price: "Custom",
    detail: "Tailored to your institution's needs",
    cta: "Contact us",
    includes: "Everything in Group, plus:",
    features: [
      "SAML-based single sign-on (SSO)",
      "Advanced security and compliance",
      "Dedicated account manager",
      "Custom integrations and API access",
      "Audit logs and data governance",
      "Service level agreements (SLAs)",
    ],
  },
];

export default function LandingPlans() {
  const [tier, setTier] = useState<"individual" | "team">("individual");
  const plans = tier === "individual" ? individualPlans : teamPlans;

  return (
    <section id="plans" className="scroll-mt-24 px-6 py-20 lg:px-12 lg:py-28">
      <h1
        className={`${serif.className} text-center text-5xl leading-[1.05] md:text-7xl`}
      >
        Explore plans
      </h1>
      <div className="mt-8 flex items-center justify-center border w-fit mx-auto rounded-2xl overflow-clip">
        {(["individual", "team"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTier(t)}
            className={`px-5 py-2.5 cursor-pointer text-sm capitalize transition-colors ${
              tier === t
                ? "bg-white/10"
                : "text-foreground/60 hover:bg-white/5 hover:text-foreground"
            }`}
          >
            {t === "individual" ? "Individual" : "Group and School"}
          </button>
        ))}
      </div>

      <div className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-2">
        {plans.map((plan) => (
          <article
            key={plan.name}
            className="flex flex-col rounded-4xl border border-white/10 p-7"
          >
            <PlantIcon />
            <h2 className={`${serif.className} mt-5 text-3xl`}>{plan.name}</h2>
            <p className="mt-1 text-sm text-foreground/60">{plan.tagline}</p>
            <p className={`${serif.className} mt-5 text-4xl`}>{plan.price}</p>
            <p className="mt-1.5 text-xs leading-snug text-foreground/50">
              {plan.detail}
            </p>

            <button
              type="button"
              className="mt-6 w-full rounded-full bg-white py-3 text-sm font-medium text-black transition-colors hover:bg-white/85"
            >
              {plan.cta}
            </button>
            {plan.note && (
              <p className="mt-3 text-center text-xs text-foreground/50">
                {plan.note}
              </p>
            )}

            <div className="my-6 border-t border-white/10" />

            {plan.includes && (
              <p className="mb-4 text-sm font-medium">{plan.includes}</p>
            )}
            <ul className="flex flex-col gap-4">
              {plan.features.map((f) => (
                <li
                  key={f}
                  className="flex items-start gap-3 text-sm leading-snug text-foreground/80"
                >
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    className="mt-0.5 size-4 shrink-0 text-foreground/50"
                  >
                    <path
                      d="M3 8.5l3.5 3.5 6.5-7"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {f}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <p className="mt-10 text-center text-xs text-foreground/50">
        *Usage limits apply. Prices shown don&apos;t include applicable tax.
        Prices and plans are subject to change at TeachMeWork&apos;s discretion.
      </p>
    </section>
  );
}
