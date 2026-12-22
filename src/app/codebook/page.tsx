import { redirect } from "next/navigation"

import { getPreferredLocale } from "@/lib/serverLocale"

// /codebook without a locale: the codebook in the visitor's language
export default async function CodebookRedirectPage() {
    const locale = await getPreferredLocale()
    redirect(`/${locale}/codebook`)
}
