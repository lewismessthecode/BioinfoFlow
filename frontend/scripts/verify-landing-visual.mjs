import { chromium } from "@playwright/test"

const baseURL = process.env.LANDING_REVIEW_BASE_URL || "http://localhost:3104/landing-preview"
const viewports = [
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
  { width: 768, height: 900 },
  { width: 414, height: 896 },
  { width: 375, height: 812 },
]
const expectedHeadings = {
  en: "Bioinformatics in plain language.",
  "zh-CN": "用自然语言分析你的生物信息学流程",
}
const SHOWCASE = '[data-testid="landing-product-showcase"]'
const SCENE = `${SHOWCASE} [role="region"]`

async function launchBrowser() {
  try {
    return await chromium.launch({ channel: "chrome", headless: true })
  } catch {
    return chromium.launch({ headless: true })
  }
}

async function openLanding(browser, { locale, viewport, reducedMotion }) {
  const context = await browser.newContext({ viewport, colorScheme: "light", reducedMotion })
  await context.addCookies([{ name: "NEXT_LOCALE", value: locale, url: baseURL }])
  const page = await context.newPage()
  const consoleErrors = []
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text())
  })
  page.on("pageerror", (error) => consoleErrors.push(error.message))
  await page.goto(baseURL, { waitUntil: "domcontentloaded" })
  await page.locator(SCENE).waitFor()
  return { context, page, consoleErrors }
}

async function readHeight(page, selector) {
  const box = await page.locator(selector).boundingBox()
  return box ? Math.round(box.height * 100) / 100 : null
}

const browser = await launchBrowser()
const failures = []

try {
  for (const locale of ["en", "zh-CN"]) {
    for (const viewport of viewports) {
      const label = `${locale} ${viewport.width}px`
      const { context, page, consoleErrors } = await openLanding(browser, {
        locale,
        viewport,
        reducedMotion: viewport.width < 900 ? "reduce" : "no-preference",
      })
      await page.waitForTimeout(600)

      const metrics = await page.evaluate((scene) => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        heading: document.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim(),
        sceneCount: document.querySelectorAll(scene).length,
      }), SCENE)

      if (metrics.scrollWidth > metrics.clientWidth) {
        failures.push(`${label} overflows by ${metrics.scrollWidth - metrics.clientWidth}px`)
      }
      if (metrics.heading !== expectedHeadings[locale]) {
        failures.push(`${label} has the wrong hero heading: ${metrics.heading}`)
      }
      if (metrics.sceneCount !== 1) {
        failures.push(`${label} expected one live scene window, found ${metrics.sceneCount}`)
      }
      if (consoleErrors.length) {
        failures.push(`${label} console errors: ${consoleErrors.join(" | ")}`)
      }

      await context.close()
    }
  }

  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 375, height: 812 },
  ]) {
    const label = `playback ${viewport.width}px`
    const { context, page, consoleErrors } = await openLanding(browser, {
      locale: "en",
      viewport,
      reducedMotion: "no-preference",
    })
    await page.locator(SCENE).scrollIntoViewIfNeeded()

    const heights = [await readHeight(page, SHOWCASE)]
    const scene = page.locator(SCENE)
    const approve = scene.getByRole("button", { name: "Approve" })
    await approve.waitFor({ timeout: 10_000 })
    heights.push(await readHeight(page, SHOWCASE))
    await approve.focus()
    await page.keyboard.press("Enter")
    heights.push(await readHeight(page, SHOWCASE))

    const replay = scene.getByRole("button", { name: "Replay" })
    await replay.waitFor({ timeout: 10_000 })
    heights.push(await readHeight(page, SHOWCASE))
    await replay.click()
    if (await replay.isVisible()) {
      failures.push(`${label} Replay did not restart playback`)
    }
    heights.push(await readHeight(page, SHOWCASE))

    if (new Set(heights).size !== 1) {
      failures.push(`${label} showcase height shifted during playback: ${heights.join(", ")}`)
    }

    const install = page.locator("#install")
    await install.scrollIntoViewIfNeeded()
    const panelHeights = [await readHeight(page, "#install-command-panel")]
    await install.getByRole("tab").first().focus()
    await page.keyboard.press("ArrowRight")
    panelHeights.push(await readHeight(page, "#install-command-panel"))
    const composeSelected = await install
      .getByRole("tab")
      .nth(1)
      .getAttribute("aria-selected")
    if (composeSelected !== "true") {
      failures.push(`${label} ArrowRight did not select the Docker Compose install tab`)
    }
    if (new Set(panelHeights).size !== 1) {
      failures.push(`${label} install panel height shifted between tabs: ${panelHeights.join(", ")}`)
    }
    if ((await readHeight(page, SHOWCASE)) !== heights[0]) {
      failures.push(`${label} showcase height changed while switching install tabs`)
    }
    if (consoleErrors.length) {
      failures.push(`${label} console errors: ${consoleErrors.join(" | ")}`)
    }

    await context.close()
  }

  const demoContext = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const demoPage = await demoContext.newPage()
  const demoOrigin = new URL(baseURL).origin
  await demoContext.addCookies([{ name: "NEXT_LOCALE", value: "en", url: demoOrigin }])
  await demoPage.goto(demoOrigin, { waitUntil: "domcontentloaded" })
  await demoPage.locator('a[href="/auth"]').first().click()
  await demoPage.locator('a[href*="provider=guest"]').click()
  await demoPage.waitForURL(`${demoOrigin}/agent`)

  await demoPage.goBack()
  await demoPage.waitForURL(`${demoOrigin}/`)
  const landingHeading = await demoPage.locator("h1").textContent()
  if (landingHeading?.replace(/\s+/g, " ").trim() !== expectedHeadings.en) {
    failures.push("browser back did not return an active demo visitor to landing")
  }

  await demoPage.goto(`${demoOrigin}/agent`, { waitUntil: "load" })
  const userMenuButton = demoPage.locator('button[aria-label*="User menu"]')
  const logoutLink = demoPage.locator('a[href="/api/demo-auth?action=logout&next=%2F"]')
  await userMenuButton.waitFor()
  const menuDeadline = Date.now() + 10_000
  while (!(await logoutLink.isVisible())) {
    if (Date.now() > menuDeadline) {
      throw new Error("demo user menu did not show Exit demo")
    }
    await userMenuButton.click()
    await logoutLink.waitFor({ timeout: 400 }).catch(() => {})
  }
  await logoutLink.click()
  await demoPage.waitForURL(`${demoOrigin}/`)
  const demoCookies = await demoContext.cookies()
  if (demoCookies.some((cookie) => cookie.name === "bioinfoflow_demo_access" && cookie.value)) {
    failures.push("exit demo did not clear the demo access cookie")
  }
  await demoContext.close()
} finally {
  await browser.close()
}

if (failures.length) {
  console.error(failures.join("\n"))
  process.exit(1)
}

console.log(
  "Landing visual verification passed for English and Chinese at 1440, 1280, 768, 414, and 375px, including zero-shift playback and install tabs."
)
