"use client"

import Link from "next/link"
import { ArrowRight } from "@/lib/icons"
import { Button } from "@/components/ui/button"
import { useTranslations } from "next-intl"

const DOCS_URL = "https://github.com/lewismessthecode/BioinfoFlow/blob/main/docs/README.md"

export function FinalCTA() {
  const t = useTranslations("landing.cta")

  return (
    <section className="border-t border-border bg-background">
      <div className="mx-auto max-w-[1200px] px-5 py-24 text-center md:px-8 md:py-32">
        <h2 className="mx-auto max-w-2xl text-balance text-3xl font-medium leading-[1.08] tracking-[-0.04em] text-foreground sm:text-4xl md:text-5xl">
          {t("title")}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-balance text-sm leading-6 text-muted-foreground md:text-base md:leading-7">
          {t("subtitle")}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="rounded-lg px-5 shadow-none">
            <Link href="/auth">
              {t("openDemo")}
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="rounded-lg bg-background px-5 shadow-none"
          >
            <a href={DOCS_URL} target="_blank" rel="noreferrer">
              {t("readDocs")}
            </a>
          </Button>
        </div>
      </div>
    </section>
  )
}
