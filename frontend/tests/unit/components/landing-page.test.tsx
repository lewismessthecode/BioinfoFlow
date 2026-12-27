import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

const readFrontendFile = (path: string) =>
  readFileSync(resolve(process.cwd(), path), "utf8")

describe("Landing page", () => {
  it("provides a stable preview route that bypasses root access redirects", () => {
    const source = readFrontendFile("app/landing-preview/page.tsx")
    const proxySource = readFrontendFile("proxy.ts")

    expect(source).toContain("<DemoLandingPage />")
    expect(proxySource.match(/"\/landing-preview"/g)).toHaveLength(2)
  })

  it("composes the streamlined landing sections with an accessible main landmark", () => {
    const source = readFrontendFile("components/landing/demo-landing-page.tsx")

    expect(source).toContain('<main id="main-content">')
    expect(source).toContain("<Navigation />")
    expect(source).toContain("<HeroProductStory")
    expect(source).toContain("<CapabilityIndex")
    expect(source).toContain("<InstallSection />")
    expect(source).toContain("<SecuritySection />")
    expect(source).toContain("<FinalCTA />")
    expect(source).toContain("<Footer />")
    expect(source).not.toContain("AnnouncementBar")
    expect(source).not.toContain("HardwareSection")
    expect(source.indexOf("<HeroProductStory")).toBeLessThan(
      source.indexOf("<CapabilityIndex")
    )
    expect(source.indexOf("<CapabilityIndex")).toBeLessThan(
      source.indexOf("<InstallSection />")
    )
  })

  it("renders an interactive tabbed product showcase without scroll hijacking or fake window chrome", () => {
    const source = readFrontendFile("components/landing/hero-product-story.tsx")

    const dashboard = source.indexOf('"dashboard"')
    const agent = source.indexOf('"agent"')
    const workflows = source.indexOf('"workflows"')
    const runs = source.indexOf('"runs"')

    expect(dashboard).toBeGreaterThan(-1)
    expect(dashboard).toBeLessThan(agent)
    expect(agent).toBeLessThan(workflows)
    expect(workflows).toBeLessThan(runs)

    expect(source).toContain('role="tablist"')
    expect(source).toContain('role="tab"')
    expect(source).toContain("aspect-[2560/1154]")
    expect(source).toContain("WorkspaceCaptureSkeleton")
    expect(source).toContain("dark:hidden")
    expect(source).toContain("dark:block")
    expect(source).not.toContain("ScrollTrigger")
    expect(source).not.toContain("useGSAP")
    expect(source).not.toContain("landing-window-controls")
  })

  it("makes capability rows full-row clickable with a text-selection guard", () => {
    const source = readFrontendFile("components/landing/capability-index.tsx")

    expect(source).toContain('role="button"')
    expect(source).toContain("getSelection")
    expect(source).toContain("ChevronRight")
    expect(source).not.toContain("ScrollTrigger")
    expect(source).not.toContain("ArrowUpRight")
  })

  it("provides copyable local install commands and runtime specs", () => {
    const source = readFrontendFile("components/landing/install-section.tsx")

    expect(source).toContain("releases/latest/download/install.sh")
    expect(source).toContain("docker compose up -d --build")
    expect(source).toContain("navigator.clipboard.writeText")
    expect(source).toContain('"engines"')
    expect(source).toContain('"storage"')
    expect(source).toContain('"compute"')
  })

  it("presents three concise execution boundaries without decorative status chrome", () => {
    const source = readFrontendFile("components/landing/security-section.tsx")

    expect(source).toContain('"dataControl"')
    expect(source).toContain('"approval"')
    expect(source).toContain('"traceability"')
    expect(source).not.toContain("landing-evidence-panel")
  })

  it("uses real URLs instead of placeholder hash links in navigation and footer", () => {
    const navSource = readFrontendFile("components/landing/navigation.tsx")
    const footerSource = readFrontendFile("components/landing/footer.tsx")

    expect(navSource).not.toContain('href="#"')
    expect(navSource).not.toContain('href: "#"')
    expect(footerSource).not.toContain('href="#"')
    expect(footerSource).not.toContain('href: "#"')
  })

  it("ships every light and dark product capture used by the showcase", () => {
    for (const stage of ["dashboard", "agent", "workflows", "runs"]) {
      for (const theme of ["light", "dark"]) {
        expect(
          existsSync(
            resolve(
              process.cwd(),
              `public/landing/product/${stage}-${theme}.webp`
            )
          )
        ).toBe(true)
      }
    }
  })
})
