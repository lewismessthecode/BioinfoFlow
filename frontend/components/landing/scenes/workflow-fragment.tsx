"use client"

import { Fragment, useState } from "react"
import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import {
  SCENE_INPUTS,
  SCENE_TASKS,
  SCENE_WORKFLOW,
  type SceneTaskId,
} from "./scene-data"

export function WorkflowFragment() {
  const t = useTranslations("landing.features.workflows")
  const [selectedTaskId, setSelectedTaskId] = useState<SceneTaskId>("READS_STATS")
  const selectedTask =
    SCENE_TASKS.find((task) => task.id === selectedTaskId) ?? SCENE_TASKS[0]

  const inspectorRows = [
    { key: "container", value: selectedTask.container },
    { key: "inputs", value: selectedTask.inputs.join(", ") },
    { key: "outputs", value: selectedTask.outputs.join(", ") },
    { key: "lastRun", value: selectedTask.duration },
  ] as const

  return (
    <div className="flex h-[740px] flex-col overflow-hidden rounded-xl border border-border bg-card md:h-[500px] lg:h-[460px]">
      <div className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-border px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="truncate font-mono text-[13px] font-medium text-foreground">
            {SCENE_WORKFLOW.name}
          </span>
          <span className="shrink-0 text-[12px] text-muted-foreground">
            v{SCENE_WORKFLOW.version}
          </span>
          <span className="shrink-0 text-[12px] text-muted-foreground">
            {SCENE_WORKFLOW.engine}
          </span>
        </div>
        <code className="hidden truncate font-mono text-[11.5px] text-muted-foreground md:block">
          {SCENE_WORKFLOW.entrypoint}
        </code>
      </div>

      <div className="grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_300px] md:grid-rows-1 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col justify-between gap-6 border-b border-border bg-[radial-gradient(var(--dag-dot-bg)_1px,transparent_1px)] bg-[length:18px_18px] p-5 md:border-r md:border-b-0 md:p-8">
          <div
            role="group"
            aria-label={t("stagesLabel")}
            className="flex flex-col lg:flex-row lg:items-center"
          >
            {SCENE_TASKS.map((task, index) => {
              const isSelected = task.id === selectedTaskId
              return (
                <Fragment key={task.id}>
                  {index > 0 ? (
                    <span
                      aria-hidden="true"
                      className="mx-auto h-4 w-px bg-border lg:mx-0 lg:h-px lg:w-auto lg:min-w-6 lg:flex-1"
                    />
                  ) : null}
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedTaskId(task.id)}
                    className={cn(
                      "flex h-[60px] w-full shrink-0 flex-col justify-center rounded-lg border bg-background px-3.5 text-left transition-[border-color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)] lg:w-[184px]",
                      isSelected
                        ? "border-foreground/35 shadow-[var(--shadow-sm)]"
                        : "border-border hover:border-[var(--border-hover)]"
                    )}
                  >
                    <span className="font-mono text-[12px] text-foreground">{task.id}</span>
                    <span className="mt-0.5 truncate text-[12px] text-muted-foreground">
                      {t(`tasks.${task.id}`)}
                    </span>
                  </button>
                </Fragment>
              )
            })}
          </div>

          <div>
            <p className="text-[11px] font-medium text-muted-foreground">{t("declaredInputs")}</p>
            <ul className="mt-2 divide-y divide-border border-y border-border">
              {SCENE_INPUTS.map((input) => {
                const isUsed = selectedTask.inputs.includes(input.id)
                return (
                  <li key={input.id} className="flex h-9 items-center gap-4">
                    <span
                      className={cn(
                        "w-20 shrink-0 font-mono text-[12px] transition-colors",
                        isUsed ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      {input.id}
                    </span>
                    <span className="min-w-0 truncate font-mono text-[12px] text-muted-foreground">
                      {input.path}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <div aria-live="polite" className="min-h-0 p-5 md:p-6">
          <p className="font-mono text-[13px] font-medium text-foreground">{selectedTask.id}</p>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            {t(`tasks.${selectedTask.id}`)}
          </p>
          <dl className="mt-5 divide-y divide-border border-y border-border">
            {inspectorRows.map((row) => (
              <div key={row.key} className="flex h-11 items-center justify-between gap-4">
                <dt className="shrink-0 text-[12px] text-muted-foreground">
                  {t(`inspector.${row.key}`)}
                </dt>
                <dd className="min-w-0 truncate font-mono text-[12px] text-foreground">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}
