import { redirect } from "next/navigation"

import { getPreferredLocale } from "@/lib/serverLocale"

// /codebook/<task> without a locale: the task's codebook in the visitor's language
export default async function CodebookTaskRedirectPage(props: { params: Promise<{ task: string }> }) {
    const { task } = await props.params
    const locale = await getPreferredLocale()
    redirect(`/${locale}/codebook/${encodeURIComponent(task)}`)
}
