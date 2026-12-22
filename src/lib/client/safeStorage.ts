// Browser storage that never throws. A browser that blocks site data (all
// cookies blocked in Chrome, Firefox or Safari, some managed university
// browsers) throws on the mere access of window.localStorage, and a full
// storage throws on setItem. Every student screen and the create page read
// and write through these helpers: a read answers null, a write answers
// false, and the page goes on with what it holds in memory.

type StorageKind = "localStorage" | "sessionStorage"

function resolveStorage(kind: StorageKind): Storage | null {
    try {
        // globalThis outside the browser (tests install their own storage there)
        const scope = (typeof window !== "undefined" ? window : globalThis) as unknown as Partial<Record<StorageKind, Storage>>
        return scope[kind] ?? null
    } catch {
        return null
    }
}

export interface SafeStorage {
    getItem: (key: string) => string | null
    // true when the value was written
    setItem: (key: string, value: string) => boolean
    removeItem: (key: string) => void
    // the stored keys that start with this prefix; empty where storage is blocked
    keysWithPrefix: (prefix: string) => string[]
}

function createSafeStorage(kind: StorageKind): SafeStorage {
    return {
        getItem: (key) => {
            try {
                return resolveStorage(kind)?.getItem(key) ?? null
            } catch {
                return null
            }
        },
        setItem: (key, value) => {
            try {
                const storage = resolveStorage(kind)
                if (!storage) return false
                storage.setItem(key, value)
                return true
            } catch {
                return false
            }
        },
        removeItem: (key) => {
            try {
                resolveStorage(kind)?.removeItem(key)
            } catch {
                // blocked: nothing was stored
            }
        },
        keysWithPrefix: (prefix) => {
            try {
                const storage = resolveStorage(kind)
                if (!storage) return []
                const keys: string[] = []
                for (let index = 0; index < storage.length; index += 1) {
                    const key = storage.key(index)
                    if (key !== null && key.startsWith(prefix)) keys.push(key)
                }
                return keys
            } catch {
                return []
            }
        }
    }
}

export const safeLocalStorage = createSafeStorage("localStorage")
export const safeSessionStorage = createSafeStorage("sessionStorage")

const PROBE_KEY = "cogclass_storage_probe"

// Whether this browser keeps what the site stores: a write and a removal of
// a probe value. False where storage is blocked or full; the page then works
// from memory, and a reload loses what it held.
export function canUseLocalStorage(): boolean {
    try {
        const storage = resolveStorage("localStorage")
        if (!storage) return false
        storage.setItem(PROBE_KEY, "1")
        storage.removeItem(PROBE_KEY)
        return true
    } catch {
        return false
    }
}
