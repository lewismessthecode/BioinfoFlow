"use client"

import { useRef, useState, type KeyboardEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { ArrowRight } from "@/lib/icons"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const LANDING_STAGES = ["dashboard", "agent", "workflows", "runs"] as const
export type LandingStageId = (typeof LANDING_STAGES)[number]

interface HeroProductStoryProps {
  activeStage: LandingStageId
  onSelectStage: (stage: LandingStageId) => void
}

function WorkspaceCaptureSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 grid grid-cols-[18%_1fr] bg-background"
    >
      <div className="border-r border-border bg-secondary/45 p-3 sm:p-5">
        <div className="h-3 w-20 rounded bg-border/80" />
        <div className="mt-6 space-y-2.5">
          <div className="h-2.5 w-4/5 rounded bg-border/70" />
          <div className="h-2.5 w-3/5 rounded bg-border/60" />
          <div className="h-2.5 w-2/3 rounded bg-border/60" />
          <div className="h-2.5 w-1/2 rounded bg-border/50" />
        </div>
      </div>
      <div className="flex flex-col">
        <div className="flex h-10 items-center justify-between border-b border-border px-4 sm:px-6">
          <div className="h-3 w-28 rounded bg-border/70" />
          <div className="h-3 w-16 rounded bg-border/60" />
        </div>
        <div className="flex-1 space-y-4 p-4 sm:p-6">
          <div className="h-4 w-48 rounded bg-border/70" />
          <div className="grid grid-cols-3 gap-3">
            <div className="h-16 rounded-md border border-border bg-secondary/35" />
            <div className="h-16 rounded-md border border-border bg-secondary/35" />
            <div className="h-16 rounded-md border border-border bg-secondary/35" />
          </div>
          <div className="space-y-2.5 pt-2">
            <div className="h-9 rounded-md border border-border bg-secondary/25" />
            <div className="h-9 rounded-md border border-border bg-secondary/25" />
            <div className="h-9 rounded-md border border-border bg-secondary/25" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function HeroProductStory({
  activeStage,
  onSelectStage,
}: HeroProductStoryProps) {
  const t = useTranslations("landing.story")
  const [loadedStages, setLoadedStages] = useState<Partial<Record<LandingStageId, boolean>>>({})
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const markLoaded = (stage: LandingStageId) => {
    setLoadedStages((prev) => (prev[stage] ? prev : { ...prev, [stage]: true }))
  }

  const selectStageAtIndex = (index: number) => {
    const stage = LANDING_STAGES[index]
    onSelectStage(stage)
    tabRefs.current[index]?.focus()
  }

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key === "ArrowRight") {
      event.preventDefault()
      selectStageAtIndex((index + 1) % LANDING_STAGES.length)
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      selectStageAtIndex((index - 1 + LANDING_STAGES.length) % LANDING_STAGES.length)
    } else if (event.key === "Home") {
      event.preventDefault()
      selectStageAtIndex(0)
    } else if (event.key === "End") {
      event.preventDefault()
      selectStageAtIndex(LANDING_STAGES.length - 1)
    }
  }

  return (
    <section id="product" className="bg-background">
      <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-14 md:px-8 md:pb-24 md:pt-20">
        <div className="max-w-4xl">
          <h1 className="text-4xl font-medium leading-[1.08] tracking-[-0.04em] text-foreground sm:text-5xl md:text-[3.5rem]">
            {t("title")}
          </h1>
          <p className="mt-5 max-w-2xl text-balance text-base leading-7 text-muted-foreground md:text-lg">
            {t("description")}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="rounded-lg px-5 shadow-none">
              <Link href="/auth">
                {t("primaryAction")}
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="rounded-lg bg-background px-5 shadow-none"
            >
              <Link href="#install">{t("secondaryAction")}</Link>
            </Button>
          </div>
        </div>

        <div data-testid="landing-product-showcase" className="mt-12 md:mt-14">
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-lg)]">
            <div className="relative aspect-[2560/1154] w-full overflow-hidden bg-secondary/20">
              {!loadedStages[activeStage] ? <WorkspaceCaptureSkeleton /> : null}

              {LANDING_STAGES.map((stage) => {
                const isActive = activeStage === stage
                return (
                  <div
                    key={stage}
                    role="tabpanel"
                    id={`landing-panel-${stage}`}
                    aria-labelledby={`landing-tab-${stage}`}
                    aria-hidden={!isActive}
                    className={cn(
                      "absolute inset-0 transition-opacity duration-200",
                      isActive ? "opacity-100" : "pointer-events-none opacity-0"
                    )}
                  >
                    <Image
                      src={`/landing/product/${stage}-light.webp`}
                      alt={t(`stages.${stage}.alt`)}
                      width={2560}
                      height={1154}
                      priority={stage === "agent" || stage === "dashboard"}
                      onLoad={() => markLoaded(stage)}
                      className="h-full w-full object-cover object-top dark:hidden"
                    />
                    <Image
                      src={`/landing/product/${stage}-dark.webp`}
                      alt=""
                      width={2560}
                      height={1154}
                      priority={stage === "agent" || stage === "dashboard"}
                      onLoad={() => markLoaded(stage)}
                      className="hidden h-full w-full object-cover object-top dark:block"
                    />
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center gap-3">
            <div
              role="tablist"
              aria-label={t("stageListLabel")}
              className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-border bg-secondary/60 p-1"
            >
              {LANDING_STAGES.map((stage, index) => {
                const isActive = activeStage === stage
                return (
                  <button
                    key={stage}
                    ref={(element) => {
                      tabRefs.current[index] = element
                    }}
                    type="button"
                    role="tab"
                    id={`landing-tab-${stage}`}
                    aria-selected={isActive}
                    aria-controls={`landing-panel-${stage}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => onSelectStage(stage)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                    className={cn(
                      "whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)] sm:px-4 sm:text-[13px]",
                      isActive
                        ? "bg-background text-foreground shadow-[var(--shadow-xs)]"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t(`stages.${stage}.label`)}
                  </button>
                )
              })}
            </div>

            <p className="min-h-5 text-center text-xs text-muted-foreground sm:text-sm">
              {t(`stages.${activeStage}.summary`)}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
