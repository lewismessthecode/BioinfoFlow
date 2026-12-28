"use client"

import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import { ArrowRight } from "@/lib/icons"
import { Button } from "@/components/ui/button"
import { HeroSceneWindow } from "@/components/landing/scenes/hero-scene-window"
import { cn } from "@/lib/utils"

export function HeroProductStory() {
  const t = useTranslations("landing.story")
  const isChinese = useLocale() === "zh-CN"

  return (
    <section id="product" className="relative overflow-hidden">
      <div className="mx-auto max-w-[1200px] px-5 pt-16 text-center md:px-8 md:pt-24">
        <h1
          className={cn(
            "mx-auto text-4xl font-medium text-foreground sm:text-5xl md:text-[4.25rem]",
            isChinese
              ? "max-w-[min(920px,9.5em)] leading-[1.15] tracking-[-0.015em]"
              : "max-w-[780px] text-balance leading-[1.05] tracking-[-0.03em]"
          )}
        >
          {t("title")}
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-balance text-base leading-7 text-muted-foreground md:text-lg">
          {t("description")}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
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

      <div
        data-testid="landing-product-showcase"
        className="relative mx-auto mt-14 max-w-[1280px] px-3 pb-20 sm:px-5 md:mt-20 md:px-8 md:pb-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-28 bottom-0 bg-[radial-gradient(56%_60%_at_50%_32%,color-mix(in_srgb,var(--brand-accent)_20%,transparent),transparent_74%)]"
        />
        <div className="relative">
          <HeroSceneWindow />
        </div>
      </div>
    </section>
  )
}
