import { redirect } from "next/navigation"

import { getPreferredLocale } from "@/lib/serverLocale"

export default async function PrivacyRedirectPage() {
    const locale = await getPreferredLocale()
    redirect(`/${locale}/privacy`)
}
