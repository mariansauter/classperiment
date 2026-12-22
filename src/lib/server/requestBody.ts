import type { NextRequest } from "next/server"

// Reads a request body with a hard byte cap BEFORE parsing, so an oversized
// payload is cancelled mid-stream instead of being buffered and JSON-parsed
// in full (the public endpoints are unauthenticated). Returns null when the
// cap is exceeded, "" for an empty body.
export async function readBodyBounded(req: NextRequest, maxBytes: number): Promise<string | null> {
    const declared = Number(req.headers.get("content-length"))
    if (Number.isFinite(declared) && declared > maxBytes) return null
    if (!req.body) return ""
    const reader = req.body.getReader()
    const chunks: Uint8Array[] = []
    let totalBytes = 0
    for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        totalBytes += value.byteLength
        if (totalBytes > maxBytes) {
            await reader.cancel().catch(() => {})
            return null
        }
        chunks.push(value)
    }
    return Buffer.concat(chunks).toString("utf8")
}
