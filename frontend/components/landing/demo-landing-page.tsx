"use client"

import { useState } from "react"
import { Inter } from "next/font/google"

import { CapabilityIndex } from "@/components/landing/capability-index"
import { FinalCTA } from "@/components/landing/final-cta"
import { Footer } from "@/components/landing/footer"
import {
  HeroProductStory,
  type LandingStageId,
} from "@/components/landing/hero-product-story"
import { InstallSection } from "@/components/landing/install-section"
import { Navigation } from "@/components/landing/navigation"
import { SecuritySection } from "@/components/landing/security-section"

const landingFont = Inter({
  subsets: ["latin"],
  display: "swap",
})

export function DemoLandingPage() {
  const [activeStage, setActiveStage] = useState<LandingStageId>("agent")

  const handleSelectTarget = (target: LandingStageId | "install") => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    const behavior: ScrollBehavior = prefersReducedMotion ? "auto" : "smooth"

    if (target === "install") {
      document.getElementById("install")?.scrollIntoView({ behavior })
      return
    }

    setActiveStage(target)
    document.getElementById("product")?.scrollIntoView({ behavior })
  }

  return (
    <div
      data-testid="demo-landing-page"
      className={`${landingFont.className} min-h-dvh bg-background text-foreground`}
    >
      <Navigation />
      <main id="main-content">
        <HeroProductStory
          activeStage={activeStage}
          onSelectStage={setActiveStage}
        />
        <CapabilityIndex
          activeStage={activeStage}
          onSelectTarget={handleSelectTarget}
        />
        <InstallSection />
        <SecuritySection />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  )
}
