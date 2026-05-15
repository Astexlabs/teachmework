"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "#/components/ui/accordion";

const items = [
  {
    q: "What is TeachMeWork?",
    a: "TeachMeWork is a study platform for guided practice, timed tests, courses, and calmer progress tracking.",
  },
  {
    q: "Can I start for free?",
    a: "Yes. You can begin with the free experience, then unlock deeper test access and premium features later.",
  },
  {
    q: "How does progress work?",
    a: "As you complete lessons, your dashboard records them and shows how far you have moved in each course.",
  },
  {
    q: "Can I ask questions while learning?",
    a: "Yes. Lessons support discussion today, and the tutor layer is designed to help with quizzes, explanations, and guided study next.",
  },
  {
    q: "Where do I find my dashboard?",
    a: "Use the main call-to-action to sign in. Your study dashboard, profile, progress, and test area all live inside /dashboard.",
  },
];

export default function LandingFaq() {
  return (
    <section id="faq" className="bg-[#1e3932] px-4 py-16 md:py-24">
      <div className="max-w-2xl mx-auto w-full">
        <div className="flex text-center justify-center items-center flex-col">
          <h2 className="[font-family:var(--font-swanky)] text-4xl md:text-5xl font-bold text-white">
            FAQs
          </h2>
          <p className="text-sm text-white/80 mt-2 mb-8">
            Quick answers before you jump in.
          </p>
        </div>
        <Accordion
          type="single"
          collapsible
          className="w-full overflow-hidden bg-transparent"
        >
          {items.map((it, i) => (
            <AccordionItem
              key={i}
              value={`item-${i}`}
              className="py-4 border-b border-white/15 bg-transparent"
            >
              <AccordionTrigger className="px-4 py-4 text-left text-base font-semibold text-white hover:no-underline bg-transparent">
                {it.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-white bg-transparent">
                {it.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
