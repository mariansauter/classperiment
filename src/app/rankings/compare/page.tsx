import { redirect } from "next/navigation"

import { buildSearchString, getPreferredLocale } from "@/lib/serverLocale"

export default async function RankingsCompareRedirectPage(props: {
    searchParams?: Promise<Record<string, string | string[] | undefined>>
}) {
    const searchParams = await props.searchParams
    const locale = await getPreferredLocale()
    redirect(`/${locale}/rankings/compare${buildSearchString(searchParams)}`)
}
