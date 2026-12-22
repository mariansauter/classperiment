import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { LOCALE_REGISTRY } from "../src/lib/locale/registry"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.22.0 (Batch 7, X2; owner decision 27): scripts/sweep/known-findings.json,
// the list of layout-sweep findings that are known and referenced to a later
// fix. The matching itself is Python (scripts/sweep/known_findings.py, unit
// tests in scripts/sweep/test_known_findings.py, run below when a Python 3 is
// on the PATH); this test keeps the list in step with the registry, the task
// list and the sweep's pages and viewports, so a stale or mistyped entry fails
// in npm test. No count: the README's workflow removes an entry once the sweep
// reports it resolved, and that is a data change without a test edit.

const ROOT = process.cwd()
const SWEEP = path.join(ROOT, "scripts", "sweep")

interface KnownFinding {
    locale: string
    page: string
    viewport: string
    rule: number
    detail: string
    since: string
    reference: string
}

const LIST = JSON.parse(fs.readFileSync(path.join(SWEEP, "known-findings.json"), "utf8").replace(/^﻿/, "")) as { about: string; findings: KnownFinding[] }
const SCRIPT = fs.readFileSync(path.join(SWEEP, "layout_sweep.py"), "utf8")

// the viewport names and static pages of layout_sweep.py
const VIEWPORTS = [...SCRIPT.matchAll(/"(\d+x\d+)": \{"width"/g)].map((match) => match[1])
const STATIC_PAGES = (/^STATIC_PAGES = \[([^\]]*)\]/m.exec(SCRIPT)?.[1] ?? "").split(",").map((item) => item.trim().replace(/^"|"$/g, "")).map((item) => `static:${item}`)
const OTHER_PAGES = ["student", "instructor:session", "instructor:results", "instructor:projector"]

test("sweep known findings: every entry has the fields, a registered locale, a page and a viewport the sweep has, a rule 1 to 8 and a reference", () => {
    assert.ok(LIST.about.length > 0)
    assert.ok(VIEWPORTS.includes("320x700") && VIEWPORTS.includes("844x390"), VIEWPORTS.join(","))
    const seen = new Set<string>()
    for (const entry of LIST.findings) {
        const label = `${entry.locale} ${entry.page} ${entry.viewport} ${entry.rule}`
        assert.deepEqual(Object.keys(entry).sort(), ["detail", "locale", "page", "reference", "rule", "since", "viewport"], label)
        assert.ok(Object.prototype.hasOwnProperty.call(LOCALE_REGISTRY, entry.locale), label)
        const task = entry.page.startsWith("try:") ? entry.page.slice(4) : null
        assert.ok(task ? Object.prototype.hasOwnProperty.call(taskDefinitions, task) : [...STATIC_PAGES, ...OTHER_PAGES].includes(entry.page), label)
        assert.ok(VIEWPORTS.includes(entry.viewport), label)
        assert.ok(Number.isInteger(entry.rule) && entry.rule >= 1 && entry.rule <= 8, label)
        for (const field of ["detail", "since", "reference"] as const) assert.ok(entry[field].trim().length > 0, `${label}: ${field}`)
        const key = `${label} ${entry.detail}`
        assert.ok(!seen.has(key), `${key} twice`)
        seen.add(key)
    }
})

// the seed (owner decision 27): the ten findings of module X's final sweep on
// 2026-11-09. An entry dated that day must be one of them; entries may be
// removed (resolved) and later ones added without a test edit.
const SEED_DATE = "2026-11-09"
const SEED = [
    ...["390x844", "1280x720", "1280x800", "1920x1080"].map((viewport) => `fr-XA try:prior_entry ${viewport} 3`),
    "fr-XA try:four_deck_learning 320x700 2",
    "fr-XA try:retrieval_induced_forgetting 320x700 2",
    "fr-XA try:retrieval_induced_forgetting 336x740 2",
    "fr-XA try:discrimination_generalization 320x700 2",
    "de try:cancellation_task 320x700 5",
    "fr-XA try:cancellation_task 320x700 5"
]

test("sweep known findings: the entries of the seed day are findings of module X's final sweep; the sweep reads the list and its unit tests exist", () => {
    assert.equal(SEED.length, 10)
    for (const entry of LIST.findings.filter((candidate) => candidate.since.startsWith(SEED_DATE))) {
        assert.ok(SEED.includes(`${entry.locale} ${entry.page} ${entry.viewport} ${entry.rule}`), `${entry.locale} ${entry.page} ${entry.viewport} ${entry.rule} is no seed finding`)
    }
    // the only German entry of the seed is the cancellation room message (already so in production)
    for (const entry of LIST.findings.filter((candidate) => candidate.locale === "de" && candidate.since.startsWith(SEED_DATE))) assert.equal(`${entry.page} ${entry.viewport} ${entry.rule}`, "try:cancellation_task 320x700 5")
    assert.match(SCRIPT, /^from known_findings import /m)
    assert.match(SCRIPT, /add_argument\("--no-known"/)
    assert.ok(fs.existsSync(path.join(SWEEP, "test_known_findings.py")))
})

// a Python 3 on the PATH, or null (then the Python unit tests are skipped)
function python(): string | null {
    for (const command of ["python3", "python"]) {
        const probe = spawnSync(command, ["-c", "import sys; sys.exit(0 if sys.version_info >= (3, 8) else 1)"], { encoding: "utf8" })
        if (probe.status === 0) return command
    }
    return null
}

test("sweep known findings: the Python unit tests of the matching pass (skipped without Python 3)", (t) => {
    const command = python()
    if (!command) {
        t.skip("no Python 3 on the PATH")
        return
    }
    const run = spawnSync(command, ["-m", "unittest", "discover", "-s", SWEEP, "-p", "test_*.py"], {
        cwd: ROOT,
        encoding: "utf8",
        env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1", PYTHONIOENCODING: "utf-8" }
    })
    assert.equal(run.status, 0, `${run.stdout}\n${run.stderr}`)
    assert.match(run.stderr, /^OK/m)
})
