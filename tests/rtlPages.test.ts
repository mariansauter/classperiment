import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { createTranslator } from "next-intl"

import { splitEmphasis } from "../src/content/support/emphasis"
import { mergeLocaleMessages } from "../src/lib/i18nMessages"
import { codeForToken, keyToken, responseIndex, type KeyLike } from "../src/lib/keys"
import { ASCII_DIGITS, LOCALE_REGISTRY, applyBidiMessages, applyBidiPageContent, applyBidiRuntimeCopy, axisEndText, bidiMessage, bidiText, dirAttribute, dirSyncSnippet, displayTag, localeInfo, ltrNumber, matchKnownLocale, numberTag, stripBidiMarks } from "../src/lib/locale"
import { toHalfWidth, typedDigits } from "../src/lib/locale/halfWidth"
import { parseMoneyAmount } from "../src/lib/locale/money"
import { matchLocale } from "../src/lib/server/resolveLocale"
import { cleanTypedCode } from "../src/lib/session/typedCode"
import { studentResultCsv } from "../src/lib/studentResultCsv"
import { parseEstimate } from "../src/lib/tasks/anchoringMaterials"
import { createKeyPressTracker } from "../src/lib/tasks/keyPressGuard"
import { formatPresenterNumber } from "../src/lib/tasks/instructorPresenter"
import { PART_OF_SENTENCE, beginsInOtherDirection } from "../src/lib/tasks/rtlText"

// Right-to-left pages (Arabic, Persian, Hebrew): direction, marks, digits,
// keys, and the guard that new chrome code uses logical classes.

const RTL = Object.values(LOCALE_REGISTRY).filter((info) => (info.dir as string) === "rtl").map((info) => info.code as string)
const LTR = Object.keys(LOCALE_REGISTRY).filter((code) => !RTL.includes(code))
const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8").replace(/\r\n/g, "\n")
const L = "\u200e"
const R = "\u200f"

test("direction: only ar, fa and he run from right to left, and only their pages get the attribute", () => {
    assert.ok(RTL.length > 0 && RTL.every((code) => ["ar", "fa", "he"].includes(code)), RTL.join())
    for (const code of RTL) assert.equal(dirAttribute(code), "rtl", code)
    for (const code of [...LTR, "nl", undefined]) assert.equal(dirAttribute(code), null, String(code))
    // a build without such a language: the inline script stays as it was
    assert.equal(dirSyncSnippet("en", ["en", "de", "el", "ja"]), "")
    assert.equal(dirSyncSnippet("en", ["en", RTL[0]]), ";document.documentElement.removeAttribute(\"dir\")")
    assert.equal(dirSyncSnippet(RTL[0], ["en", RTL[0]]), ";document.documentElement.setAttribute(\"dir\",\"rtl\")")
    assert.match(read("src/app/layout.tsx"), /\{\.\.\.\(dir \? \{ dir \} : \{\}\)\}/)
    assert.match(read("src/app/[locale]/layout.tsx"), /dirSyncSnippet\(locale, enabledLocales\(\)\)/)
    assert.match(read("src/components/brand/LangSync.tsx"), /removeAttribute\("dir"\)/)
    // the island: everything a task module draws, on a right-to-left page only
    assert.match(read("src/lib/tasks/runtimeLocalization.tsx"), /return rtl \? <div ref=\{islandRef\} className="contents keep-ltr">\{view\}<\/div> : view/)
    for (const page of ["task-page.tsx", "try-task-page.tsx"]) {
        const source = read(`src/app/_screens/${page}`)
        // the rails and the stage between them, and the progress bar
        assert.ok(source.includes('"keep-ltr mx-auto grid w-full flex-1 gap-4"'), page)
        assert.ok(source.includes('"keep-ltr absolute inset-x-0 top-0 z-20 h-1 w-full rounded-none bg-muted"'), page)
    }
})

test("tags: regional tags and the old code iw reach the three languages; digits are ASCII", () => {
    const expected: Array<[string, string]> = [["ar-EG", "ar"], ["ar-MA", "ar"], ["fa-IR", "fa"], ["fa-AF", "fa"], ["he-IL", "he"], ["iw", "he"], ["iw-IL", "he"]]
    for (const [tag, code] of expected) {
        if (!RTL.includes(code)) continue
        assert.equal(matchKnownLocale(tag), code, tag)
        assert.equal(matchLocale(tag, ["en", code as never]), code, tag)
    }
    const date = new Date(Date.UTC(2026, 11, 31, 12))
    for (const code of RTL) {
        for (const tag of [numberTag(code), displayTag(code)]) {
            for (const text of [new Intl.NumberFormat(tag).format(-1234567.89), new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(date)]) {
                assert.match(text, /[0-9]/, `${tag}: ${text}`)
                assert.doesNotMatch(text, /[\u0660-\u0669\u06f0-\u06f9\u066b\u066c]/, `${tag}: ${text}`)
            }
        }
        assert.equal(stripBidiMarks(new Intl.NumberFormat(numberTag(code)).format(1234.5)), "1,234.5", code)
    }
    for (const code of RTL) assert.equal(new Intl.DateTimeFormat(displayTag(code)).resolvedOptions().calendar, "gregory", code)
    // the pages that hand Intl the raw code keep it in every other language
    for (const code of LTR) assert.equal(displayTag(code), code)
})

test("marks: numbers, signs, ranges and inserted values keep their order", () => {
    const cases: Array<[string, string]> = [
        ["\u0646\u0635 {value} ms", `\u0646\u0635 ${L}{value} ms`],
        ["\u0646\u0635 \u22125 ms", `\u0646\u0635 ${L}\u22125 ms`],
        ["\u0646\u0635 50\u2013100", `\u0646\u0635 ${L}50\u2013100`],
        ["\u0646\u0635 3 / 24", `\u0646\u0635 ${L}3 / 24`],
        ["\u0646\u0635 95%", `\u0646\u0635 ${L}95%`],
        ["\u0646\u0635 \u00b1{limit} %", `\u0646\u0635 ${L}\u00b1{limit} %${L}`],
        // a hyphen that joins a Hebrew letter to a number is no minus sign
        ["\u05d1-5 \u05d3", `\u05d1-${L}5 \u05d3`],
        ["\u0646\u0635 {value} %", `\u0646\u0635 ${L}{value} %${L}`],
        [" % \u0646\u0635", ` %${L} \u0646\u0635`],
        ["\u0646\u0635 (% \u0646 / % \u0646)", "\u0646\u0635 (% \u0646 / % \u0646)"],
        ["CS+ \u0646 CS\u2212 \u0646", `${R}CS+${L} \u0646 CS\u2212${L} \u0646`],
        // the digit of a name
        ["\u0646\u0635 T2", "\u0646\u0635 T2"],
        // a text that begins with something else than a right-to-left letter
        ["F \u0646\u0635", `${R}F \u0646\u0635`],
        ["{name} \u0646\u0635", `${R}${L}{name} \u0646\u0635`],
        // the code puts a value after it
        ["\u0646\u0635: ", `\u0646\u0635: ${L}`],
        ["\u0646\u0635:", `\u0646\u0635:${L}`],
        // tags, addresses
        ["\u0646\u0635 <b>{n}</b>", `\u0646\u0635 <b>${L}{n}</b>`],
        ["\u0646\u0635 me@example.com, https://example.com/a?b=5", "\u0646\u0635 me@example.com, https://example.com/a?b=5"]
    ]
    for (const [from, to] of cases) {
        assert.equal(bidiMessage(from), to, JSON.stringify(from))
        assert.equal(stripBidiMarks(bidiMessage(from)), from)
    }
    for (const text of ["Press F", "", "280 ms", "{n} ms", "\u0395\u03bb"]) assert.equal(bidiMessage(text), text)
})

test("messages: the numbers of a plural have ASCII digits on every right-to-left page", () => {
    assert.match(read("src/lib/i18nRequest.ts"), /\.\.\.\(isRtlLocale\(locale\) \? \{ formats: ASCII_DIGITS \} : \{\}\)/)
    const plural = "{n, plural, =0 {\u0644\u0627} one {\u0648} other {# \u0646}}"
    assert.equal(bidiMessage(plural), `${R}{n, plural, =0 {\u0644\u0627} one {\u0648} other {${L}{n, number, latn} \u0646}}`)
    // English underneath, a select inside a plural, a # that is only a character
    assert.equal(bidiMessage("{n, plural, one {# run} other {{k, select, a {# runs} other {#}}}}"), "{n, plural, one {{n, number, latn} run} other {{k, select, a {# runs} other {#}}}}")
    assert.equal(bidiMessage("{count, number} runs, #1"), "{count, number, latn} runs, #1")
    const messages = { plural: bidiMessage(plural), english: bidiMessage("{n, plural, one {# run} other {# runs}}"), number: bidiMessage("{n, number}") }
    for (const locale of ["ar", "ar-EG", "fa", "he"]) {
        const t = createTranslator({ locale, messages, formats: ASCII_DIGITS })
        assert.equal(t("plural", { n: 1234 }), `${R}${L}1,234 \u0646`, locale)
        assert.equal(t("english", { n: 1234 }), "1,234 runs", locale)
        assert.equal(t("number", { n: 1234 }), "1,234", locale)
    }
})

test("marks: arrows and mirrored characters", () => {
    // an arrow keeps its direction
    assert.equal(bidiText("\u0623\u0632\u0631\u0642 \u2192 \u064a\u0633\u0627\u0631"), "\u0623\u0632\u0631\u0642 \u2192 \u064a\u0633\u0627\u0631")
    assert.equal(bidiText("\u064a\u0645\u064a\u0646 \u2192"), "\u064a\u0645\u064a\u0646 \u2192")
    assert.equal(bidiText("\u2190 \u064a\u0633\u0627\u0631"), "\u2190 \u064a\u0633\u0627\u0631")
    // between two numbers the text runs from left to right
    assert.equal(bidiText("\u0645\u0646 0 \u2192 6"), `\u0645\u0646 ${L}0 \u2192 ${L}6`)
    // "<" as a stimulus is never drawn as ">"
    assert.equal(bidiText("< \u2192 \u064a\u0633\u0627\u0631"), `${R}${L}<${L} \u2192 \u064a\u0633\u0627\u0631`)
    // an axis with a left and a right end: left stays on the left, both arrows keep their direction
    const axis = bidiText("\u064a\u0633\u0627\u0631 \u2190 \u0627\u0646\u062d\u0631\u0627\u0641 \u2192 \u064a\u0645\u064a\u0646")
    assert.equal(axis, `\u2066\u064a\u0633\u0627\u0631 ${L}\u2190${L} \u0627\u0646\u062d\u0631\u0627\u0641 ${L}\u2192${L} \u064a\u0645\u064a\u0646\u2069`)
})

test("marks: added when a text is loaded, for the three languages only, never to a key or a file", () => {
    const english = { a: "Press {key}", b: { c: "English only 5" } }
    for (const code of RTL) {
        const merged = mergeLocaleMessages(code, { a: "\u0646\u0635 {key}" }, english) as typeof english
        assert.equal(merged.a, `\u0646\u0635 ${L}{key}`)
        assert.equal(merged.b.c, "English only 5")
        const table = applyBidiRuntimeCopy({ exact: { "Mean: ": "\u0646\u0635: " }, substringEntries: [["5 ", "5 \u0646 "]] }, localeInfo(code))
        assert.deepEqual(table, { exact: { "Mean: ": `\u0646\u0635: ${L}` }, substringEntries: [["5 ", `${R}${L}5 \u0646 ${L}`]] })
        // the emphasis of the support page is still found in its paragraph
        const content = applyBidiPageContent({ text: "\u0646\u0635 5 \u0646\u0635\u0648\u0635 \u0647\u0646\u0627", emphasis: "5 \u0646\u0635\u0648\u0635" }, localeInfo(code))
        assert.ok(splitEmphasis(content.text, content.emphasis))
        assert.equal(ltrNumber("\u22125", code), `${L}\u22125`)
        assert.equal(formatPresenterNumber(-12.34, { format: "number", decimals: 1 }, code), `${L}\u221212.3`)
        assert.equal(studentResultCsv([[bidiText("\u0646\u0635 5:"), -2.4]], code), "\u0646\u0635 5:,-2.4\r\n")
    }
    for (const code of ["en", "de", "el", "ja"]) {
        const info = localeInfo(code)
        const table = { exact: { a: "b 5: " }, substringEntries: [] as Array<[string, string]> }
        assert.equal(applyBidiMessages(english, info), english)
        assert.equal(applyBidiRuntimeCopy(table, info), table)
        assert.equal(applyBidiPageContent(english, info), english)
        assert.equal(ltrNumber("\u22125", code), "\u22125")
    }
})

test("a paragraph inside a task that begins with a Latin letter and holds Arabic or Hebrew runs from right to left", () => {
    const he = "\u05dc\u05d7\u05e6\u05d5"
    const ar = "\u0627\u0636\u063a\u0637"
    for (const text of [`Go / No-Go: ${he} J`, `SOA ${ar}`, `d\u2032: ${ar}`, `${L}5 ms ${he}`]) assert.equal(beginsInOtherDirection(text), true, text)
    // right already, or nothing to turn: one language, digits, codes, stimuli, a text that brings its mark
    for (const text of [`${he} J`, `1. ${ar} F`, `${R}F ${he}`, "ABC123", "p < .05", "12 / 24", "<<><<", "FLOWER", "", "\u05f3"]) assert.equal(beginsInOtherDirection(text), false, text)
    const css = read("src/app/globals.css")
    assert.ok(css.includes(`html[dir="rtl"] .keep-ltr ${PART_OF_SENTENCE} {`), "the same list of inline elements as in the stylesheet")
    assert.ok(css.includes('html[dir="rtl"] .keep-ltr [data-rtl-text]::before {\n  content: "\\200f";\n}'))
    // no observer on a left-to-right page
    assert.match(read("src/lib/tasks/runtimeLocalization.tsx"), /if \(rtl && islandRef\.current\) return attachRtlText\(islandRef\.current\)/)
})

test("an assignment line keeps the left key's half on the left, and an axis end its arrow on the outer side", () => {
    const he = ["\u05e9\u05de\u05d0\u05dc: \u05d0", "\u05d9\u05de\u05d9\u05df: \u05d1"]
    const both = `\u2066\u2068${he[0]}\u2069 \u00b7 \u2068${he[1]}\u2069\u2069`
    const exact = { "Left: even \u00b7 Right: odd": he.join(" \u00b7 "), "Above 0: faster on the left \u00b7 below 0: faster on the right": he.join(" \u00b7 ") }
    for (const code of RTL) {
        const table = applyBidiRuntimeCopy({ exact, substringEntries: [] }, localeInfo(code)).exact
        assert.deepEqual(Object.values(table), [both, he.join(" \u00b7 ")], code)
        // the six lines of the SNARC task
        const lines = Array.from(read(`src/lib/tasks/runtimeCopy/${code}/snarc.ts`).matchAll(/^\s*"(Left[^"]* \u00b7 Right[^"]*)": "([^"]*)"/gm))
        assert.equal(lines.length, 6, code)
        for (const [, key, text] of lines) {
            const line = applyBidiRuntimeCopy({ exact: { [key]: text }, substringEntries: [] }, localeInfo(code)).exact[key]
            assert.match(line, /^\u2066\u2068[^\u2068\u2069]+\u2069 \u00b7 \u2068[^\u2068\u2069]+\u2069\u2069$/, `${code}: ${key}`)
            assert.equal(stripBidiMarks(line), text)
        }
        assert.equal(axisEndText(he[0], "left", code), `${L}\u2190 \u2068${he[0]}\u2069`)
        assert.equal(axisEndText(he[1], "right", code), `${L}\u2068${he[1]}\u2069 \u2192`)
    }
    for (const code of ["en", "de", "ja"]) {
        assert.equal(axisEndText("more", "left", code), "\u2190 more")
        assert.equal(axisEndText("more", "right", code), "more \u2192")
    }
    // the same line built from pieces: each half stands alone
    assert.equal(read("src/lib/tasks/emotional_face_search.tsx").match(/<bdi><AnswerWord response=\{(?:left|right)\} \/><span>: [^<]+<\/span><\/bdi>/g)?.length, 4)
    // a value with its sign behind a label that ends with a word
    assert.match(read("src/lib/tasks/font_size_jol.tsx"), /ltrNumber\(signedPoints\(summary\.calibSmall\), locale\)[\s\S]*ltrNumber\(signedPoints\(summary\.calibLarge\), locale\)/)
    // the real minus sign also behind a direction mark
    assert.equal(read("src/components/presenter/ClassGroupsCard.tsx").split("replace(/^([\\u200e\\u200f\\u061c]*)-/, `$1${PRESENTER_MINUS}`)").length, 3)
})

// key as the layout prints it, code as the keyboard names it
const press = (key: string, code: string, extra: Partial<KeyLike> = {}): KeyLike => ({ key, code, isTrusted: true, ...extra })
const LETTERS = Array.from("QWERTYUIOPASDFGHJKLZXCVBNM")
const LAYOUTS: Record<string, string[]> = {
    // Arabic (101); the B key types two letters
    arabic: [...Array.from("\u0636\u0635\u062b\u0642\u0641\u063a\u0639\u0647\u062e\u062d\u0634\u0633\u064a\u0628\u0644\u0627\u062a\u0646\u0645\u0626\u0621\u0624\u0631"), "\u0644\u0627", "\u0649", "\u0629"],
    persian: Array.from("\u0636\u0635\u062b\u0642\u0641\u063a\u0639\u0647\u062e\u062d\u0634\u0633\u06cc\u0628\u0644\u0627\u062a\u0646\u0645\u0638\u0637\u0632\u0631\u0630\u062f\u067e"),
    hebrew: Array.from("/'\u05e7\u05e8\u05d0\u05d8\u05d5\u05df\u05dd\u05e4\u05e9\u05d3\u05d2\u05db\u05e2\u05d9\u05d7\u05dc\u05da\u05d6\u05e1\u05d1\u05d4\u05e0\u05de\u05e6"),
    russian: Array.from("\u0439\u0446\u0443\u043a\u0435\u043d\u0433\u0448\u0449\u0437\u0444\u044b\u0432\u0430\u043f\u0440\u043e\u043b\u0434\u044f\u0447\u0441\u043c\u0438\u0442\u044c")
}

test("keys: with an Arabic, Persian, Hebrew or Russian layout every letter key counts by its place", () => {
    for (const [name, keys] of Object.entries(LAYOUTS)) {
        assert.equal(keys.length, LETTERS.length, name)
        keys.forEach((key, index) => assert.equal(keyToken(press(key, `Key${LETTERS[index]}`)), LETTERS[index].toLowerCase(), `${name} ${LETTERS[index]}`))
    }
    // the digit row, also where it prints Arabic-Indic or Persian digits
    assert.equal(keyToken(press("\u0663", "Digit3")), "3")
    assert.equal(keyToken(press("\u06f7", "Digit7")), "7")
    // F left, J right, and the held-key guard sees two different keys
    const fields = [["f"], ["j"]]
    assert.equal(responseIndex(press("\u0628", "KeyF"), fields), 0)
    assert.equal(responseIndex(press("\u062a", "KeyJ"), fields), 1)
    const tracker = createKeyPressTracker(() => 0)
    assert.equal(tracker.keyDown(press("\u0628", "KeyF")), true)
    assert.equal(tracker.isOtherHeld(press("\u062a", "KeyJ"), (token) => token === "f"), true)
    // a shortcut is no response
    assert.equal(keyToken(press("\u0628", "KeyF", { ctrlKey: true })), null)
})

test("keys: AZERTY, QWERTZ and Dvorak keep the printed letter", () => {
    assert.equal(keyToken(press("a", "KeyQ")), "a")
    assert.equal(keyToken(press("z", "KeyY")), "z")
    assert.equal(keyToken(press("u", "KeyF")), "u")
    // their punctuation on a letter key is no letter
    for (const [key, code] of [[",", "KeyM"], ["'", "KeyQ"], [",", "KeyW"], [".", "KeyE"], [";", "KeyZ"]]) assert.equal(keyToken(press(key, code)), null, `${key} ${code}`)
    assert.equal(codeForToken("f"), "KeyF")
})

test("typing: Arabic-Indic and Persian digits count as digits in number and code fields", () => {
    assert.equal(toHalfWidth("\u0661\u0662\u0663 \u06f4\u06f5\u066b\u06f6 \u0667\u066a"), "123 45.6 7%")
    assert.equal(typedDigits("\u06f1\u06f2\u06f3", 2), "12")
    assert.equal(parseEstimate("\u0663\u0668\u0664\u0664\u0660\u0660"), 384400)
    assert.deepEqual(parseMoneyAmount("\u06f1\u06f2\u066b\u06f5\u06f0", "en", "EUR", { maxCents: 1000000 }), { kind: "ok", cents: 1250 })
    assert.equal(cleanTypedCode("\u0668\u06f8zjdu"), "88ZJDU")
    // a code copied from a right-to-left page can carry marks
    assert.equal(cleanTypedCode(`${L}K7M2PQ${R}`), "K7M2PQ")
})

test("typing: a code typed with an Arabic, Persian or Hebrew layout becomes the Latin letters of the same keys", () => {
    for (const name of ["arabic", "hebrew"]) assert.equal(LAYOUTS[name].map((key) => cleanTypedCode(key, name === "hebrew" ? "hebr" : "arab")).join(""), LETTERS.join(""), name)
    // the older Persian layout has the Arabic letter of the Z key on M, so M is the one key two layouts disagree on
    assert.equal(LAYOUTS.persian.map((key) => cleanTypedCode(key)).join(""), LETTERS.join(""), "persian")
    // letter by letter, as the field cleans while the student types
    let field = ""
    for (const key of ["8", "8", "\u05d6", "\u05d7", "\u05d2", "\u05d5"]) field = cleanTypedCode(field + key)
    assert.equal(field, "88ZJDU")
})

// The chrome (src/app and src/components) mirrors through logical classes. A
// new ml-, pr-, left- or text-left there would stay on its side on an Arabic
// page. text-left is written "text-left rtl:text-right" (see below). Left on
// purpose: a centred element (left-1/2), and the files below.
const PHYSICAL = /^(?:[^\s"'`]+:)?-?(?:m[lr]|p[lr]|scroll-[mp][lr]|left|right|border-[lr]|rounded-[lr]|rounded-[tb][lr])-(?:\[[^\]]+\]|\d[\d./]*|px|auto|full)$|^(?:[^\s"'`]+:)?(?:text-(?:left|right)|border-[lr]|rounded-[lr])$|^(?:[^\s"'`]+:)?(?:space-x|divide-x)-/
const KEEPS_SIDES = [
    // English only, for the owner
    "src/app/admin/stats/page.tsx",
    // the pill keeps clear of the text in the poster, a picture; the triangle of "play"
    "src/components/landing/LandingVideo.tsx",
    // a figure
    "src/components/tasks/ShareBars.tsx"
]
test("guard: the chrome uses logical classes (ms-, pe-, start-, text-end), not physical ones", () => {
    const walk = (dir: string): string[] => fs.readdirSync(path.resolve(process.cwd(), dir), { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(`${dir}/${entry.name}`) : entry.name.endsWith(".tsx") ? [`${dir}/${entry.name}`] : []))
    const found: string[] = []
    for (const file of [...walk("src/app"), ...walk("src/components")]) {
        if (KEEPS_SIDES.includes(file)) continue
        read(file).split("\n").forEach((line, index) => {
            if (/^\s*(?:\/\/|\*|\/\*|\{\/\*)/.test(line)) return
            // centred elements, and the axis line of the rankings plot (inside .keep-ltr)
            if (/(?:left|right)-1\/2|-left-3\.5 -right-3\.5/.test(line)) return
            // text-left with its partner: a table header inherits "left" but not "start"
            for (const token of line.replace(/text-left rtl:text-right/g, "").split(/[\s"'`]+/)) if (PHYSICAL.test(token)) found.push(`${file}:${index + 1} ${token}`)
        })
    }
    assert.deepEqual(found, [])
})

test("globals.css: the right-to-left rules never match on a left-to-right page", () => {
    const css = read("src/app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "")
    const start = css.indexOf('@font-face {\n  font-family: "Public Sans Latin";')
    assert.ok(start > 0)
    const section = css.slice(start, css.indexOf(".page-transition {", start))
    const selectors = Array.from(section.matchAll(/([^{}]+)\{/g), (match) => match[1].trim())
    for (const selector of selectors) {
        assert.ok(selector === "@font-face" || /^(?:html\[data-script="(?:arab|hebr)"\]|\[data-script="arab"\]|html\[dir="rtl"\]|html:not\(\[dir="rtl"\]\) body :is\(\[lang="ar"\]|body :is\(\[lang="ar"\])/.test(selector), selector)
    }
    // no layout property but direction and the list indent: the geometry of a task cannot move
    const island = Array.from(section.matchAll(/([^{}]+)\{([^{}]*)\}/g)).filter((match) => match[1].includes(".keep-ltr") && !match[1].includes(":not(.keep-ltr"))
    assert.ok(island.length >= 5)
    for (const [, selector, body] of island) for (const property of Array.from(body.matchAll(/([a-z-]+):/g), (match) => match[1])) {
        assert.ok(["direction", "unicode-bidi", "text-align", "letter-spacing"].includes(property) || selector.includes(".list-disc") || selector.includes("[data-rtl-text]::before") || (property === "flex-direction" && selector.includes(":is(li, p, dl > div)")), `${selector}: ${property}`)
    }
})
