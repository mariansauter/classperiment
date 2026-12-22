// Whether a build is a preview build (v0.23, Batch 8): the build-time
// variable NEXT_PUBLIC_PREVIEW_LOCALES names at least one registered locale
// that is not live. The same rule as enabledLocales() in
// src/lib/locale/enabled.ts (comma-separated, case-insensitive, unknown codes
// ignored), for next.config.js, which cannot import the TypeScript module.
// tests/previewBuild.test.ts keeps the two in step.
//
// A preview build is never indexed: next.config.js sends
// `X-Robots-Tag: noindex, nofollow` with every response (src/app/robots.ts
// and src/app/sitemap.ts close themselves through src/lib/seo.ts). Production
// never sets the variable (scripts/i18n/assertProductionLocales.cjs), and
// then the registry is not even read: an empty value answers false at once.

const path = require("node:path")

function previewLocalesOf(raw, root = path.resolve(__dirname, "..", "..")) {
    if (typeof raw !== "string" || raw.trim() === "") return []
    const requested = new Set(raw.split(",").map((code) => code.trim().toLowerCase()).filter((code) => code.length > 0))
    const { loadRegistry } = require("./assertProductionLocales.cjs")
    return loadRegistry(root)
        .filter((info) => info.status !== "live" && requested.has(String(info.code).toLowerCase()))
        .map((info) => info.code)
}

function isPreviewBuild(raw, root) {
    return previewLocalesOf(raw, root).length > 0
}

module.exports = { isPreviewBuild, previewLocalesOf }
