import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

// v0.26 (SEC-6): every route gated on ADMIN_TOKEN checks the header with the
// one shared constant-time comparison (src/lib/server/bearerAuth.ts), and no
// route keeps a copy of its own.

const ROOT = process.cwd()

function walk(dir: string, out: string[] = []): string[] {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) walk(full, out)
        else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full)
    }
    return out
}

function rel(file: string): string {
    return path.relative(ROOT, file).split(path.sep).join("/")
}

const SOURCES = walk(path.join(ROOT, "src")).map((file) => ({ file: rel(file), text: fs.readFileSync(file, "utf8") }))

test("admin auth: every route that reads ADMIN_TOKEN checks it with bearerMatches", () => {
    const adminRoutes = SOURCES.filter(({ file, text }) => file.startsWith("src/app/api/") && /process\.env\.ADMIN_TOKEN/.test(text))
    const files = adminRoutes.map(({ file }) => file).sort()
    // the operator routes known today; a new one joins the check by itself
    for (const expected of ["src/app/api/admin/feedback/route.ts", "src/app/api/admin/usage/route.ts", "src/app/api/rankings/route.ts"]) {
        assert.ok(files.includes(expected), `${expected} reads ADMIN_TOKEN`)
    }
    for (const { file, text } of adminRoutes) {
        assert.ok(/import \{ bearerMatches \} from "@\/lib\/server\/bearerAuth"/.test(text), `${file} imports bearerMatches`)
        assert.ok(/bearerMatches\(req\.headers\.get\("authorization"\), process\.env\.ADMIN_TOKEN\)/.test(text), `${file} checks ADMIN_TOKEN with bearerMatches`)
    }
})

test("admin auth: timingSafeEqual lives only in the shared bearer check", () => {
    const users = SOURCES.filter(({ text }) => /timingSafeEqual/.test(text)).map(({ file }) => file)
    assert.deepEqual(users, ["src/lib/server/bearerAuth.ts"])
})
