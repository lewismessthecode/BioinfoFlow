"use client"

import { useState, useSyncExternalStore, useTransition } from "react"
import Link from "next/link"
import { Github, Globe, Menu, Moon, Sun, X } from "@/lib/icons"
import { useTheme } from "next-themes"
import { useLocale, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Logo } from "@/components/bioinfoflow/logo"
import { locales, localeNames, type Locale } from "@/i18n/config"
import { setSecureCookie } from "@/lib/cookies"
import { cn } from "@/lib/utils"

const GITHUB_URL = "https://github.com/lewismessthecode/BioinfoFlow"
const DOCS_URL = "https://github.com/lewismessthecode/BioinfoFlow/blob/main/docs/README.md"
const SCROLLED_OFFSET = 8

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true })
  return () => window.removeEventListener("scroll", onChange)
}

function readIsScrolled() {
  return window.scrollY > SCROLLED_OFFSET
}

export function Navigation() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const isScrolled = useSyncExternalStore(subscribeToScroll, readIsScrolled, () => false)
  const { setTheme, resolvedTheme } = useTheme()
  const locale = useLocale()
  const [isPending, startTransition] = useTransition()
  const t = useTranslations("landing.nav")

  const navLinks = [
    { label: t("workflows"), href: "#workflows", external: false },
    { label: t("runs"), href: "#runs", external: false },
    { label: t("records"), href: "#records", external: false },
    { label: t("install"), href: "#install", external: false },
    { label: t("docs"), href: DOCS_URL, external: true },
  ]

  const handleLocaleChange = (newLocale: Locale) => {
    if (newLocale === locale) return
    startTransition(() => {
      setSecureCookie("NEXT_LOCALE", newLocale, { maxAge: 31536000 })
      window.location.reload()
    })
  }

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b bg-background/85 backdrop-blur-md transition-colors duration-200",
        isScrolled || isMobileMenuOpen ? "border-border" : "border-transparent"
      )}
    >
      <div className="mx-auto flex h-13 w-full max-w-[1200px] items-center justify-between px-5 md:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-accent)]"
        >
          <Logo size={22} className="text-foreground" />
          <span className="text-sm font-semibold tracking-[-0.02em] text-foreground">
            Bioinfoflow
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) =>
            link.external ? (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-accent)]"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className="text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-accent)]"
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        <div className="hidden items-center gap-1 md:flex">
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="size-8 rounded-md text-muted-foreground hover:text-foreground"
          >
            <a href={GITHUB_URL} target="_blank" rel="noreferrer">
              <Github className="size-4" />
              <span className="sr-only">GitHub</span>
            </a>
          </Button>

          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 rounded-md text-muted-foreground hover:text-foreground"
                disabled={isPending}
              >
                <Globe className="size-4" />
                <span className="sr-only">{t("selectLanguage")}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              {locales.map((l) => (
                <DropdownMenuItem
                  key={l}
                  onClick={() => handleLocaleChange(l)}
                  className={cn(locale === l && "bg-secondary font-medium")}
                >
                  {localeNames[l]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="icon"
            className="relative size-8 rounded-md text-muted-foreground hover:text-foreground"
            onClick={toggleTheme}
          >
            <Sun className="size-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute size-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
            <span className="sr-only">{t("toggleTheme")}</span>
          </Button>

          <Button
            asChild
            variant="ghost"
            size="sm"
            className="ml-1 h-8 rounded-md px-3 text-[13px] text-muted-foreground hover:text-foreground"
          >
            <Link href="/auth">{t("signIn")}</Link>
          </Button>
          <Button asChild size="sm" className="h-8 rounded-md px-3.5 text-[13px] shadow-none">
            <Link href="/auth">{t("openDemo")}</Link>
          </Button>
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)] md:hidden"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-expanded={isMobileMenuOpen}
          aria-label={t("toggleMenu")}
        >
          {isMobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {isMobileMenuOpen ? (
        <div className="border-t border-border bg-background px-5 py-4 md:hidden">
          <nav className="flex flex-col divide-y divide-border">
            {navLinks.map((link) =>
              link.external ? (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="py-3 text-sm font-medium text-foreground"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className="py-3 text-sm font-medium text-foreground"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>

          <div className="mt-4 space-y-3 border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{t("theme")}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-2 text-xs"
                onClick={toggleTheme}
              >
                {resolvedTheme === "dark" ? (
                  <>
                    <Moon className="size-3.5" />
                    {t("dark")}
                  </>
                ) : (
                  <>
                    <Sun className="size-3.5" />
                    {t("light")}
                  </>
                )}
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{t("language")}</span>
              <div className="inline-flex overflow-hidden rounded-md border border-border">
                {locales.map((l) => (
                  <button
                    key={l}
                    type="button"
                    disabled={isPending}
                    onClick={() => handleLocaleChange(l)}
                    className={cn(
                      "px-2.5 py-1 text-xs transition-colors",
                      locale === l
                        ? "bg-secondary font-medium text-foreground"
                        : "bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {localeNames[l]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href="/auth" onClick={() => setIsMobileMenuOpen(false)}>
                  {t("signIn")}
                </Link>
              </Button>
              <Button asChild size="sm" className="w-full">
                <Link href="/auth" onClick={() => setIsMobileMenuOpen(false)}>
                  {t("openDemo")}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  )
}
