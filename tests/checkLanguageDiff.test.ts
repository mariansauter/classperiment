import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

// v0.22.0 (Batch 7, W4): scripts/i18n/checkLanguageDiff.cjs, the check of the
// "add a language" probe: everything a new language needs is data, so the
// diff of such a change may touch only the paths of the data allowlist and
// add only registration lines to the content indexes. Fixture diff lists here;
// the script itself reads git.

type Texts = { oldText: string | null; newText: string | null }
interface CheckModule {
    REGISTRATION_FILES: string[]
    GENERATED_FILES: string[]
    DATA_REGION_FILES: Record<string, unknown>
    offendingPaths(paths: string[], code: string): string[]
    registrationProblems(file: string, diffText: string, code: string): string[]
    dataRegionProblems(file: string, diffText: string, oldText: string | null, newText: string | null): string[]
    materialDataBlocks(text: string): Array<[number, number]>
    materialProblems(file: string, diffText: string, oldText: string | null, newText: string | null): string[]
    checkLanguageDiff(paths: string[], code: string, readDiff: (file: string) => string, readTexts?: (file: string) => Texts): string[]
    main(argv: string[]): number
    withoutEntries(line: string, code: string): string
}
const check = require(path.resolve(process.cwd(), "scripts", "i18n", "checkLanguageDiff.cjs")) as CheckModule
const runtimeCopyIndex = require(path.resolve(process.cwd(), "scripts", "i18n", "generateRuntimeCopyIndex.cjs")) as { OUTPUTS: Record<string, string> }
const materialIndex = require(path.resolve(process.cwd(), "scripts", "i18n", "generateMaterialIndex.cjs")) as { OUTPUT: string }

// what a French probe touches (DoD point 4: registry row, a messages file, a
// task catalogue file, one runtime-copy file, a material variant, a news overlay)
const PROBE_PATHS = [
    "src/lib/locale/registry.ts",
    "messages/fr.json",
    "scripts/i18n/tasks/fr.cjs",
    "scripts/i18n/status/fr.status.json",
    "scripts/i18n/status/fr.source.json",
    "src/lib/tasks/runtimeCopy/fr/flanker.ts",
    "src/lib/tasks/runtimeCopy/fr/_shared.ts",
    "src/lib/tasks/runtimeCopy/locales.ts",
    "src/lib/tasks/runtimeCopy/all.ts",
    "src/lib/tasks/wasonSelectionMaterials.ts",
    "src/lib/tasks/material/languages.ts",
    "src/content/support/fr.ts",
    "src/content/news/overlays/fr.ts",
    "src/content/index.ts",
    "src/content/news/overlays/index.ts",
    "CHANGELOG.md"
]

const CONTENT_INDEX_DIFF = [
    "--- a/src/content/index.ts",
    "+++ b/src/content/index.ts",
    "@@ -19,0 +20 @@",
    '+import * as supportFr from "./support/fr"',
    "@@ -39 +40 @@",
    "-    support: { en: supportEn, de: supportDe },",
    "+    support: { en: supportEn, de: supportDe, fr: supportFr },"
].join("\n")

const OVERLAY_INDEX_DIFF = [
    "--- a/src/content/news/overlays/index.ts",
    "+++ b/src/content/news/overlays/index.ts",
    "@@ -2,0 +3 @@",
    'import { overlay as fr } from "./fr"'.replace(/^/, "+"),
    "@@ -9 +10 @@",
    "-export const NEWS_OVERLAYS: Partial<Record<AppLocale, NewsOverlay>> = {}",
    "+export const NEWS_OVERLAYS: Partial<Record<AppLocale, NewsOverlay>> = { fr }"
].join("\n")

const diffs: Record<string, string> = {
    "src/content/index.ts": CONTENT_INDEX_DIFF,
    "src/content/news/overlays/index.ts": OVERLAY_INDEX_DIFF
}

// a material module of the probe list, unchanged in this fixture (its own tests are below)
const readProbeTexts = (file: string): Texts => {
    const text = fs.existsSync(path.resolve(process.cwd(), file)) ? fs.readFileSync(path.resolve(process.cwd(), file), "utf8") : null
    return { oldText: text, newText: text }
}

test("checkLanguageDiff: a French probe touches data paths only", () => {
    assert.deepEqual(check.checkLanguageDiff(PROBE_PATHS, "fr", (file) => diffs[file] ?? "", readProbeTexts), [])
})

test("checkLanguageDiff: code paths and another language's files are offending", () => {
    const paths = [
        ...PROBE_PATHS,
        "src/lib/tasks/flanker.tsx",
        "src/lib/tasks/material/resolve.ts",
        "messages/es.json",
        "src/lib/tasks/runtimeCopy/es/flanker.ts",
        "package.json",
        "scripts\\i18n\\tasks\\fr.cjs"
    ]
    assert.deepEqual(check.offendingPaths(paths, "fr"), [
        "src/lib/tasks/flanker.tsx",
        "src/lib/tasks/material/resolve.ts",
        "messages/es.json",
        "src/lib/tasks/runtimeCopy/es/flanker.ts",
        "package.json"
    ])
})

test("checkLanguageDiff: a registration file may only gain the language's imports and entries", () => {
    assert.deepEqual(check.registrationProblems("src/content/index.ts", CONTENT_INDEX_DIFF, "fr"), [])
    assert.deepEqual(check.registrationProblems("src/content/news/overlays/index.ts", OVERLAY_INDEX_DIFF, "fr"), [])
    // an entry on its own line, a quoted region code
    const multiline = ["@@ -40,0 +41 @@", "+    fr: privacyFr,"].join("\n")
    assert.deepEqual(check.registrationProblems("src/content/index.ts", multiline, "fr"), [])
    const region = ['+import * as supportPtBr from "./support/pt-BR"', "-    support: { en: supportEn, de: supportDe },", '+    support: { en: supportEn, de: supportDe, "pt-BR": supportPtBr },'].join("\n")
    assert.deepEqual(check.registrationProblems("src/content/index.ts", region, "pt-BR"), [])
    // anything else is refused: another change on a touched line, foreign code, another language
    const sneaky = ["-    support: { en: supportEn, de: supportDe },", "+    support: { en: supportFr, de: supportDe, fr: supportFr },"].join("\n")
    // the old line has no counterpart, and the new line is not a plain entry
    assert.equal(check.registrationProblems("src/content/index.ts", sneaky, "fr").length, 2)
    const code = ["+export const LEGAL_FALLBACK_FR = true", '+import * as supportEs from "./support/es"'].join("\n")
    assert.equal(check.registrationProblems("src/content/index.ts", code, "fr").length, 2)
    const removal = ["-    news: { en: newsEn, de: newsDe }"].join("\n")
    assert.equal(check.registrationProblems("src/content/index.ts", removal, "fr").length, 1)
    // the whole check names the file
    assert.match(check.checkLanguageDiff(["src/content/index.ts"], "fr", () => sneaky).join("\n"), /src\/content\/index\.ts: changed line/)
})

test("checkLanguageDiff: the generated indexes are the ones the generators write", () => {
    const generated = [...Object.values(runtimeCopyIndex.OUTPUTS), materialIndex.OUTPUT].map((file) => file.replace(/\\/g, "/")).sort()
    assert.deepEqual([...check.GENERATED_FILES].sort(), generated)
    assert.deepEqual(check.offendingPaths(check.GENERATED_FILES, "fr"), [])
})

// notices.ts mixes the notice sentences (data) with materialNoticeFor (code)
const NOTICES_OLD = [
    "import { pickText } from \"../../locale/content\"",
    "export interface MaterialNoticeSpec {",
    "    text: Localized<string>",
    "}",
    "",
    "const GERMAN_WORDS_EN = \"Task language: German.\"",
    "export const MATERIAL_NOTICES = {",
    "    affective_priming: { show: \"always\", text: { en: GERMAN_WORDS_EN, de: GERMAN_WORDS_DE } }",
    "}",
    "",
    "export function materialNoticeFor(taskName: string, uiLocale: string) {",
    "    return pickText(spec.text, code)",
    "}"
].join("\n")
const NOTICES_DATA = NOTICES_OLD.replace(
    "const GERMAN_WORDS_EN = \"Task language: German.\"",
    "const GERMAN_WORDS_EN = \"Task language: German.\"\nconst GERMAN_WORDS_FR = \"Langue de la tâche : allemand.\""
).replace("de: GERMAN_WORDS_DE } }", "de: GERMAN_WORDS_DE, fr: GERMAN_WORDS_FR } }")
const NOTICES_DATA_DIFF = ["@@ -6,0 +7 @@", "+const GERMAN_WORDS_FR = \"Langue de la tâche : allemand.\"", "@@ -8 +9 @@", "-    affective_priming: { show: \"always\", text: { en: GERMAN_WORDS_EN, de: GERMAN_WORDS_DE } }", "+    affective_priming: { show: \"always\", text: { en: GERMAN_WORDS_EN, de: GERMAN_WORDS_DE, fr: GERMAN_WORDS_FR } }"].join("\n")
const NOTICES_CODE = NOTICES_OLD.replace("pickText(spec.text, code)", "pickText(spec.text, \"fr\")")
const NOTICES_CODE_DIFF = ["@@ -12 +12 @@", "-    return pickText(spec.text, code)", "+    return pickText(spec.text, \"fr\")"].join("\n")

test("checkLanguageDiff: notices.ts may change in its data region only", () => {
    const file = "src/lib/tasks/material/notices.ts"
    assert.deepEqual(check.dataRegionProblems(file, NOTICES_DATA_DIFF, NOTICES_OLD, NOTICES_DATA), [])
    assert.deepEqual(
        check.checkLanguageDiff([file], "fr", () => NOTICES_DATA_DIFF, () => ({ oldText: NOTICES_OLD, newText: NOTICES_DATA })),
        []
    )
    // the live-locale branch of materialNoticeFor is code
    const code = check.checkLanguageDiff([file], "fr", () => NOTICES_CODE_DIFF, () => ({ oldText: NOTICES_OLD, newText: NOTICES_CODE }))
    assert.equal(code.length, 2)
    assert.match(code.join("\n"), /outside the data region/)
    // code smuggled into the data region
    const arrow = ["@@ -6,0 +7 @@", "+const PICK = (x: string) => x"].join("\n")
    const withArrow = NOTICES_OLD.replace("const GERMAN_WORDS_EN = \"Task language: German.\"", "const GERMAN_WORDS_EN = \"Task language: German.\"\nconst PICK = (x: string) => x")
    assert.match(check.dataRegionProblems(file, arrow, NOTICES_OLD, withArrow).join("\n"), /code in the data region/)
    // deleting the file is not data
    assert.deepEqual(check.checkLanguageDiff([file], "fr", () => "", () => ({ oldText: NOTICES_OLD, newText: null })), [`${file}: deleted`])
})

// a unified diff without context (git diff -U0) of two texts, for the fixtures
function diffU0(oldText: string, newText: string): string {
    const a = oldText.split(/\r?\n/)
    const b = newText.split(/\r?\n/)
    const lcs: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
    const out: string[] = []
    let i = 0
    let j = 0
    while (i < a.length || j < b.length) {
        if (i < a.length && j < b.length && a[i] === b[j]) {
            i += 1
            j += 1
            continue
        }
        const removed: string[] = []
        const added: string[] = []
        const oldStart = i + 1
        const newStart = j + 1
        while ((i < a.length || j < b.length) && !(i < a.length && j < b.length && a[i] === b[j])) {
            if (j >= b.length || (i < a.length && lcs[i + 1][j] >= lcs[i][j + 1])) removed.push(a[i++])
            else added.push(b[j++])
        }
        out.push(`@@ -${removed.length > 0 ? oldStart : oldStart - 1},${removed.length} +${added.length > 0 ? newStart : newStart - 1},${added.length} @@`, ...removed.map((line) => `-${line}`), ...added.map((line) => `+${line}`))
    }
    return out.join("\n")
}

function replaceOnce(text: string, pattern: RegExp, replacement: string): string {
    assert.equal((text.match(new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : pattern.flags + "g")) ?? []).length, 1, `${pattern} occurs once`)
    return text.replace(pattern, replacement)
}

// v0.22.0 (Batch 7, X2; owner decision 29): a *Materials.ts file may change in
// its data blocks only. eorProbe() is the Italian probe's change to the
// ease-of-retrieval material: the language union widened, a version, a
// template constant, the material constant (with the function its texts use)
// and the spec's variant entry. The fixtures patch the files as they are on
// disk, so they must not assume which languages a file holds: they add a
// language the file does not have yet (Italian, or the next free code once
// the file has Italian, as in the control with the probe applied) after
// whichever entry is the last one.
const EOR_FILE = "src/lib/tasks/easeOfRetrievalMaterials.ts"
const EOR_OLD = fs.readFileSync(path.resolve(process.cwd(), EOR_FILE), "utf8")
const EOL = EOR_OLD.includes("\r\n") ? "\r\n" : "\n"
const PROBE_CODES = ["it", "pt", "nl", "sv", "pl"]
function freeCode(taken: (code: string) => boolean): string {
    const code = PROBE_CODES.find((candidate) => !taken(candidate))
    assert.ok(code, "a probe language the file does not have yet")
    return code
}
const EOR_PROBE = freeCode((code) => EOR_OLD.includes(`"${code}"`))
function eorProbe(): string {
    const code = EOR_PROBE
    const upper = code.toUpperCase()
    let text = EOR_OLD
    text = replaceOnce(text, /^(export type EorLanguage = ".*")$/m, `$1 | "${code}"`)
    text = replaceOnce(text, /^(export const EOR_MATERIAL_VERSIONS\b.*) \}$/m, `$1, ${code}: "eor-${code}-1" }`)
    text = replaceOnce(text, /^(const DE_TEMPLATE = .*)$/m, `$1${EOL}const ${upper}_TEMPLATE = "Ricorda {count} situazioni diverse in cui hai difeso chiaramente ciò che volevi."`)
    text = replaceOnce(text, /^\/\/ the material registry's spec/m, [
        `// probe: a translation of the English texts (eor-${code}-1)`,
        `const ${upper}: EorMaterial = {`,
        '    numberWords: { three: "tre", eight: "otto" },',
        `    recallInstruction: (group) => fill(${upper}_TEMPLATE, ${upper}.numberWords[group]),`,
        '    privacy: "Le tue parole chiave servono solo a te.",',
        '    self: { question: "Quanto si applica a te?", statement: "Difendo chiaramente ciò che voglio.", anchors: { low: "per niente", middle: "in parte", high: "del tutto" } },',
        '    ease: { question: "Quanto è stato facile?", anchors: { low: "molto difficile", high: "molto facile" } }',
        "}",
        "",
        "// the material registry's spec"
    ].join(EOL))
    // the variant list's last entry is the one without a comma
    text = replaceOnce(text, /^( +\{ language: "[^"]+", version: [^,]+, material: \w+ \})$/m, `$1,${EOL}        { language: "${code}", version: EOR_MATERIAL_VERSIONS.${code}, material: ${upper} }`)
    return text
}

test("checkLanguageDiff: a material module may change in its data blocks only (the Italian probe's variant passes)", () => {
    const blocks = check.materialDataBlocks(EOR_OLD)
    const lines = EOR_OLD.split(/\r?\n/)
    const blockOf = (pattern: RegExp) => {
        const line = lines.findIndex((text) => pattern.test(text)) + 1
        return blocks.some(([first, last]) => line >= first && line <= last)
    }
    for (const data of [/^export type EorLanguage /, /^export const EOR_MATERIAL_VERSIONS/, /^const DE_TEMPLATE/, /^const DE: EorMaterial/, /^ +variants: \[/, /^ +\{ language: "en", version: /]) assert.ok(blockOf(data), String(data))
    for (const code of [/^import /, /^function fill/, /^const EOR_LANGUAGES/, /^export function getEorMaterial/, /^export type EorGroup/, /^export const EOR_GROUPS/, /^export const EOR_REQUESTED/, /^export const EOR_MATERIAL_SPEC/, /^ +fallback: /]) assert.ok(!blockOf(code), String(code))

    const probe = eorProbe()
    const diff = diffU0(EOR_OLD, probe)
    assert.match(diff, new RegExp(`^\\+const ${EOR_PROBE.toUpperCase()}: EorMaterial = \\{$`, "m"))
    assert.match(diff, new RegExp(`^\\+export type EorLanguage = .* \\| "${EOR_PROBE}"$`, "m"))
    assert.match(diff, new RegExp(`^\\+ +\\{ language: "${EOR_PROBE}", version: EOR_MATERIAL_VERSIONS\\.${EOR_PROBE}, material: ${EOR_PROBE.toUpperCase()} \\}$`, "m"))
    assert.deepEqual(check.materialProblems(EOR_FILE, diff, EOR_OLD, probe), [])
    assert.deepEqual(check.checkLanguageDiff([EOR_FILE], EOR_PROBE, () => diff, () => ({ oldText: EOR_OLD, newText: probe })), [])
    assert.deepEqual(check.offendingPaths([EOR_FILE], EOR_PROBE), [], "checked by its diff, not refused by its path")
})

test("checkLanguageDiff: a material module's functions, imports and computed constants are code", () => {
    const changes: Array<[string, (text: string) => string]> = [
        ["a function body", (text) => replaceOnce(text, /^(export function getEorMaterial\(locale: string\): EorMaterial \{)$/m, `$1${EOL}    if (locale === "it") return IT_FALLBACK`)],
        ["an import", (text) => `import { localeInfo } from "../locale/info"${EOL}${text}`],
        ["a computed constant", (text) => replaceOnce(text, /^(const EOR_LANGUAGES = .*)$/m, `$1${EOL}const EOR_IT = EOR_LANGUAGES.includes("it")`)],
        ["a type that is no language union", (text) => replaceOnce(text, /^export type EorGroup = "three" \| "eight"$/m, 'export type EorGroup = "three" | "eight" | "five"')],
        ["code inside a data block", (text) => replaceOnce(text, /en: "eor-en-1"/, 'en: require("./x").version')],
        // review finding (X2): a literal value alone does not make a constant data
        ["a design constant (the requested numbers)", (text) => replaceOnce(text, /\{ three: 3, eight: 8 \}/, "{ three: 3, eight: 6 }")],
        ["a design constant (the groups)", (text) => replaceOnce(text, /^(export const EOR_GROUPS: readonly EorGroup\[\] = )\["three", "eight"\]$/m, '$1["eight", "three"]')],
        ["the spec's fallback", (text) => replaceOnce(text, /^( +fallback: )"en",$/m, '$1"de",')],
        ["a new exported constant", (text) => replaceOnce(text, /^(const DE_TEMPLATE = .*)$/m, `$1${EOL}export const EOR_PROBE_LIMIT = 6`)]
    ]
    for (const [label, change] of changes) {
        const changed = change(EOR_OLD)
        const problems = check.materialProblems(EOR_FILE, diffU0(EOR_OLD, changed), EOR_OLD, changed)
        assert.ok(problems.length > 0, label)
        assert.match(problems.join("\n"), /outside the material data blocks|code in a material data block/, label)
    }
    // a deleted material module is not data
    assert.deepEqual(check.materialProblems(EOR_FILE, "", EOR_OLD, null), [`${EOR_FILE}: deleted`])
    // comments and blank lines are not code
    const commented = replaceOnce(EOR_OLD, /^(function fill\()/m, `// a note for translators${EOL}${EOL}$1`)
    assert.deepEqual(check.materialProblems(EOR_FILE, diffU0(EOR_OLD, commented), EOR_OLD, commented), [])
})

test("checkLanguageDiff: a material module's design and scoring constants are code even when their value is a literal (review finding, X2)", () => {
    // representativeness: the base rates are the experimental manipulation,
    // the full-use difference is scoring; both are literals next to the material
    const file = "src/lib/tasks/representativenessMaterials.ts"
    const old = fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
    const blocks = check.materialDataBlocks(old)
    const lines = old.split(/\r?\n/)
    const blockOf = (pattern: RegExp) => {
        const line = lines.findIndex((text) => pattern.test(text)) + 1
        assert.ok(line > 0, String(pattern))
        return blocks.some(([first, last]) => line >= first && line <= last)
    }
    for (const code of [/^export const BASE_RATES\b/, /^export const BASE_RATE_FULL_USE_DIFFERENCE\b/, /^export const REPRESENTATIVENESS_MATERIAL_VERSION\b/]) assert.ok(!blockOf(code), String(code))
    for (const data of [/^const EN: RepresentativenessMaterial\b/, /^const DE: RepresentativenessMaterial\b/]) assert.ok(blockOf(data), String(data))
    const changed = replaceOnce(old, /\{ low: 30, high: 70 \}/, "{ low: 50, high: 50 }")
    const problems = check.checkLanguageDiff([file], "it", () => diffU0(old, changed), () => ({ oldText: old, newText: changed }))
    assert.equal(problems.length, 2, problems.join("\n"))
    assert.match(problems.join("\n"), /outside the material data blocks: .*BASE_RATES/)
    // a constant that functions use is code, also when it is not exported:
    // a helper counts as material only while material constants alone use it
    const eorHelper = replaceOnce(EOR_OLD, /^(function fill\(template: string, word: string\): string \{)$/m, `$1${EOL}    void DE_TEMPLATE`)
    const helperBlocks = check.materialDataBlocks(eorHelper)
    const helperLine = eorHelper.split(/\r?\n/).findIndex((text) => /^const DE_TEMPLATE/.test(text)) + 1
    assert.ok(!helperBlocks.some(([first, last]) => helperLine >= first && helperLine <= last), "DE_TEMPLATE used by a function is no longer data")
})

test("checkLanguageDiff: typography.ts may gain the language's entry line in LOCALE_TYPOGRAPHY only", () => {
    const file = "src/lib/locale/typography.ts"
    assert.ok(Object.prototype.hasOwnProperty.call(check.DATA_REGION_FILES, file))
    const old = fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
    // the table's last entry is the one without a comma, whichever language it is
    const code = freeCode((candidate) => new RegExp(`^ +${candidate}: \\{`, "m").test(old))
    const entry = replaceOnce(old, /^( +[\w"-]+: \{ status: "[a-z]+", rules: [\w[\]]+ \})$/m, `$1,${EOL}    ${code}: { status: "undecided", rules: [] }`)
    const entryDiff = diffU0(old, entry)
    assert.match(entryDiff, new RegExp(`^\\+ +${code}: \\{ status: "undecided", rules: \\[\\] \\}$`, "m"))
    assert.deepEqual(check.checkLanguageDiff([file], code, () => entryDiff, () => ({ oldText: old, newText: entry })), [])
    const helper = replaceOnce(old, /^(export const NBSP_RULES)/m, `export const PROBE_RULES = NBSP_RULES.filter((rule) => rule.enforced)${EOL}${EOL}$1`)
    assert.match(check.checkLanguageDiff([file], code, () => diffU0(old, helper), () => ({ oldText: old, newText: helper })).join("\n"), /outside the data region/)
})

test("checkLanguageDiff: the command line takes an optional pathspec after --", () => {
    const error = console.error
    try {
        console.error = () => undefined
        assert.equal(check.main(["e8230b7"]), 2)
        assert.equal(check.main(["e8230b7", "it", "--"]), 2, "-- without a path")
        assert.equal(check.main(["e8230b7", "it", "extra"]), 2)
        assert.equal(check.main(["e8230b7", "italian"]), 2)
    } finally {
        console.error = error
    }
})

test("checkLanguageDiff: a code file moved into an allowed path is still named (renames are a deletion plus an addition)", () => {
    // git diff --no-renames --name-only lists both sides of a move
    const moved = ["src/lib/server/sessionCsv.ts", "src/content/support/fr.ts"]
    assert.deepEqual(check.offendingPaths(moved, "fr"), ["src/lib/server/sessionCsv.ts"])
})

test("checkLanguageDiff: entries are removed only for the language checked", () => {
    assert.equal(check.withoutEntries("privacy: { en: privacyEn, de: privacyDe, fr: privacyFr },", "fr"), "privacy: { en: privacyEn, de: privacyDe },")
    assert.equal(check.withoutEntries("= { fr }", "fr"), "= {}")
    assert.equal(check.withoutEntries("privacy: { en: privacyEn, de: privacyDe, fr: privacyFr },", "es"), "privacy: { en: privacyEn, de: privacyDe, fr: privacyFr },")
    assert.deepEqual(check.REGISTRATION_FILES, ["src/content/index.ts", "src/content/news/overlays/index.ts", "src/content/featureRequests/index.ts"])
})
