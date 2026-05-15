import type { Metadata } from "next";
import LandingNavbar from "./_components/landing-navbar";
import LandingHero from "./_components/landing-hero";
import LandingFeatures from "./_components/landing-features";
import LandingFooter from "./_components/landing-footer";
import LandingFaq from "./_components/landing-faq";

export const metadata: Metadata = {
  title: "TeachMeWork — learn skills that compound",
  description:
    "One simple dashboard for courses, progress, and community. Built for how you actually learn.",
};

export default function LandingPage() {
  return (
    <div className="min-h-screen text-[#1e3932]">
      <LandingNavbar />
      <LandingHero />
      <LandingFeatures />
      <LandingFaq />
      <LandingFooter />
    </div>
  );
}
