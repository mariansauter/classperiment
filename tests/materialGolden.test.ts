import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { materialLanguagesOf } from "../src/lib/tasks/material/resolve"
import { computeMaterialGolden, serialiseMaterialGolden } from "./materialGoldenCases"

// v0.22.0 (Batch 7, module B2): byte-identity of every task's material per
// UI locale while the selectors move onto the material registry
// (src/lib/tasks/material). The fixture was captured from the unchanged W2
// seed (b5474ce) before the first refactor of module B2 and is never
// regenerated to make this test pass: a changed en/de material is an owner
// decision (DECISIONS-B7 section 11), not a fixture update.
// v0.23 (batch 10): the seven tasks that had German material only get
// French, Spanish, Italian and Portuguese sets (owner decision of
// 2026-11-13); their fr rows name the French set, every en, de, de-AT, en-US
// and zz row stays as captured.
// Batch 11 (the owner's decision of 2026-11-13): those seven get English
// material; their en and en-US rows name the English set. Every runner
// resolves the page tag as it is (review F3), so the unknown tag zz keeps
// the German fallback as captured. Every de, de-AT and zz row stays as
// captured.

const FIXTURE = path.resolve(process.cwd(), "tests", "fixtures", "materialGolden.json")

function readFixture(): Record<string, string> {
    return JSON.parse(fs.readFileSync(FIXTURE, "utf8")) as Record<string, string>
}

test("material golden: every task gets exactly the material captured from the v0.22 seed (en, de, de-AT, en-US, fr, zz)", () => {
    const expected = readFixture()
    const actual = computeMaterialGolden()
    assert.deepEqual(Object.keys(actual).sort(), Object.keys(expected).sort())
    for (const key of Object.keys(expected)) {
        assert.equal(actual[key], expected[key], key)
    }
})

test("material golden: the fixture file is the canonical serialisation", () => {
    const text = fs.readFileSync(FIXTURE, "utf8").replace(/\r\n/g, "\n")
    assert.equal(text, serialiseMaterialGolden(readFixture()))
})

// the seven tasks with German fallback (batch 11: an English page gets the English set, zz the German one)
const GERMAN_FALLBACK_TASKS = ["affective_priming", "drm_false_recognition", "evaluative_conditioning", "font_size_jol", "iat_flowers_insects", "schema_scene_memory", "truth_effect"]

test("material golden: zz gets the fallback (English, German for the seven tasks with German fallback); fr the French set where the task has one, else the fallback", () => {
    const fixture = readFixture()
    for (const key of Object.keys(fixture).filter((name) => name.startsWith("material|") && (name.endsWith("|fr") || name.endsWith("|zz")))) {
        const task = key.split("|")[1]
        const english = fixture[`material|${task}|en`]
        if (key.endsWith("|fr") && materialLanguagesOf(task).includes("fr")) {
            assert.equal(fixture[key].split("|")[1], "fr", key)
            assert.notEqual(fixture[key], english, key)
        } else if (key.endsWith("|zz") && GERMAN_FALLBACK_TASKS.includes(task)) {
            assert.equal(fixture[key], fixture[`material|${task}|de`], key)
        } else {
            assert.equal(fixture[key], english, key)
        }
    }
    assert.equal(fixture["material|wason_selection|fr"].split("|")[1], "en")
    assert.equal(fixture["material|truth_effect|fr"].split("|")[1], "fr")
    // batch 11: the seven German-fallback tasks give an English page the English set, a German page the German one
    for (const task of GERMAN_FALLBACK_TASKS) {
        assert.equal(fixture[`material|${task}|en`].split("|")[1], "en", task)
        assert.equal(fixture[`material|${task}|en-US`], fixture[`material|${task}|en`], task)
        assert.equal(fixture[`material|${task}|de`].split("|")[1], "de", task)
        assert.equal(fixture[`material|${task}|de-AT`], fixture[`material|${task}|de`], task)
    }
    assert.equal(fixture["material|truth_effect|zz"].split("|")[1], "de")
    assert.equal(fixture["material|affective_priming|zz"].split("|")[1], "de")
})
