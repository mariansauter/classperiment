"use client"

// v0.21.0 (owner's decision, platform round): the task's preview card in
// the create page's setup pane. It draws the task's own Preview (the
// "Example" of the instructions page) with the form's effective settings
// and draws it again whenever a setting changes (Sperling's 3 x 3 field,
// the wide cancellation field, the line-bisection marker); every other
// preview ignores the settings. The task registry (every runner) is loaded
// only here, on demand and once (moduleRegistry), so the create page's own
// bundle stays as it was; a task without a preview shows no card. The
// library's hover preview is a different card and keeps the defaults.
// Review fix: the card reserves the preview's box from the synchronous map
// (previewSizes.ts) from the first render, so it stands at its size before
// the registry has loaded and between two tasks; the settings never move
// when the card appears or the task changes.

import { useEffect, useState, useSyncExternalStore, type ComponentType } from "react"
import { useTranslations } from "next-intl"

import { setupPreviewBox } from "@/lib/tasks/previewSizes"

type RegistryModule = typeof import("@/lib/tasks/registry")

// the window's width (0 on the server): a phone-wide card reserves the
// preview's taller box (setupPreviewBox)
function subscribeWidth(onChange: () => void) {
    window.addEventListener("resize", onChange)
    return () => window.removeEventListener("resize", onChange)
}
function useWindowWidth(): number {
    return useSyncExternalStore(subscribeWidth, () => window.innerWidth, () => 0)
}

// the registry once it has loaded: a later task (or a remounted pane)
// draws its preview in the first render, without a frame of waiting
let moduleRegistry: RegistryModule | null = null
let registryLoad: Promise<RegistryModule> | null = null

function loadRegistry(): Promise<RegistryModule> {
    if (!registryLoad) {
        const load = import("@/lib/tasks/registry").then((registry) => {
            moduleRegistry = registry
            return registry
        })
        registryLoad = load
        // a failed load may be tried again by the next pane
        load.catch(() => {
            if (registryLoad === load) registryLoad = null
        })
    }
    return registryLoad
}

export function SetupPreviewCard({ taskName, config, className }: { taskName: string; config: Record<string, number>; className?: string }) {
    const t = useTranslations("pages.instructor.selected.preview")
    const [registry, setRegistry] = useState<RegistryModule | null>(moduleRegistry)
    const [failed, setFailed] = useState(false)

    useEffect(() => {
        if (registry) return
        let live = true
        loadRegistry()
            .then((loaded) => {
                if (live) setRegistry(loaded)
            })
            .catch(() => {
                if (live) setFailed(true)
            })
        return () => {
            live = false
        }
    }, [registry])

    const reserved = setupPreviewBox(taskName, useWindowWidth())
    const task = registry ? registry.getTask(taskName) : null
    const Preview = task?.Preview as ComponentType<{ config?: Record<string, number> }> | undefined
    // a task without a preview (known once the registry is there, before
    // that from the map) and a failed load show no card
    if (failed || (registry ? !Preview : !reserved)) return null
    const size = reserved ?? task?.previewSize ?? null

    return (
        <section aria-label={t("title")} className={className} data-setup-preview={taskName}>
            <div className="rounded-[14px] border border-border/70 bg-muted/40 px-3.5 py-3">
                <div className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">{t("title")}</div>
                <div
                    className="mx-auto mt-2 flex max-w-full items-center justify-center"
                    style={size ? { minHeight: size.height, width: size.width } : undefined}
                    data-setup-preview-box={size ? `${size.width}x${size.height}` : ""}
                    data-setup-preview-loading={Preview ? undefined : ""}
                    aria-busy={Preview ? undefined : true}
                >
                    {Preview && <Preview config={config} />}
                </div>
                <p className="mx-auto mt-2 max-w-[22rem] text-center text-[13px] leading-snug text-muted-foreground">{t("hint")}</p>
            </div>
        </section>
    )
}
