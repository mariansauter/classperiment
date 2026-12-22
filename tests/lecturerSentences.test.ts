import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { createTranslator } from "next-intl"

import { formatLabelColon, formatLabelValue, LABEL_COLON_KEY, LABEL_VALUE_KEY } from "../src/components/presenter/labelText"
import { flattenMessages, readMessages } from "./helpers/messages"

// v0.23 (Batch 8, module T5): sentences of the lecturer side that the code
// used to glue together. A translated label met a colon, a count met a word
// without a plural form, a verb fragment sat inside a frame. Each is one
// message now, so French and Spanish can write a whole sentence. English and
// German come out character for character as the code built them before,
// except the action errors whose old output was broken (German "konnte
// nicht starten werden", English "Failed to Simulate class the session").

type Say = (key: string, values?: Record<string, string | number>) => string
type Root = Parameters<typeof formatLabelValue>[0]

const SESSION = "pages.instructorSession"
const NB = " "

function translatorFor(locale: "en" | "de"): Say {
    return createTranslator({ locale, messages: readMessages(locale) as never }) as unknown as Say
}

test("a label and its value: the colon is in the message, en and de give what the code wrote", () => {
    for (const locale of ["en", "de"] as const) {
        const say = translatorFor(locale)
        const root = say as unknown as Root
        for (const [label, value] of [["Median", `412${NB}ms`], ["Beitritt", "Offen"], ["Laptop/PC", "12"], ["Aufgabe A", "3 · B 4"]]) {
            assert.equal(formatLabelValue(root, label, value), `${label}: ${value}`)
            assert.equal(say(LABEL_VALUE_KEY, { label, value }), `${label}: ${value}`)
            assert.equal(formatLabelColon(root, label), `${label}:`)
        }
    }
    // a translator without the message (a test's partial catalogue): the English form
    const bare = createTranslator({ locale: "en", messages: {} as never, onError: () => undefined }) as unknown as Root
    assert.equal(formatLabelValue(bare, "Median", "4"), "Median: 4")
    assert.equal(formatLabelColon(bare, "Task time"), "Task time:")
    assert.equal(LABEL_COLON_KEY, `${SESSION}.labelColon`)
})

test("action errors: one whole sentence per action, the correct old sentences unchanged", () => {
    const en = flattenMessages(readMessages("en"))
    const de = flattenMessages(readMessages("de"))
    const actions = ["start", "end", "lock", "unlock", "reset", "clone", "purge", "simulate"]
    for (const action of [...actions, "reveal"]) {
        for (const messages of [en, de]) {
            const text = messages[`${SESSION}.errors.actionFailedBy.${action}`]
            assert.ok(text && !text.includes("{"), `actionFailedBy.${action}`)
        }
    }
    for (const action of actions) {
        for (const messages of [en, de]) assert.ok(messages[`${SESSION}.errors.networkActionBy.${action}`], `networkActionBy.${action}`)
    }
    // the English the frame gave for the plain verbs
    for (const action of ["start", "end", "lock", "unlock", "reset", "clone", "purge"]) {
        assert.equal(en[`${SESSION}.errors.actionFailedBy.${action}`], `Failed to ${action} the session.`)
        assert.equal(en[`${SESSION}.errors.networkActionBy.${action}`], `Network error while trying to ${action} the session.`)
    }
    // the German network sentences that were already correct
    for (const [action, verb] of [["start", "starten"], ["end", "beenden"], ["lock", "sperren"], ["unlock", "entsperren"], ["clone", "klonen"], ["purge", "löschen"]]) {
        assert.equal(de[`${SESSION}.errors.networkActionBy.${action}`], `Netzwerkfehler beim Versuch, die Sitzung zu ${verb}.`)
    }
    // the fragments and frames are gone in every language
    for (const locale of ["en", "de", "fr", "es"]) {
        const keys = Object.keys(flattenMessages(readMessages(locale)))
        assert.deepEqual(keys.filter((key) => key.startsWith(`${SESSION}.actions.`) || key === `${SESSION}.errors.actionFailed` || key === `${SESSION}.errors.networkAction`), [], locale)
    }
})

test("the diagnostics: a device count with its word, the median width with its unit, en and de as before", () => {
    const words = { en: { laptop: "laptop/desktop", phone: "smartphone", tablet: "tablet", unknown: "unknown" }, de: { laptop: "Laptop/PC", phone: "Smartphone", tablet: "Tablet", unknown: "unbekannt" } }
    for (const locale of ["en", "de"] as const) {
        const say = translatorFor(locale)
        for (const [device, word] of Object.entries(words[locale])) {
            for (const count of [0, 1, 7, 312]) assert.equal(say(`${SESSION}.diagnostics.deviceCounts.${device}`, { count }), `${count} ${word}`)
        }
        assert.equal(say(`${SESSION}.diagnostics.metrics.medianWidthValue`, { width: String(1280) }), "1280px")
        assert.equal(say(`${SESSION}.results.presenter.reasonsLineItem`, { label: "ended early", count: 3 }), "ended early 3")
    }
})

// a guard for the files this module repaired: no colon glued after a
// translated text in JSX (`{label}: {value}`) or in a template string
test("no colon glued to a translated label in the lecturer's views", () => {
    const files = [
        ...fs.readdirSync(path.resolve(process.cwd(), "src", "components", "presenter")).filter((name) => name.endsWith(".tsx")).map((name) => path.join("src", "components", "presenter", name)),
        path.join("src", "app", "_screens", "instructor", "session", "session-page.tsx"),
        path.join("src", "app", "_screens", "instructor", "session", "projector-view.tsx"),
        path.join("src", "app", "_screens", "instructor-page.tsx")
    ]
    const glued: string[] = []
    for (const file of files) {
        fs.readFileSync(path.resolve(process.cwd(), file), "utf8").split(/\r?\n/).forEach((line, index) => {
            if (/\)\}: |\)\}:<\/|\)\}: \$\{|\)\}<\/span>: \{|Label"\)\}: `/.test(line)) glued.push(`${file}:${index + 1}`)
        })
    }
    assert.deepEqual(glued, [])
})
