import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { formatStepValue } from "../src/lib/histogram"

// v0.21.3: the last English-notation numbers on a German page. The students'
// class card of a task with a headline in steps (DRM, Wason) labels its rows
// in the page's notation like the dashboard; the paired panel's dz, t and p
// follow the page too; the library's percentages keep their sign on the line.

function source(rel: string): string {
    return fs.readFileSync(path.resolve(process.cwd(), rel), "utf8")
}

test("formatStepValue with a page language: the page's notation, a real minus sign, no sign on a zero; without one, the English form as before", () => {
    assert.equal(formatStepValue(-50, true, "de"), "−50")
    assert.equal(formatStepValue(-50, true, "en"), "−50")
    assert.equal(formatStepValue(12.5, true, "de"), "+12,5")
    assert.equal(formatStepValue(12.5, true, "en"), "+12.5")
    assert.equal(formatStepValue(100 / 7, false, "de"), "14,3")
    assert.equal(formatStepValue(100 / 7, false, "en"), "14.3")
    assert.equal(formatStepValue(0, true, "de"), "0")
    assert.equal(formatStepValue(-0.04, true, "de"), "0,0")
    assert.equal(formatStepValue(0.04, true, "en"), "0.0")
    assert.equal(formatStepValue(100, true, "de"), "+100")
    assert.equal(formatStepValue(-50, true), "-50")
    assert.equal(formatStepValue(12.5, true), "+12.5")
    assert.equal(formatStepValue(-0.04, true), "-0.0")
})

test("the students' class card formats its steps with the page language, the dashboard's histogram labels all come from the caller", () => {
    const resultPage = source("src/app/_screens/result-page.tsx")
    assert.match(resultPage, /formatStepValue\(value, classSteps\.signed, locale\)/)
    assert.match(resultPage, /formatStepValue\(bin\.start, classSteps\.signed, locale\)/)
    const sessionPage = source("src/app/_screens/instructor/session/session-page.tsx")
    assert.doesNotMatch(sessionPage, /formatHistogramBinLabel|formatFixedNumber/)
    assert.match(sessionPage, /formatBin: \(bin: HistogramBin\) => string \}\)/)
    assert.equal((sessionPage.match(/formatPValue\((measure\.)?stats\.p, locale\)/g) ?? []).length, 2)
    assert.doesNotMatch(sessionPage, /formatPValue\((measure\.)?stats\.p\)/)
})

test("the English library texts write every percentage with a no-break space before the sign, and the messages carry it", () => {
    const library = source("src/lib/tasks/taskLibrary.ts")
    assert.doesNotMatch(library, /\d %/, "a plain space before a percent sign")
    assert.doesNotMatch(library, /95%/, "no space before the sign")
    const messages = JSON.parse(source("messages/en.json").replace(/^﻿/, "")) as { tasks: { library: Record<string, unknown> } }
    const texts: string[] = []
    const walk = (node: unknown) => {
        if (typeof node === "string") texts.push(node)
        else if (node && typeof node === "object") Object.values(node as Record<string, unknown>).forEach(walk)
    }
    walk(messages.tasks.library)
    assert.ok(texts.length > 100)
    assert.deepEqual(texts.filter((text) => /\d %/.test(text) || /95%/.test(text)), [])
    assert.ok(texts.some((text) => /95 % t-interval/.test(text)))
})
