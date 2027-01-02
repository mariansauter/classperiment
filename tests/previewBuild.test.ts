import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { enabledLocales } from "../src/lib/locale/enabled"
import { LIVE_LOCALES } from "../src/lib/locale/registry"
import { PREVIEW_ROBOTS, isPreviewBuild } from "../src/lib/seo"

// v0.23 (Batch 8, W2 module T3): a preview build (the proof-readers' host
// preview.classperiment.com, or a local preview build) is never indexed.
// next.config.js sends X-Robots-Tag with every response, robots.txt
// disallows everything, the sitemap is empty. A production build keeps its
// headers, robots.txt and sitemap as they were. v0.23: fr, es, it and pt-BR
// are live (v1.1.0: pl and ja, v1.2.0: tr, v1.3.0: hu too), so a build that names only them is no
// preview build any more; only the pseudo locale fr-XA or a preview row makes one.

const ROOT = process.cwd()
// eslint-disable-next-line @typescript-eslint/no-require-imports
const previewBuild = require(path.join(ROOT, "scripts", "i18n", "previewBuild.cjs")) as { isPreviewBuild: (raw: string | undefined) => boolean; previewLocalesOf: (raw: string | undefined) => string[] }

function source(rel: string): string {
    return fs.readFileSync(path.join(ROOT, rel), "utf8")
}

const VALUES = [undefined, "", " ", "en", "de", "en,de", "EN, De", "fr", "fr,es", "FR", " es ", "fr-XA", "fr-xa", "it", "pl", "ja", "tr", "hu", "pl,el", "zz", "xx,yy", "en,zz", "de,fr-XA", ",,fr,,"]

test("preview build: next.config.js's rule (scripts/i18n/previewBuild.cjs) equals the app's (enabledLocales + isPreviewBuild)", () => {
    for (const raw of VALUES) {
        const enabled = enabledLocales(raw)
        assert.equal(previewBuild.isPreviewBuild(raw), isPreviewBuild(enabled), String(raw))
        assert.deepEqual(previewBuild.previewLocalesOf(raw), enabled.filter((code) => !(LIVE_LOCALES as readonly string[]).includes(code)), String(raw))
    }
    // the test run itself is a production build: the ten live locales, no preview
    assert.equal(isPreviewBuild(), false)
    assert.equal(isPreviewBuild(["en", "de"]), false)
    assert.equal(isPreviewBuild(["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"]), false)
    assert.equal(isPreviewBuild(["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu", "fr-XA"]), true)
    assert.equal(previewBuild.isPreviewBuild("fr,es,it,pt-BR,pl,ja,tr,hu"), false, "naming live locales makes no preview build")
    assert.equal(previewBuild.isPreviewBuild("fr-XA"), true)
    assert.equal(previewBuild.isPreviewBuild("el"), true, "a preview row makes one")
})

// the headers next.config.js gives, with or without the variable (a child
// process: the config reads the variable when it loads)
function configHeaders(value: string | null): unknown {
    const env: NodeJS.ProcessEnv = { ...process.env }
    delete env.NEXT_PUBLIC_PREVIEW_LOCALES
    if (value !== null) env.NEXT_PUBLIC_PREVIEW_LOCALES = value
    const run = spawnSync(process.execPath, ["-e", "require('./next.config.js').headers().then((list) => process.stdout.write(JSON.stringify(list)))"], { cwd: ROOT, env, encoding: "utf8" })
    assert.equal(run.status, 0, run.stderr)
    return JSON.parse(run.stdout)
}

// v0.24 (SEC-3): every build also sends the hardening headers on every path
const PRODUCTION_HEADERS = [
    { source: "/tasks/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    {
        source: "/:path*",
        headers: [
            { key: "X-Content-Type-Options", value: "nosniff" },
            { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
            { key: "X-Frame-Options", value: "SAMEORIGIN" },
            { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
            { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
        ]
    }
]

test("preview build: a production build keeps its headers; a preview build adds X-Robots-Tag on every path", () => {
    assert.deepEqual(configHeaders(null), PRODUCTION_HEADERS)
    assert.deepEqual(configHeaders(""), PRODUCTION_HEADERS)
    assert.deepEqual(configHeaders("xx"), PRODUCTION_HEADERS, "unknown codes are ignored, as the router ignores them")
    assert.deepEqual(configHeaders("fr,es"), PRODUCTION_HEADERS, "fr and es are live since v0.23: no preview build")
    assert.deepEqual(configHeaders("fr-XA"), [...PRODUCTION_HEADERS, { source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }])
})

test("preview build: robots.txt disallows everything without a sitemap, the sitemap is empty; production as before", () => {
    assert.deepEqual(PREVIEW_ROBOTS, { rules: { userAgent: "*", disallow: "/" } })
    const robots = source("src/app/robots.ts")
    assert.match(robots, /if \(isPreviewBuild\(\)\) return \{ rules: \{ \.\.\.PREVIEW_ROBOTS\.rules \} \}/)
    // the production branch unchanged since v0.22.0
    assert.match(robots, /return \{\s+rules: \{ userAgent: "\*", allow: "\/", disallow: \[\.\.\.ROBOTS_DISALLOW\] \},\s+sitemap: SITEMAP_URL\s+\}/)
    const sitemap = source("src/app/sitemap.ts")
    assert.match(sitemap, /if \(isPreviewBuild\(\)\) return \[\]\s+const paths = /)
    assert.match(sitemap, /return sitemapEntries\(paths\)/)
})
