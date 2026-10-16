import { Suspense } from "react";
import LandingCourses from "./_components/landing-courses";
import LandingHero from "./_components/landing-hero";
import LandingPlans from "./_components/landing-plans";
import LandingNav from "./_components/landing-nav";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export default function LandingPage() {
  return (
    <main>
      <LandingNav />
      <LandingHero />
      <Suspense fallback={null}>
        <LandingCourses />
      </Suspense>
      <LandingPlans />
    </main>
  );
}
