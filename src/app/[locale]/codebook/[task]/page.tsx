import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTranslations, setRequestLocale } from "next-intl/server"

import CodebookTaskPage from "../../../_screens/codebook-task-page"
import { codebookTaskTitle } from "../../../_screens/codebook-page"
import { codebookTaskNames, taskCodebook } from "@/lib/codebook/codebookData"
import { resolveAppLocale } from "@/lib/locale"
import { pageAlternates } from "@/lib/seo"

export function generateStaticParams() {
    return codebookTaskNames().map((task) => ({ task }))
}

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string; task: string }>
}): Promise<Metadata> {
    const { locale: segment, task } = await params
    if (!taskCodebook(task)) return {}
    const locale = resolveAppLocale(segment)
    const t = await getTranslations({ locale })
    const name = codebookTaskTitle(t, task)

    return {
        title: t("pages.codebook.task.metaTitle", { task: name }),
        description: t("pages.codebook.task.metaDescription", { task: name }),
        alternates: pageAlternates(`/codebook/${task}`, segment)
    }
}

// The codebook of one task's class CSV (v0.25.0); 404 for a name that is
// not a task
export default async function LocalizedCodebookTaskPage({
    params
}: {
    params: Promise<{ locale: string; task: string }>
}) {
    const { locale: segment, task } = await params
    const locale = resolveAppLocale(segment)
    setRequestLocale(locale)

    const codebook = taskCodebook(task)
    if (!codebook) notFound()

    return <CodebookTaskPage locale={locale} codebook={codebook} />
}
