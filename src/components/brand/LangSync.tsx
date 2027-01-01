"use client"

// The root layout cannot know the locale (it sits above the [locale] segment),
// so the SSR <html lang> defaults to "en". This corrects the live DOM for
// screen readers and translation tools once the locale segment mounts.
import { useEffect } from "react"
import { useLocale } from "next-intl"

import { dataScriptFor } from "@/fonts/scripts"
import { dirAttribute, localeInfo } from "@/lib/locale"

export function LangSync() {
    const locale = useLocale()

    useEffect(() => {
        document.documentElement.lang = locale
        // the script attribute follows the language too (a client-side switch from or to Greek)
        const script = dataScriptFor(localeInfo(locale).script)
        if (script) document.documentElement.setAttribute("data-script", script)
        else document.documentElement.removeAttribute("data-script")
        // and so does the direction (to or from Arabic, Persian or Hebrew)
        const dir = dirAttribute(locale)
        if (dir) document.documentElement.setAttribute("dir", dir)
        else document.documentElement.removeAttribute("dir")
    }, [locale])

    return null
}
