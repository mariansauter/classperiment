import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Presentation, ShieldCheck } from "lucide-react"

import { TryCatalogBrowser } from "@/components/try/TryCatalogBrowser"
import { RowDuration } from "@/components/try/RowDuration"
import { formatLabelValue } from "@/components/presenter/labelText"
import { listLocalizedTaskCatalogGroups, type LocalizedTaskCatalogEntry } from "@/lib/tasks/catalog"
import { starterTasks } from "@/lib/tasks/libraryView"
import { tryRowDuration, type TryCatalogRow, type TryCatalogSection } from "@/lib/tasks/tryCatalogView"
import { getTaskDurationLabel } from "@/lib/tasks/taskDuration"
import { searchKeywordText } from "@/lib/tasks/taskSearchKeywords"
import { resolveAppLocale } from "@/lib/locale"
import { pageAlternates } from "@/lib/seo"
import { languageName, languageNameLocale, MATERIAL_LANGUAGE_MESSAGES_EN, materialBadgeFor } from "@/lib/tasks/material/notices"

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>
}): Promise<Metadata> {
    const segment = (await params).locale
    const locale = resolveAppLocale(segment)
    const t = await getTranslations({ locale, namespace: "pages.try.catalog" })

    return { title: t("metaTitle"), description: t("subtitle"), alternates: pageAlternates("/try", segment) }
}

// Public task catalog: every paradigm, playable without a session. Server
// rendered so evaluating instructors, syllabi, and search engines can reach
// the full catalog by URL — until now it was invisible without creating a
// live session.
//
// v0.29 (the catalogue redesign, owner decisions of 2026-11-17): a short
// top, a search with one switch, the twelve core tasks as starter tiles and
// the eight categories as sections of one-line rows (name, description,
// short duration); the privacy note at the foot. No teaching level, no
// "Try it" label, no in-testing sentence per task: the half circle after
// the name, explained once in the legend. The search, the switch and the
// sections' open state are the one client part (TryCatalogBrowser); every
// row is in the server HTML as a link.
export default async function TryCatalogPage({
    params
}: {
    params: Promise<{ locale: string }>
}) {
    const locale = resolveAppLocale((await params).locale)
    setRequestLocale(locale)

    const t = await getTranslations({ locale, namespace: "pages.try.catalog" })
    const tExplore = await getTranslations({ locale, namespace: "pages.landing.explore" })
    const tDuration = await getTranslations({ locale, namespace: "common.duration" })
    const translateTask = await getTranslations({ locale })
    const groups = listLocalizedTaskCatalogGroups((key) => translateTask(key as never), locale)
    // "Material in English" (v0.22.0): only for a UI locale other than en and
    // de, so the en and de rows render without it
    const materialBadge = (taskName: string): string | null => {
        const materialLanguage = materialBadgeFor(taskName, locale)
        if (!materialLanguage) return null
        const nameLocale = languageNameLocale(locale, translateTask.raw("common.materialLanguage.badge" as never), MATERIAL_LANGUAGE_MESSAGES_EN.badge)
        return translateTask("common.materialLanguage.badge" as never, { language: languageName(materialLanguage, nameLocale) } as never)
    }
    // owner decision 2: the short span in the list ("6–9 Min."); the long
    // text with its additions stays on the task's own page. A screen reader
    // hears the short span with its label ("Bearbeitungszeit: 6–9 Min.")
    const withDurationLabel = (value: string) => formatLabelValue(translateTask as never, tDuration("label"), value)
    // categoryLabel: the task's category for the search (the start tiles are not searched)
    const toRow = (task: LocalizedTaskCatalogEntry, categoryLabel = ""): TryCatalogRow => {
        return {
            taskName: task.taskName,
            name: task.displayName,
            description: task.description,
            ...tryRowDuration(getTaskDurationLabel(task.taskName), locale, tDuration, withDurationLabel),
            isCoreTask: task.isCoreTask,
            experimental: task.experimental,
            materialBadge: materialBadge(task.taskName),
            // v0.32.0: the scientific name as the heading, the students' name under it
            ...(task.instructorName && task.instructorName !== task.displayName
                ? { scientificName: task.instructorName, studentNameLine: translateTask("pages.instructor.library.studentsSee" as never, { name: task.displayName } as never) }
                : {}),
            // v0.32.0: searched, never shown
            searchTerms: [task.instructorName ?? "", categoryLabel, searchKeywordText(task.taskName)].filter(Boolean).join(" ")
        }
    }
    const sections: TryCatalogSection[] = groups.map((group) => ({
        categoryId: group.categoryId,
        label: group.label,
        tasks: group.tasks.map((task) => toRow(task, group.label))
    }))
    // owner decision 5: the twelve core tasks, the digit span among them
    // although it is in testing; the tiles carry no marks
    const starters = starterTasks(groups).map((task) => toRow(task))

    const startersSection = (
        <section aria-labelledby="try-starters-title" className="flex flex-col gap-3">
            <h2 id="try-starters-title" className="font-display text-xl font-semibold leading-[1.2] tracking-[-0.02em] text-foreground lg:text-2xl">
                {t("startersTitle")}
            </h2>
            {/* a phone: one row that scrolls sideways; from sm a grid (four
                tiles per row on a desktop). relative: the tiles' sr-only
                durations are absolutely placed and must stay inside the
                scrolling row, or they widen the page */}
            <ul className="relative flex gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-[repeat(auto-fit,minmax(min(100%,230px),1fr))] sm:overflow-visible" data-try-starters="">
                {starters.map((task) => (
                    <li key={task.taskName} className="flex min-w-0 flex-[0_0_200px] sm:flex-auto">
                        <a
                            href={`/${locale}/try/${task.taskName}`}
                            className="flex min-h-[68px] min-w-0 flex-1 flex-col justify-between gap-1.5 rounded-[14px] border border-border/[0.45] bg-card px-3.5 py-3 transition-colors duration-150 ease-out hover:border-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                        >
                            <span className="break-words text-[15px] max-sm:hyphens-auto font-semibold leading-[1.3] text-foreground">{task.scientificName ?? task.name}</span>
                            <RowDuration text={task.duration} spoken={task.durationSpoken} className="self-start text-[13px] leading-[1.4] text-muted-foreground" />
                        </a>
                    </li>
                ))}
            </ul>
        </section>
    )

    return (
        <div className="page-transition flex flex-1 justify-center py-2 sm:py-4">
            <div className="flex w-full min-w-0 flex-col gap-7 lg:gap-10">
                <div className="flex flex-col gap-3">
                    <h1 className="text-balance text-[34px] font-semibold leading-[1.06] tracking-[-0.025em] text-foreground md:text-[40px] lg:text-[46px]">
                        {t("title")}
                    </h1>
                    <p className="max-w-[44em] text-[17px] leading-[1.55] text-foreground/70 sm:text-lg">
                        {t("intro")}
                    </p>
                    {/* v0.36.3 (interviews with lecturers, 2026-12): almost every
                        lecturer came here when they wanted to create a session, and
                        the page had no way on. The question is the start page's */}
                    <p className="flex max-w-[44em] items-start gap-2.5 rounded-[14px] border border-primary/15 bg-primary/[0.04] px-3.5 py-2.5 text-[15px] leading-[1.5] text-foreground/80" data-try-class-link="">
                        <Presentation className="mt-[3px] h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        <span>
                            {tExplore("teachPrompt")}{" "}
                            <a href={`/${locale}/instructor`} className="font-semibold text-primary underline underline-offset-4 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                {t("classLink")}
                            </a>
                        </span>
                    </p>
                </div>

                <TryCatalogBrowser locale={locale} sections={sections} starters={startersSection} />

                <p className="flex max-w-[62em] items-start gap-2 text-[13.5px] leading-normal text-muted-foreground">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t("privacyNote")}</span>
                </p>
            </div>
        </div>
    )
}
