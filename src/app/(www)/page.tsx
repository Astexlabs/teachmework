import { Suspense } from "react";
import LandingCourses from "./_components/landing-courses";
import LandingHero from "./_components/landing-hero";
import LandingPlans from "./_components/landing-plans";
import LandingNav from "./_components/landing-nav";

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
