import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

// v0.26 (LANG-9 follow-up): the dashboard's WebSocket opens /api/ws, which is
// deliberately no route (session-page.tsx, src/pages/api/socket.ts). On an
// upgrade request, next start resolves the path against every route and ends
// the socket when one matches, so a catch-all such as [locale]/[...rest]
// (locale = "api", rest = ["ws"]) closed the socket right after the handshake.
// This test derives the route patterns from the folders under src/app (and the
// files under src/pages) and fails when any of them could match /api/ws.

const WS_PATH = ["api", "ws"]
const ROUTE_FILE = /^(page|route)\.(tsx?|jsx?|mdx?)$/
const METADATA_ROUTE = /^(robots|sitemap|manifest|icon\d*|apple-icon\d*|opengraph-image\d*|twitter-image\d*)\.[a-z]+$/

// [x] one segment, [...x] one or more, [[...x]] none or more, otherwise literal
function patternMatches(pattern: string[], segments: string[]): boolean {
    if (pattern.length === 0) return segments.length === 0
    const [head, ...rest] = pattern
    if (/^\[\[\.\.\..+\]\]$/.test(head)) {
        for (let take = 0; take <= segments.length; take++) if (patternMatches(rest, segments.slice(take))) return true
        return false
    }
    if (/^\[\.\.\..+\]$/.test(head)) {
        for (let take = 1; take <= segments.length; take++) if (patternMatches(rest, segments.slice(take))) return true
        return false
    }
    if (segments.length === 0) return false
    if (/^\[.+\]$/.test(head)) return patternMatches(rest, segments.slice(1))
    return head === segments[0] && patternMatches(rest, segments.slice(1))
}

function appRoutePatterns(dir: string, segments: string[] = []): string[][] {
    const patterns: string[][] = []
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
            // private folders are no routes; route groups and parallel slots add no segment
            if (entry.name.startsWith("_")) continue
            const silent = /^\(.*\)$/.test(entry.name) || entry.name.startsWith("@")
            patterns.push(...appRoutePatterns(path.join(dir, entry.name), silent ? segments : [...segments, entry.name]))
        } else if (ROUTE_FILE.test(entry.name)) {
            patterns.push(segments)
        } else if (METADATA_ROUTE.test(entry.name)) {
            patterns.push([...segments, entry.name])
        }
    }
    return patterns
}

function pagesRoutePatterns(dir: string, segments: string[] = []): string[][] {
    if (!fs.existsSync(dir)) return []
    const patterns: string[][] = []
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
            patterns.push(...pagesRoutePatterns(path.join(dir, entry.name), [...segments, entry.name]))
        } else if (/\.(tsx?|jsx?)$/.test(entry.name) && !/^_(app|document|error)\./.test(entry.name)) {
            const name = entry.name.replace(/\.(tsx?|jsx?)$/, "")
            patterns.push(name === "index" ? segments : [...segments, name])
        }
    }
    return patterns
}

test("ws route guard: the matcher treats dynamic, catch-all and optional catch-all segments as Next does", () => {
    assert.equal(patternMatches(["[locale]", "[...rest]"], WS_PATH), true)
    assert.equal(patternMatches(["[[...slug]]"], WS_PATH), true)
    assert.equal(patternMatches(["[a]", "[b]"], WS_PATH), true)
    assert.equal(patternMatches(["api", "ws"], WS_PATH), true)
    assert.equal(patternMatches(["[locale]"], WS_PATH), false)
    assert.equal(patternMatches(["[locale]", "try"], WS_PATH), false)
    assert.equal(patternMatches(["api", "cron", "[job]"], WS_PATH), false)
    assert.equal(patternMatches(["[locale]", "codebook", "[task]"], WS_PATH), false)
    assert.equal(patternMatches(["api", "socket"], WS_PATH), false)
})

test("ws route guard: no route of the app could match /api/ws, so next start leaves the dashboard's WebSocket open", () => {
    const root = process.cwd()
    const patterns = [
        ...appRoutePatterns(path.join(root, "src", "app")),
        ...pagesRoutePatterns(path.join(root, "src", "pages"))
    ]
    const shown = patterns.map((pattern) => "/" + pattern.join("/"))
    // the walk found the routes it should (a guard against an empty list)
    for (const known of ["/[locale]/try/[taskId]", "/api/cron/[job]", "/api/socket", "/[locale]"]) {
        assert.ok(shown.includes(known), `route ${known} not found by the walk`)
    }
    const offending = patterns.filter((pattern) => patternMatches(pattern, WS_PATH)).map((pattern) => "/" + pattern.join("/"))
    assert.deepEqual(offending, [], `these routes match /api/ws; next start would close the dashboard's WebSocket: ${offending.join(", ")}`)
})
