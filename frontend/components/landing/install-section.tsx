"use client"

import { useRef, useState, type KeyboardEvent } from "react"
import { useTranslations } from "next-intl"
import { Check, Copy, Terminal } from "@/lib/icons"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const INSTALL_METHODS = ["installer", "compose"] as const
type InstallMethod = (typeof INSTALL_METHODS)[number]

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
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const activeCommand = INSTALL_COMMANDS[method]

  const selectMethod = (index: number) => {
    setMethod(INSTALL_METHODS[index])
    setCopied(false)
    tabRefs.current[index]?.focus()
  }

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const lastIndex = INSTALL_METHODS.length - 1
    const targetIndexByKey: Partial<Record<string, number>> = {
      ArrowRight: index === lastIndex ? 0 : index + 1,
      ArrowLeft: index === 0 ? lastIndex : index - 1,
      Home: 0,
      End: lastIndex,
    }
    const targetIndex = targetIndexByKey[event.key]
    if (targetIndex === undefined) return
    event.preventDefault()
    selectMethod(targetIndex)
  }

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
    <section id="install" className="scroll-mt-13 border-t border-border">
      <div className="mx-auto max-w-[1200px] px-5 py-24 md:px-8 md:py-32">
        <div className="grid gap-10 lg:grid-cols-[0.68fr_1.32fr] lg:items-start lg:gap-14">
          <div>
            <h2 className="text-balance text-2xl font-medium tracking-[-0.02em] text-foreground md:text-[2.25rem] md:leading-[1.2]">
              {t("title")}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground md:text-base md:leading-7">
              {t("description")}
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex h-11 items-end justify-between gap-2 border-b border-border px-3">
              <div
                role="tablist"
                aria-label={t("tabsLabel")}
                className="flex min-w-0 items-end gap-1"
              >
                {INSTALL_METHODS.map((tab, index) => {
                  const isActive = method === tab
                  return (
                    <button
                      key={tab}
                      ref={(element) => {
                        tabRefs.current[index] = element
                      }}
                      type="button"
                      role="tab"
                      id={`install-tab-${tab}`}
                      aria-selected={isActive}
                      aria-controls="install-command-panel"
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => selectMethod(index)}
                      onKeyDown={(event) => handleTabKeyDown(event, index)}
                      className={cn(
                        "-mb-px h-10 whitespace-nowrap border-b px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-accent)] sm:px-3",
                        isActive
                          ? "border-foreground text-foreground"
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

            <div
              role="tabpanel"
              id="install-command-panel"
              aria-labelledby={`install-tab-${method}`}
              className="flex h-[124px] items-start gap-3 bg-background px-4 py-4 sm:h-[96px]"
            >
              <Terminal className="mt-1 size-4 shrink-0 text-muted-foreground" />
              <code className="break-all font-mono text-[13px] leading-6 text-foreground">
                {activeCommand}
              </code>
            </div>

            <p className="border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
              {t("afterInstall")}
            </p>
          </div>
        </div>

        <div className="mt-14 grid divide-y divide-border border-y border-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {RUNTIME_SPECS.map((spec) => (
            <div key={spec} className="py-6 md:px-7 md:py-7 md:first:pl-0 md:last:pr-0">
              <h3 className="text-[13px] font-medium text-foreground">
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
