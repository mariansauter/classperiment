import { defineRouting } from "next-intl/routing"

import { ENABLED_LOCALES, type AppLocale } from "./locale"

// The routed locales come from the registry (src/lib/locale): the live ones
// (en, de, fr, es, pt-BR, it, pl, tr, ja, hu) in every build, a preview or pseudo locale only
// in a build that lists it in the preview variable (enabled.ts). Production
// routes exactly the live locales.
export const routing = defineRouting({
    locales: ENABLED_LOCALES as AppLocale[],
    defaultLocale: "en",
    localePrefix: "always",
    localeCookie: {
        name: "cognimize_locale",
        path: "/",
        sameSite: "lax",
        partitioned: false
    }
})

// every registered locale (the routed ones are routing.locales)
export type { AppLocale } from "./locale"
