// Compatibility path (v0.22.0): the task runtime copy lives in
// src/lib/tasks/runtimeCopy/ (one file per locale and task, a generated
// index, the lookup with fallback and manifest). This file keeps the old
// import path for runtimeLocalization.tsx, tests/smoke.ts and the per-task
// tests; it holds no data.
export {
    applyRuntimeReplacements,
    getRuntimeReplacementTable,
    TASK_RUNTIME_COPY_DE,
    TASK_RUNTIME_HELPER_TASKS
} from "./runtimeCopy/index"
export type { RuntimeReplacementTable, RuntimeSection } from "./runtimeCopy/index"
