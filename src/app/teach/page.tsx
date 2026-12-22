import { redirect } from "next/navigation"

import { buildSearchString, getPreferredLocale } from "@/lib/serverLocale"

// Keeps the query string: announcement links to /teach carry campaign tags
// (utm_source) that must survive the locale redirect.
export default async function TeachRedirectPage(props: {
    searchParams?: Promise<Record<string, string | string[] | undefined>>
}) {
    const searchParams = await props.searchParams
    const locale = await getPreferredLocale()
    redirect(`/${locale}/teach${buildSearchString(searchParams)}`)
}
