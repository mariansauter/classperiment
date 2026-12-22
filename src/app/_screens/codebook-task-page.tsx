import type { ReactNode } from "react"
import { getTranslations } from "next-intl/server"
import { ArrowLeft } from "lucide-react"

import { codebookTaskTitle, columnMeta, translateOr } from "./codebook-page"
import { CodebookColumn, CodebookEyebrow, CodebookSection, codebookLinkClassName } from "@/components/codebook/CodebookParts"
import { descriptionText, showsEnglishDescriptions, type CodebookColumnSet, type CodebookSetting, type TaskCodebook } from "@/lib/codebook/codebookData"
import type { AppLocale } from "@/lib/i18nRouting"
import { configOptionFor } from "@/lib/tasks/taskMetadata"

// /<locale>/codebook/<task> (v0.25.0, owner decisions 1 and 2): the columns
// of one task's class CSV. Its summary columns (with the checked descriptions
// where there are any, "not yet described" elsewhere), what the columns of
// every file hold for it (random assignment, after_reveal, the material
// languages) and its settings columns. Names the task version: a new version
// can change what a column means.

type Translator = Awaited<ReturnType<typeof getTranslations>>

function SummaryColumns({ set, t, locale, lang }: { set: CodebookColumnSet; t: Translator; locale: AppLocale; lang: string | undefined }) {
    return (
        <ul className="space-y-3">
            {set.columns.map((column) => (
                <CodebookColumn
                    key={column.key}
                    name={column.key}
                    meta={columnMeta(t, column.kind, column.unit)}
                    marker={column.description ? undefined : t("pages.codebook.task.notDescribed")}
                    description={column.description ? descriptionText(column.description, locale) : undefined}
                    lang={column.description ? lang : undefined}
                />
            ))}
        </ul>
    )
}

function settingValueText(t: Translator, setting: CodebookSetting, value: unknown): string {
    const option = configOptionFor(setting.field, value)
    return option ? `${String(value)} (${translateOr(t, option.labelKey, option.label)})` : String(value)
}

function SettingColumn({ setting, t }: { setting: CodebookSetting; t: Translator }) {
    const { field } = setting
    const label = translateOr(t, field.labelKey, field.label)
    const description = field.description ? translateOr(t, field.descriptionKey, field.description) : undefined
    const range = field.step !== undefined
        ? t("pages.codebook.task.rangeStep", { min: field.min, max: field.max, step: field.step })
        : t("pages.codebook.task.range", { min: field.min, max: field.max })
    const options = field.options?.map((option) => `${option.value} = ${translateOr(t, option.labelKey, option.label)}`).join("; ")
    return (
        <CodebookColumn name={setting.column} meta={label}>
            {description && <p className="mt-1.5 text-sm leading-relaxed text-foreground/80">{description}</p>}
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {options ? t("pages.codebook.task.options", { options }) : range}
                {setting.defaultValue !== undefined && (
                    <>
                        {" · "}
                        {t("pages.codebook.task.defaultValue", { value: settingValueText(t, setting, setting.defaultValue) })}
                    </>
                )}
            </p>
        </CodebookColumn>
    )
}

export default async function CodebookTaskPage({ locale, codebook }: { locale: AppLocale; codebook: TaskCodebook }) {
    const t = await getTranslations({ locale })
    const title = codebookTaskTitle(t, codebook.taskName)
    const englishDescriptions = showsEnglishDescriptions(locale)
    const descriptionLang = englishDescriptions ? "en" : undefined
    const overviewHref = `/${locale}/codebook`
    const bullet = (content: ReactNode, key: string) => (
        <li key={key} className="flex gap-3">
            <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <span className="min-w-0">{content}</span>
        </li>
    )

    return (
        <div className="page-transition flex flex-1 justify-center py-4 sm:py-8">
            <div className="w-full min-w-0 max-w-4xl space-y-10 sm:space-y-12">
                <div className="space-y-4">
                    <a href={overviewHref} className={`inline-flex items-center gap-1.5 text-sm ${codebookLinkClassName}`}>
                        <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {t("pages.codebook.task.back")}
                    </a>
                    <div className="space-y-3">
                        <CodebookEyebrow>{t("pages.codebook.eyebrow")}</CodebookEyebrow>
                        <h1 className="break-words text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                            {t("pages.codebook.task.title", { task: title })}
                        </h1>
                        <p className="max-w-3xl text-base leading-relaxed text-foreground/70">
                            {t("pages.codebook.task.subtitle", { version: codebook.version, name: codebook.taskName })}
                        </p>
                    </div>
                    <p className="max-w-3xl rounded-2xl border border-primary/15 bg-primary/[0.04] px-4 py-3 text-sm leading-relaxed text-foreground/80">
                        {t("pages.codebook.versionNote")}
                    </p>
                </div>

                <CodebookSection id="codebook-task-fixed" title={t("pages.codebook.task.fixedTitle")}>
                    <p className="text-sm leading-relaxed text-foreground/80 sm:text-[15px]">
                        {t.rich("pages.codebook.task.fixedIntro", {
                            link: (chunks) => <a href={overviewHref} className={codebookLinkClassName}>{chunks}</a>
                        })}
                    </p>
                    <ul className="space-y-2 text-sm leading-relaxed text-foreground/80 sm:text-[15px]">
                        {codebook.assignment.length === 0
                            ? bullet(t("pages.codebook.task.assignmentNone"), "assignment")
                            : bullet(
                                <>
                                    {t("pages.codebook.task.assignmentSome")}
                                    <ul className="mt-1 space-y-1">
                                        {codebook.assignment.map((factor) => (
                                            <li key={factor.column} className="break-words">
                                                <code className="font-mono text-[13px] text-foreground">{factor.column}</code>
                                                {": "}
                                                <span className="break-all font-mono text-[13px]">{factor.levels.join(", ")}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </>,
                                "assignment"
                            )}
                        {bullet(t(codebook.closesAtReveal ? "pages.codebook.task.afterRevealYes" : "pages.codebook.task.afterRevealNo"), "afterReveal")}
                        {codebook.materialLanguages.length > 0 && bullet(t("pages.codebook.task.languages", { languages: codebook.materialLanguages.join(", ") }), "languages")}
                    </ul>
                </CodebookSection>

                <CodebookSection id="codebook-task-summary" title={t("pages.codebook.task.summaryTitle")}>
                    <p className="text-sm leading-relaxed text-foreground/80 sm:text-[15px]">{t("pages.codebook.task.summaryIntro")}</p>
                    <p className="text-sm font-medium text-foreground">
                        {t("pages.codebook.coverage", { described: codebook.described, total: codebook.total })}
                    </p>
                    {englishDescriptions && codebook.described > 0 && <p className="text-sm leading-relaxed text-muted-foreground">{t("pages.codebook.englishNote")}</p>}
                    {codebook.described < codebook.total && <p className="text-sm leading-relaxed text-muted-foreground">{t("pages.codebook.task.notDescribedNote")}</p>}
                    <SummaryColumns set={codebook.summary} t={t} locale={locale} lang={descriptionLang} />
                    {codebook.otherSets.map((set) => (
                        <div key={set.versions.join(",")} className="space-y-3 pt-4">
                            <h3 className="text-lg font-semibold tracking-tight text-foreground">
                                {t("pages.codebook.task.otherVersionTitle", { version: set.versions.join(", ") })}
                            </h3>
                            <p className="text-sm leading-relaxed text-foreground/80 sm:text-[15px]">
                                {t("pages.codebook.task.otherVersionIntro", { version: set.versions.join(", ") })}
                            </p>
                            <SummaryColumns set={set} t={t} locale={locale} lang={descriptionLang} />
                        </div>
                    ))}
                </CodebookSection>

                {/* v0.32.0: the trial file of a task that has one */}
                {codebook.trialFile && (
                    <CodebookSection id="codebook-task-trials" title={t("pages.codebook.task.trialTitle")}>
                        <p className="text-sm leading-relaxed text-foreground/80 sm:text-[15px]">{t("pages.codebook.task.trialIntro")}</p>
                        {englishDescriptions && <p className="text-sm leading-relaxed text-muted-foreground">{t("pages.codebook.englishNote")}</p>}
                        <ul className="space-y-3" data-codebook-trial-columns="">
                            {codebook.trialFile.map((column) => (
                                <CodebookColumn
                                    key={column.key}
                                    name={column.key}
                                    meta={columnMeta(t, column.kind, column.unit)}
                                    description={descriptionText(column.description, locale)}
                                    lang={descriptionLang}
                                />
                            ))}
                        </ul>
                    </CodebookSection>
                )}

                <CodebookSection id="codebook-task-settings" title={t("pages.codebook.task.settingsTitle")}>
                    {codebook.settings.length === 0 ? (
                        <p className="text-sm leading-relaxed text-foreground/80 sm:text-[15px]">{t("pages.codebook.task.settingsNone")}</p>
                    ) : (
                        <>
                            <p className="text-sm leading-relaxed text-foreground/80 sm:text-[15px]">{t("pages.codebook.task.settingsIntro")}</p>
                            <ul className="space-y-3">
                                {codebook.settings.map((setting) => <SettingColumn key={setting.column} setting={setting} t={t} />)}
                            </ul>
                        </>
                    )}
                </CodebookSection>
            </div>
        </div>
    )
}
