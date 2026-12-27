"use client"

import { Database, FileCheck, ShieldCheck } from "@/lib/icons"
import { useTranslations } from "next-intl"

const BOUNDARY_ITEMS = [
  { key: "dataControl", icon: Database },
  { key: "approval", icon: ShieldCheck },
  { key: "traceability", icon: FileCheck },
] as const

export function SecuritySection() {
  const t = useTranslations("landing.security")

  return (
    <section id="security" className="border-t border-border bg-background">
      <div className="mx-auto max-w-[1200px] px-5 py-20 md:px-8 md:py-28">
        <div className="max-w-2xl">
          <h2 className="text-balance text-2xl font-medium tracking-[-0.03em] text-foreground md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 text-sm leading-6 text-muted-foreground md:text-base md:leading-7">
            {t("description")}
          </p>
        </div>

        <div className="mt-12 grid divide-y divide-border border-y border-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {BOUNDARY_ITEMS.map((item) => (
            <article
              key={item.key}
              className="py-7 md:px-7 md:py-8 md:first:pl-0 md:last:pr-0"
            >
              <item.icon
                className="size-4.5 text-muted-foreground"
                strokeWidth={1.6}
              />
              <h3 className="mt-4 text-base font-medium tracking-[-0.015em] text-foreground">
                {t(`${item.key}.title`)}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {t(`${item.key}.description`)}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
