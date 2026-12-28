export type SceneTaskId = "READS_STATS" | "REFERENCE_STATS" | "SUMMARY_REPORT"
export type ScenePhase = "asking" | "checking" | "awaiting_approval" | "running" | "completed"
export type TaskState = "pending" | "running" | "done"
export type ApprovalState = "hidden" | "pending" | "approved"

export interface SceneBeat {
  id: string
  phase: ScenePhase
  durationMs: number
  showUserPrompt: boolean
  showInspection: boolean
  approvalState: ApprovalState
  tasks: Record<SceneTaskId, TaskState>
  visibleLogLines: number
  showOutputs: boolean
}

const ALL_PENDING: Record<SceneTaskId, TaskState> = {
  READS_STATS: "pending",
  REFERENCE_STATS: "pending",
  SUMMARY_REPORT: "pending",
}

export const RUN_BEATS: readonly SceneBeat[] = [
  {
    id: "ask",
    phase: "asking",
    durationMs: 1200,
    showUserPrompt: true,
    showInspection: false,
    approvalState: "hidden",
    tasks: ALL_PENDING,
    visibleLogLines: 0,
    showOutputs: false,
  },
  {
    id: "check",
    phase: "checking",
    durationMs: 1500,
    showUserPrompt: true,
    showInspection: true,
    approvalState: "hidden",
    tasks: ALL_PENDING,
    visibleLogLines: 0,
    showOutputs: false,
  },
  {
    id: "approve",
    phase: "awaiting_approval",
    durationMs: 4000,
    showUserPrompt: true,
    showInspection: true,
    approvalState: "pending",
    tasks: ALL_PENDING,
    visibleLogLines: 0,
    showOutputs: false,
  },
  {
    id: "reads",
    phase: "running",
    durationMs: 1400,
    showUserPrompt: true,
    showInspection: true,
    approvalState: "approved",
    tasks: { READS_STATS: "running", REFERENCE_STATS: "pending", SUMMARY_REPORT: "pending" },
    visibleLogLines: 2,
    showOutputs: false,
  },
  {
    id: "reference",
    phase: "running",
    durationMs: 1500,
    showUserPrompt: true,
    showInspection: true,
    approvalState: "approved",
    tasks: { READS_STATS: "done", REFERENCE_STATS: "running", SUMMARY_REPORT: "pending" },
    visibleLogLines: 4,
    showOutputs: false,
  },
  {
    id: "summary",
    phase: "running",
    durationMs: 1300,
    showUserPrompt: true,
    showInspection: true,
    approvalState: "approved",
    tasks: { READS_STATS: "done", REFERENCE_STATS: "done", SUMMARY_REPORT: "running" },
    visibleLogLines: 6,
    showOutputs: false,
  },
  {
    id: "complete",
    phase: "completed",
    durationMs: 0,
    showUserPrompt: true,
    showInspection: true,
    approvalState: "approved",
    tasks: { READS_STATS: "done", REFERENCE_STATS: "done", SUMMARY_REPORT: "done" },
    visibleLogLines: 7,
    showOutputs: true,
  },
]

export const SCENE_PROJECT_NAME = "Bioinfoflow Demo Project"
export const SCENE_RUN_ID = "run_demo_001"

export const SCENE_WORKFLOW = {
  id: "wf-rnaseq-quant-mini",
  name: "rnaseq-quant-mini",
  version: "1.0.0",
  engine: "Nextflow",
  entrypoint: "workflows/rnaseq-quant-mini/main.nf",
  image: "ghcr.io/demo/rnaseq-toolkit:1.4.0",
  profile: "demo-local",
  totalDuration: "6m 48s",
} as const

export const SCENE_COMMANDS = {
  listFiles: "bif file ls deliveries/",
  listWorkflows: "bif workflow list --search rnaseq",
  submitRun: "bif run submit --workflow wf-rnaseq-quant-mini --spec run.json",
} as const

type SceneInputId = "reads_r1" | "reads_r2" | "reference"

interface SceneInput {
  id: SceneInputId
  path: string
  fileName: string
  size: string
}

export const SCENE_INPUTS: readonly SceneInput[] = [
  {
    id: "reads_r1",
    path: "deliveries/ecoli_R1.fastq.gz",
    fileName: "ecoli_R1.fastq.gz",
    size: "234 KB",
  },
  {
    id: "reads_r2",
    path: "deliveries/ecoli_R2.fastq.gz",
    fileName: "ecoli_R2.fastq.gz",
    size: "233 KB",
  },
  {
    id: "reference",
    path: "reference/ecoli_k12.fa",
    fileName: "ecoli_k12.fa",
    size: "4.2 MB",
  },
]

interface SceneTask {
  id: SceneTaskId
  duration: string
  container: string
  inputs: readonly string[]
  outputs: readonly string[]
}

export const SCENE_TASKS: readonly SceneTask[] = [
  {
    id: "READS_STATS",
    duration: "2m 04s",
    container: "community/fastqc:latest",
    inputs: ["reads_r1", "reads_r2"],
    outputs: ["qc_metrics"],
  },
  {
    id: "REFERENCE_STATS",
    duration: "3m 08s",
    container: "community/minimap2:latest",
    inputs: ["reference"],
    outputs: ["alignment_summary"],
  },
  {
    id: "SUMMARY_REPORT",
    duration: "1m 36s",
    container: "python:3.12-slim",
    inputs: ["qc_metrics", "alignment_summary"],
    outputs: ["summary_report"],
  },
]

interface SceneLogLine {
  id: string
  time: string
  task: SceneTaskId
  message: string
}

export const SCENE_LOG_LINES: readonly SceneLogLine[] = [
  {
    id: "log-1",
    time: "09:12:00",
    task: "READS_STATS",
    message: "Loaded paired FASTQs",
  },
  {
    id: "log-2",
    time: "09:13:21",
    task: "READS_STATS",
    message: "1,234,567 reads, mean Q32",
  },
  {
    id: "log-3",
    time: "09:14:04",
    task: "READS_STATS",
    message: "Wrote qc_metrics",
  },
  {
    id: "log-4",
    time: "09:14:05",
    task: "REFERENCE_STATS",
    message: "Aligning to ecoli_k12.fa",
  },
  {
    id: "log-5",
    time: "09:17:12",
    task: "REFERENCE_STATS",
    message: "Alignment matched profile",
  },
  {
    id: "log-6",
    time: "09:17:13",
    task: "SUMMARY_REPORT",
    message: "Rendering reports/summary.md",
  },
  {
    id: "log-7",
    time: "09:18:48",
    task: "SUMMARY_REPORT",
    message: "Wrote 3 output files",
  },
]

interface SceneOutput {
  path: string
  size: string
  format: "Markdown" | "TSV" | "JSON"
  producedBy: SceneTaskId
  preview: string
}

export const SCENE_OUTPUTS: readonly SceneOutput[] = [
  {
    path: "reports/summary.md",
    size: "3.2 KB",
    format: "Markdown",
    producedBy: "SUMMARY_REPORT",
    preview:
      "# Demo report\n\n- Total reads: 1,234,567\n- Mean quality: Q32\n- Reference alignment: expected profile",
  },
  {
    path: "counts/counts.tsv",
    size: "642 B",
    format: "TSV",
    producedBy: "REFERENCE_STATS",
    preview: "gene\tcount\nrpoB\t145\nrecA\t92\nfusA\t211",
  },
  {
    path: "reports/metrics.json",
    size: "452 B",
    format: "JSON",
    producedBy: "READS_STATS",
    preview: '{\n  "total_reads": 1234567,\n  "mean_quality": "Q32",\n  "gc_content": "50.8%"\n}',
  },
]
