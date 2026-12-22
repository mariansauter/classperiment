export type SessionControlAction =
    | "start"
    | "end"
    | "lock"
    | "unlock"
    | "reset"
    | "reveal"
    | "purge"
    | "clone"

// Unambiguous alphabet (no 0/O/1/I/L) so projected codes cannot be misread;
// previously issued codes containing those characters stay joinable — the
// student input is deliberately NOT remapped.
const SESSION_CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"
const SESSION_CODE_LENGTH = 6

// Web Crypto instead of Math.random, so issued codes cannot be predicted from
// earlier ones. Bytes at or above the largest multiple of the alphabet size
// are redrawn, which keeps every character equally likely.
const UNBIASED_BYTE_LIMIT = 256 - (256 % SESSION_CODE_ALPHABET.length)

function generateRandomCode(length: number) {
    let code = ""
    while (code.length < length) {
        for (const byte of globalThis.crypto.getRandomValues(new Uint8Array(length * 2))) {
            if (byte < UNBIASED_BYTE_LIMIT && code.length < length) {
                code += SESSION_CODE_ALPHABET[byte % SESSION_CODE_ALPHABET.length]
            }
        }
    }
    return code
}

export function generateRandomSessionCode() {
    return generateRandomCode(SESSION_CODE_LENGTH)
}

// Identifies one run of a session (see SessionMeta.runId): assigned at
// creation and replaced on every reset. Random rather than a counter, so a
// session re-created under the same code can never collide with the value a
// stale phone still holds. Not a secret: every student device receives it.
const RUN_ID_LENGTH = 16

export function generateRunId() {
    return generateRandomCode(RUN_ID_LENGTH)
}

export function generateUniqueSessionCode(
    hasCode: (code: string) => boolean,
    attempts = 100,
    generateCode: () => string = generateRandomSessionCode
) {
    for (let attempt = 0; attempt < attempts; attempt++) {
        const nextCode = generateCode()
        if (!hasCode(nextCode)) {
            return nextCode
        }
    }

    throw new Error("Unable to generate a unique session code.")
}

export function getJoinBlockReason(session: { allowJoin: boolean; status: string }) {
    if (!session.allowJoin) return "session_locked"
    if (session.status === "ended") return "session_ended"
    return null
}
