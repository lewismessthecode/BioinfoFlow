"use client"

import { useLocale, useTranslations } from "next-intl"
import { RecordsFragment } from "@/components/landing/scenes/records-fragment"
import { RunsFragment } from "@/components/landing/scenes/runs-fragment"
import { WorkflowFragment } from "@/components/landing/scenes/workflow-fragment"

const FEATURES = [
  { id: "workflows", Scene: WorkflowFragment },
  { id: "runs", Scene: RunsFragment },
  { id: "records", Scene: RecordsFragment },
] as const

export function FeatureSections() {
  const t = useTranslations("landing.features")
  const sentenceGap = useLocale() === "zh-CN" ? "" : " "

  return (
    <>
      {FEATURES.map(({ id, Scene }) => (
        <section
          key={id}
          id={id}
          aria-labelledby={`${id}-title`}
          className="scroll-mt-13 border-t border-border"
        >
          <div className="mx-auto max-w-[1200px] px-5 py-24 md:px-8 md:py-32">
            <h2
              id={`${id}-title`}
              className="max-w-3xl text-balance text-2xl font-medium leading-[1.25] tracking-[-0.02em] md:text-[2.25rem] md:leading-[1.2]"
            >
              <span className="text-foreground">{t(`${id}.lead`)}</span>
              {sentenceGap}
              <span className="text-muted-foreground">{t(`${id}.continuation`)}</span>
            </h2>
            <div className="mt-12 md:mt-16">
              <Scene />
            </div>
          </div>
        </section>
      ))}
    </>
  )
}
