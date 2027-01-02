import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"

import { LOCALE_REGISTRY, type LocaleInfo } from "../src/lib/locale/registry"

// v0.22.0 (Batch 7, module E): the CI check that a production build routes
// exactly en and de (scripts/i18n/assertProductionLocales.cjs), over a fake
// .next tree in a temporary folder.

interface LocaleRow {
    code: string
    status: string
}

const script = require(path.resolve(process.cwd(), "scripts/i18n/assertProductionLocales.cjs")) as {
    checkBuildOutput(nextDir: string, locales: LocaleRow[], preview?: string[]): string[]
    checkEnvironment(env: Record<string, string | undefined>, files?: Record<string, string>): string[]
    describeEnvironment(env: Record<string, string | undefined>, files?: Record<string, string>): string
    envFileValue(text: string): string | null
    loadRegistry(root: string): LocaleRow[]
    readEnvFiles(root: string): Record<string, string>
}

function fakeNext(locales: string[]): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cp-next-"))
    const app = path.join(dir, "server", "app")
    fs.mkdirSync(path.join(app, "[locale]"), { recursive: true })
    fs.mkdirSync(path.join(app, "api"), { recursive: true })
    const routes: Record<string, unknown> = { "/icon.svg": {}, "/robots.txt": {}, "/sitemap.xml": {} }
    for (const locale of locales) {
        fs.mkdirSync(path.join(app, locale, "news"), { recursive: true })
        fs.writeFileSync(path.join(app, locale, "news", "feed.xml.body"), "<feed/>")
        routes[`/${locale}/news/feed.xml`] = {}
    }
    fs.writeFileSync(path.join(dir, "prerender-manifest.json"), JSON.stringify({ version: 4, routes }))
    return dir
}

// v0.22.0 (Batch 7, X2): the preview side derives from the registry, so a
// further preview language is data only; the live set stays literal (v0.23:
// the owner switched fr, es, pt-BR and it live, v1.1.0: pl and ja, v1.2.0: tr, v1.3.0: hu, so
// production routes these ten; DECISIONS-B7 §1 and §8).
const LIVE = ["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"]
const REGISTRY_ROWS: LocaleRow[] = Object.values(LOCALE_REGISTRY as Record<string, LocaleInfo>).map((info) => ({ code: info.code, status: info.status }))
const NON_LIVE = REGISTRY_ROWS.filter((row) => row.status === "preview" || row.status === "pseudo").map((row) => row.code)

test("assertProductionLocales: reads the registry like the messages generator (en, de, fr, es, pt-BR, it, pl, tr, ja, hu live; every other row a preview or the pseudo locale)", () => {
    const rows = script.loadRegistry(process.cwd())
    assert.deepEqual(rows, REGISTRY_ROWS)
    assert.deepEqual(rows.filter((row) => row.status === "live").map((row) => row.code), LIVE)
    assert.equal(NON_LIVE.length, rows.length - LIVE.length, "every row that is not live is a preview or the pseudo locale")
    assert.deepEqual(rows.filter((row) => row.status === "pseudo").map((row) => row.code), ["fr-XA"])
    assert.ok(NON_LIVE.includes("fr-XA"), "the CI preview build names fr-XA")
})

test("assertProductionLocales: a production build with the ten live locales passes; a missing one or any further locale fails", () => {
    const locales = script.loadRegistry(process.cwd())
    const dirs: string[] = []
    try {
        const good = fakeNext(LIVE)
        dirs.push(good)
        assert.deepEqual(script.checkBuildOutput(good, locales), [])
        for (const extra of NON_LIVE) {
            const bad = fakeNext([...LIVE, extra])
            dirs.push(bad)
            const problems = script.checkBuildOutput(bad, locales)
            assert.equal(problems.length, 1, extra)
            assert.match(problems[0], new RegExp(`^/${extra} \\(`))
        }
        const missing = fakeNext(["en"])
        dirs.push(missing)
        assert.match(script.checkBuildOutput(missing, locales).join("\n"), /\/de \(live\) has no prerendered route/)
        // the build of v0.22 (en and de only) no longer passes: each further live locale is missing
        const twoOnly = fakeNext(["en", "de"])
        dirs.push(twoOnly)
        assert.deepEqual(script.checkBuildOutput(twoOnly, locales), ["fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"].map((code) => `/${code} (live) has no prerendered route in the build output`))
        assert.match(script.checkBuildOutput(path.join(os.tmpdir(), "cp-next-does-not-exist"), locales)[0], /no build output/)
    } finally {
        for (const dir of dirs) fs.rmSync(dir, { recursive: true, force: true })
    }
})

test("assertProductionLocales: a preview build must route exactly the live and the named preview locales", () => {
    const locales = script.loadRegistry(process.cwd())
    const dir = fakeNext([...LIVE, "fr-XA"])
    const liveOnly = fakeNext(LIVE)
    try {
        assert.deepEqual(script.checkBuildOutput(dir, locales, ["fr-XA"]), [])
        assert.equal(script.checkBuildOutput(dir, locales).length, 1, "fr-XA routed but not named")
        assert.match(script.checkBuildOutput(liveOnly, locales, ["fr-XA"]).join("\n"), /\/fr-XA \(pseudo\) has no prerendered route/)
        assert.match(script.checkBuildOutput(dir, locales, ["fr-XA", "xx"]).join("\n"), /registry does not have: xx/)
        // naming a live locale changes nothing (the CI call of v0.22, --preview=fr,es)
        assert.deepEqual(script.checkBuildOutput(liveOnly, locales, ["fr", "es"]), [])
    } finally {
        fs.rmSync(dir, { recursive: true, force: true })
        fs.rmSync(liveOnly, { recursive: true, force: true })
    }
})

test("assertProductionLocales: the preview variable is refused unless CI or the explicit opt-in is set; NODE_ENV plays no part", () => {
    // the VM: deploy.sh sources .env.production into a shell without NODE_ENV
    assert.equal(script.checkEnvironment({ NEXT_PUBLIC_PREVIEW_LOCALES: "fr,es" }).length, 1)
    assert.match(script.checkEnvironment({ NEXT_PUBLIC_PREVIEW_LOCALES: "fr" })[0], /is set \("fr"\) in this environment/)
    assert.equal(script.checkEnvironment({ NODE_ENV: "production", NEXT_PUBLIC_PREVIEW_LOCALES: "fr" }).length, 1)
    assert.deepEqual(script.checkEnvironment({ NEXT_PUBLIC_PREVIEW_LOCALES: "fr", CI: "true" }), [], "CI builds the preview on purpose")
    assert.equal(script.checkEnvironment({ NEXT_PUBLIC_PREVIEW_LOCALES: "fr", CI: "false" }).length, 1)
    assert.equal(script.checkEnvironment({ NEXT_PUBLIC_PREVIEW_LOCALES: "fr", CI: "0" }).length, 1)
    assert.deepEqual(script.checkEnvironment({ NEXT_PUBLIC_PREVIEW_LOCALES: "fr,es", ALLOW_PREVIEW_LOCALES: "1" }), [], "a reviewer's local preview build says so")
    assert.equal(script.checkEnvironment({ NEXT_PUBLIC_PREVIEW_LOCALES: "fr,es", ALLOW_PREVIEW_LOCALES: "yes" }).length, 1, "only 1 opts in")
    assert.deepEqual(script.checkEnvironment({ NEXT_PUBLIC_PREVIEW_LOCALES: "  " }), [])
    assert.deepEqual(script.checkEnvironment({}), [])
})

test("assertProductionLocales: an env file Next reads at build time must not set the variable, not even in CI", () => {
    assert.equal(script.envFileValue("DATABASE_URL=x\nNEXT_PUBLIC_PREVIEW_LOCALES=fr\n"), "fr")
    assert.equal(script.envFileValue("export NEXT_PUBLIC_PREVIEW_LOCALES = \"fr,es\"  # reviewers\r\n"), "fr,es")
    assert.equal(script.envFileValue("NEXT_PUBLIC_PREVIEW_LOCALES=fr # comment\nNEXT_PUBLIC_PREVIEW_LOCALES=\n"), "", "the last assignment wins")
    assert.equal(script.envFileValue("# NEXT_PUBLIC_PREVIEW_LOCALES=fr\nOTHER_NEXT_PUBLIC_PREVIEW_LOCALES=fr\n"), null)
    assert.deepEqual(script.checkEnvironment({}, { ".env.production": "" }), [])
    assert.match(script.checkEnvironment({}, { ".env.production": "fr" }).join("\n"), /^\.env\.production sets NEXT_PUBLIC_PREVIEW_LOCALES \("fr"\)/)
    assert.equal(script.checkEnvironment({ CI: "true" }, { ".env": "fr" }).length, 1)
    assert.deepEqual(script.checkEnvironment({ ALLOW_PREVIEW_LOCALES: "1" }, { ".env.local": "fr" }), [])
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cp-env-"))
    try {
        fs.writeFileSync(path.join(dir, ".env.production"), "DATABASE_URL=postgres://x\r\nNEXT_PUBLIC_PREVIEW_LOCALES=fr\r\n")
        fs.writeFileSync(path.join(dir, ".env"), "PORT=3000\n")
        fs.writeFileSync(path.join(dir, ".env.example"), "NEXT_PUBLIC_PREVIEW_LOCALES=fr\n")
        assert.deepEqual(script.readEnvFiles(dir), { ".env.production": "fr" }, ".env.example is not read by Next")
    } finally {
        fs.rmSync(dir, { recursive: true, force: true })
    }
})

test("assertProductionLocales: --env-only says which preview locales the build routes and why (X2)", () => {
    assert.equal(script.describeEnvironment({}), "preview locales: none (NEXT_PUBLIC_PREVIEW_LOCALES is not set for this build)")
    assert.equal(script.describeEnvironment({ NEXT_PUBLIC_PREVIEW_LOCALES: "  ", CI: "true" }), "preview locales: none (NEXT_PUBLIC_PREVIEW_LOCALES is not set for this build)")
    assert.equal(script.describeEnvironment({ NEXT_PUBLIC_PREVIEW_LOCALES: "fr,es,fr-XA", ALLOW_PREVIEW_LOCALES: "1" }), "preview locales fr,es,fr-XA (ALLOW_PREVIEW_LOCALES opt-in)")
    assert.equal(script.describeEnvironment({ NEXT_PUBLIC_PREVIEW_LOCALES: "fr,es", CI: "true" }), "preview locales fr,es (CI preview build)")
    assert.equal(script.describeEnvironment({ ALLOW_PREVIEW_LOCALES: "1" }, { ".env.local": "fr" }), "preview locales fr from .env.local (ALLOW_PREVIEW_LOCALES opt-in)")
    assert.equal(script.describeEnvironment({ NEXT_PUBLIC_PREVIEW_LOCALES: "es", ALLOW_PREVIEW_LOCALES: "1" }, { ".env.local": "fr" }), "preview locales es (ALLOW_PREVIEW_LOCALES opt-in)", "the shell wins")
})

test("assertProductionLocales: --env-only checks the environment before a build and never reads .next", () => {
    const main = (require(path.resolve(process.cwd(), "scripts/i18n/assertProductionLocales.cjs")) as { main(argv: string[]): number }).main
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cp-env-"))
    const saved = { variable: process.env.NEXT_PUBLIC_PREVIEW_LOCALES, ci: process.env.CI, allow: process.env.ALLOW_PREVIEW_LOCALES }
    const log = console.log
    const error = console.error
    const printed: string[] = []
    try {
        console.log = (line: string) => {
            printed.push(line)
        }
        console.error = () => undefined
        delete process.env.NEXT_PUBLIC_PREVIEW_LOCALES
        delete process.env.CI
        delete process.env.ALLOW_PREVIEW_LOCALES
        assert.equal(main(["--env-only", `--root=${dir}`]), 0, "no .next needed")
        assert.equal(printed.pop(), "assertProductionLocales: preview locales: none (NEXT_PUBLIC_PREVIEW_LOCALES is not set for this build)")
        fs.writeFileSync(path.join(dir, ".env.production"), "NEXT_PUBLIC_PREVIEW_LOCALES=fr\n")
        assert.equal(main(["--env-only", `--root=${dir}`]), 1)
        fs.rmSync(path.join(dir, ".env.production"))
        process.env.NEXT_PUBLIC_PREVIEW_LOCALES = "fr"
        assert.equal(main(["--env-only", `--root=${dir}`]), 1)
        process.env.ALLOW_PREVIEW_LOCALES = "1"
        printed.length = 0
        assert.equal(main(["--env-only", `--root=${dir}`]), 0)
        assert.deepEqual(printed, ["assertProductionLocales: preview locales fr (ALLOW_PREVIEW_LOCALES opt-in)"])
        assert.equal(main(["--env-only", "--preview=fr", `--root=${dir}`]), 2)
    } finally {
        console.log = log
        console.error = error
        for (const [name, value] of [["NEXT_PUBLIC_PREVIEW_LOCALES", saved.variable], ["CI", saved.ci], ["ALLOW_PREVIEW_LOCALES", saved.allow]] as const) {
            if (value === undefined) delete process.env[name]
            else process.env[name] = value
        }
        fs.rmSync(dir, { recursive: true, force: true })
    }
})

test("CI runs the check after the production build and builds the preview once more", () => {
    const ci = fs.readFileSync(path.resolve(process.cwd(), ".github/workflows/ci.yml"), "utf8").replace(/\r\n/g, "\n")
    const build = ci.indexOf("run: npm run build")
    const assertion = ci.indexOf("run: node scripts/i18n/assertProductionLocales.cjs\n")
    // v0.23: fr and es are live, so the preview build names the pseudo locale (the one row that never goes live)
    const preview = ci.indexOf("NEXT_PUBLIC_PREVIEW_LOCALES: fr-XA")
    assert.ok(build > 0 && assertion > build && preview > assertion, "build, assertion, preview build in this order")
    assert.ok(ci.indexOf("run: node scripts/i18n/assertProductionLocales.cjs --preview=fr-XA") > preview)
    assert.match(fs.readFileSync(path.resolve(process.cwd(), "docs/DEPLOY-SPRINT1.md"), "utf8"), /^## Part 15 — preview locales never reach production/m)
})
