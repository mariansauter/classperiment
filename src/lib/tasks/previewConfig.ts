// v0.29.0: the settings the example picture (a task's Preview) gets on /try
// and on the instructions page. Only Posner cueing's Preview follows a run's
// settings there (its central arrow shows the arrow, not the flash). Every
// other task shows its default picture on these pages, as before, also a task
// whose Preview can read settings (cancellation, line bisection, Sperling):
// the create page passes those the form's settings, these pages do not.
const TASKS_WITH_SETTINGS_PREVIEW: ReadonlySet<string> = new Set(["posner_cueing"])

export function previewConfigFor<ConfigType>(taskName: string, config: ConfigType): ConfigType | undefined {
    return TASKS_WITH_SETTINGS_PREVIEW.has(taskName) ? config : undefined
}
