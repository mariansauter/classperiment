import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import ts from "typescript"
import { generateUniqueSessionCode, getJoinBlockReason } from "../src/lib/session/sessionLifecycle"
import { aggregateSummaryObjects, median } from "../src/lib/tasks/summaryAggregation"
import { aggregateTaskSummaries } from "../src/lib/tasks/serverSummary"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"
import * as taskMetadataModule from "../src/lib/tasks/taskMetadata"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { routing } from "../src/lib/i18nRouting"
import { QR_MODULE_COUNT, createQrMatrix } from "../src/lib/qrCode"
import { getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"

function readMessagesFile(locale: string) {
    const filePath = path.resolve(process.cwd(), "messages", `${locale}.json`)
    const contents = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "")
    return JSON.parse(contents) as Record<string, unknown>
}

function collectLeafPaths(value: unknown, prefix = ""): string[] {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
        return prefix ? [prefix] : []
    }

    return Object.entries(value as Record<string, unknown>).flatMap(([key, nested]) =>
        collectLeafPaths(nested, prefix ? `${prefix}.${key}` : key)
    )
}

function runSessionLifecycleChecks() {
    const generatedCodes = ["ABC123", "LOCKED", "FREE12"]
    let index = 0

    const code = generateUniqueSessionCode(
        (candidate) => candidate === "ABC123" || candidate === "LOCKED",
        10,
        () => generatedCodes[index++]
    )

    assert.equal(code, "FREE12")
    assert.equal(getJoinBlockReason({ allowJoin: false, status: "running" }), "session_locked")
    assert.equal(getJoinBlockReason({ allowJoin: true, status: "ended" }), "session_ended")
    assert.equal(getJoinBlockReason({ allowJoin: true, status: "running" }), null)
}

function runSummaryAggregationChecks() {
    assert.equal(median([1, 5, 3]), 3)
    assert.equal(median([1, 3, 5, 7]), 4)

    const aggregate = aggregateSummaryObjects([
        { stroopEffect: 100, errCongruent: "2.0", suspectWarning: false },
        { stroopEffect: 120, errCongruent: "4.0", suspectWarning: true },
        { stroopEffect: 140, errCongruent: "6.0", suspectWarning: true }
    ])

    assert.equal(aggregate.stroopEffect, 120)
    assert.equal(aggregate.errCongruent, "4.0")
    assert.equal(aggregate.suspectWarning, true)

    const visualSearch = aggregateTaskSummaries("visual_search_2afc", [
        { featureSlope: 2, conjunctionSlope: 9, timeoutRate: 0 },
        { featureSlope: 4, conjunctionSlope: 10, timeoutRate: 0 },
        { featureSlope: 3, conjunctionSlope: 11, timeoutRate: 0 }
    ])

    assert.deepEqual(visualSearch.distribution, {
        label: "Gap Effect (ms/item)",
        values: [7, 6, 8],
        valueCount: 3
    })
    assert.equal(visualSearch.aggregate.featureSlope, 3)
    assert.equal(visualSearch.aggregate.conjunctionSlope, 10)
}

function runCatalogCoverageChecks() {
    const requiredCoreTasks = [
        "n_back",
        "mueller_lyer",
        "stop_signal",
        "attentional_network",
        "digit_span",
        "serial_reaction_time"
    ]
    const requiredSecondaryTasks = [
        "left_right",
        "donders_response_types",
        "stimulus_quality",
        "posner_letter_match",
        "hearts_and_flowers",
        "psychomotor_vigilance",
        "rapid_visual_processing",
        "symbol_digit_substitution",
        "trail_making",
        "card_sorting",
        "location_probability",
        "redundant_target",
        "delay_discounting",
        "contingency_learning",
        "serial_position",
        "semantic_priming",
        "framing",
        "anchoring",
        "representativeness",
        "affective_priming",
        "font_size_jol",
        "color_report",
        "iat_flowers_insects",
        "truth_effect",
        "gabor_contrast",
        "affect_misattribution",
        "drm_false_recognition",
        "sperling_partial_report",
        "transitive_inference",
        // >>> b3:21
        "false_consensus",
        // <<< b3:21
        // >>> b3:22a
        "allais_choices",
        // <<< b3:22a
        // >>> b3:22b
        "repeated_pair_choices",
        // <<< b3:22b
        // >>> b3:23
        "mere_exposure",
        // <<< b3:23
        // >>> b3:24
        "ease_of_retrieval",
        // <<< b3:24
        // >>> b3:25
        "visual_masking",
        // <<< b3:25
        // >>> b3:26
        "line_bisection",
        // <<< b3:26
        // >>> b3:27
        "weather_prediction",
        // <<< b3:27
        // >>> b3:28
        "evaluative_conditioning",
        // <<< b3:28
        // >>> b3:29
        "schema_scene_memory",
        // <<< b3:29
        // >>> b3:30
        "endowment_hypothetical",
        // <<< b3:30
        // >>> b4:31
        "cancellation_task",
        // <<< b4:31
        // >>> b4:32
        "emotional_stroop",
        // <<< b4:32
        // >>> b4:33
        "emotional_attentional_blink",
        // <<< b4:33
        // >>> b4:34
        "valence_contingency",
        // <<< b4:34
        // >>> b4:35
        "classical_expectancy",
        // <<< b4:35
        // >>> b4:36
        "operant_fixed_schedules",
        // <<< b4:36
        // >>> b4:37
        "approach_avoidance_zoom",
        // <<< b4:37
        // >>> b4:38
        "emotional_word_memory",
        // <<< b4:38
        // >>> b4:39
        "emotional_dot_probe",
        // <<< b4:39
        // >>> b4:40
        "emotional_face_search",
        // <<< b4:40
        // >>> b4:41
        "four_deck_learning",
        // <<< b4:41
        // >>> b4:42
        "discrimination_generalization",
        // <<< b4:42
        // >>> b5:43
        "paired_associate_interference",
        // <<< b5:43
        // >>> b5:44
        "retrieval_induced_forgetting",
        // <<< b5:44
        // >>> b5:45
        "wason_selection",
        // <<< b5:45
        // >>> b5:46
        "psychological_refractory_period",
        // <<< b5:46
        // >>> b5:47
        "habituation_sensitisation",
        // <<< b5:47
        // >>> b6:48
        "risky_lotteries",
        // <<< b6:48
        // >>> b6:49
        "mouselab_search",
        // <<< b6:49
        // >>> b6:50
        "oddball",
        // <<< b6:50
        // >>> b6:51
        "response_priming",
        // <<< b6:51
        // >>> b6:52
        "prior_entry",
        // <<< b6:52
        // >>> b6:53
        "counting_bounces",
        // <<< b6:53
        // >>> b6:54
        "change_blindness",
        // <<< b6:54
        // >>> b6:55
        "snarc",
        // <<< b6:55
        "visual_foraging",
    ]

    for (const taskName of requiredCoreTasks) {
        assert.ok(taskDefinitions[taskName], `${taskName} should exist in taskDefinitions`)
        assert.ok(taskLibraryInfo[taskName], `${taskName} should exist in taskLibraryInfo`)
        assert.equal(taskLibraryInfo[taskName].isCoreTask, true, `${taskName} should be marked as a core task`)
    }

    for (const taskName of requiredSecondaryTasks) {
        assert.ok(taskDefinitions[taskName], `${taskName} should exist in taskDefinitions`)
        assert.ok(taskLibraryInfo[taskName], `${taskName} should exist in taskLibraryInfo`)
        assert.equal(taskLibraryInfo[taskName].isCoreTask, false, `${taskName} should be marked as a secondary task`)
    }
}

function runMobileInputChecks() {
    const expectedMobileModes = {
        attentional_blink: "task_ui",
        digit_span: "task_ui",
        serial_reaction_time: "task_ui",
        symbol_digit_substitution: "task_ui",
        trail_making: "task_ui",
        spatial_working_memory: "task_ui",
        card_sorting: "task_ui",
        psychomotor_vigilance: "shared_pad",
        redundant_target: "shared_pad",
        delay_discounting: "task_ui",
        contingency_learning: "task_ui",
        serial_position: "task_ui",
        semantic_priming: "shared_pad",
        framing: "task_ui",
        anchoring: "task_ui",
        representativeness: "task_ui",
        affective_priming: "shared_pad",
        font_size_jol: "task_ui",
        color_report: "task_ui",
        iat_flowers_insects: "shared_pad",
        truth_effect: "task_ui",
        gabor_contrast: "task_ui",
        affect_misattribution: "task_ui",
        drm_false_recognition: "task_ui",
        sperling_partial_report: "task_ui",
        transitive_inference: "task_ui",
        // >>> b3:21
        false_consensus: "task_ui",
        // <<< b3:21
        // >>> b3:22a
        allais_choices: "task_ui",
        // <<< b3:22a
        // >>> b3:22b
        repeated_pair_choices: "task_ui",
        // <<< b3:22b
        // >>> b3:23
        mere_exposure: "task_ui",
        // <<< b3:23
        // >>> b3:24
        ease_of_retrieval: "task_ui",
        // <<< b3:24
        // >>> b3:25
        visual_masking: "task_ui",
        // <<< b3:25
        // >>> b3:26
        line_bisection: "task_ui",
        // <<< b3:26
        // >>> b3:27
        weather_prediction: "task_ui",
        // <<< b3:27
        // >>> b3:28
        evaluative_conditioning: "task_ui",
        // <<< b3:28
        // >>> b3:29
        schema_scene_memory: "task_ui",
        // <<< b3:29
        // >>> b3:30
        endowment_hypothetical: "task_ui",
        // <<< b3:30
        // >>> b4:31
        cancellation_task: "task_ui",
        // <<< b4:31
        // >>> b4:32
        emotional_stroop: "task_ui",
        // <<< b4:32
        // >>> b4:33
        emotional_attentional_blink: "task_ui",
        // <<< b4:33
        // >>> b4:34
        valence_contingency: "task_ui",
        // <<< b4:34
        // >>> b4:35
        classical_expectancy: "task_ui",
        // <<< b4:35
        // >>> b4:36
        operant_fixed_schedules: "task_ui",
        // <<< b4:36
        // >>> b4:37
        approach_avoidance_zoom: "task_ui",
        // <<< b4:37
        // >>> b4:38
        emotional_word_memory: "task_ui",
        // <<< b4:38
        // >>> b4:39
        emotional_dot_probe: "task_ui",
        // <<< b4:39
        // >>> b4:40
        emotional_face_search: "task_ui",
        // <<< b4:40
        // >>> b4:41
        four_deck_learning: "task_ui",
        // <<< b4:41
        // >>> b4:42
        discrimination_generalization: "task_ui",
        // <<< b4:42
        // >>> b5:43
        paired_associate_interference: "task_ui",
        // <<< b5:43
        // >>> b5:44
        retrieval_induced_forgetting: "task_ui",
        // <<< b5:44
        // >>> b5:45
        wason_selection: "task_ui",
        // <<< b5:45
        // >>> b5:46
        psychological_refractory_period: "task_ui",
        // <<< b5:46
        // >>> b5:47
        habituation_sensitisation: "task_ui",
        // <<< b5:47
        // >>> b6:48
        risky_lotteries: "task_ui",
        // <<< b6:48
        // >>> b6:49
        mouselab_search: "task_ui",
        // <<< b6:49
        // >>> b6:50
        oddball: "task_ui",
        // <<< b6:50
        // >>> b6:51
        response_priming: "task_ui",
        // <<< b6:51
        // >>> b6:52
        prior_entry: "task_ui",
        // <<< b6:52
        // >>> b6:53
        counting_bounces: "task_ui",
        // <<< b6:53
        // >>> b6:54
        change_blindness: "task_ui",
        // <<< b6:54
        // >>> b6:55
        snarc: "task_ui",
        // <<< b6:55
        visual_foraging: "task_ui",
    } as const

    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        assert.ok(["shared_pad", "task_ui"].includes(definition.mobileInputMode), `${taskName} should declare a valid mobile input mode`)
        assert.equal(typeof definition.landscapeRequired, "boolean", `${taskName} should declare whether landscape is required`)
        assert.ok(definition.mobileTouchHint.trim().length > 0, `${taskName} should expose a mobile touch hint`)

        if (definition.mobileInputMode === "shared_pad") {
            assert.ok(definition.responseButtons, `${taskName} should expose response buttons for the shared touch pad`)
            assert.ok(definition.responseButtons!.length >= 1 && definition.responseButtons!.length <= 2, `${taskName} should use one or two shared-pad buttons`)
        }
    }

    for (const [taskName, expectedMode] of Object.entries(expectedMobileModes)) {
        assert.equal(taskDefinitions[taskName].mobileInputMode, expectedMode, `${taskName} should keep the expected mobile input mode`)
    }
}

function runLocaleChecks() {
    // v0.22.0: the registry (compiled with the routing import above); without the
    // preview variable exactly the live locales are routed (v1.3.0: en, de, fr,
    // es, pt-BR, it, pl, tr, ja and hu; the pseudo locale fr-XA never)
    const { BASE_LOCALES, LIVE_LOCALES, enabledLocales } = require("../src/lib/locale") as typeof import("../src/lib/locale")
    const live = ["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"]
    assert.deepEqual([...LIVE_LOCALES], live, "the live locales should be exactly en, de, fr, es, pt-BR, it, pl, tr, ja and hu")
    assert.deepEqual(enabledLocales(""), live, "without the preview variable the supported locales should be exactly the live ones")
    assert.ok(!(enabledLocales("") as readonly string[]).includes("fr-XA"), "the pseudo locale is never routed without the preview variable")
    assert.deepEqual(routing.locales, enabledLocales(), "routing should follow the registry")
    assert.deepEqual([...BASE_LOCALES], ["en", "de"], "the base locales should be exactly en and de")

    // every base locale has exactly the leaf keys of English (the further live ones are sparse files over English)
    const enPaths = collectLeafPaths(readMessagesFile("en")).sort()
    for (const locale of BASE_LOCALES.filter((code) => code !== "en")) {
        assert.deepEqual(collectLeafPaths(readMessagesFile(locale)).sort(), enPaths, `${locale} messages should have the same leaf keys as English messages`)
    }
}

function runLocaleRoutingChecks() {
    const redirectExpectations = [
        ["src/app/page.tsx", "redirect(`/${locale}${buildSearchString(searchParams)}`)"],
        ["src/app/consent/page.tsx", "redirect(`/${locale}/consent${buildSearchString(searchParams)}`)"],
        ["src/app/instructions/page.tsx", "redirect(`/${locale}/instructions${buildSearchString(searchParams)}`)"],
        ["src/app/task/page.tsx", "redirect(`/${locale}/task${buildSearchString(searchParams)}`)"],
        ["src/app/result/page.tsx", "redirect(`/${locale}/result${buildSearchString(searchParams)}`)"],
        ["src/app/instructor/page.tsx", "redirect(`/${locale}/instructor${buildSearchString(searchParams)}`)"],
        ["src/app/teach/page.tsx", "redirect(`/${locale}/teach${buildSearchString(searchParams)}`)"],
        ["src/app/tutorials/page.tsx", "redirect(`/${locale}/tutorials${buildSearchString(searchParams)}`)"],
        ["src/app/requests/page.tsx", "redirect(`/${locale}/requests${buildSearchString(searchParams)}`)"],
        ["src/app/instructor/session/[code]/page.tsx", "redirect(`/${locale}/instructor/session/${params.code}${buildSearchString(searchParams)}`)"]
    ] as const

    const localizedScreenExports = [
        ["src/app/[locale]/page.tsx", "../_screens/landing-page"],
        ["src/app/[locale]/consent/page.tsx", "../../_screens/consent-page"],
        ["src/app/[locale]/instructions/page.tsx", "../../_screens/instructions-page"],
        ["src/app/[locale]/task/page.tsx", "../../_screens/task-page"],
        ["src/app/[locale]/result/page.tsx", "../../_screens/result-page"],
        ["src/app/[locale]/instructor/page.tsx", "../../_screens/instructor-page"],
        ["src/app/[locale]/instructor/session/[code]/page.tsx", "../../../../_screens/instructor/session/session-page"]
    ] as const

    for (const [relativePath, expectedSnippet] of redirectExpectations) {
        const filePath = path.resolve(process.cwd(), relativePath)
        const contents = fs.readFileSync(filePath, "utf8")
        assert.ok(contents.includes(expectedSnippet), `${relativePath} should redirect into the locale-prefixed route tree`)
    }

    for (const [relativePath, expectedSnippet] of localizedScreenExports) {
        const filePath = path.resolve(process.cwd(), relativePath)
        const contents = fs.readFileSync(filePath, "utf8")
        assert.ok(contents.includes(expectedSnippet), `${relativePath} should point at the shared localized screen implementation`)
    }
}

function runLocaleLayoutChecks() {
    const rootLayoutPath = path.resolve(process.cwd(), "src/app/layout.tsx")
    const localeLayoutPath = path.resolve(process.cwd(), "src/app/[locale]/layout.tsx")
    const rootLayoutContents = fs.readFileSync(rootLayoutPath, "utf8")
    const localeLayoutContents = fs.readFileSync(localeLayoutPath, "utf8")
    const suspenseRouteFiles = [
        "src/app/[locale]/page.tsx",
        "src/app/[locale]/consent/page.tsx",
        "src/app/[locale]/instructions/page.tsx",
        "src/app/[locale]/instructor/page.tsx",
        "src/app/[locale]/result/page.tsx",
        "src/app/[locale]/task/page.tsx"
    ]

    assert.ok(!rootLayoutContents.includes("NextIntlClientProvider"), "root layout should stay locale-neutral")
    assert.ok(!rootLayoutContents.includes("getMessages("), "root layout should not load locale messages")
    assert.ok(localeLayoutContents.includes("NextIntlClientProvider"), "localized layout should host the intl provider")
    assert.ok(localeLayoutContents.includes("setRequestLocale(locale)"), "localized layout should set the request locale before rendering")
    assert.ok(localeLayoutContents.includes("Suspense"), "localized layout should wrap suspense-sensitive header controls")
    assert.ok(localeLayoutContents.includes("LocaleSwitcherFallback"), "localized layout should provide a locale switcher fallback")

    for (const relativePath of suspenseRouteFiles) {
        const contents = fs.readFileSync(path.resolve(process.cwd(), relativePath), "utf8")
        assert.ok(contents.includes("ScreenSuspenseBoundary"), `${relativePath} should wrap its screen in a suspense boundary`)
    }
}

function runQrCodeChecks() {
    const joinUrl = "https://classperiment.com/en/consent?code=ABC123"
    const matrix = createQrMatrix(joinUrl)
    const instructorSessionPath = path.resolve(process.cwd(), "src/app/_screens/instructor/session/session-page.tsx")
    const instructorSessionContents = fs.readFileSync(instructorSessionPath, "utf8")

    assert.equal(matrix.length, QR_MODULE_COUNT, "QR matrix should use the expected module size")
    assert.equal(matrix[0].length, QR_MODULE_COUNT, "QR matrix rows should match the expected module size")
    assert.ok(matrix.some((row) => row.some(Boolean)), "QR matrix should contain dark modules")
    assert.ok(instructorSessionContents.includes("/consent?code=${sessionCode}"), "QR join links should open the consent route directly")
    assert.ok(instructorSessionContents.includes("QRCodeSvg"), "instructor session page should render the QR code")
}

// The runtime-copy section (v0.22.0): the extractor moved to
// scripts/i18n/runtimeStrings.ts; its imports live here, inside the section,
// so the head of the file stays as it was (ES imports are hoisted).
import {
    RUNTIME_SECTIONS,
    collectRenderedStrings,
    extractAllRuntimeStrings,
    isLocaleNeutral,
    registryTaskModuleNames
} from "../scripts/i18n/runtimeStrings"
import { provideAllRuntimeCopy } from "../src/lib/tasks/runtimeCopy/all"
import { RUNTIME_COPY_MANIFEST } from "../src/lib/tasks/runtimeCopy/locales"
import { MATERIAL_ONLY_KEYS } from "../src/lib/tasks/runtimeCopy/coverage"
import { isLiveLocale } from "../src/lib/locale/info"

// moved to scripts/i18n/runtimeStrings.ts (v0.22.0); kept exported here
export { RUNTIME_COPY_LOCALE_NEUTRAL } from "../scripts/i18n/runtimeStrings"

function buildTaskCoverage(locale: string, taskName: string) {
    const exactKeys = new Set<string>()
    const substringKeys: string[] = []

    for (const runtimeSection of RUNTIME_SECTIONS) {
        const table = getRuntimeReplacementTable(locale, taskName, runtimeSection)
        for (const key of Object.keys(table.exact)) exactKeys.add(key)
        for (const [key] of table.substringEntries) substringKeys.push(key)
    }

    return { exactKeys, substringKeys }
}

// Guards the guard: string-literal SummaryTile props must reach the runtime
// copy check, other components' props of the same name must not, and the
// SummaryView's strings (with its helpers) are told apart from the runner's.
function runSummaryTilePropExtractionChecks() {
    const { staticStrings, dynamicParts, summaryStrings } = collectRenderedStrings([
        "const Lines = () => <span>Helper line</span>",
        "const Runner = () => <div>Runner text</div>",
        "const View = () => (",
        "    <SummaryGrid>",
        "        <SummaryTile label=\"Tile label\" value=\"Tile value\" unit=\"tile unit\" sub=\"Tile sub-line\" />",
        "        <SummaryTile label=\"Hinted\" value={1} title=\"Tile hint\" sub={<Lines />} />",
        "        <SummaryTile label={isA ? \"Label A\" : \"Label B\"} value={formatMetric(x)} unit={`per ${unitName}`} sub={<span>Sub JSX</span>} />",
        "        <SummaryTile",
        "            label=\"Multi-line label\"",
        "            value={1}",
        "        />",
        "        <Other label=\"Not a tile\" />",
        "    </SummaryGrid>",
        ")",
        "export const someTask = { taskName: \"some_task\", Runner: Runner, SummaryView: View }"
    ].join("\n"), "tile-check.tsx")

    for (const expected of ["Tile label", "Tile value", "tile unit", "Tile sub-line", "Tile hint", "Label A", "Label B", "Sub JSX", "Multi-line label"]) {
        assert.ok(staticStrings.has(expected), `SummaryTile prop string ${JSON.stringify(expected)} should be checked for runtime copy`)
    }
    assert.ok(dynamicParts.has("per "), "SummaryTile template props should be reported as dynamic fragments")
    assert.ok(!staticStrings.has("Not a tile"), "label props of other components should not be checked")
    for (const expected of ["Tile label", "Tile hint", "Helper line"]) {
        assert.ok(summaryStrings.has(expected), `SummaryView string ${JSON.stringify(expected)} should be checked against the summary section`)
    }
    assert.ok(!summaryStrings.has("Runner text"), "runner strings should not count as SummaryView strings")
}

function runTaskRuntimeLocalizationChecks() {
    const instructionsPagePath = path.resolve(process.cwd(), "src/app/_screens/instructions-page.tsx")
    const instructionsPageContents = fs.readFileSync(instructionsPagePath, "utf8")

    assert.ok(!instructionsPageContents.includes("locale === \"en\""), "instructions page should not gate task instructions by locale")
    assert.ok(!instructionsPageContents.includes("LocalizedTaskInstructions"), "instructions page should render the real task instructions for all locales")

    assert.ok(registryTaskModuleNames().length > 0, "registry.ts should import task modules from @/lib/tasks/")

    // the registry's task modules, then the shared task-rendered modules
    // (practice.tsx, SummaryTiles.tsx; taskName "__shared__"): their strings
    // must be covered by the SHARED runtime copy tables alone
    const extracted = extractAllRuntimeStrings()

    assert.deepEqual(
        extracted.filter((entry) => entry.taskName !== "__shared__").map((entry) => entry.taskName).sort(),
        Object.keys(taskDefinitions).sort(),
        "task modules registered in registry.ts should match taskDefinitions exactly"
    )

    // v0.22.0: every locale of the runtime-copy index; a live locale (de, and
    // since v0.23 fr, es, pt-BR and it, since v1.1.0 pl and ja, since v1.2.0 tr, since v1.3.0 hu) is always enforced, any other only once the manifest finds all its task
    // blocks complete (until then a report line, not a failure)
    provideAllRuntimeCopy()
    const taskCount = Object.keys(taskDefinitions).length
    for (const [locale, manifest] of Object.entries(RUNTIME_COPY_MANIFEST)) {
        const complete = manifest.sharedComplete && Object.keys(taskDefinitions).every((taskName) => manifest.complete.includes(taskName))
        if (!isLiveLocale(locale) && !complete) {
            console.log(`Runtime copy: ${locale} is incomplete (${manifest.complete.length} of ${taskCount} task blocks complete), not enforced; see npx tsx scripts/i18n/runtimeCopyReport.ts ${locale}`)
            continue
        }
        runRuntimeCopyCoverageChecks(locale, extracted)
    }
}

function runRuntimeCopyCoverageChecks(locale: string, extracted: ReturnType<typeof extractAllRuntimeStrings>) {
    const language = locale === "de" ? "German" : locale
    const uncovered: string[] = []
    const uncoveredDynamic: string[] = []
    const summaryOutsideSection: string[] = []

    for (const { taskName, fileName, staticStrings, dynamicParts, summaryStrings } of extracted) {
        const coverage = buildTaskCoverage(locale, taskName)
        const hasSubstringCover = (value: string) => coverage.substringKeys.some((key) => value.includes(key))

        // the SummaryView is localized with the summary section alone: an
        // entry that exists only for the runner or the instructions leaves
        // its text English in German
        const summaryTable = getRuntimeReplacementTable(locale, taskName, "summary")
        for (const value of summaryStrings) {
            if (value in summaryTable.exact) continue
            if (summaryTable.substringEntries.some(([key]) => value.includes(key))) continue
            if (isLocaleNeutral(value)) continue
            summaryOutsideSection.push(`${taskName} (${fileName}): ${JSON.stringify(value)}`)
        }

        for (const value of staticStrings) {
            if (coverage.exactKeys.has(value)) continue
            if (hasSubstringCover(value)) continue
            if (isLocaleNeutral(value)) continue
            // a stimulus of the task's English material that stands as plain text in the
            // module (anchoring's answer words in the instruction card): only German takes
            // it from the block, every other locale must leave it (coverage.ts)
            if (locale !== "de" && (MATERIAL_ONLY_KEYS[taskName] ?? []).includes(value)) continue
            uncovered.push(`${taskName} (${fileName}): ${JSON.stringify(value)}`)
        }

        for (const value of dynamicParts) {
            if (coverage.substringKeys.some((key) => value.includes(key))) continue
            if (isLocaleNeutral(value)) continue
            uncoveredDynamic.push(`${taskName} (${fileName}): ${JSON.stringify(value)}`)
        }
    }

    if (uncoveredDynamic.length > 0) {
        console.warn(`Runtime copy${locale === "de" ? "" : ` (${locale})`}: ${uncoveredDynamic.length} dynamic template fragment(s) without a matching substring entry (not enforced):`)
        for (const line of uncoveredDynamic.sort()) console.warn(`  ${line}`)
    }

    assert.equal(
        uncovered.length,
        0,
        `${uncovered.length} rendered task string(s) have no ${language} runtime copy entry:\n${uncovered.sort().join("\n")}`
    )
    assert.equal(
        summaryOutsideSection.length,
        0,
        `${summaryOutsideSection.length} SummaryView string(s) have no ${language} entry in the "summary" runtime copy section:\n${summaryOutsideSection.sort().join("\n")}`
    )
}

// The result page labels a summary with the version of the task module that
// computed it, and the server accepts it only into a session of that
// version. New sessions take theirs from taskDefinitions, so every task
// module must declare the same version, or each of its summaries would be
// refused.
function runTaskVersionParityChecks() {
    const registryContents = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/registry.ts"), "utf8")
    const taskModuleNames = [...new Set([...registryContents.matchAll(/from "@\/lib\/tasks\/([\w-]+)"/g)].map((match) => match[1]))]
    const metadataExports = taskMetadataModule as unknown as Record<string, unknown>
    const mismatches: string[] = []

    for (const moduleName of taskModuleNames) {
        const fileName = `${moduleName}.tsx`
        const sourceText = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks", fileName), "utf8").replace(/^﻿/, "")
        const sourceFile = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
        const declared: { taskName: string; taskVersion: unknown }[] = []

        const visit = (node: ts.Node) => {
            if (ts.isObjectLiteralExpression(node)) {
                const initializerOf = (name: string) => node.properties.find((entry): entry is ts.PropertyAssignment => (
                    ts.isPropertyAssignment(entry) && ts.isIdentifier(entry.name) && entry.name.text === name
                ))?.initializer
                const taskName = initializerOf("taskName")
                const taskVersion = initializerOf("taskVersion")
                if (taskName && ts.isStringLiteral(taskName) && taskVersion) {
                    declared.push({
                        taskName: taskName.text,
                        // a literal, or a constant exported by taskMetadata.ts
                        taskVersion: ts.isStringLiteral(taskVersion)
                            ? taskVersion.text
                            : ts.isIdentifier(taskVersion) ? metadataExports[taskVersion.text] : undefined
                    })
                }
            }
            ts.forEachChild(node, visit)
        }
        visit(sourceFile)

        assert.equal(declared.length, 1, `${fileName} should declare exactly one task with taskName and taskVersion`)
        const [{ taskName, taskVersion }] = declared
        if (taskVersion !== taskDefinitions[taskName]?.taskVersion) {
            mismatches.push(`${taskName} (${fileName}): module ${String(taskVersion)}, taskDefinitions ${taskDefinitions[taskName]?.taskVersion}`)
        }
    }

    assert.deepEqual(mismatches, [], "task modules and taskDefinitions should declare the same task version")
}

runSessionLifecycleChecks()
runSummaryAggregationChecks()
runCatalogCoverageChecks()
runMobileInputChecks()
runLocaleChecks()
runLocaleRoutingChecks()
runLocaleLayoutChecks()
runQrCodeChecks()
runSummaryTilePropExtractionChecks()
runTaskRuntimeLocalizationChecks()
runTaskVersionParityChecks()

console.log("Smoke checks passed.")
