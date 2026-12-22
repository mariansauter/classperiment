import assert from "node:assert/strict"
import path from "node:path"
import test from "node:test"

import { getPageContent, PAGE_MODULES } from "../src/content"
import { mergeLocaleMessages } from "../src/lib/i18nMessages"
import { localeInfo } from "../src/lib/locale/info"
import {
    KEY_NAME_TOKENS,
    PSEUDO_CLOSE,
    PSEUDO_OPEN,
    PSEUDO_SYLLABLE,
    applyPseudoMessages,
    applyPseudoPageContent,
    applyPseudoRuntimeCopy,
    isNestingSubstringKey,
    isPseudoRuntimeValue,
    pseudoExpansionRate,
    pseudoMessage,
    pseudoText
} from "../src/lib/locale/pseudo"
import { applyRuntimeReplacements, lookupRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy/index"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { flattenMessages, readMessages } from "./helpers/messages"

// v0.22.0 (Batch 7, W4): the invariants of the pseudo locale fr-XA, an
// in-memory transform of English (src/lib/locale/pseudo.ts) that exists only
// in a preview build listing it. Never a file, never production.

interface IcuResult {
    ok: boolean
    error: string | null
    args: string[]
    tags: string[]
    selectors: { arg: string; type: string; keys: string[] }[]
}
const icu = require(path.resolve(process.cwd(), "scripts", "i18n", "icu.cjs")) as { parseIcu(text: string): IcuResult }

const PSEUDO = localeInfo("fr-XA")
const EN_INFO = localeInfo("en")
const DE_INFO = localeInfo("de")
const english = readMessages("en")
const englishLeaves = flattenMessages(english)
const pseudoTree = mergeLocaleMessages("fr-XA", null, english)
const pseudoLeaves = flattenMessages(pseudoTree)
const SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]

const WHOLE_LINK = /^(?:(?:https?:\/\/|www\.)\S+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})$/
const DIGIT_TOKENS = /[\p{L}\p{N}_]*\p{N}[\p{L}\p{N}_.,]*/gu

function count(haystack: string, needle: string): number {
    return haystack.split(needle).length - 1
}

test("pseudo locale: the registry entry is the pseudo one (fr-XA, status pseudo, French numbers)", () => {
    assert.equal(PSEUDO.code, "fr-XA")
    assert.equal(PSEUDO.status, "pseudo")
    assert.equal(PSEUDO.numberTag, "fr-FR")
})

test("pseudo locale: identity for the live locales (the same object comes back)", () => {
    const table = lookupRuntimeReplacementTable("de", "flanker", "instructions")
    const content = PAGE_MODULES.support.en.content
    for (const info of [EN_INFO, DE_INFO]) {
        assert.equal(applyPseudoMessages(english, info), english)
        assert.equal(applyPseudoRuntimeCopy(table, info), table)
        assert.equal(applyPseudoPageContent(content, info), content)
    }
    // the loader path for en and de never reaches the transform
    assert.equal(mergeLocaleMessages("en", null, english), english)
    const german = readMessages("de")
    assert.equal(flattenMessages(mergeLocaleMessages("de", german, english))["pages.try.intro.startButton"], flattenMessages(german)["pages.try.intro.startButton"])
})

test("pseudo locale: deterministic", () => {
    assert.deepEqual(applyPseudoMessages(english, PSEUDO), applyPseudoMessages(english, PSEUDO))
    for (const text of ["Start the task", "{count, plural, one {# trial} other {# trials}} left", "Press F for left and J for right."]) {
        assert.equal(pseudoMessage(text), pseudoMessage(text))
        assert.equal(pseudoText(text), pseudoText(text))
    }
})

test("pseudo locale: brackets, accents and the length rule on plain texts", () => {
    assert.equal(pseudoText("Start"), `${PSEUDO_OPEN}Štàrt${PSEUDO_SYLLABLE}${PSEUDO_CLOSE}`)
    assert.equal(pseudoText("  Done  "), `  ${PSEUDO_OPEN}Døñé${PSEUDO_SYLLABLE}${PSEUDO_CLOSE}  `)
    assert.equal(pseudoText("oe Oe OE"), `${PSEUDO_OPEN}œ Œ Œ${PSEUDO_SYLLABLE.repeat(2)}${PSEUDO_CLOSE}`)
    const samples = [
        "Go",
        "Continue",
        "Start the practice",
        "Respond as fast as you can",
        "Look at the cross in the middle of the screen and wait for it.",
        "Your answers stay on this device until you decide to share a short summary with the class, which you can always skip."
    ]
    for (const text of samples) {
        const out = pseudoText(text)
        assert.ok(out.startsWith(PSEUDO_OPEN) && out.endsWith(PSEUDO_CLOSE), out)
        // accents keep the length, except that "oe" becomes one letter
        const core = text.length - count(text.toLowerCase(), "oe")
        const padding = out.length - 2 - core
        const target = text.length * pseudoExpansionRate(text.length)
        assert.ok(Math.abs(padding - target) <= PSEUDO_SYLLABLE.length, `${text}: padding ${padding}, target ${target}`)
        assert.ok(padding >= PSEUDO_SYLLABLE.length, text)
    }
    assert.equal(pseudoExpansionRate(10), 1)
    assert.equal(pseudoExpansionRate(11), 0.8)
    assert.equal(pseudoExpansionRate(21), 0.6)
    assert.equal(pseudoExpansionRate(31), 0.4)
    assert.equal(pseudoExpansionRate(71), 0.3)
})

test("pseudo locale: key letters, key names, numbers, URLs and e-mail addresses stay as they are", () => {
    assert.match(pseudoText("Press F for left and J for right."), / F .* J /)
    assert.match(pseudoText("Press Space to start"), /Space/)
    assert.match(pseudoText("p < .001 with 1 234,5 points and 95 % of 2AFC trials"), /p < \.001 .*1 234,5 .*95 % .*2AFC/)
    assert.match(pseudoText("Write to marian.sauter@uni-ulm.de or visit https://classperiment.com/en/news."), /marian\.sauter@uni-ulm\.de .*https:\/\/classperiment\.com\/en\/news\./)
    // a whole URL or address is returned unchanged
    assert.equal(pseudoText("https://..."), "https://...")
    assert.equal(pseudoText("someone@example.org"), "someone@example.org")
    // the key names are the letter tokens of the English common.keys.* labels
    const keyLabels = Object.entries(englishLeaves).filter(([key]) => key.startsWith("common.keys.")).map(([, value]) => value)
    const tokens = [...new Set(keyLabels.flatMap((label) => label.match(/\p{L}+/gu) ?? []))].sort()
    assert.deepEqual([...KEY_NAME_TOKENS].sort(), tokens)
})

test("pseudo locale: ICU syntax and rich-text tags untouched at every depth", () => {
    const nested = "{count, plural, =0 {No answer} one {# answer from {name}} other {# answers, <b>{share, number, ::percent}</b> correct}}"
    const padding = new RegExp(`^(?:${PSEUDO_SYLLABLE})+${PSEUDO_CLOSE}$`)
    const out = pseudoMessage(nested)
    const head = `${PSEUDO_OPEN}{count, plural, =0 {Ñø àñšwér} one {# àñšwér frøm {name}} other {# àñšwérš, <b>{share, number, ::percent}</b> çørréçt}}`
    assert.ok(out.startsWith(head), out)
    assert.match(out.slice(head.length), padding)
    const quoted = pseudoMessage("It''s {name}'s turn: '{'literal'}'")
    const quotedHead = `${PSEUDO_OPEN}It''š {name}'š turñ: '{'litéràl'}'`
    assert.ok(quoted.startsWith(quotedHead), quoted)
    assert.match(quoted.slice(quotedHead.length), padding)
    assert.equal(pseudoMessage("<link>Privacy policy</link>"), `${PSEUDO_OPEN}<link>Privàçy pøliçy</link>${PSEUDO_SYLLABLE.repeat(3)}${PSEUDO_CLOSE}`)
})

test("pseudo locale: every message of messages/en.json still parses, with the same arguments, tags and branches", () => {
    assert.deepEqual(Object.keys(pseudoLeaves), Object.keys(englishLeaves))
    const problems: string[] = []
    for (const [key, source] of Object.entries(englishLeaves)) {
        const transformed = pseudoLeaves[key]
        const before = icu.parseIcu(source)
        const after = icu.parseIcu(transformed)
        if (!before.ok) {
            problems.push(`${key}: English does not parse (${before.error})`)
            continue
        }
        if (!after.ok) problems.push(`${key}: ${after.error} in ${transformed}`)
        else {
            if (JSON.stringify(after.args) !== JSON.stringify(before.args)) problems.push(`${key}: arguments ${before.args} -> ${after.args}`)
            if (JSON.stringify(after.tags) !== JSON.stringify(before.tags)) problems.push(`${key}: tags ${before.tags} -> ${after.tags}`)
            if (JSON.stringify(after.selectors) !== JSON.stringify(before.selectors)) problems.push(`${key}: branches changed`)
        }
        // every placeholder and tag exactly as often as before
        for (const name of before.args) {
            const uses = (text: string) => text.split(/\{\s*/).slice(1).filter((rest) => rest.startsWith(name) && /^\s*[,}]/.test(rest.slice(name.length))).length
            if (uses(transformed) !== uses(source)) problems.push(`${key}: {${name}} ${uses(source)} -> ${uses(transformed)}`)
        }
        for (const tag of new Set(source.match(/<\/?[A-Za-z][\w-]*>/g) ?? [])) {
            if (count(transformed, tag) !== count(source, tag)) problems.push(`${key}: ${tag} ${count(source, tag)} -> ${count(transformed, tag)}`)
        }
    }
    assert.deepEqual(problems, [])
})

test("pseudo locale: no message without brackets, numbers and key letters unchanged", () => {
    const problems: string[] = []
    for (const [key, source] of Object.entries(englishLeaves)) {
        const transformed = pseudoLeaves[key]
        const core = source.trim()
        if (core === "" || WHOLE_LINK.test(core)) {
            if (transformed !== source) problems.push(`${key}: a link or empty text changed`)
            continue
        }
        if (!transformed.trim().startsWith(PSEUDO_OPEN) || !transformed.trim().endsWith(PSEUDO_CLOSE)) problems.push(`${key}: no brackets`)
        const digitsBefore = source.match(DIGIT_TOKENS) ?? []
        const digitsAfter = transformed.match(DIGIT_TOKENS) ?? []
        if (JSON.stringify(digitsAfter) !== JSON.stringify(digitsBefore)) problems.push(`${key}: numbers ${digitsBefore} -> ${digitsAfter}`)
        const lettersBefore = source.match(/(?<![\p{L}\p{N}])\p{Lu}(?![\p{L}\p{N}])/gu) ?? []
        const lettersAfter = transformed.match(/(?<![\p{L}\p{N}])\p{Lu}(?![\p{L}\p{N}])/gu) ?? []
        for (const letter of new Set(lettersBefore)) {
            if (count(lettersAfter.join(" "), letter) < count(lettersBefore.join(" "), letter)) problems.push(`${key}: key letter ${letter} lost`)
        }
    }
    assert.deepEqual(problems, [])
    // the hand keys are transformed like every message (the notice sentence of the legal pages too)
    assert.ok(pseudoLeaves["common.legalFallbackNotice"].startsWith(PSEUDO_OPEN))
    assert.ok(pseudoLeaves["common.keys.space"].startsWith(`${PSEUDO_OPEN}Space`))
})

test("pseudo locale: runtime copy transforms only values with a space or sentence punctuation", () => {
    assert.equal(isPseudoRuntimeValue("SCHNELL"), false)
    assert.equal(isPseudoRuntimeValue("Correct!"), true)
    assert.equal(isPseudoRuntimeValue(" of "), false)
    assert.equal(isPseudoRuntimeValue("Press F"), true)
    let transformed = 0
    let kept = 0
    for (const taskName of Object.keys(taskDefinitions)) {
        for (const section of SECTIONS) {
            const reference = lookupRuntimeReplacementTable("de", taskName, section)
            const pseudo = lookupRuntimeReplacementTable("fr-XA", taskName, section)
            // the same keys as the reference locale, in the same order
            assert.deepEqual(Object.keys(pseudo.exact), Object.keys(reference.exact), `${taskName}/${section}`)
            assert.deepEqual(pseudo.substringEntries.map(([key]) => key), reference.substringEntries.map(([key]) => key), `${taskName}/${section}`)
            const pairs: Array<[string, string, boolean]> = [
                ...Object.entries(pseudo.exact).map(([key, value]) => [key, value, false] as [string, string, boolean]),
                ...pseudo.substringEntries.map(([key, value]) => [key, value, true] as [string, string, boolean])
            ]
            for (const [key, value, isSubstring] of pairs) {
                if (isSubstring && isNestingSubstringKey(key)) {
                    assert.equal(value, key, `${taskName}/${section}: a substring key that would nest stays (${key})`)
                    kept += 1
                } else if (isPseudoRuntimeValue(key)) {
                    assert.equal(value, pseudoText(key), `${taskName}/${section}: ${key}`)
                    transformed += 1
                } else {
                    assert.equal(value, key, `${taskName}/${section}: a single word changed (${key})`)
                    kept += 1
                }
            }
        }
    }
    assert.ok(transformed > 1000, `transformed ${transformed}`)
    assert.ok(kept > 0, `kept ${kept}`)
    // cached: the same table object for the same task and section
    assert.equal(lookupRuntimeReplacementTable("fr-XA", "flanker", "runner"), lookupRuntimeReplacementTable("fr-XA", "flanker", "runner"))
})

test("pseudo locale: the runtime copy never nests brackets (exact value, then the substring pass)", () => {
    assert.equal(isNestingSubstringKey("A:"), true)
    assert.equal(isNestingSubstringKey("Time A:"), false)
    let checked = 0
    for (const taskName of Object.keys(taskDefinitions)) {
        for (const section of SECTIONS) {
            const pseudo = lookupRuntimeReplacementTable("fr-XA", taskName, section)
            for (const source of [...Object.keys(pseudo.exact), ...pseudo.substringEntries.map(([key]) => key)]) {
                const shown = applyRuntimeReplacements(source, pseudo)
                let depth = 0
                for (const char of shown) {
                    if (char === PSEUDO_OPEN) depth += 1
                    else if (char === PSEUDO_CLOSE) depth -= 1
                    assert.ok(depth <= 1 && depth >= 0, `${taskName}/${section}: ${JSON.stringify(source)} -> ${shown}`)
                }
                assert.equal(depth, 0, `${taskName}/${section}: ${JSON.stringify(source)} -> ${shown}`)
                checked += 1
            }
        }
    }
    assert.ok(checked > 13000, `checked ${checked}`)
    // the four-deck summary label of the review finding: one bracket pair
    const deck = lookupRuntimeReplacementTable("fr-XA", "four_deck_learning", "summary")
    assert.equal(applyRuntimeReplacements("A: frequent losses, unfavourable", deck).split(PSEUDO_OPEN).length, 2)
})

test("pseudo locale: legal pages are never transformed; support and news are", () => {
    for (const page of ["privacy", "impressum", "accessibility"] as const) {
        const result = getPageContent(page, "fr-XA")
        assert.equal(result.content, PAGE_MODULES[page].en.content, page)
        assert.equal(result.contentLocale, "en")
        assert.equal(result.legalNotice, true)
    }
    for (const page of ["support", "news"] as const) {
        const result = getPageContent(page, "fr-XA")
        assert.notEqual(result.content, PAGE_MODULES[page].en.content)
        assert.equal(result.contentLocale, "fr-XA")
        assert.equal(result.fallback, false)
        assert.equal(result.legalNotice, false)
        const leaves = Object.values(flattenMessages(result.content))
        assert.ok(leaves.length > 5)
        for (const leaf of leaves) assert.ok(leaf.startsWith(PSEUDO_OPEN) && leaf.endsWith(PSEUDO_CLOSE), leaf)
        // cached per module
        assert.equal(getPageContent(page, "fr-XA").content, result.content)
    }
    // v0.27: the support page's contact address is a constant (SUPPORT_CONTACT_EMAIL),
    // not a text, so the transform never reaches it; the emphasis of "why" no
    // longer matches its transformed paragraph, which then shows plain
    assert.doesNotMatch(JSON.stringify(getPageContent("support", "fr-XA").content), /@/)
    const why = getPageContent("support", "fr-XA").content.why
    assert.equal(why.paragraphs.some((paragraph) => paragraph.includes(why.emphasis)), false)
    // en and de are untouched
    assert.equal(getPageContent("support", "en").content, PAGE_MODULES.support.en.content)
    assert.equal(getPageContent("support", "de").content, PAGE_MODULES.support.de.content)
})
