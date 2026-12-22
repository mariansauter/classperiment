"use client"

// The session's material language for the task components (v0.25, owner
// decision 5; src/lib/tasks/material/sessionLanguage.ts). The student pages
// of a session (waiting room and runner, instructions, result) and the
// participant preview of a session wrap the task's components in the
// provider; /try without a session has none, so its material follows the
// page as before. A runner asks useMaterialLocale for the locale its
// material selector takes; its interface copy keeps the page's locale.

import { createContext, useContext, type ReactNode } from "react"
import { useLocale } from "next-intl"

import { materialLocaleFor, readSessionMaterialLanguage } from "@/lib/tasks/material/sessionLanguage"

// the stored value as the page hands it; readers check it against the task
export const SessionMaterialLanguageContext = createContext<string | undefined>(undefined)

// language: the session's stored material language (undefined: each device's own language)
export function SessionMaterialLanguageProvider({ language, children }: { language: string | undefined; children: ReactNode }) {
    return <SessionMaterialLanguageContext.Provider value={language}>{children}</SessionMaterialLanguageContext.Provider>
}

// the session's material language for this task, checked against its
// languages; undefined outside a session or in each device's own language
export function useSessionMaterialLanguage(taskName: string): string | undefined {
    return readSessionMaterialLanguage(taskName, useContext(SessionMaterialLanguageContext))
}

// the locale the task's material selector takes: the session's material
// language, else the page's locale
export function useMaterialLocale(taskName: string): string {
    const locale = useLocale()
    return materialLocaleFor(taskName, locale, useContext(SessionMaterialLanguageContext))
}
