// Repeated runs on one device (v0.16.1): a task whose test must not be done
// twice by the same person (the font-size task; later the truth effect, DRM
// and transitive inference) sets a marker on the device when its test phase
// begins, for the session, its run and the task. A runner that mounts later
// in the same session run (a reload, the back button, a phone that lost the
// page) finds it and flags its own run as a repeat (summary.repeat). The
// server never lets a repeat replace the device's earlier run: it keeps the
// repeat apart, counts it and exports it as an extra CSV row, and the class
// figures leave it out (serverStore keepRepeatApart). A reset of the
// session starts a new run and so a clean slate; /try has no marker. The
// marker lives in localStorage, or in memory where storage is blocked (then
// a reload is not recognised). No imports beyond the run context type.
//
// v0.16.4, per material: a task whose material must not be met twice (the
// truth effect: the same astronomy statements) keys its marker by the
// material version instead, across sessions, runs and /try. Such a marker
// is set when the material is first shown (the first exposure statement,
// not the instructions or the practice) and is kept for a year; a later run
// on the device, in any session or on /try, is flagged as a repeat. A
// material marker older than a year counts as absent and is removed when it
// is read. Shared devices (pool PCs, a tablet with one browser profile)
// therefore flag every later user as a repeat; the task's teaching notes
// say so.

import type { TaskRunContext } from "./runContext"

const PREFIX = "classperiment.testStarted:"
// markers older than this are removed when a new one is set
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

const memory = new Set<string>()

const MATERIAL_PREFIX = "classperiment.materialSeen:"
// a material marker is kept this long
const MATERIAL_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000

// the marker of a material version, the same in every session and on /try
export function materialMarkerKey(taskName: string, materialVersion: string): string {
    return `${MATERIAL_PREFIX}${taskName}:${materialVersion}`
}

// the marker's key, or null where no marker applies (/try, no session)
export function repeatMarkerKey(taskName: string, context: TaskRunContext | null | undefined): string | null {
    if (!context || context.kind !== "session" || !context.sessionCode) return null
    return `${PREFIX}${taskName}:${context.sessionCode}:${context.runId ?? "-"}${context.testLane ? ":test" : ""}`
}

function storage(): Storage | null {
    try {
        return typeof window !== "undefined" ? window.localStorage : null
    } catch {
        return null
    }
}

export function hasRepeatMarker(key: string | null, now: number = Date.now()): boolean {
    if (!key) return false
    if (memory.has(key)) return true
    try {
        const store = storage()
        const stored = store?.getItem(key)
        if (stored == null) return false
        // a material marker older than a year no longer counts and goes
        if (key.startsWith(MATERIAL_PREFIX)) {
            const setAt = Date.parse(stored)
            if (Number.isFinite(setAt) && now - setAt > MATERIAL_MAX_AGE_MS) {
                store?.removeItem(key)
                return false
            }
        }
        return true
    } catch {
        return false
    }
}

export function setRepeatMarker(key: string | null, now: number = Date.now()): void {
    if (!key) return
    memory.add(key)
    const store = storage()
    if (!store) return
    try {
        // old markers of earlier sessions go (a material marker after a year)
        for (let index = store.length - 1; index >= 0; index--) {
            const name = store.key(index)
            if (!name || name === key) continue
            const maxAge = name.startsWith(PREFIX) ? MAX_AGE_MS : name.startsWith(MATERIAL_PREFIX) ? MATERIAL_MAX_AGE_MS : null
            if (maxAge === null) continue
            const setAt = Date.parse(store.getItem(name) ?? "")
            if (!Number.isFinite(setAt) || now - setAt > maxAge) store.removeItem(name)
        }
        // a material marker keeps the date it was first set, unless that is
        // older than a year
        if (key.startsWith(MATERIAL_PREFIX)) {
            const setAt = Date.parse(store.getItem(key) ?? "")
            if (Number.isFinite(setAt) && now - setAt <= MATERIAL_MAX_AGE_MS) return
        }
        store.setItem(key, new Date(now).toISOString())
    } catch {
        // blocked or full: the memory copy remains
    }
}
