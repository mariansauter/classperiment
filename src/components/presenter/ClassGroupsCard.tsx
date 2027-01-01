"use client"

import { useLocale, useTranslations } from "next-intl"
import { Users } from "lucide-react"

import { type ClassResultsSnapshot } from "@/lib/apiContract"
import { formatClassGroupDifference, formatClassGroupNumber } from "@/lib/classResults"
import { MIN_CLASS_RESULTS_PARTICIPANTS } from "@/lib/publishPolicy"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { translateMaybe } from "@/components/presenter/ConditionsPlot"
import { formatPresenterNumber, joinPresenterUnit, PRESENTER_MINUS } from "@/lib/tasks/instructorPresenter"

// "You and your class" for a between-subjects session (v0.14.0): per
// outcome one value per version of the task, each with the number of
// answers it rests on. A version under the participant floor shows no
// value yet. The server sends only these class values, never single answers.
// v0.16.9: descriptive groups (groups.descriptive, the learning criterion of
// transitive inference) are worded as groups the students formed, not as
// versions assigned at random.
// v0.17.0 (Lane G2): an outcome of a subgroup set (one per item, entry 21)
// can carry the difference of its two group means, the share of one group
// (the reference) and the item's own line while a value waits for the floor.
// v0.17.1 (entry 21): caption, only where the result page passes one (a
// task's classComparison.groupsTaskCaptions entry), replaces the closing line
export function ClassGroupsCard({ snapshot, caption }: { snapshot: ClassResultsSnapshot; caption?: string }) {
    const t = useTranslations("pages.result.classComparison")
    const translate = useTranslations()
    const locale = useLocale()
    const groups = snapshot.groups
    if (!groups) return null
    const descriptive = groups.descriptive === true

    // v0.17.0 (Lane G1): an outcome with its own decimals (euro cents)
    // shows exactly that many, every other number at most one; v0.17.11: a
    // percentage with its own decimals (a subgroup set, entry 21: "68.5 %")
    // as well, every other percentage whole (formatClassGroupNumber)
    const format = (value: number, outcome: NonNullable<ClassResultsSnapshot["groups"]>["outcomes"][number]) => {
        const unit = outcome.format === "percent" ? "%" : outcome.unit ? translateMaybe(translate, outcome.unitKey, outcome.unit) : ""
        // v0.21.0: a real minus sign and a no-break space before the unit
        const text = formatClassGroupNumber(value, outcome, locale).replace(/^([\u200e\u200f\u061c]*)-/, `$1${PRESENTER_MINUS}`)
        return joinPresenterUnit(text, unit)
    }
    // v0.17.0 (Lane G2): a difference of two means with its sign and the
    // difference's own unit (percentage points), never "%"
    const formatDifference = (value: number, outcome: NonNullable<ClassResultsSnapshot["groups"]>["outcomes"][number]) => {
        const difference = outcome.difference
        const signedText = formatClassGroupDifference(value, outcome, locale).replace(/^([\u200e\u200f\u061c]*)-/, `$1${PRESENTER_MINUS}`)
        const unit = difference && (difference.unit || difference.unitKey)
            ? translateMaybe(translate, difference.unitKey, difference.unit ?? "")
            : outcome.format === "percent" ? translateMaybe(translate, "pages.instructorSession.results.presenter.units.points", "pts") : ""
        return joinPresenterUnit(signedText, unit)
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" aria-hidden="true" />
                    {t("title")}
                </CardTitle>
                <CardDescription>{t(descriptive ? "groupsSubtitleDescriptive" : "groupsSubtitle")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
                {groups.outcomes.map((outcome) => (
                    <div key={outcome.id} className="space-y-2">
                        <h3 className="text-base font-semibold tracking-tight text-foreground">
                            {translateMaybe(translate, outcome.labelKey, outcome.label)}
                            {outcome.statistic === "median" && <span className="ms-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">{t("groupsMedian")}</span>}
                            {descriptive && outcome.statistic === "mean" && <span className="ms-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">{t("classMean")}</span>}
                        </h3>
                        <dl className="grid gap-3 sm:grid-cols-2">
                            {groups.levels.map((level) => {
                                const cell = outcome.values[level.id]
                                return (
                                    <div key={level.id} className="rounded-2xl border border-border/80 bg-muted/20 px-4 py-3">
                                        <dt className="text-sm font-medium text-foreground">{translateMaybe(translate, level.labelKey, level.label)}</dt>
                                        <dd className="mt-1">
                                            <span className="text-2xl font-semibold text-primary">
                                                {cell && cell.value !== null ? format(cell.value, outcome) : t("na")}
                                            </span>
                                            <span className="block text-xs text-muted-foreground">
                                                {cell && cell.value !== null
                                                    ? t(descriptive ? "groupsCountDescriptive" : "groupsCount", { count: cell.count })
                                                    : t(descriptive ? "groupsWaitingDescriptive" : "groupsWaiting", { min: MIN_CLASS_RESULTS_PARTICIPANTS, count: cell?.count ?? 0 })}
                                            </span>
                                        </dd>
                                    </div>
                                )
                            })}
                        </dl>
                        {/* v0.17.0 (Lane G2): a subgroup set's difference of the two means, its share and its line while a value waits */}
                        {outcome.difference && (
                            <p className="text-sm text-foreground/80" data-class-groups-difference={outcome.id}>
                                {outcome.difference.value !== null
                                    ? t("groupsDifference", { label: translateMaybe(translate, outcome.difference.labelKey, outcome.difference.label), value: formatDifference(outcome.difference.value, outcome) })
                                    : t("groupsDifferenceWaiting", { label: translateMaybe(translate, outcome.difference.labelKey, outcome.difference.label) })}
                            </p>
                        )}
                        {outcome.reference && (
                            <p className="text-sm text-foreground/80" data-class-groups-reference={outcome.id}>
                                {outcome.reference.value !== null
                                    ? t("groupsReference", { label: translateMaybe(translate, outcome.reference.labelKey, outcome.reference.label), value: joinPresenterUnit(formatPresenterNumber(outcome.reference.value, { format: "percent", decimals: 0 }, locale), "%"), count: outcome.reference.count })
                                    : t("groupsReferenceWaiting", { label: translateMaybe(translate, outcome.reference.labelKey, outcome.reference.label), min: MIN_CLASS_RESULTS_PARTICIPANTS, count: outcome.reference.count })}
                            </p>
                        )}
                        {outcome.waitingKey && (Object.values(outcome.values).some((cell) => cell.value === null) || outcome.reference?.value === null || outcome.difference?.value === null) && (
                            <p className="text-sm font-medium text-foreground/80" data-class-groups-waiting={outcome.id}>{translateMaybe(translate, outcome.waitingKey, "")}</p>
                        )}
                        {/* v0.17.0 (Lane G1): what the compared values are */}
                        {outcome.scopeKey && (
                            <p className="text-xs leading-relaxed text-muted-foreground" data-class-groups-scope={outcome.id}>{translateMaybe(translate, outcome.scopeKey, "")}</p>
                        )}
                    </div>
                ))}
                <p className="text-sm text-muted-foreground">{caption ?? t(descriptive ? "groupsCaptionDescriptive" : "groupsCaption")}</p>
            </CardContent>
        </Card>
    )
}
