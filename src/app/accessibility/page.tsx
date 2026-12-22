import { redirect } from "next/navigation"

import { getPreferredLocale } from "@/lib/serverLocale"

export default async function AccessibilityRedirectPage() {
    const locale = await getPreferredLocale()
    redirect(`/${locale}/accessibility`)
}
