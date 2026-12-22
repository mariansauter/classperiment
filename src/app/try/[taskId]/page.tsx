import { redirect } from "next/navigation"

import { getPreferredLocale } from "@/lib/serverLocale"
import { PREVIEW_SESSION_PARAM, PREVIEW_SESSION_PARAM_MAX } from "@/lib/tryPreview"

export default async function TryTaskRedirectPage(props: {
    params: Promise<{ taskId: string }>
    searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
    const { taskId } = await props.params
    const locale = await getPreferredLocale()
    // v0.20.9: the participant preview of a session keeps its code; a
    // malformed one too, so the try page can say that no session has it
    const rawCode = (await props.searchParams)[PREVIEW_SESSION_PARAM]
    const code = (Array.isArray(rawCode) ? rawCode[0] : rawCode)?.trim().slice(0, PREVIEW_SESSION_PARAM_MAX) ?? ""
    redirect(code ? `/${locale}/try/${taskId}?${PREVIEW_SESSION_PARAM}=${encodeURIComponent(code)}` : `/${locale}/try/${taskId}`)
}
