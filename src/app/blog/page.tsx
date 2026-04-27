import type { Metadata } from "next";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Why Tech Skills Are No Longer Optional for Nigerians",
  description:
    "The economy has shifted. Whether you dey hustle locally or positioning yourself globally, technical skill is now the new oil.",
};

const post = {
  title: "Why Tech Skills Are No Longer Optional for Nigerians",
  subtitle:
    "The economy has shifted. Whether you dey hustle locally or positioning yourself globally, technical skill is now the new oil.",
  date: "April 27, 2026",
  author: "TeachMeWork Editorial",
  readTime: "7 min read",
  sections: [
    {
      heading: "The Real State of Play",
      body: `Nigeria has over 220 million people. Roughly half of them are under 30. That is not a crisis — it is leverage, if you know how to use it.

The global economy no longer rewards you simply for showing up. It rewards you for what you can build, automate, design, or ship. The graduate who finishes university with a degree but no demonstrable skill is competing for the same shrinking pool of formal-sector jobs that has existed for decades. The one who finishes university knowing how to write software, design interfaces, or analyse data is competing in a market with no ceiling and no border.

The math is not complicated. The question is whether you are on the right side of it.`,
    },
    {
      heading: "What \u201cTech Skills\u201d Actually Means",
      body: `People hear "tech skills" and think it means becoming a programmer or moving to Silicon Valley. That is a narrow definition that misses the point.

Technical skill in 2026 means the ability to use digital tools to solve real problems — faster and better than someone without those tools. It includes:

- A fashion designer who understands how to run targeted ads and read conversion data
- A logistics operator who can set up a basic inventory system instead of tracking deliveries on paper
- A teacher who builds an online course and reaches students across six countries from her bedroom in Ibadan
- A developer who builds the infrastructure that all of the above run on

The scope is wide. What is consistent across all of them is intentionality. They chose to learn a specific skill, applied it to a real context, and made themselves harder to replace.`,
    },
    {
      heading: "The Naira Is Not Your Friend — but the Internet Is",
      body: `The naira has lost significant value against major currencies in recent years. For most people, this is a source of stress. For someone with a marketable digital skill, it is an arbitrage opportunity.

A Nigerian developer charging in dollars, euros, or pounds while living in Lagos is not rich by international standards — but by local purchasing power, they are operating on a different level entirely. Remote work, freelance contracts, and digital products have made this possible at scale in a way that was not available to the generation before us.

This is not a secret. The Nigerians making it work are not hiding it. The gap is simply between those who have built the skills and those who have not yet started.`,
    },
    {
      heading: "The Hustle Mentality Is Not Enough",
      body: `Nigeria has never had a shortage of hustle. The energy, the creativity, the willingness to find a way — these are real and they matter. But hustle without skill is like fuel without an engine. It burns, it makes noise, and it does not take you very far.

We have watched too many smart, hardworking people spend enormous effort on businesses that never scaled because they did not have the technical foundation to grow. The roadside trader who cannot run a WhatsApp business properly. The entrepreneur with a great product and a website built on vibes alone. The graduate sending CVs that never get seen because nobody taught them how to present themselves online.

Hustle is necessary. Skill is what converts it into something that compounds.`,
    },
    {
      heading: "The Access Problem Is Getting Smaller",
      body: `For a long time, the honest argument against "just learn tech" was access. Data was expensive. Good learning resources were behind paywalls designed for dollar incomes. Mentors were scarce outside Lagos and Abuja. Electricity was unreliable enough to make consistent learning genuinely difficult.

These barriers have not disappeared — but they have shrunk considerably. Mobile data costs have dropped. Free-tier resources from global platforms have improved dramatically. A new generation of Nigerian creators and educators is building content in context — material that understands the local environment rather than assuming stable power, fast broadband, and a US bank account.

The access gap is smaller than it has ever been. That means the remaining gap is mostly a decision gap.`,
    },
    {
      heading: "What Actually Works",
      body: `We have seen enough people make the transition to say something about what works and what does not.

What works: starting with one specific skill and going deep enough to be useful. Not sampling five things for three weeks each. One thing, long enough to actually build something real with it.

What works: learning in community. Isolation kills momentum. The people who make it consistently are in group chats, attending meetups (virtual or physical), asking questions publicly, and getting feedback on their work.

What works: shipping early and often. The perfect project that never gets released does not build a portfolio. The messy project that is live does. Show your work before you feel ready.

What does not work: waiting until you feel "ready enough." That moment does not arrive before you begin. It arrives because you began.`,
    },
    {
      heading: "This Is the Moment",
      body: `Nigeria is not waiting for foreign investment, government programs, or ideal conditions to produce its next generation of technically skilled workers. It is doing it right now, in spite of the conditions — which is exactly what Nigerians have always done.

The people building skills today are positioning themselves for opportunities that will exist in five years but do not fully exist yet. They are not gambling — they are reading a trend that is already clear to anyone paying attention.

If you are reading this, you already know this is the direction. The only remaining question is when you start.

E no too late. But e dey make sense to start today.`,
    },
  ],
};

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-white px-4 py-4 flex items-center justify-between max-w-2xl mx-auto">
        <a href="/" className="text-sm font-semibold text-zinc-900">teachmework</a>
        <a
          href="/"
          className="text-sm font-medium bg-zinc-900 text-white px-4 py-1.5 rounded-full"
        >
          start learning
        </a>
      </header>

      <main className="max-w-2xl mx-auto px-4 pb-20">
        <div className="pt-10 pb-8">
          <p className="text-xs font-semibold text-zinc-400 uppercase mb-4">opinion</p>
          <h1 className="text-3xl font-bold text-zinc-900 leading-tight">{post.title}</h1>
          <p className="text-lg text-zinc-500 mt-4 leading-relaxed">{post.subtitle}</p>
          <div className="flex items-center gap-3 mt-6 text-xs text-zinc-400">
            <span>{post.author}</span>
            <span>·</span>
            <span>{post.date}</span>
            <span>·</span>
            <span>{post.readTime}</span>
          </div>
        </div>

        <div className="w-full h-px bg-zinc-200 mb-10" />

        <article className="space-y-10">
          {post.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-bold text-zinc-900 mb-4">{section.heading}</h2>
              <div className="space-y-4">
                {section.body.split("\n\n").map((para, i) => {
                  if (para.startsWith("- ")) {
                    const items = para.split("\n").map((l) => l.replace(/^- /, ""));
                    return (
                      <ul key={i} className="space-y-2 pl-1">
                        {items.map((item, j) => (
                          <li key={j} className="flex gap-2 text-zinc-700 leading-relaxed">
                            <span className="text-zinc-400 shrink-0 mt-1">—</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    );
                  }
                  return (
                    <p key={i} className="text-zinc-700 leading-relaxed">
                      {para}
                    </p>
                  );
                })}
              </div>
            </section>
          ))}
        </article>

        <div className="mt-16 pt-8 border-t border-zinc-200 text-center">
          <p className="text-sm text-zinc-500 mb-4">ready to start? pick your first course</p>
          <a
            href="/"
            className="inline-block bg-zinc-900 text-white text-sm font-medium px-6 py-3 rounded-full"
          >
            enter teachmework
          </a>
        </div>
      </main>
    </div>
  );
}
