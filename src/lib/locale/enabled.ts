import { LOCALE_REGISTRY, type AppLocale } from "./registry"

// Which locales this build routes: the live ones plus the preview and pseudo
// locales named in the build-time variable (comma-separated, case-insensitive,
// unknown codes ignored), in registry order. This file is the only place that
// reads the environment, and only this one NEXT_PUBLIC_ name: Next inlines it
// at build time into the server and the client bundle alike, so both see the
// same list (a name without the prefix would reach the server only and give
// the switcher a different list than the router). Production never sets it
// and routes the live locales: en, de, fr, es, pt-BR, it, pl, tr, ja and hu (v1.3.0).

const REGISTRY_CODES = Object.keys(LOCALE_REGISTRY) as AppLocale[]

export function enabledLocales(raw: string | undefined = process.env.NEXT_PUBLIC_PREVIEW_LOCALES): AppLocale[] {
    const requested = new Set(
        (typeof raw === "string" ? raw : "")
            .split(",")
            .map((code) => code.trim().toLowerCase())
            .filter((code) => code.length > 0)
    )
    return REGISTRY_CODES.filter((code) => {
        const status: string = LOCALE_REGISTRY[code].status
        return status === "live" || requested.has(code.toLowerCase())
    })
}

// evaluated once at module load (inlined at build)
export const ENABLED_LOCALES: readonly AppLocale[] = enabledLocales()

export function isEnabledLocale(code: unknown): code is AppLocale {
    return typeof code === "string" && (ENABLED_LOCALES as readonly string[]).includes(code)
}
