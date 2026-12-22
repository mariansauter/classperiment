// The screen wake lock of a task phase without touches (v0.16.7, DRM's word
// lists and test): a phone left at its default auto-lock would otherwise
// lock itself during the 46 s of lists and transition, and a hidden page
// ends the run. Asked for where the browser allows it (never an error when
// it does not), asked for again when the page comes back (the browser drops
// the lock of a hidden page), released at the end. "wanted" makes a lock
// that resolves after the end go at once. The browser part is passed in, so
// the unit tests can use a fake navigator.

export interface ScreenWakeLockSentinelLike {
    readonly released: boolean
    release(): Promise<void>
}

export interface ScreenWakeLockApiLike {
    request(type: "screen"): Promise<ScreenWakeLockSentinelLike>
}

export interface ScreenWakeLockController {
    // the phase begins: the screen should stay on
    request(): void
    // the page is visible again: ask again while the lock is still wanted
    renew(): void
    // the phase ends (finished, interrupted, the runner goes)
    release(): void
    readonly wanted: boolean
}

export function createScreenWakeLock(getApi: () => ScreenWakeLockApiLike | null | undefined): ScreenWakeLockController {
    let wanted = false
    let lock: ScreenWakeLockSentinelLike | null = null
    const holding = () => lock !== null && !lock.released
    const ask = () => {
        if (holding()) return
        try {
            const api = getApi()
            if (!api) return
            api.request("screen").then((next) => {
                // a lock after the end, or a second one from an earlier request, goes at once
                if (wanted && !holding()) lock = next
                else next.release().catch(() => undefined)
            }).catch(() => undefined)
        } catch {
            // not allowed here (a frame, a policy, a hidden page): the run goes on without it
        }
    }
    return {
        request() {
            wanted = true
            ask()
        },
        renew() {
            if (wanted) ask()
        },
        release() {
            wanted = false
            const held = lock
            lock = null
            if (held && !held.released) held.release().catch(() => undefined)
        },
        get wanted() {
            return wanted
        }
    }
}

// the browser's wake lock, where there is one
export function browserScreenWakeLock(): ScreenWakeLockApiLike | null {
    return typeof navigator !== "undefined" && "wakeLock" in navigator ? (navigator.wakeLock as unknown as ScreenWakeLockApiLike) : null
}
