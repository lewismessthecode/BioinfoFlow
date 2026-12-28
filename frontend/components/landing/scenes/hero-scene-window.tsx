"use client"

import { useRef, type ReactNode } from "react"
import { useTranslations } from "next-intl"
import {
  Activity,
  Bot,
  Folder,
  RotateCcw,
  ShieldCheck,
  Terminal,
  Workflow,
} from "@/lib/icons"
import { cn } from "@/lib/utils"
import {
  RUN_BEATS,
  SCENE_COMMANDS,
  SCENE_INPUTS,
  SCENE_LOG_LINES,
  SCENE_OUTPUTS,
  SCENE_PROJECT_NAME,
  SCENE_RUN_ID,
  SCENE_TASKS,
  SCENE_WORKFLOW,
  type SceneBeat,
  type ScenePhase,
  type TaskState,
} from "./scene-data"
import { useSceneClock } from "./use-scene-clock"

type RunStatus = "waiting" | "running" | "completed"

const RUN_STATUS_BY_PHASE: Record<ScenePhase, RunStatus> = {
  asking: "waiting",
  checking: "waiting",
  awaiting_approval: "waiting",
  running: "running",
  completed: "completed",
}

const WORKSPACE_NAV = [
  { key: "agent", icon: Bot },
  { key: "workflows", icon: Workflow },
  { key: "runs", icon: Activity },
  { key: "files", icon: Folder },
] as const

function SceneSlot({
  isShown,
  className,
  children,
}: {
  isShown: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <div
      aria-hidden={!isShown}
      inert={!isShown}
      className={cn(
        "transition-opacity duration-300 ease-out motion-reduce:transition-none",
        isShown ? "opacity-100" : "opacity-0",
        className
      )}
    >
      {children}
    </div>
  )
}

function RunningDot() {
  return (
    <span
      aria-hidden="true"
      className="size-1.5 shrink-0 rounded-full bg-brand-accent animate-subtle-pulse"
    />
  )
}

function TaskStateLabel({ state, duration }: { state: TaskState; duration: string }) {
  const t = useTranslations("landing.heroScene.taskState")

  if (state === "running") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-brand-accent">
        <RunningDot />
        {t("running")}
      </span>
    )
  }

  return (
    <span className="text-[11.5px] tabular-nums text-muted-foreground">
      {state === "done" ? duration : t("pending")}
    </span>
  )
}

function WorkspaceSidebar() {
  const t = useTranslations("landing.heroScene")

  return (
    <aside className="hidden min-h-0 flex-col border-r border-border bg-secondary/40 lg:flex">
      <div className="flex h-11 shrink-0 items-center border-b border-border px-4">
        <span className="truncate text-[13px] font-medium text-foreground">
          {SCENE_PROJECT_NAME}
        </span>
      </div>

      <ul aria-label={t("navLabel")} className="space-y-0.5 px-2 py-3">
        {WORKSPACE_NAV.map(({ key, icon: Icon }) => {
          const isActive = key === "agent"
          return (
            <li
              key={key}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px]",
                isActive
                  ? "bg-background font-medium text-foreground shadow-[var(--shadow-xs)]"
                  : "text-muted-foreground"
              )}
            >
              <Icon className="size-3.5" />
              {t(`nav.${key}`)}
            </li>
          )
        })}
      </ul>

      <div className="px-4 pt-3">
        <p className="text-[11px] font-medium text-muted-foreground">{t("inputs")}</p>
        <ul className="mt-2.5 space-y-2">
          {SCENE_INPUTS.map((input) => (
            <li key={input.id} className="flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-foreground">
                {input.fileName}
              </span>
              <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                {input.size}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}

function ToolCheck({ command, result }: { command: string; result: string }) {
  return (
    <div className="flex h-8 items-center gap-2 rounded-md border border-border bg-background px-2.5">
      <Terminal className="size-3.5 shrink-0 text-muted-foreground" />
      <code className="min-w-0 truncate font-mono text-[11.5px] text-foreground">
        {command}
      </code>
      <span className="ml-auto hidden shrink-0 pl-2 text-[11.5px] text-muted-foreground sm:inline">
        {result}
      </span>
    </div>
  )
}

function ApprovalCard({
  beat,
  onApprove,
}: {
  beat: SceneBeat
  onApprove: () => void
}) {
  const t = useTranslations("landing.heroScene")
  const isPending = beat.approvalState === "pending"

  return (
    <div className="rounded-lg border border-border bg-background">
      <div className="flex h-9 items-end justify-between gap-3 px-3.5">
        <span className="text-[13px] font-medium text-foreground">{t("approvalTitle")}</span>
        <span
          className={cn(
            "text-[12px]",
            isPending ? "font-medium text-brand-accent" : "text-muted-foreground"
          )}
        >
          {isPending ? t("needsApproval") : t("approved")}
        </span>
      </div>
      <code className="mx-3.5 mt-2 block break-all rounded-md bg-secondary px-2.5 py-2 font-mono text-[11.5px] leading-5 text-foreground">
        {SCENE_COMMANDS.submitRun}
      </code>
      <p className="hidden px-3.5 pt-2 text-[12px] leading-5 text-muted-foreground sm:block">
        {t("approvalSummary")}
      </p>
      <div className="flex h-11 items-center justify-end px-3.5">
        {isPending ? (
          <button
            type="button"
            onClick={onApprove}
            className="h-7 rounded-md bg-primary px-3 text-[12px] font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
          >
            {t("approve")}
          </button>
        ) : (
          <span className="text-[12px] text-muted-foreground">
            {t("submitted", { runId: SCENE_RUN_ID })}
          </span>
        )}
      </div>
    </div>
  )
}

function TaskStrip({ beat }: { beat: SceneBeat }) {
  const t = useTranslations("landing.heroScene")

  return (
    <ul
      aria-label={t("tasksLabel")}
      className="grid h-14 shrink-0 grid-cols-3 divide-x divide-border border-t border-border lg:hidden"
    >
      {SCENE_TASKS.map((task) => (
        <li key={task.id} className="flex min-w-0 flex-col justify-center gap-0.5 px-3">
          <span className="truncate font-mono text-[10.5px] text-foreground">{task.id}</span>
          <TaskStateLabel state={beat.tasks[task.id]} duration={task.duration} />
        </li>
      ))}
    </ul>
  )
}

function AgentPane({
  beat,
  isComplete,
  onApprove,
  onReplay,
}: {
  beat: SceneBeat
  isComplete: boolean
  onApprove: () => void
  onReplay: () => void
}) {
  const t = useTranslations("landing.heroScene")

  return (
    <section aria-label={t("agentLabel")} className="flex min-h-0 min-w-0 flex-col">
      <header className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-border px-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="truncate text-[13px] font-medium text-foreground">
            {t("sessionTitle")}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[12px] text-muted-foreground">
            <ShieldCheck className="size-3.5" />
            {t("policy")}
          </span>
        </div>
        {isComplete ? (
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-[12px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
          >
            <RotateCcw className="size-3.5" />
            {t("replay")}
          </button>
        ) : null}
      </header>

      <div className="min-h-0 flex-1 overflow-hidden px-4 py-4 sm:px-6 sm:py-5">
        <div className="mx-auto flex max-w-[560px] flex-col gap-3 sm:gap-4">
          <SceneSlot isShown={beat.showUserPrompt} className="flex justify-end">
            <p className="max-w-[85%] rounded-lg bg-secondary px-3.5 py-2.5 text-[13px] leading-5 text-foreground">
              {t("prompt")}
            </p>
          </SceneSlot>

          <SceneSlot isShown={beat.showInspection} className="space-y-1.5">
            <p className="hidden text-[12px] text-muted-foreground sm:block">{t("checking")}</p>
            <ToolCheck command={SCENE_COMMANDS.listFiles} result={t("filesResult")} />
            <ToolCheck
              command={SCENE_COMMANDS.listWorkflows}
              result={`${SCENE_WORKFLOW.name} ${SCENE_WORKFLOW.version}`}
            />
          </SceneSlot>

          <SceneSlot isShown={beat.approvalState !== "hidden"}>
            <ApprovalCard beat={beat} onApprove={onApprove} />
          </SceneSlot>

          <SceneSlot isShown={isComplete}>
            <p className="text-[13px] leading-5 text-foreground">{t("summary")}</p>
          </SceneSlot>
        </div>
      </div>

      <TaskStrip beat={beat} />
    </section>
  )
}

function RunPanel({ beat }: { beat: SceneBeat }) {
  const t = useTranslations("landing.heroScene")
  const runStatus = RUN_STATUS_BY_PHASE[beat.phase]

  return (
    <aside
      aria-label={t("runLabel", { runId: SCENE_RUN_ID })}
      className="hidden min-h-0 flex-col border-l border-border lg:flex"
    >
      <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-border px-4">
        <span className="font-mono text-[12px] text-foreground">{SCENE_RUN_ID}</span>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 text-[12px]",
            runStatus === "running" ? "font-medium text-brand-accent" : "text-muted-foreground"
          )}
        >
          {runStatus === "running" ? <RunningDot /> : null}
          {t(`runStatus.${runStatus}`)}
        </span>
      </div>

      <p className="truncate px-4 pt-3 font-mono text-[11.5px] text-muted-foreground">
        {SCENE_WORKFLOW.name}@{SCENE_WORKFLOW.version} · {SCENE_WORKFLOW.engine}
      </p>

      <ul
        aria-label={t("tasksLabel")}
        className="mt-3 divide-y divide-border border-y border-border"
      >
        {SCENE_TASKS.map((task) => {
          const state = beat.tasks[task.id]
          return (
            <li
              key={task.id}
              className={cn(
                "flex h-10 items-center justify-between gap-3 px-4 transition-colors",
                state === "running" && "bg-brand-accent-muted/40"
              )}
            >
              <span
                className={cn(
                  "font-mono text-[12px]",
                  state === "pending" ? "text-muted-foreground" : "text-foreground"
                )}
              >
                {task.id}
              </span>
              <TaskStateLabel state={state} duration={task.duration} />
            </li>
          )
        })}
      </ul>

      <div className="min-h-0 flex-1 px-4 pt-3">
        <p className="text-[11px] font-medium text-muted-foreground">{t("log")}</p>
        <ol className="mt-2 space-y-1 font-mono text-[11px] leading-[18px]">
          {SCENE_LOG_LINES.map((line, index) => {
            const isShown = index < beat.visibleLogLines
            return (
              <li
                key={line.id}
                aria-hidden={!isShown}
                className={cn(
                  "flex gap-2 transition-opacity duration-300 motion-reduce:transition-none",
                  isShown ? "opacity-100" : "opacity-0"
                )}
              >
                <span className="shrink-0 tabular-nums text-muted-foreground">{line.time}</span>
                <span className="truncate text-foreground/85">{line.message}</span>
              </li>
            )
          })}
        </ol>
      </div>

      <SceneSlot isShown={beat.showOutputs} className="shrink-0 border-t border-border px-4 py-3">
        <p className="text-[11px] font-medium text-muted-foreground">{t("outputs")}</p>
        <ul aria-label={t("outputs")} className="mt-2 space-y-1.5">
          {SCENE_OUTPUTS.map((output) => (
            <li key={output.path} className="flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-foreground">
                {output.path}
              </span>
              <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                {output.size}
              </span>
            </li>
          ))}
        </ul>
      </SceneSlot>
    </aside>
  )
}

export function HeroSceneWindow() {
  const t = useTranslations("landing.heroScene")
  const containerRef = useRef<HTMLDivElement>(null)
  const { beat, isComplete, approve, replay } = useSceneClock(RUN_BEATS, containerRef)

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={t("label")}
      data-phase={beat.phase}
      className="grid h-[470px] grid-rows-[minmax(0,1fr)] overflow-hidden rounded-xl border border-border bg-card text-left shadow-[var(--shadow-lg)] sm:h-[500px] lg:h-[540px] lg:grid-cols-[208px_minmax(0,1fr)_296px]"
    >
      <WorkspaceSidebar />
      <AgentPane
        beat={beat}
        isComplete={isComplete}
        onApprove={approve}
        onReplay={replay}
      />
      <RunPanel beat={beat} />
    </div>
  )
}
