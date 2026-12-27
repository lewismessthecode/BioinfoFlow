"use client"

import type { KeyboardEvent } from "react"
import { useTranslations } from "next-intl"
import { ChevronRight } from "@/lib/icons"
import type { LandingStageId } from "@/components/landing/hero-product-story"
import { cn } from "@/lib/utils"

type CapabilityTarget = LandingStageId | "install"

const CAPABILITY_ITEMS: ReadonlyArray<{
  key: "describe" | "select" | "execute" | "recover" | "preserve"
  target: CapabilityTarget
}> = [
  { key: "describe", target: "agent" },
  { key: "select", target: "workflows" },
  { key: "execute", target: "install" },
  { key: "recover", target: "runs" },
  { key: "preserve", target: "dashboard" },
]

interface CapabilityIndexProps {
  activeStage: LandingStageId
  onSelectTarget: (target: CapabilityTarget) => void
}

export function CapabilityIndex({
  activeStage,
  onSelectTarget,
}: CapabilityIndexProps) {
  const t = useTranslations("landing.capabilities")

  const handleActivate = (target: CapabilityTarget) => {
    const selection = window.getSelection?.()?.toString().trim()
    if (selection) return
    onSelectTarget(target)
  }

  const handleKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    target: CapabilityTarget
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      onSelectTarget(target)
    }
  }

  return (
    <section
      id="capabilities"
      className="border-t border-border bg-background"
    >
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-20 md:px-8 md:py-28 lg:grid-cols-[0.78fr_1.22fr] lg:gap-20">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-balance text-2xl font-medium tracking-[-0.03em] text-foreground md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground md:text-base md:leading-7">
            {t("description")}
          </p>
        </div>

        <div className="divide-y divide-border border-y border-border">
          {CAPABILITY_ITEMS.map(({ key, target }) => {
            const isSelected = target === activeStage
            return (
              <div
                key={key}
                role="button"
                tabIndex={0}
                onClick={() => handleActivate(target)}
                onKeyDown={(event) => handleKeyDown(event, target)}
                className={cn(
                  "group flex cursor-pointer items-center justify-between gap-6 px-3 py-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-accent)] sm:px-5 sm:py-6",
                  isSelected
                    ? "bg-secondary/50"
                    : "hover:bg-secondary/45"
                )}
              >
                <div className="min-w-0">
                  <h3 className="text-base font-medium tracking-[-0.015em] text-foreground md:text-lg">
                    {t(`${key}.title`)}
                  </h3>
                  <p className="mt-1.5 max-w-xl text-sm leading-6 text-muted-foreground">
                    {t(`${key}.description`)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                  <span className="hidden sm:inline">{t(`${key}.surface`)}</span>
                  <ChevronRight className="size-4 text-muted-foreground/70 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
