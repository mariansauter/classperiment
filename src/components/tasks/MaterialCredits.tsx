"use client"

// The credits of a task's third-party stimulus material (v0.16.6, the AMP's
// OASIS photos) as a short disclosure: the source with its links, the
// usage statement and the list of the files. Shown in the library entry, on
// the instructions page and on the result page; NOTICE carries the same
// credit. Renders nothing for a task without such material.

import { useTranslations } from "next-intl"

import { InfoDisclosure } from "@/components/ui/experience"
import { getTaskMaterialCredits } from "@/lib/tasks/materialCredits"
import { cn } from "@/lib/utils"

export function MaterialCredits({ taskName, className }: { taskName: string; className?: string }) {
    const t = useTranslations("common.materialCredits")
    const credits = getTaskMaterialCredits(taskName)
    if (!credits) return null
    return (
        <InfoDisclosure title={t("title")} className={cn("text-left rtl:text-right", className)}>
            <div className="space-y-2" data-material-credits={taskName}>
                <p>{t("oasisIntro")}</p>
                <p className="text-xs text-muted-foreground">{credits.citation}</p>
                <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                    <a className="font-medium text-primary underline underline-offset-2" href={credits.doi} target="_blank" rel="noreferrer">{t("article")}</a>
                    <a className="font-medium text-primary underline underline-offset-2" href={credits.download} target="_blank" rel="noreferrer">{t("download", { date: credits.retrieved })}</a>
                </p>
                <p className="text-xs font-medium text-foreground">{t("listTitle", { count: credits.entries.length })}</p>
                <ul className="grid grid-cols-1 gap-x-4 text-xs text-muted-foreground sm:grid-cols-2" lang="en">
                    {credits.entries.map((entry) => (
                        <li key={entry.id} className="tabular-nums">{entry.id} · {entry.theme} · {entry.source}</li>
                    ))}
                </ul>
                <p className="text-xs">{t("ownMaterial")}</p>
            </div>
        </InfoDisclosure>
    )
}
