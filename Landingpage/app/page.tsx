"use client";

import { Suspense } from "react";
import { HeroSection } from "@/components/landing/HeroSection";
import { SocialProofBar } from "@/components/landing/SocialProofBar";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { FeaturesGrid } from "@/components/landing/FeaturesGrid";
import { StatsSection } from "@/components/landing/StatsSection";
import { CTASection } from "@/components/landing/CTASection";

// Loading component for better UX
function SectionSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-96 bg-brand-dark-2" />
    </div>
  );
}

export default function Home() {
  return (
    <>
      <HeroSection />
      <Suspense fallback={<SectionSkeleton />}>
        <SocialProofBar />
      </Suspense>
      <Suspense fallback={<SectionSkeleton />}>
        <HowItWorks />
      </Suspense>
      <Suspense fallback={<SectionSkeleton />}>
        <FeaturesGrid />
      </Suspense>
      <Suspense fallback={<SectionSkeleton />}>
        <StatsSection />
      </Suspense>
      <Suspense fallback={<SectionSkeleton />}>
        <CTASection />
      </Suspense>
    </>
  );
}
