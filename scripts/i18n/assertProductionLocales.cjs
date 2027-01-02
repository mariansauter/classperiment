#!/usr/bin/env node
// Asserts that a production build routes exactly the live locales (v0.22.0,
// Batch 7 module E; DECISIONS-B7 §1).
//
//   node scripts/i18n/assertProductionLocales.cjs --env-only        before `npm run build`: the environment only
//   node scripts/i18n/assertProductionLocales.cjs                   after a production build: environment + build output
//   node scripts/i18n/assertProductionLocales.cjs --preview=fr,es   after a preview build: the live locales plus these
//
// Checks
// 1. the environment: Next inlines NEXT_PUBLIC_PREVIEW_LOCALES at build time,
//    so a build with it set routes the preview locales. It fails
//    (a) when the shell environment sets it (non-empty) and neither the CI
//        flag nor the explicit opt-in ALLOW_PREVIEW_LOCALES=1 is set (a
//        reviewer's local preview build: ALLOW_PREVIEW_LOCALES=1
//        NEXT_PUBLIC_PREVIEW_LOCALES=fr,es npm run build);
//    (b) when one of the files Next reads at build time (.env, .env.local,
//        .env.production, .env.production.local in the app folder) sets it,
//        unless ALLOW_PREVIEW_LOCALES=1 (also in CI: those files are what
//        the VM's build reads);
//    skipped with --preview (that build sets the variable on purpose);
// 2. the build output (.next): every live locale has its prerendered routes
//    (the news feed under .next/server/app/<locale>/ and in
//    prerender-manifest.json), and no other registered locale has any
//    (production: no /fr-XA; since v0.23 fr, es, pt-BR and it are live, since v1.1.0 pl and ja, since v1.2.0 tr, since v1.3.0 hu), unless --preview names it.
//
// The locale list comes from src/lib/locale/registry.ts (import-free, loaded
// like scripts/updateTaskMessages.cjs loads its data files: transpiled into a
// vm without process). Exit code 0 = fine, 1 = a check failed, 2 = usage.
// When the environment check passes, --env-only prints the state it found:
// "preview locales: none", or the preview locales with the reason the build
// may route them (the ALLOW_PREVIEW_LOCALES opt-in, or CI).

const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")

function loadRegistry(root) {
    const ts = require("typescript")
    const file = path.join(root, "src", "lib", "locale", "registry.ts")
    const source = fs.readFileSync(file, "utf8")
    const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
    const sandbox = { exports: {}, module: { exports: {} } }
    sandbox.module.exports = sandbox.exports
    vm.runInNewContext(output, sandbox, { filename: file })
    const registry = sandbox.module.exports.LOCALE_REGISTRY ?? sandbox.exports.LOCALE_REGISTRY
    if (!registry || typeof registry !== "object") throw new Error(`no LOCALE_REGISTRY in ${file}`)
    return Object.values(registry).map((info) => ({ code: info.code, status: info.status }))
}

const VARIABLE = "NEXT_PUBLIC_PREVIEW_LOCALES"
// the files Next loads for `next build` (NODE_ENV=production), in the app folder
const ENV_FILES = [".env.production.local", ".env.local", ".env.production", ".env"]

function flagSet(value) {
    return typeof value === "string" && value !== "" && value !== "0" && value.toLowerCase() !== "false"
}

// the value a dotenv text gives the variable (the last assignment wins), or
// null when it does not assign it
function envFileValue(text) {
    let value = null
    for (const line of text.split(/\r?\n/)) {
        const match = /^\s*(?:export\s+)?NEXT_PUBLIC_PREVIEW_LOCALES\s*=\s*(.*)$/.exec(line)
        if (!match) continue
        const raw = match[1].trim()
        const quoted = /^(["'])(.*)\1/.exec(raw)
        value = (quoted ? quoted[2] : raw.replace(/\s+#.*$/, "")).trim()
    }
    return value
}

// { file: value } for every env file in `root` that assigns the variable
function readEnvFiles(root) {
    const found = {}
    for (const name of ENV_FILES) {
        const file = path.join(root, name)
        if (!fs.existsSync(file)) continue
        const value = envFileValue(fs.readFileSync(file, "utf8"))
        if (value !== null) found[name] = value
    }
    return found
}

// problems with the environment (empty list = fine): `env` is the shell
// environment, `files` what readEnvFiles found
function checkEnvironment(env, files = {}) {
    const problems = []
    const raw = typeof env[VARIABLE] === "string" ? env[VARIABLE].trim() : ""
    const optIn = env.ALLOW_PREVIEW_LOCALES === "1"
    if (raw !== "" && !optIn && !flagSet(env.CI)) {
        problems.push(`${VARIABLE} is set ("${raw}") in this environment: the build would route preview locales. Unset it; a local preview build says so with ALLOW_PREVIEW_LOCALES=1.`)
    }
    for (const [name, value] of Object.entries(files)) {
        if (value.trim() !== "" && !optIn) problems.push(`${name} sets ${VARIABLE} ("${value.trim()}"): Next reads it at build time and would route preview locales. Remove the line.`)
    }
    return problems
}

// The line --env-only prints when the environment check passes: which
// preview locales this build will route, and why it may (v0.22.0, X2; the
// message used to say "not set" even for an opt-in preview build). The shell
// variable wins over an env file, as Next applies them.
function describeEnvironment(env, files = {}) {
    const raw = typeof env[VARIABLE] === "string" ? env[VARIABLE].trim() : ""
    const fileEntry = Object.entries(files).find(([, value]) => value.trim() !== "")
    const value = raw !== "" ? raw : fileEntry ? fileEntry[1].trim() : ""
    if (value === "") return `preview locales: none (${VARIABLE} is not set for this build)`
    const source = raw !== "" ? "" : ` from ${fileEntry[0]}`
    if (env.ALLOW_PREVIEW_LOCALES === "1") return `preview locales ${value}${source} (ALLOW_PREVIEW_LOCALES opt-in)`
    if (flagSet(env.CI)) return `preview locales ${value}${source} (CI preview build)`
    return `preview locales ${value}${source}`
}

function routeLocales(nextDir) {
    const found = new Set()
    const appDir = path.join(nextDir, "server", "app")
    if (fs.existsSync(appDir)) {
        for (const entry of fs.readdirSync(appDir, { withFileTypes: true })) {
            if (entry.isDirectory()) found.add(entry.name)
        }
    }
    const manifestFile = path.join(nextDir, "prerender-manifest.json")
    const manifestRoutes = []
    if (fs.existsSync(manifestFile)) {
        const manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"))
        manifestRoutes.push(...Object.keys(manifest.routes ?? {}))
    }
    return { directories: found, manifestRoutes, hasApp: fs.existsSync(appDir), hasManifest: fs.existsSync(manifestFile) }
}

// problems with the build output (empty list = fine)
function checkBuildOutput(nextDir, locales, preview = []) {
    const problems = []
    const { directories, manifestRoutes, hasApp, hasManifest } = routeLocales(nextDir)
    if (!hasApp) return [`no build output at ${path.join(nextDir, "server", "app")} (run npm run build first)`]
    if (!hasManifest) problems.push(`no ${path.join(nextDir, "prerender-manifest.json")}`)
    const lowerPreview = new Set(preview.map((code) => code.toLowerCase()))
    const unknown = preview.filter((code) => !locales.some((info) => info.code.toLowerCase() === code.toLowerCase()))
    if (unknown.length > 0) problems.push(`--preview names codes the registry does not have: ${unknown.join(", ")}`)
    for (const info of locales) {
        const expected = info.status === "live" || lowerPreview.has(info.code.toLowerCase())
        const inManifest = manifestRoutes.some((route) => route === `/${info.code}` || route.startsWith(`/${info.code}/`))
        const routed = directories.has(info.code) || inManifest
        if (expected && !(directories.has(info.code) && inManifest)) problems.push(`/${info.code} (${info.status}) has no prerendered route in the build output`)
        if (!expected && routed) problems.push(`/${info.code} (${info.status}) is in the build output, but this build must not route it`)
    }
    return problems
}

function main(argv) {
    let preview = []
    let root = process.cwd()
    let envOnly = false
    for (const arg of argv) {
        if (arg.startsWith("--preview=")) preview = arg.slice("--preview=".length).split(",").map((code) => code.trim()).filter(Boolean)
        else if (arg.startsWith("--root=")) root = path.resolve(arg.slice("--root=".length))
        else if (arg === "--env-only") envOnly = true
        else {
            console.error(`unknown argument ${arg}\nusage: node scripts/i18n/assertProductionLocales.cjs [--env-only | --preview=fr,es] [--root=<repo>]`)
            return 2
        }
    }
    if (envOnly && preview.length > 0) {
        console.error("--env-only and --preview exclude each other")
        return 2
    }
    if (envOnly) {
        const problems = checkEnvironment(process.env, readEnvFiles(root))
        for (const problem of problems) console.error(`assertProductionLocales: ${problem}`)
        if (problems.length === 0) console.log(`assertProductionLocales: ${describeEnvironment(process.env, readEnvFiles(root))}`)
        return problems.length > 0 ? 1 : 0
    }
    const locales = loadRegistry(root)
    const problems = [...(preview.length === 0 ? checkEnvironment(process.env, readEnvFiles(root)) : []), ...checkBuildOutput(path.join(root, ".next"), locales, preview)]
    if (problems.length > 0) {
        for (const problem of problems) console.error(`assertProductionLocales: ${problem}`)
        return 1
    }
    const routed = locales.filter((info) => info.status === "live" || preview.includes(info.code)).map((info) => info.code)
    console.log(`assertProductionLocales: the build routes exactly ${routed.join(", ")}`)
    return 0
}

module.exports = { checkBuildOutput, checkEnvironment, describeEnvironment, envFileValue, loadRegistry, main, readEnvFiles }

if (require.main === module) {
    process.exitCode = main(process.argv.slice(2))
}
