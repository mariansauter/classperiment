import { getTranslations } from "next-intl/server"

import { CodebookColumn, CodebookEyebrow, CodebookSection, codebookLinkClassName } from "@/components/codebook/CodebookParts"
import { codebookTaskNames, descriptionText, showsEnglishDescriptions, taskCodebook } from "@/lib/codebook/codebookData"
import { GENERIC_COLUMNS, type GenericColumn } from "@/lib/codebook/genericColumns"
import type { ColumnUnit } from "@/lib/codebook/columnDescriptions"
import type { SummaryColumnKind } from "@/lib/codebook/summaryColumns"
import type { AppLocale } from "@/lib/i18nRouting"
import { getTaskDefinition } from "@/lib/tasks/taskMetadata"

// /<locale>/codebook (v0.25.0, owner decisions 1 and 2): what every column of
// the class CSV means, readable without a session. The file's format, the
// order of the columns, the columns of every file (src/lib/codebook/
// genericColumns.ts) and the list of tasks, each with its own page
// (codebook-task-page.tsx). Built from the task data; nothing here is written
// per task.

type Translator = Awaited<ReturnType<typeof getTranslations>>

// a message by key, or the fallback when the catalogue lacks it
export function translateOr(t: Translator, key: string | undefined, fallback: string): string {
    if (!key) return fallback
    try {
        return t.has(key as never) ? t(key as never) : fallback
    } catch {
        return fallback
    }
}

// the name instructors see for a task: the scientific name where the task
// has one, else the name students see
export function codebookTaskTitle(t: Translator, taskName: string): string {
    const definition = getTaskDefinition(taskName)
    if (!definition) return taskName
    return definition.instructorNameKey
        ? translateOr(t, definition.instructorNameKey, definition.instructorName ?? definition.displayName)
        : translateOr(t, definition.displayNameKey, definition.displayName)
}

// "number · milliseconds"
export function columnMeta(t: Translator, kind: SummaryColumnKind, unit?: ColumnUnit): string {
    const kindLabel = t(`pages.codebook.kind.${kind}` as never)
    return unit ? `${kindLabel} · ${t(`pages.codebook.unit.${unit}` as never)}` : kindLabel
}

export function codebookTaskHref(locale: AppLocale, taskName: string): string {
    return `/${locale}/codebook/${taskName}`
}

// the name of a column as the file shows it; a prefix gets a placeholder
function genericColumnName(column: GenericColumn): string {
    if (column.name === "assigned_") return "assigned_<factor>"
    if (column.name === "setting_") return "setting_<setting>"
    return column.name
}

const ORDER = [
    ["identity", "task, task_version, app_version"],
    ["participant", "participant, submittedAtIso, (simulated)"],
    ["design", "assigned_<factor>, device_class, (after_reveal)"],
    ["state", "in_class_result, ui_locale, material_language"],
    ["summary", "…"],
    ["quality", "quality_suspectRate, quality_timeoutRate, quality_completedTrials, quality_focusLostRate, quality_isLowPrecision"],
    ["settings", "setting_<setting>"]
] as const

export default async function CodebookPage({ locale }: { locale: AppLocale }) {
    const t = await getTranslations({ locale })
    const englishDescriptions = showsEnglishDescriptions(locale)
    const descriptionLang = englishDescriptions ? "en" : undefined
    const tasks = codebookTaskNames()
        .map((taskName) => ({ taskName, title: codebookTaskTitle(t, taskName), codebook: taskCodebook(taskName) }))
        .filter((task) => task.codebook !== undefined)
        .sort((a, b) => a.title.localeCompare(b.title, locale))

    return (
        <div className="page-transition flex flex-1 justify-center py-4 sm:py-8">
            <div className="w-full min-w-0 max-w-4xl space-y-10 sm:space-y-12">
                <div className="space-y-3">
                    <CodebookEyebrow>{t("pages.codebook.eyebrow")}</CodebookEyebrow>
                    <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{t("pages.codebook.title")}</h1>
                    <p className="max-w-3xl text-base leading-relaxed text-foreground/70">{t("pages.codebook.subtitle")}</p>
                </div>

                <CodebookSection id="codebook-file" title={t("pages.codebook.fileTitle")}>
                    <ul className="space-y-2 text-sm leading-relaxed text-foreground/80 sm:text-[15px]">
                        {(["rows", "flavour", "encoding", "empty"] as const).map((key) => (
                            <li key={key} className="flex gap-3">
                                <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                                <span>{t(`pages.codebook.file.${key}`)}</span>
                            </li>
                        ))}
                    </ul>
                </CodebookSection>

                <CodebookSection id="codebook-order" title={t("pages.codebook.orderTitle")}>
                    <p className="text-sm leading-relaxed text-foreground/80 sm:text-[15px]">{t("pages.codebook.orderIntro")}</p>
                    <ol className="list-decimal space-y-2 pl-6 text-sm leading-relaxed text-foreground/80 sm:text-[15px]">
                        {ORDER.map(([key, columns]) => (
                            <li key={key}>
                                <span>{t(`pages.codebook.order.${key}`)}</span>
                                {key !== "summary" && (
                                    <>
                                        {": "}
                                        <code className="break-all font-mono text-[13px] text-foreground">{columns}</code>
                                    </>
                                )}
                            </li>
                        ))}
                    </ol>
                </CodebookSection>

                <CodebookSection id="codebook-generic" title={t("pages.codebook.genericTitle")}>
                    <p className="text-sm leading-relaxed text-foreground/80 sm:text-[15px]">{t("pages.codebook.genericIntro")}</p>
                    {englishDescriptions && <p className="text-sm leading-relaxed text-muted-foreground">{t("pages.codebook.englishNote")}</p>}
                    <ul className="space-y-3">
                        {GENERIC_COLUMNS.map((column) => (
                            <CodebookColumn
                                key={column.name}
                                name={genericColumnName(column)}
                                meta={columnMeta(t, column.kind, column.unit)}
                                marker={column.onlyIn ? t(`pages.codebook.onlyIn.${column.onlyIn}`) : undefined}
                                description={descriptionText(column, locale)}
                                lang={descriptionLang}
                            />
                        ))}
                    </ul>
                </CodebookSection>

                <CodebookSection id="codebook-versions" title={t("pages.codebook.versionTitle")}>
                    <p className="max-w-3xl rounded-2xl border border-primary/15 bg-primary/[0.04] px-4 py-3 text-sm leading-relaxed text-foreground/80 sm:text-[15px]">
                        {t("pages.codebook.versionNote")}
                    </p>
                </CodebookSection>

                <CodebookSection id="codebook-tasks" title={t("pages.codebook.tasksTitle")}>
                    <p className="text-sm leading-relaxed text-foreground/80 sm:text-[15px]">{t("pages.codebook.tasksIntro")}</p>
                    <ul className="grid gap-2 sm:grid-cols-2">
                        {tasks.map(({ taskName, title, codebook }) => (
                            <li key={taskName} className="min-w-0 rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-sm">
                                <a href={codebookTaskHref(locale, taskName)} className={codebookLinkClassName}>
                                    {title}
                                </a>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    <span className="break-all font-mono">{taskName}</span>
                                    {" · "}
                                    {t("pages.codebook.versionLabel", { version: codebook!.version })}
                                    {" · "}
                                    {t("pages.codebook.coverage", { described: codebook!.described, total: codebook!.total })}
                                </p>
                            </li>
                        ))}
                    </ul>
                </CodebookSection>
            </div>
        </div>
    )
}
