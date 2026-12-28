"use client"

import Link from "next/link"
import { Github } from "@/lib/icons"
import { Logo } from "@/components/bioinfoflow/logo"
import { useTranslations } from "next-intl"

const GITHUB_URL = "https://github.com/lewismessthecode/BioinfoFlow"
const DOCS_URL = "https://github.com/lewismessthecode/BioinfoFlow/blob/main/docs/README.md"
const DISCORD_URL = "https://discord.gg/bBZB8bFnHB"
const LICENSE_URL = "https://github.com/lewismessthecode/BioinfoFlow/blob/main/LICENSE"

const SECTION_LINKS = [
  { key: "product", href: "#product" },
  { key: "workflows", href: "#workflows" },
  { key: "runs", href: "#runs" },
  { key: "records", href: "#records" },
  { key: "install", href: "#install" },
  { key: "boundaries", href: "#security" },
] as const

export function Footer() {
  const t = useTranslations("landing.footer")

  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-[1200px] px-5 py-10 md:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Logo size={22} className="text-foreground" />
              <span className="text-sm font-semibold tracking-[-0.02em] text-foreground">
                Bioinfoflow
              </span>
            </Link>
            <p className="mt-2 text-xs text-muted-foreground">{t("tagline")}</p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {SECTION_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                {t(`links.${link.key}`)}
              </Link>
            ))}
            <a
              href={DOCS_URL}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {t("links.docs")}
            </a>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{t("copyright", { year: new Date().getFullYear() })}</p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-foreground"
            >
              Discord
            </a>
            <a
              href={LICENSE_URL}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-foreground"
            >
              {t("links.license")}
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
            >
              <Github className="size-3.5" />
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
