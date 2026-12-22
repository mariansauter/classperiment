// The publications this browser can manage: the dashboard stores one record
// per published session under cogclass_publication_<CODE>, with the manage
// token that republishes or retracts the entry (privacy policy: "a
// publication management token"). v0.24.0 (LEC-3): the rankings page lists
// them, so an entry can be retracted after the live session is gone.

const PUBLICATION_STORAGE_PREFIX = "cogclass_publication_"

export function publicationStorageKey(sessionCode: string): string {
    return `${PUBLICATION_STORAGE_PREFIX}${sessionCode}`
}

export interface StoredPublication {
    sessionCode: string
    publicationId: string
    manageToken: string
    country: string
    institution: string
    sessionLabel?: string
    // written since v0.24.0; older records lack them
    taskName?: string
    publishedAtIso?: string
}

type ReadableStorage = {
    readonly length: number
    key(index: number): string | null
    getItem(key: string): string | null
}

function readRecord(sessionCode: string, raw: string | null): StoredPublication | null {
    if (!raw) return null
    try {
        const record = JSON.parse(raw) as Record<string, unknown>
        if (typeof record !== "object" || record === null) return null
        if (typeof record.publicationId !== "string" || typeof record.manageToken !== "string" || record.manageToken.length === 0) return null
        return {
            sessionCode,
            publicationId: record.publicationId,
            manageToken: record.manageToken,
            country: typeof record.country === "string" ? record.country : "",
            institution: typeof record.institution === "string" ? record.institution : "",
            ...(typeof record.sessionLabel === "string" && record.sessionLabel ? { sessionLabel: record.sessionLabel } : {}),
            ...(typeof record.taskName === "string" && record.taskName ? { taskName: record.taskName } : {}),
            ...(typeof record.publishedAtIso === "string" && record.publishedAtIso ? { publishedAtIso: record.publishedAtIso } : {})
        }
    } catch {
        return null
    }
}

// Every valid record, newest first (records without a date last, by code);
// blocked or broken storage gives an empty list
export function readStoredPublications(storage: ReadableStorage): StoredPublication[] {
    const records: StoredPublication[] = []
    try {
        for (let index = 0; index < storage.length; index++) {
            const key = storage.key(index)
            if (!key || !key.startsWith(PUBLICATION_STORAGE_PREFIX)) continue
            const record = readRecord(key.slice(PUBLICATION_STORAGE_PREFIX.length), storage.getItem(key))
            if (record) records.push(record)
        }
    } catch {
        return []
    }
    return records.sort((a, b) => {
        if (a.publishedAtIso && b.publishedAtIso) return b.publishedAtIso.localeCompare(a.publishedAtIso)
        if (a.publishedAtIso) return -1
        if (b.publishedAtIso) return 1
        return a.sessionCode.localeCompare(b.sessionCode)
    })
}
