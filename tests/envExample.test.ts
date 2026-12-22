import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

// v0.26 (REPO-1): .env.example is the environment contract for anyone running
// an instance (README). Every variable the app reads in src/ is listed there,
// commented out with an explanation, and so is every BACKUP_ setting of
// scripts/ops/backup.sh, which sources the same env file. NODE_ENV is set by
// Node and Next, not by the operator. Variables reach the code as
// process.env.NAME or through an env object typed like it (env.NAME, see
// src/lib/server/telegram.ts), so both forms count.

const repo = process.cwd()
const NOT_OPERATOR_SETTINGS = new Set(["NODE_ENV"])

function sourceFiles(dir: string): string[] {
    const out: string[] = []
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) out.push(...sourceFiles(full))
        else if (/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(entry.name)) out.push(full)
    }
    return out
}

function envNamesIn(text: string): string[] {
    const names = new Set<string>()
    for (const match of text.matchAll(/\benv(?:\.([A-Z][A-Z0-9_]*)\b|\[\s*["'`]([A-Z][A-Z0-9_]*)["'`]\s*\])/g)) names.add(match[1] ?? match[2])
    return [...names]
}

const exampleLines = fs.readFileSync(path.join(repo, ".env.example"), "utf8").split(/\r?\n/)
const listed = new Set(exampleLines.map((line) => /^#?([A-Z][A-Z0-9_]*)=/.exec(line)?.[1]).filter((name): name is string => Boolean(name)))

test("every environment variable read in src/ is listed in .env.example", () => {
    const used = new Map<string, string>()
    for (const file of sourceFiles(path.join(repo, "src"))) {
        for (const name of envNamesIn(fs.readFileSync(file, "utf8"))) if (!used.has(name)) used.set(name, path.relative(repo, file))
    }
    for (const name of ["DATABASE_URL", "ADMIN_TOKEN", "CRON_SECRET", "TELEGRAM_BOT_TOKEN", "UMAMI_DATABASE_URL"]) assert.ok(used.has(name), `the scan finds ${name}`)
    const missing = [...used.keys()].filter((name) => !NOT_OPERATOR_SETTINGS.has(name) && !listed.has(name)).map((name) => `${name} (${used.get(name)})`)
    assert.deepEqual(missing, [], "add these to .env.example, commented out, with a one-line explanation")
})

test("every BACKUP_ setting of scripts/ops/backup.sh is listed in .env.example", () => {
    const script = fs.readFileSync(path.join(repo, "scripts", "ops", "backup.sh"), "utf8")
    const settings = [...new Set([...script.matchAll(/\$\{(BACKUP_[A-Z0-9_]+)/g)].map((match) => match[1]))]
    assert.ok(settings.length >= 7, settings.join(", "))
    assert.deepEqual(settings.filter((name) => !listed.has(name)), [])
})

test(".env.example sets nothing: every variable line is commented out", () => {
    const active = exampleLines.filter((line) => /^\s*[A-Z][A-Z0-9_]*=/.test(line))
    assert.deepEqual(active, [])
})
