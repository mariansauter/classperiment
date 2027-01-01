import { useLocale } from "next-intl"
import { ChevronDown, Languages } from "lucide-react"

import { routing } from "@/lib/i18nRouting"
import { LOCALE_REGISTRY } from "@/lib/locale"

const { en, de } = LOCALE_REGISTRY

// v0.22.0: with three or more routed locales (production since v0.23: the
// eight live ones) the switcher is a menu. Its trigger and this fallback
// share these classes, so the header keeps its size when Suspense resolves.
// The trigger shows the current locale's code on phones and its name from
// sm on; a 44-px target on touch screens.
export const LOCALE_MENU_TRIGGER_CLASS =
    "inline-flex h-10 items-center gap-1.5 rounded-full border border-border/80 bg-card px-3 text-sm font-medium text-muted-foreground shadow-sm [@media(pointer:coarse)]:h-11"
export const LOCALE_MENU_CODE_CLASS = "sm:hidden"
export const LOCALE_MENU_NAME_CLASS = "hidden whitespace-nowrap sm:inline"

export function LocaleSwitcherFallback() {
    return routing.locales.length > 2 ? <LocaleMenuFallback /> : <LocalePillsFallback />
}

// the trigger of the menu, not interactive
function LocaleMenuFallback() {
    const locale = useLocale()
    const { code, nativeName } = LOCALE_REGISTRY[locale as keyof typeof LOCALE_REGISTRY] ?? en

    return (
        <span aria-hidden="true" className={LOCALE_MENU_TRIGGER_CLASS}>
            <Languages className="h-4 w-4 shrink-0" />
            <span className={LOCALE_MENU_CODE_CLASS}>{code}</span>
            <span className={LOCALE_MENU_NAME_CLASS}>{nativeName}</span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
        </span>
    )
}

// Suspense fallback of LocaleSwitcher in a build that routes two locales (en and de), not interactive
function LocalePillsFallback() {
    return (
        <div
            aria-hidden="true"
            className="flex items-center gap-1 rounded-full border border-border/80 bg-card p-1 shadow-sm"
        >
            <span className="inline-flex items-center gap-2 rounded-full px-2 py-2 text-sm font-medium text-muted-foreground sm:px-3">
                <span className={`fi fi-${en.flag} shrink-0 rounded-[2px]`} />
                <span className="hidden sm:inline">{en.nativeName}</span>
            </span>
            <span className="inline-flex items-center gap-2 rounded-full px-2 py-2 text-sm font-medium text-muted-foreground sm:px-3">
                <span className={`fi fi-${de.flag} shrink-0 rounded-[2px]`} />
                <span className="hidden sm:inline">{de.nativeName}</span>
            </span>
        </div>
    )
}
