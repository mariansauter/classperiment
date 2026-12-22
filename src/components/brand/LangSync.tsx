"use client"

// The root layout cannot know the locale (it sits above the [locale] segment),
// so the SSR <html lang> defaults to "en". This corrects the live DOM for
// screen readers and translation tools once the locale segment mounts.
import { useEffect } from "react"
import { useLocale } from "next-intl"

export function LangSync() {
    const locale = useLocale()

    useEffect(() => {
        document.documentElement.lang = locale
    }, [locale])

    return null
}
