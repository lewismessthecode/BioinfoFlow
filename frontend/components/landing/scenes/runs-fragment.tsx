"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import {
  SCENE_LOG_LINES,
  SCENE_RUN_ID,
  SCENE_TASKS,
  SCENE_WORKFLOW,
  type SceneTaskId,
} from "./scene-data"
import { SelectableRow } from "./selectable-row"

export function RunsFragment() {
  const t = useTranslations("landing.features.runs")
  const [selectedTaskId, setSelectedTaskId] = useState<SceneTaskId | null>(null)
  const visibleLines = selectedTaskId
    ? SCENE_LOG_LINES.filter((line) => line.task === selectedTaskId)
    : SCENE_LOG_LINES

  const toggleTask = (taskId: SceneTaskId) =>
    setSelectedTaskId((current) => (current === taskId ? null : taskId))

  return (
    <div className="grid h-[560px] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-xl border border-border bg-card md:h-[400px] md:grid-cols-[320px_minmax(0,1fr)] md:grid-rows-1">
      <div className="flex flex-col border-b border-border md:border-r md:border-b-0">
        <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border px-4">
          <span className="font-mono text-[13px] font-medium text-foreground">{SCENE_RUN_ID}</span>
          <span className="text-[12px] text-muted-foreground">
            {t("completedIn", { duration: SCENE_WORKFLOW.totalDuration })}
          </span>
        </div>
        <div aria-label={t("tasks")} role="group" className="divide-y divide-border md:border-b md:border-border">
          {SCENE_TASKS.map((task) => (
            <SelectableRow
              key={task.id}
              isSelected={selectedTaskId === task.id}
              onSelect={() => toggleTask(task.id)}
              className="h-14"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[12.5px] text-foreground">{task.id}</span>
                <span className="text-[12px] tabular-nums text-muted-foreground">
                  {task.duration}
                </span>
              </div>
              <p className="mt-0.5 truncate font-mono text-[11.5px] text-muted-foreground">
                {task.container}
              </p>
            </SelectableRow>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-col">
        <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border px-4">
          <span className="text-[12px] font-medium text-foreground">
            {selectedTaskId
              ? t("logFor", { task: selectedTaskId })
              : t("logAll")}
          </span>
          {selectedTaskId ? (
            <button
              type="button"
              onClick={() => setSelectedTaskId(null)}
              className="h-7 rounded-md px-2 text-[12px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
            >
              {t("showAll")}
            </button>
          ) : null}
        </div>
        <ol
          aria-label={t("log")}
          className="min-h-0 flex-1 space-y-1 overflow-hidden bg-background px-4 py-3 font-mono text-[11px] leading-[18px] md:text-[12px] md:leading-6"
        >
          {visibleLines.map((line) => (
            <li key={line.id} className="flex gap-3">
              <span className="shrink-0 tabular-nums text-muted-foreground">{line.time}</span>
              <span className="hidden w-[128px] shrink-0 text-muted-foreground lg:inline">
                {line.task}
              </span>
              <span className="min-w-0 break-words text-foreground">{line.message}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
