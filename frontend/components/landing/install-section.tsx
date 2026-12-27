"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Check, Copy, Terminal } from "@/lib/icons"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type InstallMethod = "installer" | "compose"

const INSTALL_COMMANDS: Record<InstallMethod, string> = {
  installer:
    "curl -fsSL https://github.com/lewismessthecode/BioinfoFlow/releases/latest/download/install.sh | sh",
  compose:
    "git clone https://github.com/lewismessthecode/BioinfoFlow.git && cd BioinfoFlow && docker compose up -d --build",
}

const RUNTIME_SPECS = ["engines", "storage", "compute"] as const

export function InstallSection() {
  const t = useTranslations("landing.install")
  const [method, setMethod] = useState<InstallMethod>("installer")
  const [copied, setCopied] = useState(false)

  const activeCommand = INSTALL_COMMANDS[method]

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCommand)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section id="install" className="border-t border-border bg-background">
      <div className="mx-auto max-w-[1200px] px-5 py-20 md:px-8 md:py-28">
        <div className="grid gap-10 lg:grid-cols-[0.68fr_1.32fr] lg:items-start lg:gap-14">
          <div>
            <h2 className="text-balance text-2xl font-medium tracking-[-0.03em] text-foreground md:text-4xl">
              {t("title")}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground md:text-base md:leading-7">
              {t("description")}
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between gap-2 border-b border-border bg-secondary/35 px-2.5 pt-1.5 sm:px-3 sm:pt-2">
              <div role="tablist" className="flex min-w-0 items-center gap-0.5 sm:gap-1">
                {(["installer", "compose"] as const).map((tab) => {
                  const isActive = method === tab
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setMethod(tab)
                        setCopied(false)
                      }}
                      className={cn(
                        "whitespace-nowrap border-b-2 px-2.5 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-accent)] sm:px-3",
                        isActive
                          ? "border-[var(--brand-accent)] text-foreground"
                          : "border-transparent text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {t(`tabs.${tab}`)}
                    </button>
                  )
                })}
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                aria-label={t("copyLabel")}
                className="mb-1.5 h-7 min-w-[74px] shrink-0 justify-center gap-1.5 rounded-md px-2 text-xs text-muted-foreground hover:text-foreground sm:min-w-[84px] sm:px-2.5"
              >
                {copied ? (
                  <>
                    <Check className="size-3.5 text-success-foreground" />
                    {t("copied")}
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" />
                    {t("copy")}
                  </>
                )}
              </Button>
            </div>

            <div className="flex min-h-[84px] items-start gap-3 bg-background px-4 py-4">
              <Terminal className="mt-1 size-4 shrink-0 text-muted-foreground" />
              <code className="break-all font-mono text-[13px] leading-6 text-foreground sm:break-words">
                {activeCommand}
              </code>
            </div>

            <p className="border-t border-border bg-secondary/20 px-4 py-2.5 text-xs text-muted-foreground">
              {t("afterInstall")}
            </p>
          </div>
        </div>

        <div className="mt-12 grid divide-y divide-border border-y border-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {RUNTIME_SPECS.map((spec) => (
            <div
              key={spec}
              className="py-6 md:px-7 md:py-7 md:first:pl-0 md:last:pr-0"
            >
              <h3 className="text-xs font-medium text-foreground">
                {t(`specs.${spec}.label`)}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {t(`specs.${spec}.value`)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
