"use client"

// The dashboard's method line on the material language (v0.25, owner
// decision 5; materialLanguageLine in material/sessionLanguage.ts): for a
// task with language-dependent material, the language the session fixed,
// or "each device's own language" with every material language that
// occurred and its number of runs. In addition to the mixed-language notes
// some tasks' methods blocks already carry. Result rows split by language
// are not part of this line.
import { useLocale, useTranslations } from "next-intl"

import { localeInfo } from "@/lib/locale/info"
import { languageName } from "@/lib/tasks/material/notices"
import { materialLanguageLine, type MaterialLanguageCount } from "@/lib/tasks/material/sessionLanguage"

export function MaterialLanguageLine({ taskName, sessionLanguage, counts }: { taskName: string; sessionLanguage: string | undefined; counts: MaterialLanguageCount[] | null | undefined }) {
    const t = useTranslations("pages.instructorSession")
    const locale = useLocale()
    const line = materialLanguageLine(taskName, sessionLanguage, counts)
    if (!line) return null
    const displayLocale = localeInfo(locale).bcp47
    const name = (language: string) => languageName(language, displayLocale)
    const runs = line.runs.map((count) => `${name(count.language)} (${count.runs})`).join(", ")
    return (
        <p className="text-xs text-muted-foreground" data-material-language-line={line.kind}>
            {line.kind === "fixed" ? t("materialLanguageFixedNote", { language: name(line.language) }) : t("materialLanguageDeviceNote")}
            {runs && <>{" "}{t("materialLanguageRunsNote", { list: runs })}</>}
        </p>
    )
}
