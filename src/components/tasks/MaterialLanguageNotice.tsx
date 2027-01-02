"use client"

// The platform's "Task language" notice and "Material in ..." badge (v0.22.0,
// Batch 7, module B2), from the material registry
// (src/lib/tasks/material/notices.ts). The notice replaces the paragraphs
// eight runners wrote themselves: on en and de pages it renders the same <p>
// with the same English text as v0.21 (on /de the runtime copy still turns it
// into the German sentence after mount). The badge appears only for a UI
// locale other than en and de (since v0.23 also in production: fr, es, it,
// pt-BR, since v1.1.0 pl, ja, since v1.2.0 tr, since v1.3.0 hu), never on an en or de page. v0.25 (decision 5): inside a session
// that fixes the material language (SessionMaterialLanguageProvider) both
// name that language where it is not the page's own; the create page hands
// the badge the language chosen in its setting.

import { useContext } from "react"
import { useLocale, useTranslations } from "next-intl"

import {
    languageName,
    languageNameLocale,
    MATERIAL_LANGUAGE_MESSAGES_EN,
    materialBadgeFor,
    materialNoticeFor
} from "@/lib/tasks/material/notices"
import { SessionMaterialLanguageContext } from "@/components/tasks/SessionMaterialLanguage"

type Translate = ReturnType<typeof useTranslations>

// the hand-edited message with the language's name, in the message's own language
function messageWithLanguage(t: Translate, key: "notice" | "badge", locale: string, materialLanguage: string): string {
    const raw = typeof t.raw === "function" ? t.raw(key) : undefined
    const language = languageName(materialLanguage, languageNameLocale(locale, raw, MATERIAL_LANGUAGE_MESSAGES_EN[key]))
    return t(key, { language })
}

export function MaterialLanguageNotice({ task, className }: { task: string; className?: string }) {
    const locale = useLocale()
    const t = useTranslations("common.materialLanguage")
    const notice = materialNoticeFor(task, locale, useContext(SessionMaterialLanguageContext))
    if (!notice) return null
    const text = notice.kind === "text" ? notice.text : messageWithLanguage(t, "notice", locale, notice.materialLanguage)
    return <p className={className}>{text}</p>
}

// sessionLanguage: the language the create page's setting names (absent: the
// session's language from the provider, if any)
export function MaterialLanguageBadge({ task, className, sessionLanguage }: { task: string; className?: string; sessionLanguage?: string }) {
    const locale = useLocale()
    const t = useTranslations("common.materialLanguage")
    const fromSession = useContext(SessionMaterialLanguageContext)
    const materialLanguage = materialBadgeFor(task, locale, sessionLanguage ?? fromSession)
    if (!materialLanguage) return null
    return (
        <span className={className ?? "inline-flex w-fit items-center rounded-full border border-border bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground"} data-material-language={materialLanguage}>
            {messageWithLanguage(t, "badge", locale, materialLanguage)}
        </span>
    )
}
