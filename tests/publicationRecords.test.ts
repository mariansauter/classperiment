import assert from "node:assert/strict"
import test from "node:test"

import { publicationStorageKey, readStoredPublications } from "../src/lib/client/publicationRecords"

// v0.24.0 (LEC-3): the rankings page lists the publications this browser
// holds manage tokens for, so a lecturer can retract one after the session
// is gone. The records are the ones the dashboard writes on publish.

function memoryStorage(entries: Record<string, string>) {
    const keys = Object.keys(entries)
    return {
        get length() {
            return keys.length
        },
        key: (index: number) => keys[index] ?? null,
        getItem: (key: string) => (Object.prototype.hasOwnProperty.call(entries, key) ? entries[key] : null)
    }
}

const TOKEN_A = "11111111-2222-4333-8444-555555555555"
const TOKEN_B = "66666666-7777-4888-9999-aaaaaaaaaaaa"

test("the key is the one the dashboard writes", () => {
    assert.equal(publicationStorageKey("ABC234"), "cogclass_publication_ABC234")
})

test("valid records are listed with their session code, newest first; other keys and broken records are skipped", () => {
    const storage = memoryStorage({
        cogclass_publication_OLD234: JSON.stringify({ publicationId: "p-old", manageToken: TOKEN_A, country: "DE", institution: "Ulm University" }),
        cogclass_publication_NEW567: JSON.stringify({ publicationId: "p-new", manageToken: TOKEN_B, country: "AT", institution: "Uni Wien", sessionLabel: "Week 3", taskName: "stroop_short", publishedAtIso: "2026-11-10T10:00:00.000Z" }),
        cogclass_publication_BAD234: "{not json",
        cogclass_publication_NOTOKEN: JSON.stringify({ publicationId: "p-x", country: "DE", institution: "X" }),
        cogclass_instructor_token_OLD234: "secret",
        unrelated: "1"
    })
    const records = readStoredPublications(storage)
    assert.deepEqual(records.map((record) => record.sessionCode), ["NEW567", "OLD234"])
    assert.equal(records[0].taskName, "stroop_short")
    assert.equal(records[0].sessionLabel, "Week 3")
    assert.equal(records[1].taskName, undefined)
    assert.equal(records[1].manageToken, TOKEN_A)
})

test("a storage that throws (blocked site data) gives an empty list", () => {
    const storage = {
        get length(): number {
            throw new Error("blocked")
        },
        key: () => null,
        getItem: () => null
    }
    assert.deepEqual(readStoredPublications(storage), [])
})
