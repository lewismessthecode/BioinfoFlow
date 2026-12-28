"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import {
  SCENE_INPUTS,
  SCENE_OUTPUTS,
  SCENE_RUN_ID,
  SCENE_WORKFLOW,
} from "./scene-data"
import { SelectableRow } from "./selectable-row"

export function RecordsFragment() {
  const t = useTranslations("landing.features.records")
  const [selectedPath, setSelectedPath] = useState(SCENE_OUTPUTS[0].path)
  const selectedOutput =
    SCENE_OUTPUTS.find((output) => output.path === selectedPath) ?? SCENE_OUTPUTS[0]

  const ledgerRows = [
    { key: "producedBy", value: selectedOutput.producedBy },
    { key: "run", value: SCENE_RUN_ID },
    { key: "workflow", value: `${SCENE_WORKFLOW.name}@${SCENE_WORKFLOW.version}` },
    { key: "image", value: SCENE_WORKFLOW.image },
    { key: "inputs", value: SCENE_INPUTS.map((input) => input.path).join(", ") },
    { key: "parameters", value: `profile=${SCENE_WORKFLOW.profile}` },
  ] as const

  return (
    <div className="grid h-[680px] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-xl border border-border bg-card md:h-[440px] md:grid-cols-[320px_minmax(0,1fr)] md:grid-rows-1 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div className="flex flex-col border-b border-border md:border-r md:border-b-0">
        <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border px-4">
          <span className="text-[12px] font-medium text-foreground">{t("outputs")}</span>
          <span className="font-mono text-[12px] text-muted-foreground">{SCENE_RUN_ID}</span>
        </div>
        <div aria-label={t("outputs")} role="group" className="divide-y divide-border md:border-b md:border-border">
          {SCENE_OUTPUTS.map((output) => (
            <SelectableRow
              key={output.path}
              isSelected={selectedPath === output.path}
              onSelect={() => setSelectedPath(output.path)}
              className="h-14"
            >
              <p className="truncate font-mono text-[12.5px] text-foreground">{output.path}</p>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                {output.format} · {output.size}
              </p>
            </SelectableRow>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-col">
        <pre
          aria-label={t("preview", { path: selectedOutput.path })}
          className="h-[136px] shrink-0 overflow-hidden border-b border-border bg-background px-5 py-4 font-mono text-[12px] leading-5 text-foreground/90 [tab-size:12]"
        >
          {selectedOutput.preview}
        </pre>
        <div className="min-h-0 px-5 pt-4">
          <p className="text-[11px] font-medium text-muted-foreground">{t("provenance")}</p>
          <dl className="mt-2 divide-y divide-border border-y border-border">
            {ledgerRows.map((row) => (
              <div key={row.key} className="flex h-10 items-center gap-4">
                <dt className="w-24 shrink-0 text-[12px] text-muted-foreground">
                  {t(`ledger.${row.key}`)}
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
