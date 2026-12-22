import { redirect } from "next/navigation"

import { getPreferredLocale } from "@/lib/serverLocale"

export default async function TryRedirectPage() {
    const locale = await getPreferredLocale()
    redirect(`/${locale}/try`)
}
