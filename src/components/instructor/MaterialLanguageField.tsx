"use client"

// The "Material language" setting on the create page (v0.25, owner decision
// 5): only for a task with language-dependent material
// (material/sessionLanguage.ts). The languages the task has material in,
// named in the page's language, and "Each device's own language", the
// behaviour until v0.24. Looks like the choice settings beside it
// (ConfigChoiceField): the page's native Select in a cell of the settings
// grid, two columns wide for the long option name; the blue box while the
// choice is not the task's default (v0.28.0).
import { useLocale, useTranslations } from "next-intl"

import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { localeInfo } from "@/lib/locale/info"
import { languageName } from "@/lib/tasks/material/notices"
import { materialLangTag } from "@/lib/tasks/material/resolve"
import { DEVICE_MATERIAL_LANGUAGE, offeredMaterialLanguagesOf } from "@/lib/tasks/material/sessionLanguage"
import { cn } from "@/lib/utils"

// A language's name for the list, in the page's language: the Portuguese
// material is the Brazilian one (materialLangTag), the Chinese one is written in
// simplified characters (named by script, not by country), and a name Intl writes in
// lower case (French, Spanish, Italian, Portuguese) starts with a capital,
// as a list entry does
function optionName(language: string, displayLocale: string): string {
    const name = languageName(language === "zh" ? "zh-Hans" : materialLangTag(language), displayLocale)
    return name.charAt(0).toLocaleUpperCase(displayLocale) + name.slice(1)
}

// value: a language of the task or DEVICE_MATERIAL_LANGUAGE
export function MaterialLanguageField({ taskName, value, changed = false, changedLabel, onChange }: { taskName: string; value: string; changed?: boolean; changedLabel?: string; onChange: (next: string) => void }) {
    const t = useTranslations("pages.instructor.selected.materialLanguage")
    const locale = useLocale()
    const languages = offeredMaterialLanguagesOf(taskName)
    if (languages.length === 0) return null
    const displayLocale = localeInfo(locale).bcp47
    return (
        <div className="group/setting col-span-2 flex min-w-0 flex-col gap-1 max-[359px]:col-span-1" title={t("hint")} data-config-choice="materialLanguage" data-setting-changed={changed ? "" : undefined}>
            <Label htmlFor="material-language" className="block text-[13.5px] font-medium leading-snug text-foreground/70">
                {t("label")}
                {changed && changedLabel && <span className="sr-only"> ({changedLabel})</span>}
                <span className="sr-only"> — {t("hint")}</span>
            </Label>
            <div>
                <Select
                    id="material-language"
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    className={cn("h-11 truncate rounded-[10px] ps-3 text-[14.5px] shadow-none lg:h-10", changed && "border-primary bg-primary/10")}
                >
                    {languages.map((language) => (
                        <option key={language} value={language}>{optionName(language, displayLocale)}</option>
                    ))}
                    <option value={DEVICE_MATERIAL_LANGUAGE}>{t("device")}</option>
                </Select>
            </div>
            <p aria-hidden="true" data-setting-description="" className="hidden text-[12.5px] leading-snug text-muted-foreground group-focus-within/setting:block">{t("hint")}</p>
        </div>
    )
}
