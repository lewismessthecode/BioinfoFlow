"use client"

import { Inter } from "next/font/google"

import { FeatureSections } from "@/components/landing/feature-sections"
import { FinalCTA } from "@/components/landing/final-cta"
import { Footer } from "@/components/landing/footer"
import { HeroProductStory } from "@/components/landing/hero-product-story"
import { InstallSection } from "@/components/landing/install-section"
import { Navigation } from "@/components/landing/navigation"
import { SecuritySection } from "@/components/landing/security-section"

const landingFont = Inter({
  subsets: ["latin"],
  display: "swap",
})

export function DemoLandingPage() {
  return (
    <div
      data-landing-root=""
      data-testid="demo-landing-page"
      className={`${landingFont.className} min-h-dvh bg-background text-foreground`}
    >
      <Navigation />
      <main id="main-content">
        <HeroProductStory />
        <FeatureSections />
        <InstallSection />
        <SecuritySection />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  )
}
