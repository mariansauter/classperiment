"use client"

// "Experimental design" on the session dashboard (v0.14.0): what the
// session assigns at random. A task with a condition shows the versions as
// cards with the assignment ratio and, once students start, the counts per
// version; a task that only balances material versions or orders says
// that everyone works on the same conditions and names what is balanced.
// Instructor-only: students see neither names nor counts until the reveal.

import { useTranslations } from "next-intl"

import { AppEyebrow } from "@/components/ui/experience"
import { translateMaybe } from "@/components/presenter/ConditionsPlot"
import { formatLabelValue } from "@/components/presenter/labelText"
import { describeAssignmentRatio, type AssignmentCounts } from "@/lib/assignment"
import type { TaskAssignmentDesign } from "@/lib/tasks/taskMetadata"
import type { GroupComparisonData } from "@/lib/tasks/instructorPresenter"

// a balanced factor with at most this many levels lists every level's
// count; one with more (the 48 forms of the font-size task) its complete
// blocks and the open one
const LIST_LEVELS_UP_TO = 6

export function DesignSection({ taskName, design, groups, counts }: {
    taskName: string
    design: TaskAssignmentDesign
    // the live groups of the session (counts per version), once the server reports them
    groups?: GroupComparisonData | null
    // a design without a condition: the levels handed out per balanced
    // factor and the blocks (v0.16.1)
    counts?: AssignmentCounts | null
}) {
    const t = useTranslations("pages.instructorSession.design")
    const translate = useTranslations()
    // the task's own wording of a balanced factor, else the general one
    const factors = (design.counterbalance ?? []).map((factor) => translateMaybe(translate, `pages.instructorSession.design.${taskName}.factors.${factor.key}`, translateMaybe(translate, `pages.instructorSession.design.factors.${factor.key}`, factor.key)))
    const condition = design.condition
    // the short name of a factor (the counts lines)
    const factorName = (key: string) => translateMaybe(translate, `pages.instructorSession.design.${taskName}.factorNames.${key}`, translateMaybe(translate, `pages.instructorSession.design.factorNames.${key}`, key))
    const levelName = (level: string) => translateMaybe(translate, `pages.instructorSession.design.${taskName}.levels.${level}.name`, level)

    return (
        <div className="space-y-3 rounded-2xl border border-border/80 bg-muted/20 p-4" data-design-section="">
            <AppEyebrow label={t("title")} />
            {condition ? (
                <>
                    <div className="text-sm font-semibold text-foreground">{t("random")}</div>
                    <p className="text-sm leading-relaxed text-foreground/75">
                        {translateMaybe(translate, `pages.instructorSession.design.${taskName}.explanation`, t("explanation"))}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {condition.levels.map((level) => {
                            const live = groups?.groups.find((group) => group.id === level)
                            return (
                                <div key={level} className="rounded-xl border border-border/80 bg-card px-4 py-3" data-design-level={level}>
                                    <div className="text-sm font-semibold text-foreground">
                                        {translateMaybe(translate, `pages.instructorSession.design.${taskName}.levels.${level}.name`, level)}
                                    </div>
                                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                        {translateMaybe(translate, `pages.instructorSession.design.${taskName}.levels.${level}.description`, "")}
                                    </p>
                                    {live && (
                                        <p className="mt-2 text-xs font-medium tabular-nums text-foreground/80" role="status">
                                            {t("counts", { ...live.counts })}
                                        </p>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                    <p className="text-xs text-muted-foreground">{t("ratio", { ratio: describeAssignmentRatio(condition) })}</p>
                    <p className="text-xs text-muted-foreground">{t("hiddenNote")}</p>
                </>
            ) : (
                <div className="text-sm font-semibold text-foreground">{t("same")}</div>
            )}
            {factors.length > 0 && (
                <p className="text-xs text-muted-foreground">{t("balancedNote", { factors: factors.join(", ") })}</p>
            )}
            {/* a factor balanced within each level of another (v0.16.3) */}
            {(design.counterbalance ?? []).filter((factor) => factor.within).map((factor) => (
                <p key={`nested-${factor.key}`} className="text-xs text-muted-foreground" data-design-nested={factor.key}>
                    {t("nestedNote", { factor: factorName(factor.key), parent: factorName(factor.within as string) })}
                </p>
            ))}
            {!condition && counts && counts.assigned > 0 && (
                <div className="space-y-1 text-xs tabular-nums text-foreground/80" role="status" data-design-counts="">
                    <p>{t("assignedLine", { count: counts.assigned })}</p>
                    {counts.factors.map((factor) => {
                        const name = factorName(factor.key)
                        const levelCount = factor.levels.length
                        // a nested factor keeps its blocks per level of its parent: the
                        // open blocks are named on those lines
                        const open = factor.openBlockUsed > 0 && !factor.within ? ` ${t("openBlockNote", { used: factor.openBlockUsed, levels: levelCount })}` : ""
                        return (
                            <div key={factor.key} className="space-y-1">
                                <p data-design-factor={factor.key}>
                                    {levelCount <= LIST_LEVELS_UP_TO
                                        ? t("levelCounts", {
                                            factor: name,
                                            counts: factor.levels.map((item) => formatLabelValue(translate, levelName(item.level), String(item.count))).join(" · ")
                                        }) + open
                                        : t("blockCounts", { factor: name, complete: factor.completeBlocks, levels: levelCount }) + open}
                                </p>
                                {/* a nested factor: its counts within each level of its parent (v0.16.3) */}
                                {factor.within && levelCount <= LIST_LEVELS_UP_TO && factor.within.byLevel.map((group) => (
                                    <p key={group.parentLevel} className="pl-3" data-design-factor-within={`${factor.key}@${group.parentLevel}`}>
                                        {t("nestedCounts", {
                                            factor: name,
                                            parent: levelName(group.parentLevel),
                                            counts: group.levels.map((item) => formatLabelValue(translate, levelName(item.level), String(item.count))).join(" · ")
                                        })}
                                        {group.openBlockUsed > 0 ? ` ${t("openBlockNote", { used: group.openBlockUsed, levels: levelCount })}` : ""}
                                    </p>
                                ))}
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
