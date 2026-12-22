import { redirect } from "next/navigation"

import { buildSearchString, getPreferredLocale } from "@/lib/serverLocale"

export default async function InstructorSessionRedirectPage(props: {
    params: Promise<{ code: string }>
    searchParams?: Promise<Record<string, string | string[] | undefined>>
}) {
    const params = await props.params
    const searchParams = await props.searchParams
    const locale = await getPreferredLocale()
    redirect(`/${locale}/instructor/session/${params.code}${buildSearchString(searchParams)}`)
}
