import assert from "node:assert/strict"
import test from "node:test"

import { canStepDown, defaultsForConfig, withDependentDefaults, withEditedSetting, withEffectiveConfig } from "../src/lib/tasks/effectiveConfig"
import { minimumCardSortingMaxCards, taskDefinitions } from "../src/lib/tasks/taskMetadata"

// The create form shows the settings a session will really get
// (effectiveConfig.ts): validateConfig + clampConfigToFields, as in the
// create API, run when an edit is settled.

const cardSorting = taskDefinitions.card_sorting

function defaults(taskName: string): Record<string, number> {
    return { ...taskDefinitions[taskName].defaultConfig } as Record<string, number>
}

// every value the stepper can reach from the minimum, plus the default's
// neighbours (typed values need not sit on the stepper's grid)
function reachableValues(field: { min: number; max: number; step?: number }, defaultValue: number): number[] {
    const values = new Set<number>([field.min, field.max])
    for (let value = field.min; value <= field.max; value += field.step ?? 1) values.add(value)
    for (const value of [defaultValue - 1, defaultValue + 1]) {
        if (value >= field.min && value <= field.max) values.add(value)
    }
    return [...values]
}

test("card sorting: a higher criterion raises Max Cards to the reachable minimum", () => {
    const config: Record<string, number> = { ...defaults("card_sorting"), criterionRun: 10 }
    const effective = withEffectiveConfig(cardSorting, config)
    // 6 * 10 + 5 = 65 cards, rounded up to the stepper's grid
    assert.equal(effective.maxCards, 72)
    assert.equal(effective.maxCards, minimumCardSortingMaxCards(10))
    assert.equal(effective.criterionRun, 10)
    // a new object; the committed one is left alone
    assert.notEqual(effective, config)
    assert.equal(config.maxCards, 64)

    // a cap below the minimum for the criterion is raised, one above it stays
    assert.equal(withEffectiveConfig(cardSorting, { ...defaults("card_sorting"), maxCards: 24 }).maxCards, 48)
    assert.equal(withEffectiveConfig(cardSorting, { ...defaults("card_sorting"), maxCards: 120 }).maxCards, 120)
    // lowering the criterion again leaves the raised cap where it is
    assert.equal(withEffectiveConfig(cardSorting, { ...effective, criterionRun: 6 }).maxCards, 72)
})

test("an already effective config comes back as the same object", () => {
    const config = defaults("card_sorting")
    assert.equal(withEffectiveConfig(cardSorting, config), config)
})

test("keys the form does not show are left alone", () => {
    const config: Record<string, number> = { ...defaults("card_sorting"), criterionRun: 10, extra: 5 }
    const effective = withEffectiveConfig(cardSorting, config)
    assert.equal(effective.extra, 5)
    assert.deepEqual(Object.keys(effective).sort(), Object.keys(config).sort())
})

// Settling a field must not move a valid value in any other task: their
// validateConfig is idempotent on in-range whole numbers. Card sorting is the
// one task that couples two fields, and there the cap only ever rises. Letter
// Search keeps its frequent quarter's share on multiples of 3
// (validateLplConfig), so a typed 11 or 13 settles as 12; on the stepper's
// grid (step 3) nothing moves. Serial position and the font-size task allow
// 45 or 60 s of recall only, so a typed 59 settles as 60; on their grid
// (step 15) nothing moves. DRM (v0.16.7) allows a response window of 6 or
// 10 s only (a typed 8 settles as 10); on its grid (step 4) nothing moves.
// The Sperling partial report (v0.20.9) allows a field of 50, 100, 150 or
// 200 ms and 8, 12 or 16 s to answer only; on their grids nothing moves.
test("settling an in-range value changes nothing outside card sorting's cap and Letter Search's share", () => {
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        const base = defaults(taskName)
        assert.equal(withEffectiveConfig(definition, base), base, `${taskName}: defaults`)

        for (const field of definition.configFields) {
            for (const value of reachableValues(field, base[field.key])) {
                const config = { ...base, [field.key]: value }
                const effective = withEffectiveConfig(definition, config)
                if (taskName === "color_report" && field.key === "largerLoad") {
                    // v0.33.0: 4 or 6 colours only (validateColorReportConfig); the stepper's grid (step 2) does not move
                    assert.equal(effective.largerLoad, value === 4 ? 4 : 6, `color_report: largerLoad = ${value}`)
                    if (value === 4 || value === 6) assert.equal(effective, config, `color_report: largerLoad = ${value} is on the grid`)
                    continue
                }
                if ((taskName === "serial_position" || taskName === "font_size_jol") && field.key === "recallSeconds") {
                    // 45 or 60 s only (validateSerialPositionConfig, validateFontSizeJolConfig): the stepper's grid (step 15) does not move
                    assert.equal(effective.recallSeconds, value < 52.5 ? 45 : 60, `${taskName}: recallSeconds = ${value}`)
                    assert.deepEqual({ ...effective, recallSeconds: value }, config, `${taskName}: recallSeconds = ${value} changes another field`)
                    if (value === 45 || value === 60) assert.equal(effective, config, `${taskName}: recallSeconds = ${value} is on the grid`)
                    continue
                }
                if (taskName === "drm_false_recognition" && field.key === "responseWindowS") {
                    // 6 or 10 s only (validateDrmConfig), the larger on a tie
                    assert.equal(effective.responseWindowS, value < 8 ? 6 : 10, `drm_false_recognition: responseWindowS = ${value}`)
                    if (value === 6 || value === 10) assert.equal(effective, config, `drm_false_recognition: responseWindowS = ${value} is on the grid`)
                    continue
                }
                if (taskName === "trail_making" && field.key === "practiceTrials") {
                    // v0.25.0: a choice of 0, 4, 6 or 8 circles (trailMakingLogic.ts), the larger on a tie
                    const nearest = [0, 4, 6, 8].reduce((best, choice) => (Math.abs(choice - value) <= Math.abs(best - value) ? choice : best), 0)
                    assert.equal(effective.practiceTrials, nearest, `trail_making: practiceTrials = ${value}`)
                    if ([0, 4, 6, 8].includes(value)) assert.equal(effective, config, `trail_making: practiceTrials = ${value} is an option`)
                    continue
                }
                if (taskName === "sperling_partial_report" && (field.key === "fieldMs" || field.key === "answerSeconds")) {
                    // v0.20.9: 50/100/150/200 ms and 8/12/16 s only (validateSperlingConfig), the larger on a tie
                    const choices = field.key === "fieldMs" ? [50, 100, 150, 200] : [8, 12, 16]
                    const nearest = choices.reduce((best, choice) => (Math.abs(choice - value) <= Math.abs(best - value) ? choice : best), choices[0])
                    assert.equal(effective[field.key], nearest, `sperling_partial_report: ${field.key} = ${value}`)
                    if (choices.includes(value)) assert.equal(effective, config, `sperling_partial_report: ${field.key} = ${value} is on the grid`)
                    continue
                }
                if (taskName === "location_probability" && field.key === "richPer24") {
                    assert.equal(effective.richPer24, 3 * Math.round(value / 3), `location_probability: richPer24 = ${value}`)
                    assert.deepEqual({ ...effective, richPer24: value }, config, `location_probability: richPer24 = ${value} changes another field`)
                    if (value % 3 === 0) assert.equal(effective, config, `location_probability: richPer24 = ${value} is on the grid`)
                    continue
                }
                if (taskName === "posner_cueing" && field.key === "cueType" && value === 1) {
                    // v0.29.0: the central arrow raises the default's 150 ms SOA to its minimum of 300 (the form carries an untouched SOA to 500 first: withDependentDefaults)
                    assert.deepEqual(effective, { ...config, soaMs: 300 }, "posner_cueing: cueType = 1")
                    continue
                }
                if (taskName !== "card_sorting") {
                    assert.equal(effective, config, `${taskName}: ${field.key} = ${value}`)
                    continue
                }
                for (const key of Object.keys(config)) {
                    if (key === "maxCards") {
                        assert.ok(effective.maxCards >= config.maxCards, `card_sorting: ${field.key} = ${value} lowers the cap`)
                    } else {
                        assert.equal(effective[key], config[key], `card_sorting: ${field.key} = ${value} changes ${key}`)
                    }
                }
                // and a second pass changes nothing more
                assert.equal(withEffectiveConfig(definition, effective), effective, `card_sorting: ${field.key} = ${value}, twice`)
            }
        }
    }
})

test("out-of-range and fractional values come back inside the field", () => {
    const flanker = taskDefinitions.flanker
    const field = flanker.configFields[0]
    const config = { ...defaults("flanker"), [field.key]: field.max * 10 }
    assert.equal(withEffectiveConfig(flanker, config)[field.key], field.max)
    assert.equal(withEffectiveConfig(flanker, { ...defaults("flanker"), [field.key]: field.min + 0.4 })[field.key], field.min)
})

test("the minus button is off where one step down would be raised back", () => {
    // default criterion 6: the cap cannot go below 48
    assert.equal(canStepDown(cardSorting, { ...defaults("card_sorting"), maxCards: 48 }, "maxCards"), false)
    assert.equal(canStepDown(cardSorting, { ...defaults("card_sorting"), maxCards: 56 }, "maxCards"), true)
    // off the grid: 50 still steps down to the minimum 48
    assert.equal(canStepDown(cardSorting, { ...defaults("card_sorting"), maxCards: 50 }, "maxCards"), true)
    assert.equal(canStepDown(cardSorting, { ...defaults("card_sorting"), criterionRun: 10, maxCards: 72 }, "maxCards"), false)
    // the criterion itself is never raised
    assert.equal(canStepDown(cardSorting, { ...defaults("card_sorting"), criterionRun: 5 }, "criterionRun"), true)
    assert.equal(canStepDown(cardSorting, { ...defaults("card_sorting"), criterionRun: 4 }, "criterionRun"), false)
    // unknown fields and missing values never block the button
    assert.equal(canStepDown(cardSorting, defaults("card_sorting"), "unknownField"), true)
    assert.equal(canStepDown(cardSorting, {}, "maxCards"), true)

    // every other task: exactly "above the minimum", as before
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        if (taskName === "card_sorting") continue
        const base = defaults(taskName)
        for (const field of definition.configFields) {
            // v0.25.0: trail_making's practice circles are a choice field
            // (0, 4, 6, 8); the instructor page shows no minus button for it
            if (taskName === "trail_making" && field.key === "practiceTrials") continue
            for (const value of reachableValues(field, base[field.key])) {
                assert.equal(
                    canStepDown(definition, { ...base, [field.key]: value }, field.key),
                    value > field.min,
                    `${taskName}: ${field.key} = ${value}`
                )
            }
        }
    }
})

// v0.29.0: defaults that depend on another setting (Posner cueing's cue
// type): the form compares against them, carries untouched fields along and
// keeps what the instructor set (the validator raises it to a new minimum)
test("dependent defaults: Posner cueing's trial count and SOA follow the cue type; every other task has none", () => {
    const posner = taskDefinitions.posner_cueing
    const peripheral = defaults("posner_cueing")
    assert.deepEqual(defaultsForConfig(posner, peripheral), peripheral)
    assert.deepEqual(defaultsForConfig(posner, { ...peripheral, cueType: 1 }), { ...peripheral, cueType: 0, trialsCount: 64, soaMs: 500 })

    const settle = (previous: Record<string, number>, key: string, value: number) => withEffectiveConfig(posner, withDependentDefaults(posner, previous, { ...previous, [key]: value }))
    // untouched trial count and SOA move to the arrow's defaults, and back
    const central = settle(peripheral, "cueType", 1)
    assert.deepEqual(central, { ...peripheral, cueType: 1, trialsCount: 64, soaMs: 500 })
    assert.deepEqual(settle(central, "cueType", 0), peripheral)
    // a set SOA stays when the arrow allows it, and is raised to 300 when it is below
    assert.deepEqual(settle({ ...peripheral, soaMs: 700 }, "cueType", 1), { ...peripheral, cueType: 1, trialsCount: 64, soaMs: 700 })
    assert.deepEqual(settle({ ...peripheral, soaMs: 200 }, "cueType", 1), { ...peripheral, cueType: 1, trialsCount: 64, soaMs: 300 })
    assert.deepEqual(settle({ ...peripheral, soaMs: 100, trialsCount: 96 }, "cueType", 1), { ...peripheral, cueType: 1, trialsCount: 96, soaMs: 300 })
    // back to the flash: a set value stays (300 is allowed there too), the arrow's untouched defaults go back
    assert.deepEqual(settle({ ...central, soaMs: 300 }, "cueType", 0), { ...peripheral, soaMs: 300 })
    // the field being edited is never moved
    assert.deepEqual(settle(central, "soaMs", 500), central)
    // on the arrow the SOA's minus button stops at 300
    assert.equal(canStepDown(posner, { ...central, soaMs: 350 }, "soaMs"), true)
    assert.equal(canStepDown(posner, { ...central, soaMs: 300 }, "soaMs"), false)
    assert.equal(canStepDown(posner, { ...peripheral, soaMs: 300 }, "soaMs"), true)

    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        if (taskName === "posner_cueing") continue
        assert.equal(definition.defaultsFor, undefined, taskName)
        const base = defaults(taskName)
        assert.equal(defaultsForConfig(definition, base), definition.defaultConfig, taskName)
        for (const field of definition.configFields) {
            const next = { ...base, [field.key]: field.max }
            assert.equal(withDependentDefaults(definition, base, next), next, `${taskName}: ${field.key}`)
            assert.equal(withDependentDefaults(definition, base, next, { [field.key]: field.min }), next, `${taskName}: ${field.key} (edited)`)
            // no record of entered values for a task without dependent defaults
            assert.equal(withEditedSetting(definition, undefined, base, field.key, field.max), undefined, `${taskName}: ${field.key}`)
        }
    }
})

// v0.29.0: the create page remembers the values the lecturer entered for
// Posner cueing (withEditedSetting), so switching the cue type and back
// gives them back: a value that equals the other cue type's default is not
// lost, and a value the arrow's minimum raised comes back on the flash
test("dependent defaults: a round trip of the cue type gives back what the lecturer entered", () => {
    const posner = taskDefinitions.posner_cueing
    const peripheral = defaults("posner_cueing")
    // the form: a settled edit updates the record and the settings (instructor-page.tsx commitConfigField)
    type Form = { config: Record<string, number>; edited: Record<string, number> | undefined }
    const commit = (form: Form, key: string, value: number): Form => ({
        config: withEffectiveConfig(posner, withDependentDefaults(posner, form.config, { ...form.config, [key]: value }, form.edited)),
        edited: withEditedSetting(posner, form.edited, form.config, key, value)
    })
    const start: Form = { config: peripheral, edited: undefined }

    // on the flash: 64 trials and 500 ms (the arrow's defaults), to the arrow and back
    let form = commit(commit(start, "trialsCount", 64), "soaMs", 500)
    assert.deepEqual(form.edited, { trialsCount: 64, soaMs: 500 })
    form = commit(form, "cueType", 1)
    assert.deepEqual(form.config, { ...peripheral, cueType: 1, trialsCount: 64, soaMs: 500 })
    form = commit(form, "cueType", 0)
    assert.deepEqual(form.config, { ...peripheral, trialsCount: 64, soaMs: 500 })

    // 200 ms on the flash: 300 on the arrow (its minimum), 200 again on the flash
    form = commit(commit(start, "soaMs", 200), "cueType", 1)
    assert.equal(form.config.soaMs, 300)
    assert.equal(form.config.trialsCount, 64)
    form = commit(form, "cueType", 0)
    assert.deepEqual(form.config, { ...peripheral, soaMs: 200 })

    // a value set back to the default counts as left at it: it follows the cue type
    form = commit(commit(commit(start, "soaMs", 200), "soaMs", 150), "cueType", 1)
    assert.deepEqual(form.edited, { cueType: 1 })
    assert.deepEqual(form.config, { ...peripheral, cueType: 1, trialsCount: 64, soaMs: 500 })
    assert.deepEqual(commit(form, "cueType", 0).config, peripheral)

    // a value entered on the arrow stays on the flash
    form = commit(commit(commit(start, "cueType", 1), "soaMs", 700), "cueType", 0)
    assert.deepEqual(form.config, { ...peripheral, soaMs: 700 })
    assert.deepEqual(form.edited, { soaMs: 700 })
})
