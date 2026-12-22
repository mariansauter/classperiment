import { redirect } from "next/navigation"

import { buildSearchString, getPreferredLocale } from "@/lib/serverLocale"

// Keeps the query string, like /teach and /tutorials: links in
// announcements carry campaign tags (utm_source) that must survive the
// locale redirect.
export default async function RequestsRedirectPage(props: {
    searchParams?: Promise<Record<string, string | string[] | undefined>>
}) {
    const searchParams = await props.searchParams
    const locale = await getPreferredLocale()
    redirect(`/${locale}/requests${buildSearchString(searchParams)}`)
}
