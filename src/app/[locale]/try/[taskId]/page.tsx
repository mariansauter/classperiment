import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTranslations, setRequestLocale } from "next-intl/server"

import TryTaskPage from "../../../_screens/try-task-page"

import { ScreenSuspenseBoundary } from "@/components/ui/screen-suspense-boundary"
import { getTaskMetadata, taskDefinitions } from "@/lib/tasks/taskMetadata"
import { resolveAppLocale } from "@/lib/locale"
import { pageAlternates, taskMetaDescription } from "@/lib/seo"

export function generateStaticParams() {
    return Object.keys(taskDefinitions).map((taskId) => ({ taskId }))
}

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string; taskId: string }>
}): Promise<Metadata> {
    const { locale: requestedLocale, taskId } = await params
    const metadata = getTaskMetadata(taskId)
    if (!metadata) return {}

    const locale = resolveAppLocale(requestedLocale)
    const t = await getTranslations({ locale })

    let displayName = metadata.displayName
    try {
        displayName = t(metadata.displayNameKey as never) || metadata.displayName
    } catch {
        // fall back to the English display name baked into the metadata
    }

    // the page's own description, from the task's library texts in this language
    const text = (key: string): string => {
        try {
            return t.has(key as never) ? t(key as never) : ""
        } catch {
            return ""
        }
    }
    const description = taskMetaDescription({
        displayName,
        short: text(`tasks.meta.${taskId}.description`),
        studentAction: text(`tasks.library.${taskId}.studentAction`),
        principle: text(`tasks.library.${taskId}.principle`)
    })

    return { title: displayName, ...(description ? { description } : {}), alternates: pageAlternates(`/try/${taskId}`, requestedLocale) }
}

export default async function LocalizedTryTaskPage({
    params
}: {
    params: Promise<{ locale: string; taskId: string }>
}) {
    const { locale, taskId } = await params
    setRequestLocale(resolveAppLocale(locale))

    if (!getTaskMetadata(taskId)) {
        notFound()
    }

    return (
        <ScreenSuspenseBoundary>
            <TryTaskPage taskName={taskId} />
        </ScreenSuspenseBoundary>
    )
}
