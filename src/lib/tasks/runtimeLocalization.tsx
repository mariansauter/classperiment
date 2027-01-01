"use client"

import React, { useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from "react"
import { useLocale } from "next-intl"

import type { TaskNode } from "./registry"
import { attachRtlText } from "./rtlText"
import { getRuntimeReplacementTable, type RuntimeSection } from "./runtimeCopy"
import { attachRuntimeLocalization, createRuntimeMissRecorder } from "./runtimeCopy/dom"
import {
    hasRuntimeCopy,
    isRuntimeCopyReady,
    loadRuntimeCopy,
    REFERENCE_RUNTIME_COPY_LOCALE,
    runtimeCopyLocaleFor,
    runtimeCopyVersion,
    subscribeRuntimeCopy
} from "./runtimeCopy/index"
import { isRtlLocale } from "../locale/bidi"
import { isBaseLocale } from "../locale/info"

// development: untranslated texts go to window.__cpRuntimeMisses
const LOG_MISSES = process.env.NODE_ENV !== "production"

const noSubscription = () => () => undefined
const noVersion = () => 0
const alwaysReady = () => true

// Development: the miss recorder of a locale with a dictionary, except the
// reference locale (de, complete by the smoke gate). It records only texts the
// German table would translate, i.e. English source texts, not what next-intl
// or a task's own copy table already rendered in the page language.
function missRecorderFor(locale: string, taskName: string, section: RuntimeSection) {
    if (!LOG_MISSES || runtimeCopyLocaleFor(locale) === REFERENCE_RUNTIME_COPY_LOCALE) return undefined
    return createRuntimeMissRecorder(taskName, section, getRuntimeReplacementTable(REFERENCE_RUNTIME_COPY_LOCALE, taskName, section))
}

function LocalizedTaskRuntime({
    taskName,
    section,
    followsLoads: followsLateLoads,
    children
}: {
    taskName: string
    section: RuntimeSection
    // false for the runner only: it keeps the table it mounted with
    followsLoads: boolean
    children: React.ReactNode
}) {
    const locale = useLocale()
    const containerRef = useRef<HTMLDivElement | null>(null)
    // Stable for the locale (the generated manifest and the registry, never
    // a table's emptiness): en and every locale without a dictionary render
    // the children bare, without wrapper or MutationObserver. Memoised: the
    // runner's wrapper re-renders with every progress update of the page.
    const wrapped = useMemo(() => hasRuntimeCopy(locale), [locale])
    // The instructions, the previews and the result views of a further (not en or de)
    // locale take up a dictionary that arrives after they mounted (a page
    // without the gate: the session's instructions screen, the setup
    // preview); the runner never does: it keeps the table it mounted with, so
    // a late table cannot rewrite a running trial.
    const followsLoads = useMemo(() => wrapped && followsLateLoads && !isBaseLocale(locale), [followsLateLoads, locale, wrapped])
    const copyVersion = useSyncExternalStore(
        followsLoads ? subscribeRuntimeCopy : noSubscription,
        followsLoads ? runtimeCopyVersion : noVersion,
        noVersion
    )
    const replacements = useMemo(() => {
        // the count of dictionaries loaded so far: a new count re-reads the table
        void copyVersion
        return getRuntimeReplacementTable(locale, taskName, section)
    }, [locale, section, taskName, copyVersion])

    useLayoutEffect(() => {
        if (!wrapped || !containerRef.current) return

        if (!isRuntimeCopyReady(locale, taskName)) void loadRuntimeCopy(locale, taskName)

        return attachRuntimeLocalization(containerRef.current, replacements, missRecorderFor(locale, taskName, section))
    }, [locale, replacements, section, taskName, wrapped])

    if (!wrapped) {
        return <>{children}</>
    }

    return (
        <div ref={containerRef} className="contents">
            {children}
        </div>
    )
}

// The gate of the task page, the instructions page and the try page (v0.22.0):
// false while the shared table or the task's block of a locale other than en
// and de is still loading, so the instructions and the runner mount only once
// their table is there. Since v0.24.0 it waits for that one task's files, not
// the whole language, and never longer than RUNTIME_COPY_TIMEOUT_MS: a file
// that failed or did not arrive in time opens the gate in English for that
// task (the page shows its loading spinner meanwhile). For en and de the hooks
// are inert: no store listener, a constant snapshot, an effect that returns at
// once, no extra render.
export function useRuntimeCopyReady(taskName?: string | null, locale?: string): boolean {
    const pageLocale = useLocale()
    const code = locale ?? pageLocale
    const task = taskName ?? undefined
    const live = isBaseLocale(code)
    const readSnapshot = useMemo(() => (live ? alwaysReady : () => isRuntimeCopyReady(code, task)), [code, live, task])
    const ready = useSyncExternalStore(live ? noSubscription : subscribeRuntimeCopy, readSnapshot, readSnapshot)
    useEffect(() => {
        if (live || ready) return
        void loadRuntimeCopy(code, task)
    }, [code, live, ready, task])
    return ready
}

// followsLoads: true for every view but the real Runner (see LocalizedTaskRuntime)
function withLocalizedSection<Props extends object>(
    taskName: string,
    section: RuntimeSection,
    Component: React.ComponentType<Props>,
    followsLoads = true
) {
    const WrappedComponent = (props: Props) => {
        // Arabic, Persian, Hebrew: the page is mirrored, a task never is. Left is
        // left in every instruction, example, trial and result (.keep-ltr in
        // globals.css, which also sets the text inside from right to left).
        const rtl = isRtlLocale(useLocale())
        const islandRef = useRef<HTMLDivElement | null>(null)
        // after the runtime copy (the effect of a child runs first)
        useLayoutEffect(() => {
            if (rtl && islandRef.current) return attachRtlText(islandRef.current)
        }, [rtl])
        const view = (
            <LocalizedTaskRuntime taskName={taskName} section={section} followsLoads={followsLoads}>
                <Component {...props} />
            </LocalizedTaskRuntime>
        )
        return rtl ? <div ref={islandRef} className="contents keep-ltr">{view}</div> : view
    }

    WrappedComponent.displayName = `LocalizedTaskRuntime(${taskName}:${section})`

    return WrappedComponent
}

export function localizeTaskNode(task: TaskNode): TaskNode {
    return {
        ...task,
        Instructions: withLocalizedSection(task.taskName, "instructions", task.Instructions),
        Runner: withLocalizedSection(task.taskName, "runner", task.Runner, false),
        SummaryView: withLocalizedSection(task.taskName, "summary", task.SummaryView),
        // previews mirror the runner's stimulus surface, so they share its
        // replacement table (stimulus words translate automatically); unlike
        // the runner a preview follows a dictionary that arrives late, so it
        // never stays English beside translated instructions
        Preview: task.Preview ? withLocalizedSection(task.taskName, "runner", task.Preview) : undefined,
        // the held view and the projector panel (v0.16.4) speak like the summary
        HeldView: task.HeldView ? withLocalizedSection(task.taskName, "summary", task.HeldView) : undefined,
        ProjectorPanel: task.ProjectorPanel ? { ...task.ProjectorPanel, Component: withLocalizedSection(task.taskName, "summary", task.ProjectorPanel.Component) } : undefined
    }
}
