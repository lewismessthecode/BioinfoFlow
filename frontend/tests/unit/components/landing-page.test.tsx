import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import type { AnchorHTMLAttributes, ReactNode } from "react"
import { act, fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { NextIntlClientProvider } from "next-intl"
import { afterEach, describe, expect, it, vi } from "vitest"

import { DemoLandingPage } from "@/components/landing/demo-landing-page"
import { HeroSceneWindow } from "@/components/landing/scenes/hero-scene-window"
import { RUN_BEATS } from "@/components/landing/scenes/scene-data"
import {
  getApprovedBeatIndex,
  getInitialBeatIndex,
  getNextBeatIndex,
} from "@/components/landing/scenes/use-scene-clock"
import enMessages from "@/messages/en.json"

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

const readFrontendFile = (path: string) =>
  readFileSync(resolve(process.cwd(), path), "utf8")

const INSTALLER_COMMAND =
  "curl -fsSL https://github.com/lewismessthecode/BioinfoFlow/releases/latest/download/install.sh | sh"
const COMPOSE_COMMAND =
  "git clone https://github.com/lewismessthecode/BioinfoFlow.git && cd BioinfoFlow && docker compose up -d --build"

function renderWithIntl(ui: ReactNode) {
  return render(
    <NextIntlClientProvider locale="en" messages={enMessages} timeZone="UTC">
      {ui}
    </NextIntlClientProvider>
  )
}

function setReducedMotion(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: (query: string) => ({
      matches: matches && query === "(prefers-reduced-motion: reduce)",
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
  })
}

function getScene() {
  return screen.getByRole("region", { name: "Bioinfoflow workspace preview" })
}

function getRunPanel() {
  return within(getScene()).getByRole("complementary", { name: "Run run_demo_001" })
}

function readRunTasks() {
  const tasks = within(getRunPanel()).getByRole("list", { name: "Tasks" })
  return within(tasks)
    .getAllByRole("listitem")
    .map((item) => item.textContent)
}

function advance(...beatDurations: number[]) {
  for (const duration of beatDurations) {
    act(() => {
      vi.advanceTimersByTime(duration)
    })
  }
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(window, "matchMedia")
  Reflect.deleteProperty(navigator, "clipboard")
})

describe("landing preview route", () => {
  it("provides a stable preview route that bypasses root access redirects", () => {
    const source = readFrontendFile("app/landing-preview/page.tsx")
    const proxySource = readFrontendFile("proxy.ts")

    expect(source).toContain("<DemoLandingPage />")
    expect(proxySource.match(/"\/landing-preview"/g)).toHaveLength(2)
  })
})

describe("run scene beats", () => {
  it("moves from the prompt through approval to one terminal completed beat", () => {
    expect(RUN_BEATS.map((beat) => beat.phase)).toEqual([
      "asking",
      "checking",
      "awaiting_approval",
      "running",
      "running",
      "running",
      "completed",
    ])
    expect(RUN_BEATS.filter((beat) => beat.durationMs === 0)).toHaveLength(1)
    expect(RUN_BEATS.at(-1)).toMatchObject({
      phase: "completed",
      visibleLogLines: 7,
      showOutputs: true,
      tasks: { READS_STATS: "done", REFERENCE_STATS: "done", SUMMARY_REPORT: "done" },
    })

    for (let index = 1; index < RUN_BEATS.length; index += 1) {
      expect(RUN_BEATS[index].visibleLogLines).toBeGreaterThanOrEqual(
        RUN_BEATS[index - 1].visibleLogLines
      )
    }
  })

  it("starts reduced-motion visitors on the finished run and approval on the first running beat", () => {
    expect(getInitialBeatIndex(RUN_BEATS, false)).toBe(0)
    expect(getInitialBeatIndex(RUN_BEATS, true)).toBe(RUN_BEATS.length - 1)
    expect(getNextBeatIndex(RUN_BEATS, RUN_BEATS.length - 1)).toBe(RUN_BEATS.length - 1)
    expect(RUN_BEATS[getApprovedBeatIndex(RUN_BEATS)]).toMatchObject({
      phase: "running",
      approvalState: "approved",
      tasks: { READS_STATS: "running" },
    })
  })
})

describe("HeroSceneWindow", () => {
  it("plays the run, approves on click, completes, and replays", () => {
    vi.useFakeTimers()
    renderWithIntl(<HeroSceneWindow />)
    const scene = getScene()

    expect(
      within(scene).getByText(
        "Run RNA-seq QC on the E. coli reads in deliveries/ and summarize the results."
      )
    ).toBeInTheDocument()
    expect(within(scene).queryByRole("button", { name: "Approve" })).not.toBeInTheDocument()
    expect(readRunTasks()).toEqual([
      "READS_STATSPending",
      "REFERENCE_STATSPending",
      "SUMMARY_REPORTPending",
    ])

    advance(1200, 1500)
    fireEvent.click(within(scene).getByRole("button", { name: "Approve" }))

    expect(within(scene).queryByRole("button", { name: "Approve" })).not.toBeInTheDocument()
    expect(within(scene).getByText("Submitted as run_demo_001")).toBeInTheDocument()
    expect(readRunTasks()).toEqual([
      "READS_STATSRunning",
      "REFERENCE_STATSPending",
      "SUMMARY_REPORTPending",
    ])

    advance(1400)
    expect(readRunTasks()).toEqual([
      "READS_STATS2m 04s",
      "REFERENCE_STATSRunning",
      "SUMMARY_REPORTPending",
    ])
    expect(within(getRunPanel()).queryByRole("list", { name: "Outputs" })).not.toBeInTheDocument()

    advance(1500, 1300)
    expect(readRunTasks()).toEqual([
      "READS_STATS2m 04s",
      "REFERENCE_STATS3m 08s",
      "SUMMARY_REPORT1m 36s",
    ])
    const outputs = within(getRunPanel()).getByRole("list", { name: "Outputs" })
    expect(within(outputs).getByText("reports/summary.md")).toBeInTheDocument()

    fireEvent.click(within(scene).getByRole("button", { name: "Replay" }))
    expect(within(scene).queryByRole("button", { name: "Replay" })).not.toBeInTheDocument()
    expect(readRunTasks()).toEqual([
      "READS_STATSPending",
      "REFERENCE_STATSPending",
      "SUMMARY_REPORTPending",
    ])

    advance(1200, 1500)
    expect(within(scene).getByRole("button", { name: "Approve" })).toBeInTheDocument()
  })

  it("starts the run on its own when the approval is not clicked", () => {
    vi.useFakeTimers()
    renderWithIntl(<HeroSceneWindow />)

    advance(1200, 1500)
    expect(within(getScene()).getByRole("button", { name: "Approve" })).toBeInTheDocument()

    advance(4000)
    expect(readRunTasks()[0]).toBe("READS_STATSRunning")
  })

  it("holds playback while the scene is off-screen or the tab is hidden", () => {
    vi.useFakeTimers()
    let reportIntersection: (isIntersecting: boolean) => void = () => {}
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: IntersectionObserverCallback) {
          reportIntersection = (isIntersecting) =>
            callback([{ isIntersecting } as IntersectionObserverEntry], this as never)
        }
        observe() {}
        disconnect() {}
      }
    )
    renderWithIntl(<HeroSceneWindow />)

    advance(10_000)
    expect(within(getScene()).queryByRole("button", { name: "Approve" })).not.toBeInTheDocument()

    act(() => reportIntersection(true))
    const visibility = vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden")
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"))
    })
    advance(10_000)
    expect(within(getScene()).queryByRole("button", { name: "Approve" })).not.toBeInTheDocument()

    visibility.mockReturnValue("visible")
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"))
    })
    advance(1200, 1500)
    expect(within(getScene()).getByRole("button", { name: "Approve" })).toBeInTheDocument()
  })

  it("shows the finished run immediately for reduced motion and plays only after Replay", () => {
    vi.useFakeTimers()
    setReducedMotion(true)
    renderWithIntl(<HeroSceneWindow />)

    expect(readRunTasks()).toEqual([
      "READS_STATS2m 04s",
      "REFERENCE_STATS3m 08s",
      "SUMMARY_REPORT1m 36s",
    ])
    expect(within(getRunPanel()).getByRole("list", { name: "Outputs" })).toBeInTheDocument()

    advance(10_000)
    const replay = within(getScene()).getByRole("button", { name: "Replay" })

    fireEvent.click(replay)
    advance(1200, 1500)
    expect(within(getScene()).getByRole("button", { name: "Approve" })).toBeInTheDocument()
  })
})

describe("DemoLandingPage", () => {
  function renderLandingPage() {
    setReducedMotion(true)
    renderWithIntl(<DemoLandingPage />)
  }

  function getSection(id: string) {
    const section = document.getElementById(id)
    if (!section) throw new Error(`missing #${id}`)
    return section
  }

  it("renders the headline, live product scene, and landing palette scope", () => {
    renderLandingPage()

    expect(
      screen.getByRole("heading", { level: 1, name: "Bioinformatics in plain language." })
    ).toBeInTheDocument()
    expect(
      within(screen.getByTestId("landing-product-showcase")).getByRole("region", {
        name: "Bioinfoflow workspace preview",
      })
    ).toBeInTheDocument()
    expect(screen.getByTestId("demo-landing-page")).toHaveAttribute("data-landing-root")
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content")
  })

  it("keeps the page interactive when the language menu opens", async () => {
    const user = userEvent.setup()
    renderLandingPage()

    await user.click(screen.getByRole("button", { name: "Select language" }))

    expect(await screen.findByRole("menu", { name: "Select language" })).toBeInTheDocument()
    expect(document.body.style.overflow).not.toBe("hidden")
    expect(document.body.style.pointerEvents).not.toBe("none")
    expect(screen.getByRole("button", { name: "Toggle theme" })).toBeEnabled()
  })

  it("links only to real sections or external pages", () => {
    renderLandingPage()

    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("a[href]"))
    const hashTargets = links
      .map((link) => link.getAttribute("href") ?? "")
      .filter((href) => href.startsWith("#"))

    expect(links.some((link) => link.getAttribute("href") === "#")).toBe(false)
    expect(hashTargets).toEqual(
      expect.arrayContaining(["#workflows", "#runs", "#records", "#install", "#security"])
    )
    for (const target of hashTargets) {
      expect(document.getElementById(target.slice(1)), target).not.toBeNull()
    }
  })

  it("inspects workflow tasks from the DAG", () => {
    renderLandingPage()
    const workflows = getSection("workflows")

    fireEvent.click(within(workflows).getByRole("button", { name: /REFERENCE_STATS/ }))

    expect(within(workflows).getByRole("button", { name: /REFERENCE_STATS/ })).toHaveAttribute(
      "aria-pressed",
      "true"
    )
    expect(within(workflows).getByText("community/minimap2:latest")).toBeInTheDocument()
    expect(within(workflows).getByText("alignment_summary")).toBeInTheDocument()
  })

  it("filters the run log by task row with click and keyboard", () => {
    renderLandingPage()
    const runs = getSection("runs")
    const readLog = () =>
      within(within(runs).getByRole("list", { name: "Run log" }))
        .getAllByRole("listitem")
        .map((item) => item.textContent)

    expect(readLog()).toHaveLength(7)

    fireEvent.click(within(runs).getByRole("button", { name: /REFERENCE_STATS/ }))
    expect(readLog()).toEqual([
      "09:14:05REFERENCE_STATSAligning to ecoli_k12.fa",
      "09:17:12REFERENCE_STATSAlignment matched profile",
    ])

    fireEvent.keyDown(within(runs).getByRole("button", { name: /SUMMARY_REPORT/ }), {
      key: "Enter",
    })
    expect(readLog()).toHaveLength(2)
    expect(readLog()[1]).toContain("Wrote 3 output files")

    fireEvent.click(within(runs).getByRole("button", { name: "Show all" }))
    expect(readLog()).toHaveLength(7)
  })

  it("keeps rows unchanged while the visitor selects text inside them", () => {
    renderLandingPage()
    const runs = getSection("runs")
    vi.spyOn(window, "getSelection").mockReturnValue({
      toString: () => "READS_STATS",
    } as Selection)

    fireEvent.click(within(runs).getByRole("button", { name: /READS_STATS/ }))

    expect(within(runs).getByRole("button", { name: /READS_STATS/ })).toHaveAttribute(
      "aria-pressed",
      "false"
    )
    expect(
      within(within(runs).getByRole("list", { name: "Run log" })).getAllByRole("listitem")
    ).toHaveLength(7)
  })

  it("traces each output back to its run, workflow, image, and task", () => {
    renderLandingPage()
    const records = getSection("records")

    expect(within(records).getByLabelText("Preview of reports/summary.md")).toHaveTextContent(
      "Mean quality: Q32"
    )
    expect(within(records).getByText("rnaseq-quant-mini@1.0.0")).toBeInTheDocument()
    expect(within(records).getByText("ghcr.io/demo/rnaseq-toolkit:1.4.0")).toBeInTheDocument()

    fireEvent.click(within(records).getByRole("button", { name: /counts\/counts\.tsv/ }))
    expect(within(records).getByLabelText("Preview of counts/counts.tsv")).toHaveTextContent(
      "rpoB"
    )
    expect(within(records).getByText("REFERENCE_STATS")).toBeInTheDocument()

    fireEvent.keyDown(within(records).getByRole("button", { name: /reports\/metrics\.json/ }), {
      key: " ",
    })
    expect(within(records).getByLabelText("Preview of reports/metrics.json")).toHaveTextContent(
      "total_reads"
    )
  })

  it("switches install tabs with arrow, Home, and End keys and copies the active command", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    })
    renderLandingPage()
    const install = getSection("install")
    const installerTab = within(install).getByRole("tab", { name: "Local installer" })
    const composeTab = within(install).getByRole("tab", { name: "Docker Compose" })

    expect(within(install).getByRole("tabpanel")).toHaveTextContent(INSTALLER_COMMAND)

    fireEvent.keyDown(installerTab, { key: "ArrowRight" })
    expect(composeTab).toHaveAttribute("aria-selected", "true")
    expect(composeTab).toHaveFocus()
    expect(within(install).getByRole("tabpanel")).toHaveTextContent(COMPOSE_COMMAND)

    fireEvent.keyDown(composeTab, { key: "Home" })
    expect(installerTab).toHaveFocus()
    expect(installerTab).toHaveAttribute("aria-selected", "true")

    fireEvent.keyDown(installerTab, { key: "End" })
    expect(composeTab).toHaveFocus()

    fireEvent.keyDown(composeTab, { key: "ArrowLeft" })
    expect(installerTab).toHaveAttribute("aria-selected", "true")

    fireEvent.keyDown(installerTab, { key: "ArrowLeft" })
    expect(composeTab).toHaveAttribute("aria-selected", "true")

    await act(async () => {
      fireEvent.click(within(install).getByRole("button", { name: "Copy install command" }))
    })
    expect(writeText).toHaveBeenCalledWith(COMPOSE_COMMAND)
    expect(within(install).getByText("Copied")).toBeInTheDocument()
  })

  it("describes the real approval policies", () => {
    renderLandingPage()
    const security = getSection("security")

    expect(
      within(security).getByText(
        "By default, Confirm risks asks before risky or destructive commands. Switch to Confirm changes to approve every workspace write and run submission, including bif run submit."
      )
    ).toBeInTheDocument()
  })
})
