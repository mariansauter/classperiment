import { redirect } from "next/navigation"

import { getPreferredLocale } from "@/lib/serverLocale"

export default async function ImpressumRedirectPage() {
    const locale = await getPreferredLocale()
    redirect(`/${locale}/impressum`)
}
