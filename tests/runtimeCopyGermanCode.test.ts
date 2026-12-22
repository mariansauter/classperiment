import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { ALLAIS_CASE_BLOCKS, ALLAIS_MATERIALS } from "../src/lib/tasks/allaisChoicesMaterials"
import { getAnchoringMaterial } from "../src/lib/tasks/anchoringMaterials"
import { describeCardToSort, describeExample, describeKeyCard, describeSortingCard } from "../src/lib/tasks/cardSortingLogic"
import { CB_MATERIALS } from "../src/lib/tasks/countingBouncesMaterials"
import { getEorMaterial } from "../src/lib/tasks/easeOfRetrievalMaterials"
import { getEndowmentMaterial } from "../src/lib/tasks/endowmentHypotheticalMaterials"
import { getMlsMaterial } from "../src/lib/tasks/mouselabSearchMaterials"
import { getRepresentativenessMaterial } from "../src/lib/tasks/representativenessMaterials"
import { getRlMaterial } from "../src/lib/tasks/riskyLotteriesMaterials"
import { getRpcMaterial } from "../src/lib/tasks/repeatedPairChoicesMaterials"
import { getWasonMaterial } from "../src/lib/tasks/wasonSelectionMaterials"
import { germanCopy, germanCopyMisses, germanOfValue } from "../src/lib/tasks/runtimeCopy/german"
import { GERMAN_TASK_RUNTIME_COPY, type RuntimeSection, type TaskRuntimeCopyEntry } from "../src/lib/tasks/runtimeCopy/index"

// v0.23 (Batch 8 W2, module T1): the German variants of ten materials
// modules derive their interface texts (buttons, hints, status lines, page
// labels, the result view) from the English variant through the German
// runtime copy (runtimeCopy/german.ts), so a further language translates the
// same keys and keeps the English material. These checks: every interface
// text of the English variant is a key of the German block in the section
// that renders it (tests/fixtures/germanCodeCopy.json lists the paths, the
// sections and the arguments of the functions), the German variant shows that
// key's German, and no lookup missed.

type Material = Record<string, unknown>
const MATERIALS: Record<string, { en: Material; de: Material }> = {
    allais_choices: { en: ALLAIS_MATERIALS.en as unknown as Material, de: ALLAIS_MATERIALS.de as unknown as Material },
    counting_bounces: { en: CB_MATERIALS.en as unknown as Material, de: CB_MATERIALS.de as unknown as Material },
    endowment_hypothetical: { en: getEndowmentMaterial("en") as unknown as Material, de: getEndowmentMaterial("de") as unknown as Material },
    mouselab_search: { en: getMlsMaterial("en") as unknown as Material, de: getMlsMaterial("de") as unknown as Material },
    risky_lotteries: { en: getRlMaterial("en") as unknown as Material, de: getRlMaterial("de") as unknown as Material },
    repeated_pair_choices: { en: getRpcMaterial("en") as unknown as Material, de: getRpcMaterial("de") as unknown as Material },
    wason_selection: { en: getWasonMaterial("en") as unknown as Material, de: getWasonMaterial("de") as unknown as Material }
}

interface FixtureItem { path: string; sections: RuntimeSection[]; args?: unknown[][] }
const FIXTURE = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "tests", "fixtures", "germanCodeCopy.json"), "utf8").replace(/^﻿/, "")) as Record<string, FixtureItem[]>

function at(value: unknown, dotted: string): unknown {
    return dotted.split(".").reduce<unknown>((current, key) => (current == null ? current : (current as Record<string, unknown>)[key]), value)
}

// every string an English value holds next to the German value's string at the same place
function pairs(en: unknown, de: unknown, where: string, args: unknown[][] | undefined, out: Array<{ where: string; en: string; de: unknown }>) {
    if (typeof en === "function") {
        assert.ok(args && args.length > 0, `${where}: a function needs its arguments in the fixture`)
        assert.equal(typeof de, "function", where)
        for (const list of args) pairs((en as (...a: unknown[]) => unknown)(...list), (de as (...a: unknown[]) => unknown)(...list), `${where}(${JSON.stringify(list)})`, undefined, out)
        return
    }
    if (Array.isArray(en)) {
        en.forEach((item, index) => pairs(item, (de as unknown[] | undefined)?.[index], `${where}[${index}]`, args, out))
        return
    }
    if (en !== null && typeof en === "object") {
        for (const key of Object.keys(en)) pairs((en as Record<string, unknown>)[key], (de as Record<string, unknown> | undefined)?.[key], `${where}.${key}`, args, out)
        return
    }
    if (typeof en === "string") out.push({ where, en, de })
}

test("every interface text of the English variant is a key of the German block where it renders, and the German variant shows its German", () => {
    germanCopyMisses.clear()
    let checked = 0
    for (const [task, items] of Object.entries(FIXTURE)) {
        const block = GERMAN_TASK_RUNTIME_COPY[task] as TaskRuntimeCopyEntry
        assert.ok(block, `${task}: a German block`)
        const { en, de } = MATERIALS[task]
        for (const item of items) {
            const german = germanCopy(block, ...item.sections)
            const found: Array<{ where: string; en: string; de: unknown }> = []
            pairs(at(en, item.path), at(de, item.path), `${task}.${item.path}`, item.args, found)
            assert.ok(found.length > 0, `${task}.${item.path}: no text`)
            for (const pair of found) {
                assert.equal(pair.de, german(pair.en), `${pair.where}: ${JSON.stringify(pair.en)}`)
                checked += 1
            }
        }
    }
    assert.deepEqual([...germanCopyMisses], [], "every lookup found its German")
    assert.ok(checked > 300, `${checked} texts checked`)
})

test("the texts in pieces: the German pieces around the values", () => {
    germanCopyMisses.clear()
    const cb = CB_MATERIALS.de
    assert.equal(cb.feedback(2, 7, 9).join(""), "In Runde 2 hast du 7 gezählt. Richtig waren 9.")
    const rl = getRlMaterial("de")
    assert.deepEqual(rl.result.ofCount(2, 6), ["2", " von ", "6"])
    const endowment = getEndowmentMaterial("de")
    const enEndowment = getEndowmentMaterial("en")
    for (const role of ["sell", "buy"] as const) {
        assert.deepEqual(endowment.summary.personal(role, "Y")[1], "Y")
        assert.ok(endowment.summary.personal(role, "Y")[0].includes(endowment.roles[role].name))
        assert.ok(endowment.summary.failed(role).includes(endowment.roles[role].name))
        assert.notEqual(endowment.summary.failed(role), enEndowment.summary.failed(role))
    }
    const mls = getMlsMaterial("de")
    assert.ok(mls.result.randomOrder("+0,43").endsWith("+0,43"))
    const wason = getWasonMaterial("de")
    assert.ok(wason.result.familiarity("ja").endsWith("ja"))
    for (const block of ALLAIS_CASE_BLOCKS) assert.notEqual(ALLAIS_MATERIALS.de.resolution.caseLabel(block), ALLAIS_MATERIALS.en.resolution.caseLabel(block))
    // the single interface fields of three more materials
    assert.equal(getEorMaterial("de").privacy, "Deine Stichwörter dienen nur dir. Für die Auswertung bleiben die Anzahl, die benötigte Zeit und deine Antworten auf die beiden Skalen erhalten.")
    assert.equal(getAnchoringMaterial("de").estimateHint, "Nur ganze Zahlen; du kannst die Schätzung überspringen.")
    assert.equal(getRepresentativenessMaterial("de").transition, "Nun folgen zwei Wahrscheinlichkeitsfragen.")
    assert.deepEqual([...germanCopyMisses], [])
})

test("card_sorting's screen-reader descriptions: English keys, German through the substring pairs, all 64 cards", () => {
    germanCopyMisses.clear()
    const substrings = Object.keys(GERMAN_TASK_RUNTIME_COPY.card_sorting.runner?.substring ?? {})
    for (const color of ["red", "green", "yellow", "blue"] as const) {
        for (const shape of ["triangle", "star", "cross", "circle"] as const) {
            for (const count of [1, 2, 3, 4] as const) {
                const card = { color, shape, count }
                for (const describe of [describeSortingCard, describeCardToSort, describeExample] as const) {
                    const english = describe(card, "en")
                    const german = describe(card, "de")
                    assert.notEqual(german, english, english)
                    assert.ok(substrings.some((key) => english.includes(key)), english)
                    assert.doesNotMatch(german, /\b(red|green|yellow|blue|triangle|star|cross|circle)s?\b/, german)
                }
                assert.notEqual(describeKeyCard(count, card, "de"), describeKeyCard(count, card, "en"))
            }
        }
    }
})

test("germanCopy: exact first, then substring pairs, a miss keeps the English text and is recorded; germanOfValue keeps a function's arity", () => {
    germanCopyMisses.clear()
    const block: TaskRuntimeCopyEntry = { runner: { exact: { "Save": "Speichern" }, substring: { "Card ": "Karte ", "Card to sort: ": "Zu sortieren: " } } }
    const de = germanCopy(block, "runner")
    assert.equal(de("Save"), "Speichern")
    assert.equal(de("Card to sort: A"), "Zu sortieren: A", "the longest substring first")
    assert.equal(de("Card 3"), "Karte 3")
    assert.equal(de("Unknown"), "Unknown")
    assert.deepEqual([...germanCopyMisses], ["runner: Unknown"])
    germanCopyMisses.clear()
    const english = (count: number, total: number) => `Card ${count}/${total}`
    const german = germanOfValue(english, de)
    assert.equal(german.length, 2)
    assert.equal(german(1, 2), "Karte 1/2")
    assert.deepEqual(germanOfValue({ list: ["Save", 3, null] }, de), { list: ["Speichern", 3, null] })
})
