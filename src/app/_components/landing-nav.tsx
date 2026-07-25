import { auth } from "@clerk/nextjs/server";
import { SignInButton } from "@clerk/nextjs";
import Link from "next/link";
import { LandingNavDropdown } from "./landing-nav-dropdown";
import { LandingNavMobileMenu } from "./landing-nav-mobile-menu";

const subjects = [
  { label: "Mathematics", href: "/?cat=Mathematics#courses" },
  { label: "Physics", href: "/?cat=Physics#courses" },
  { label: "Chemistry", href: "/?cat=Chemistry#courses" },
  { label: "Biology", href: "/?cat=Biology#courses" },
  {
    label: "Computer Science",
    href: `/?cat=${encodeURIComponent("Computer Science")}#courses`,
  },
  { label: "Engineering", href: "/?cat=Engineering#courses" },
];

const levels = [
  { label: "Beginner", href: "/?level=Beginner#courses" },
  { label: "Intermediate", href: "/?level=Intermediate#courses" },
  { label: "Advanced", href: "/?level=Advanced#courses" },
];

const pages = [
  { label: "Pricing", href: "/#plans" },
  { label: "Blog", href: "/blog" },
];

const LandingNav = async () => {
  const { userId } = await auth();

  return (
    <header className="flex items-center justify-between gap-4 px-6 py-4 lg:px-12 sticky top-0 z-998 bg-[#141412]/80 backdrop-blur-3xl text-[#f5f4ef]">
      <Link href="/" className="shrink-0 text-lg font-medium">
        teach<span className="text-[#a3e635]">me</span>work
      </Link>

      <nav className="hidden items-center gap-7 lg:flex">
        <LandingNavDropdown
          label="Subjects"
          items={subjects}
          moreHref="/#courses"
          moreLabel="All subjects"
        />
        <LandingNavDropdown
          label="Level"
          items={levels}
          moreHref="/#courses"
          moreLabel="All levels"
        />
        {pages.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            className="text-sm text-[#f5f4ef]/80 transition-colors hover:text-white"
          >
            {p.label}
          </Link>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-3">
        {userId ? (
          <Link
            href="/dashboard"
            className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-white/85"
          >
            Go to dashboard
          </Link>
        ) : (
          <>
            <SignInButton mode="modal">
              <button
                type="button"
                className="hidden rounded-full border border-white/20 px-4 py-2 text-sm transition-colors hover:bg-white/5 sm:block"
              >
                Log in
              </button>
            </SignInButton>
            <SignInButton mode="modal">
              <button
                type="button"
                className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-white/85"
              >
                Start learning
              </button>
            </SignInButton>
          </>
        )}

        <LandingNavMobileMenu
          signedIn={Boolean(userId)}
          subjects={subjects}
          levels={levels}
          pages={pages}
        />
      </div>
    </header>
  );
};

export default LandingNav;
