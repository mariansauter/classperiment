// How long a task takes with a given configuration: the time one student
// spends in the task itself, from the runner's first screen ("Get ready") to
// its end, including the practice block. Joining, consent and reading the
// instructions are not part of it.
//
// The numbers mirror the timers of each runner (fixation, cue, stimulus
// clock, feedback, pauses between trials) plus an assumed mean response time
// per task. They are estimates for lecture planning, not measurements: when a
// runner's timing changes, its model here has to follow. The models are
// checked against the running app with internal/qa-round-3/verification/durations.py
// (a run without any response must take as long as the "limit" estimate).
//
// Import-free apart from taskMetadata, so pages, the catalog and the unit
// tests can all use it.

import { AFP_STRUCTURE, AFP_TIMING, AMP_STRUCTURE, AMP_TIMING, ANCHORING_TIMING, DRM_STRUCTURE, DRM_TIMING, CCR_STRUCTURE, CCR_TIMING, FSJ_STRUCTURE, FSJ_TIMING, GABOR_STRUCTURE, GABOR_TIMING, IAT_STRUCTURE, IAT_TIMING, SPR_STRUCTURE, SPR_TIMING, TE_STRUCTURE, TE_TIMING, TI_STRUCTURE, TI_TIMING, CARD_SORTING_CATEGORIES, clampConfigToFields, CL_STRUCTURE, CL_TIMING, DD_DECISIONS, DD_TIMING, DS_TIMING, FRAMING_TIMING, getRtePracticeConditions, REPRESENTATIVENESS_TIMING, getTaskDefinition, LPL_TIMING, RTE_TIMING, SP_FILLER, SP_STRUCTURE, SP_TIMING, SPM_STRUCTURE, SPM_TIMING, validateDigitSpanConfig } from "./taskMetadata"
// v0.17.8 (b3:28): evaluative conditioning
import { EC_STRUCTURE, EC_TIMING, IOR_TIMING, POSNER_TIMING } from "./taskMetadata"
import { posnerDeckCounts } from "./posnerCueingLogic"

// "typical": responses take the assumed mean time of the task
// "limit":   every response runs into the runner's time limit
export type DurationMode = "typical" | "limit"

// Time of one response step. typicalMs is the assumed mean response time for
// that step; limitMs is the runner's time limit for it (omit when the step
// has none — it then counts with its typical time in both modes).
export type Respond = (typicalMs: number, limitMs?: number) => number

// Returns the duration of a whole run in milliseconds. The config has already
// passed the task's validateConfig.
export type TaskDurationModel = (config: Record<string, number>, respond: Respond) => number

// "Start the real task" after the practice block waits for a click
export const PRACTICE_BUTTON_MS = 3000

function createRespond(mode: DurationMode): Respond {
    return (typicalMs, limitMs) => {
        if (limitMs === undefined || !Number.isFinite(limitMs) || limitMs <= 0) return typicalMs
        return mode === "limit" ? limitMs : Math.min(typicalMs, limitMs)
    }
}

// One model per task, keyed by task name. Every runner chains a get-ready
// screen, then per trial its lead-in phases and the response step, and a pause
// between trials; there is no pause after the last trial, and after the last
// practice trial the "Start the real task" button stands in for it.
//
// The config reaching a model is validated, clamped to the field bounds and
// rounded to whole numbers, like the config of a created session. The models
// still count trials the way each runner builds its list (ceil for a
// `for (i < n)` loop, floor for `Array.from({ length: n })`, the balanced
// decks of Flanker, Simon, Posner and Stop Signal as their generators do), so
// they stay correct if that rounding is ever relaxed.
const MODELS: Record<string, TaskDurationModel> = {
    // stroop.tsx: GET_READY, FIXATION, STIMULUS (until response or timeoutMs), ITI
    stroop_short: (config, respond) => {
        const GET_READY_MS = 2000
        const FIXATION_MS = 300
        const ITI_MS = 300
        const TYPICAL_RT_MS = 650
        const practice = config.practiceTrials
        const trials = practice + Math.floor(config.trialsCount)
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // flanker.tsx: GET_READY, FIXATION, STIMULUS (until response or timeoutMs), ITI
    flanker: (config, respond) => {
        const GET_READY_MS = 2000
        const FIXATION_MS = 300
        const ITI_MS = 300
        const TYPICAL_RT_MS = 520
        const practice = config.practiceTrials
        // main deck: floor(half) congruent, the rest incongruent; the run ends
        // with the last dealt stimulus (totalTrials = stimuli.length)
        const dealt = (count: number) => 2 * Math.max(0, Math.floor(count / 2)) + (count % 2 !== 0 ? 1 : 0)
        const congruent = Math.floor(config.trialsCount / 2)
        const trials = practice + dealt(congruent) + dealt(config.trialsCount - congruent)
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // simon.tsx: GET_READY, FIXATION, STIMULUS (until response or timeoutMs), ITI.
    // v0.25.0: a practice trial adds its FEEDBACK (600 ms correct, 1500 ms
    // wrong or too slow); the "Start the real task" button replaces the ITI
    // after the last practice trial
    simon: (config, respond) => {
        const GET_READY_MS = 2000
        const FIXATION_MS = 300
        const ITI_MS = 300
        const TYPICAL_RT_MS = 480
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const practice = config.practiceTrials
        // Same deck as Flanker: floor(half) congruent, the rest incongruent. The
        // run ends at index >= practice + trialsCount - 1, which is the last
        // dealt stimulus for every whole trialsCount. (For a fractional
        // trialsCount whose deck is shorter than that index, e.g. 9.5, the
        // runner itself never reaches onComplete; the deck length is what gets
        // shown.) The practice block comes from the same generator.
        const dealt = (count: number) => 2 * Math.max(0, Math.floor(count / 2)) + (count % 2 !== 0 ? 1 : 0)
        const congruent = Math.floor(config.trialsCount / 2)
        const trials = practice + dealt(congruent) + dealt(config.trialsCount - congruent)
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            // typical: every practice answer correct; limit: every one too slow
            + practice * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // posner_cueing.tsx: GET_READY, FIXATION (400-800 ms jitter), CUE (the
    // flash) and the blank up to the SOA, STIMULUS (until response or
    // timeoutMs), ITI; 1.1: the SOA and the share of valid cues are settings.
    // 1.2: the central arrow (cueType 1) has no neutral trial (64 trials by
    // default) and its cue phase lasts the whole SOA (500 ms by default)
    posner_cueing: (config, respond) => {
        const FIXATION_MEAN_MS = (POSNER_TIMING.FIXATION_MIN_MS + POSNER_TIMING.FIXATION_MAX_MS) / 2
        const TYPICAL_RT_MS = 400
        const practice = config.practiceTrials
        const counts = posnerDeckCounts(config.trialsCount, config.validPct, config.cueType)
        const trials = practice + counts.valid + counts.invalid + counts.neutral
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return POSNER_TIMING.GET_READY_MS
            + trials * (FIXATION_MEAN_MS + Math.max(POSNER_TIMING.CUE_MS, config.soaMs) + respond(TYPICAL_RT_MS, config.timeoutMs))
            + pauses * POSNER_TIMING.ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // visual_search.tsx: GET_READY, FIXATION, STIMULUS (until response or timeoutMs), ITI
    visual_search_2afc: (config, respond) => {
        const GET_READY_MS = 3000
        const FIXATION_MS = 400
        const ITI_MS = 400
        const TYPICAL_RT_MS = 1100
        const CELLS = 4 * 2 // set sizes 4/8/12/16 per box (8-32 items on the screen) x feature/conjunction
        const practice = config.practiceTrials
        const trials = practice + Math.ceil(config.repsPerCell) * CELLS
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // popout_search.tsx: GET_READY, FIXATION, STIMULUS (until response or timeoutMs), ITI.
    // v0.25.0: a practice trial adds its FEEDBACK (600 ms correct, 1500 ms
    // wrong or too slow); the "Start the real task" button replaces the ITI
    // after the last practice trial
    popout_search: (config, respond) => {
        const GET_READY_MS = 2000
        const FIXATION_MS = 500
        const ITI_MS = 300
        const TYPICAL_RT_MS = 1000
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const CELLS = 2 * 3 * 2 // pop-out/hard x set sizes 6/12/18 x target present/absent
        const practice = config.practiceTrials
        const trials = practice + Math.ceil(config.repsPerCondition) * CELLS
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            // typical: every practice answer correct; limit: every one too slow
            + practice * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // location_probability.tsx: GET_READY, per trial FIXATION, SEARCH (until response or timeoutMs) and POST
    // (feedback word or blank), practice button, then the final question block (confidence skipped after a timeout)
    location_probability: (config, respond) => {
        const T = LPL_TIMING // single source with the runner
        const TYPICAL_RT_MS = 1150 // assumption; replace with the bench-pilot median
        const QUESTION_TYPICAL_MS = 6000
        const CONFIDENCE_TYPICAL_MS = 3000
        const practice = config.practiceTrials
        const scored = 24 * (config.trainingBlocks + config.testBlocks)
        const search = respond(TYPICAL_RT_MS, config.timeoutMs)
        // scored trials show a feedback word only after an error (with
        // errorFeedback on), so the typical post phase is the blank
        const scoredPost = config.errorFeedback === 1 ? respond(T.BLANK_MS, T.FEEDBACK_MS) : T.BLANK_MS
        return T.GET_READY_MS
            + practice * (T.FIXATION_MS + search + T.FEEDBACK_MS)
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
            + scored * (T.FIXATION_MS + search + scoredPost)
            + respond(QUESTION_TYPICAL_MS + (config.confidenceQuestion === 1 ? CONFIDENCE_TYPICAL_MS : 0), T.QUESTION_LIMIT_MS)
    },

    // task_switching.tsx: GET_READY, FIXATION (colour cue), STIMULUS (until response or timeoutMs), ITI
    task_switching: (config, respond) => {
        const GET_READY_MS = 1000
        const FIXATION_MS = 500
        const ITI_MS = 300
        const TYPICAL_RT_MS = 900
        const practice = config.practiceTrials
        const trials = practice + Math.ceil(config.trialsCount)
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // n_back.tsx: GET_READY, FIXATION, STIMULUS (every letter needs a response; until response or timeoutMs), ITI
    n_back: (config, respond) => {
        const GET_READY_MS = 1000
        const FIXATION_MS = 400
        const ITI_MS = 250
        const TYPICAL_RT_MS = 800
        // the practice stream gets nLevel extra lead-in letters, the main stream does not
        const practice = config.practiceTrials > 0 ? config.practiceTrials + config.nLevel : 0
        const trials = practice + Math.ceil(config.trialsCount)
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // stop_signal.tsx: GET_READY, FIXATION, STIMULUS (go: until response or timeoutMs; inhibited stop: whole timeoutMs), ITI
    stop_signal: (config, respond) => {
        const GET_READY_MS = 1000
        const FIXATION_MS = 400
        const ITI_MS = 300
        const GO_RT_MS = 550
        const FAILED_STOP_RT_MS = 480
        const STOP_SUCCESS_RATE = 0.5 // where the +/-50 ms stop-delay staircase settles
        const practice = config.practiceTrials
        // the block sizes of the main sequence add up to the next whole number
        // (floor share per block, plus one for every block index < remainder)
        const trials = practice + Math.ceil(config.trialsCount)
        // the stop count is rounded from the raw trialsCount, as in the runner
        const mainStops = Math.min(config.trialsCount, Math.max(0, Math.round((config.trialsCount * config.stopTrialPct) / 100)))
        const stopTrials = mainStops + (practice >= 4 ? 1 : 0) // one stop demonstration in a practice block of 4 or more
        const goMs = respond(GO_RT_MS, config.timeoutMs)
        // an inhibited stop trial has no response to end it and runs the whole window
        const stopMs = STOP_SUCCESS_RATE * config.timeoutMs
            + (1 - STOP_SUCCESS_RATE) * respond(FAILED_STOP_RT_MS, config.timeoutMs)
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * FIXATION_MS
            + (trials - stopTrials) * goMs
            + stopTrials * stopMs
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // attentional_network.tsx: GET_READY, FIXATION (400-1600 ms jitter), CUE, GAP, TARGET (until response or timeoutMs), ITI
    attentional_network: (config, respond) => {
        const GET_READY_MS = 1000
        const FIXATION_MEAN_MS = 1000
        const CUE_MS = 100 // the slot also runs on no-cue trials
        const GAP_MS = 300
        const ITI_MS = 300
        const TYPICAL_RT_MS = 580
        const CELLS = 4 * 2 * 2 * 2 // cue types x congruency x target direction x target location
        const practice = config.practiceTrials
        const trials = practice + Math.ceil(config.trialsPerCell) * CELLS
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * (FIXATION_MEAN_MS + CUE_MS + GAP_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // mueller_lyer.tsx: GET_READY, FIXATION, STIMULUS (until response or timeoutMs), ITI
    mueller_lyer: (config, respond) => {
        const GET_READY_MS = 1000
        const FIXATION_MS = 400
        const ITI_MS = 300
        const TYPICAL_RT_MS = 1000
        const OFFSETS = 5 // -24/-12/0/12/24 px
        const practice = config.practiceTrials
        const trials = practice + Math.ceil(config.trialsPerOffset) * OFFSETS
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // GET_READY, then per trial FIXATION + STIMULUS, ITI between trials.
    // v0.25.0: a practice trial adds its FEEDBACK (600 ms correct, 1500 ms
    // wrong or too slow); the "Start the real task" button replaces the ITI
    // after the last practice trial
    left_right: (config, respond) => {
        const GET_READY_MS = 1000
        const FIXATION_MS = 350
        const ITI_MS = 300
        const TYPICAL_RT_MS = 550
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const practice = config.practiceTrials
        const trials = practice + Math.floor(config.trialsCount)
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            // typical: every practice answer correct; limit: every one too slow
            + practice * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // GET_READY, then per trial FIXATION + STIMULUS, ITI between trials.
    // v0.25.0: a practice trial adds its FEEDBACK (600 ms correct, 1500 ms
    // wrong or too slow); the "Start the real task" button replaces the ITI
    // after the last practice trial
    stimulus_quality: (config, respond) => {
        const GET_READY_MS = 1000
        const FIXATION_MS = 300
        const ITI_MS = 250
        const TYPICAL_RT_MS = 520
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const practice = config.practiceTrials
        const trials = practice + Math.floor(config.trialsCount)
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            // typical: every practice answer correct; limit: every one too slow
            + practice * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // GET_READY, then per trial FIXATION + STIMULUS (letter pair until response
    // or timeoutMs), ITI between trials. A practice trial adds its FEEDBACK
    // (600 ms correct, 1500 ms wrong or too slow); the "Start the real task"
    // button replaces the ITI after the last practice trial
    posner_letter_match: (config, respond) => {
        const GET_READY_MS = 1000
        const FIXATION_MS = 500
        const ITI_MS = 400
        const TYPICAL_RT_MS = 750
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const practice = config.practiceTrials
        // the planner deals exactly floor(trialsCount) main trials
        const trials = practice + Math.floor(config.trialsCount)
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            // typical: every practice answer correct; limit: every one too slow
            + practice * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // GET_READY, BLOCK_CUE before each of the three blocks (after the ITI), per trial FIXATION + STIMULUS, ITI between trials.
    // v0.25.0: practiceTrials practice trials open each block (after its
    // cue); each adds its FEEDBACK (600 ms correct, 1500 ms wrong or too
    // slow), and the "Start the real task" button replaces the ITI after a
    // block's last practice trial
    hearts_and_flowers: (config, respond) => {
        const GET_READY_MS = 1000
        const BLOCK_CUE_MS = 1200
        const FIXATION_MS = 300
        const ITI_MS = 250
        const TYPICAL_RT_MS = 500
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const blocks = [config.congruentTrials, config.incongruentTrials, config.mixedTrials].map(Math.floor)
        const blockCues = blocks.filter((count) => count > 0).length
        const practice = config.practiceTrials * blockCues
        const practiceRounds = config.practiceTrials > 0 ? blockCues : 0
        const trials = practice + blocks[0] + blocks[1] + blocks[2]
        return GET_READY_MS
            + blockCues * BLOCK_CUE_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            // typical: every practice answer correct; limit: every one too slow
            + practice * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + (trials - 1 - practiceRounds) * ITI_MS
            + practiceRounds * PRACTICE_BUTTON_MS
    },

    // GET_READY, BLOCK_CUE before each of the three blocks (after the ITI), per trial FIXATION (jittered foreperiod) + STIMULUS, ITI between trials
    donders_response_types: (config, respond) => {
        const GET_READY_MS = 1000
        const BLOCK_CUE_MS = 1200
        const FOREPERIOD_MEAN_MS = 800 // 400 + random * 800
        const ITI_MS = 300
        const SIMPLE_RT_MS = 280
        const GO_RT_MS = 400
        const CHOICE_RT_MS = 420
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const simple = Math.floor(config.simpleTrials)
        const goNoGo = Math.floor(config.goNoGoTrials)
        const choice = Math.floor(config.choiceTrials)
        const noGo = Math.ceil(goNoGo / 2) // even positions of the block; a withheld response always runs the full timeout
        const go = goNoGo - noGo
        const blockCues = [simple, goNoGo, choice].filter((count) => count > 0).length
        // v0.25.0: practiceTrials practice trials open each block that has
        // trials (after its cue), from the block's own generator; each adds
        // its FEEDBACK (600 ms correct, 1500 ms wrong or too slow; a withheld
        // no-go answer is correct in both modes), and the "Start the real
        // task" button replaces the ITI after a block's last practice trial
        const P = config.practiceTrials
        const simplePractice = simple > 0 ? P : 0
        const goNoGoPractice = goNoGo > 0 ? P : 0
        const choicePractice = choice > 0 ? P : 0
        const noGoPractice = Math.ceil(goNoGoPractice / 2)
        const goPractice = goNoGoPractice - noGoPractice
        const practiceRounds = P > 0 ? blockCues : 0
        const trials = simple + goNoGo + choice + simplePractice + goNoGoPractice + choicePractice
        return GET_READY_MS
            + blockCues * BLOCK_CUE_MS
            + trials * FOREPERIOD_MEAN_MS
            + (trials - 1 - practiceRounds) * ITI_MS
            + (simple + simplePractice) * respond(SIMPLE_RT_MS, config.timeoutMs)
            + (go + goPractice) * respond(GO_RT_MS, config.timeoutMs)
            + (noGo + noGoPractice) * config.timeoutMs
            + (choice + choicePractice) * respond(CHOICE_RT_MS, config.timeoutMs)
            + (simplePractice + goPractice + choicePractice) * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + noGoPractice * FEEDBACK_CORRECT_MS
            + practiceRounds * PRACTICE_BUTTON_MS
    },

    // GET_READY, then per trial FIXATION + STIMULUS, ITI between trials; one stream of warm-up, sequence, random probe and re-sequence trials
    serial_reaction_time: (config, respond) => {
        const GET_READY_MS = 1000
        const FIXATION_MS = 350
        const ITI_MS = 200
        const TYPICAL_RT_MS = 450
        const WARMUP_TRIALS = 12
        const SEQUENCE_LENGTH = 8
        const RANDOM_PROBE_TRIALS = 16
        const RESEQUENCE_REPETITIONS = 2
        const trials = WARMUP_TRIALS
            + SEQUENCE_LENGTH * (Math.floor(config.sequenceRepetitions) + RESEQUENCE_REPETITIONS)
            + RANDOM_PROBE_TRIALS
        return GET_READY_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            + (trials - 1) * ITI_MS
    },

    // GET_READY, then per trial INSTRUCTION (level cue) + FIXATION + STIMULUS, ITI between trials.
    // v0.25.0: a practice trial adds its FEEDBACK (600 ms correct, 1500 ms
    // wrong or too slow); the "Start the real task" button replaces the ITI
    // after the last practice trial
    navon_global_local: (config, respond) => {
        const GET_READY_MS = 1000
        const INSTRUCTION_MS = 1000
        const FIXATION_MS = 500
        const ITI_MS = 300
        const TYPICAL_RT_MS = 650
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const practice = config.practiceTrials
        const trials = practice + Math.floor(config.trialsCount) // full cells of 8 are sliced back to the exact count
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * (INSTRUCTION_MS + FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            // typical: every practice answer correct; limit: every one too slow
            + practice * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // GET_READY, then per trial FIXATION + STIMULUS, ITI between trials.
    // v0.25.0: a practice trial adds its FEEDBACK (600 ms correct, 1500 ms
    // wrong or too slow); the "Start the real task" button replaces the ITI
    // after the last practice trial
    negative_priming: (config, respond) => {
        const GET_READY_MS = 1000
        const FIXATION_MS = 500
        const ITI_MS = 300
        const TYPICAL_RT_MS = 650
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const practice = config.practiceTrials
        const trials = practice + Math.ceil(config.trialsCount) // generated in a loop "i < trialsCount"
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            // typical: every practice answer correct; limit: every one too slow
            + practice * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // GET_READY, then per trial FIXATION + CUE + SOA (jittered gap) + STIMULUS, jittered ITI between trials.
    // v0.25.0: a practice trial adds its FEEDBACK (600 ms correct, 1500 ms
    // wrong or too slow); the "Start the real task" button replaces the ITI
    // after the last practice trial
    inhibition_of_return: (config, respond) => {
        // 1.1: the SOA (flash and blank together) is the setting on average,
        // jittered per trial
        const ITI_MEAN_MS = IOR_TIMING.ITI_MIN_MS + (IOR_TIMING.ITI_MAX_MS - IOR_TIMING.ITI_MIN_MS - 1) / 2 // 500 + floor(random * 500)
        const TYPICAL_RT_MS = 400
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const practice = config.practiceTrials
        const trials = practice + Math.floor(config.trialsCount)
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return IOR_TIMING.GET_READY_MS
            + trials * (IOR_TIMING.FIXATION_MS + Math.max(IOR_TIMING.CUE_MS, config.soaMs) + respond(TYPICAL_RT_MS, config.timeoutMs))
            // typical: every practice answer correct; limit: every one too slow
            + practice * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + pauses * ITI_MEAN_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // GET_READY, then per trial FIXATION + STIMULUS, ITI between trials; PRACTICE_TRANSITION (button) replaces the ITI after the last practice trial
    mental_rotation_letters: (config, respond) => {
        const GET_READY_MS = 1000
        const FIXATION_MS = 500
        const ITI_MS = 400
        const TYPICAL_RT_MS = 1000
        const practice = config.practiceTrials
        const main = Math.floor(config.trialsCount) // full cells of 24 are sliced back to the exact count
        const trials = practice + main
        const transitions = practice > 0 && main > 0 ? 1 : 0
        return GET_READY_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            + (trials - 1 - transitions) * ITI_MS
            + transitions * PRACTICE_BUTTON_MS
    },

    // GET_READY, then per trial FIXATION + STIMULUS (object pair), ITI between trials.
    // v0.25.0: a practice trial adds its FEEDBACK (600 ms correct, 1500 ms
    // wrong or too slow); the "Start the real task" button replaces the ITI
    // after the last practice trial
    mental_rotation_objects: (config, respond) => {
        const GET_READY_MS = 1000
        const FIXATION_MS = 600
        const ITI_MS = 500
        const TYPICAL_RT_MS = 3000
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const practice = config.practiceTrials
        // full cells of 8 are sliced back to the exact count; the practice
        // block comes from the same generator
        const trials = practice + Math.floor(config.trialsCount)
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS
            + trials * (FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs))
            // typical: every practice answer correct; limit: every one too slow
            + practice * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // GET_READY, then per trial FIXATION + MEMORY + RETENTION + TEST; ITI between trials.
    // v0.25.0: a practice trial adds its FEEDBACK (600 ms correct, 1500 ms
    // wrong or too slow); the "Start the real task" button replaces the ITI
    // after the last practice trial
    change_detection: (config, respond) => {
        const GET_READY_MS = 2000
        const FIXATION_MS = 500
        const MEMORY_MS = 100
        const RETENTION_MS = 900
        const ITI_MS = 500
        const TYPICAL_RT_MS = 900
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const practice = config.practiceTrials
        // full cells: repetitions x 3 set sizes x change/same
        const trials = practice + Math.ceil(config.repsPerSetSize) * 3 * 2
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        const perTrial = FIXATION_MS + MEMORY_MS + RETENTION_MS + respond(TYPICAL_RT_MS, config.timeoutMs)
        return GET_READY_MS + trials * perTrial + pauses * ITI_MS
            // typical: every practice answer correct; limit: every one too slow
            + practice * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // GET_READY, then per trial FIXATION + STIMULUS; ITI between trials.
    // v0.25.0: a practice trial adds its FEEDBACK (600 ms correct, 1500 ms
    // wrong or too slow); the "Start the real task" button replaces the ITI
    // after the last practice trial
    signal_detection: (config, respond) => {
        const GET_READY_MS = 2000
        const FIXATION_MS = 500
        const ITI_MS = 400
        const TYPICAL_RT_MS = 800
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const practice = config.practiceTrials
        const trials = practice + Math.ceil(config.trialsCount)
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        const perTrial = FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs)
        return GET_READY_MS + trials * perTrial
            // typical: every practice answer correct; limit: every one too slow
            + practice * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // per trial GET_READY + FIXATION + RSVP (22 items) + RESPONSE1 + RESPONSE2; no ITI, no time limit.
    // v0.25.0: practice streams run like scored ones (no feedback), then the
    // "Start the real task" button
    attentional_blink: (config, respond) => {
        const GET_READY_MS = 1000
        const FIXATION_MS = 500
        const STREAM_ITEMS = 22
        const TYPICAL_FIRST_DIGIT_MS = 1500
        const TYPICAL_SECOND_DIGIT_MS = 1000
        const practice = config.practiceTrials
        // full cells: repetitions x 3 lags
        const trials = practice + Math.ceil(config.trialsPerLag) * 3
        const perTrial = GET_READY_MS + FIXATION_MS + STREAM_ITEMS * config.rsvpRateMs
            + respond(TYPICAL_FIRST_DIGIT_MS) + respond(TYPICAL_SECOND_DIGIT_MS)
        return trials * perTrial + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // GET_READY, then per trial FIXATION + STIMULUS; ITI between trials.
    // v0.25.0: a practice trial adds its FEEDBACK (600 ms correct, 1500 ms
    // wrong or too slow); the "Start the real task" button replaces the ITI
    // after the last practice trial
    motion_decision: (config, respond) => {
        const GET_READY_MS = 2000
        const FIXATION_MS = 500
        const ITI_MS = 400
        const TYPICAL_RT_MS = 1000
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const practice = config.practiceTrials
        // full cells: repetitions x 3 coherences x left/right
        const trials = practice + Math.ceil(config.trialsPerCoherence) * 3 * 2
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        const perTrial = FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs)
        return GET_READY_MS + trials * perTrial + pauses * ITI_MS
            // typical: every practice answer correct; limit: every one too slow
            + practice * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // GET_READY, then per trial FIXATION + STREAM (5 digits) + RESPONSE; ITI between trials.
    // v0.25.0: a practice trial adds its FEEDBACK (600 ms correct, 1500 ms
    // wrong or too slow); the "Start the real task" button replaces the ITI
    // after the last practice trial
    rapid_visual_processing: (config, respond) => {
        const GET_READY_MS = 1000
        const FIXATION_MS = 300
        const STREAM_DIGITS = 5
        const ITI_MS = 300
        const TYPICAL_RT_MS = 600
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const practice = config.practiceTrials
        const trials = practice + Math.floor(config.trialsCount)
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        const perTrial = FIXATION_MS + STREAM_DIGITS * config.streamRateMs + respond(TYPICAL_RT_MS, config.timeoutMs)
        return GET_READY_MS + trials * perTrial
            // typical: every practice answer correct; limit: every one too slow
            + practice * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // GET_READY, then per trial WAIT (uniform foreperiod, counted with its mean) + STIMULUS; ITI between trials.
    // v0.25.0: practice trials without feedback; the "Start the real task"
    // button replaces the ITI after the last practice trial
    psychomotor_vigilance: (config, respond) => {
        const GET_READY_MS = 1000
        const ITI_MS = 500
        const TYPICAL_RT_MS = 330
        const meanForeperiodMs = (config.minForeperiodMs + config.maxForeperiodMs) / 2
        const practice = config.practiceTrials
        const trials = practice + Math.floor(config.trialsCount)
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        const perTrial = meanForeperiodMs + respond(TYPICAL_RT_MS, config.timeoutMs)
        return GET_READY_MS + trials * perTrial + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // redundant_target.tsx: GET_READY, then per trial the wait (uniform,
    // counted with its mean) and the response window from dot onset; the
    // next wait begins right after the response. A catch trial always waits
    // out the whole window. Early responses (notice and a new wait) are not
    // counted. Dot trials: the practice trials plus 4 × trials per side
    // (left, right, and twice that with two dots).
    redundant_target: (config, respond) => {
        const TYPICAL_RT_MS = 300
        const meanForeperiodMs = (config.minForeperiodMs + config.maxForeperiodMs) / 2
        const targetTrialMs = meanForeperiodMs + respond(TYPICAL_RT_MS, config.timeoutMs)
        const catchTrialMs = meanForeperiodMs + config.timeoutMs
        const practice = getRtePracticeConditions(config.practiceTrials).length
        const targets = practice + 4 * Math.floor(config.trialsPerSide)
        const catches = Math.floor(config.catchTrials)
        return RTE_TIMING.GET_READY_MS
            + targets * targetTrialMs
            + catches * catchTrialMs
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // delay_discounting.tsx: the question whether the money is real, then
    // five self-paced decisions (two cards, confirm) with a blank between
    // them, then the closing line. No time limits.
    delay_discounting: (config, respond) => {
        const CHECK_MS = 4000
        const TYPICAL_DECISION_MS = 6000
        return CHECK_MS
            + DD_DECISIONS * respond(TYPICAL_DECISION_MS)
            + (DD_DECISIONS - 1) * DD_TIMING.BETWEEN_MS
            + DD_TIMING.DONE_MS
    },

    // contingency_learning.tsx: the colour check (a click), one practice of 16
    // trials (FIXATION, the PREVIEW in white for previewMs, STIMULUS up to
    // the limit, FEEDBACK, ITI), the "Start test" screen, 144 test trials
    // (FIXATION, PREVIEW, STIMULUS, ITI) with two block pauses, the
    // "Continue" screen, then five questions (the last four with a confidence
    // rating) and the closing line. A repeated practice is not part of the
    // estimate.
    contingency_learning: (config, respond) => {
        const CHECK_MS = 4000
        const SCREEN_MS = 3000
        const PAUSE_MS = 5000
        const NOTICED_MS = 4000
        const WORD_MS = 5000
        const CONFIDENCE_MS = 3000
        const TYPICAL_PRACTICE_RT_MS = 650
        const TYPICAL_TEST_RT_MS = 680
        const practice = CL_STRUCTURE.PRACTICE_TRIALS
        const test = CL_STRUCTURE.BLOCKS * CL_STRUCTURE.TRIALS_PER_BLOCK
        const preview = config.previewMs
        return CHECK_MS
            + practice * (CL_TIMING.FIXATION_MS + preview + respond(TYPICAL_PRACTICE_RT_MS, CL_TIMING.STIMULUS_LIMIT_MS) + CL_TIMING.PRACTICE_FEEDBACK_MS + CL_TIMING.ITI_MS)
            + SCREEN_MS
            + test * (CL_TIMING.FIXATION_MS + preview + respond(TYPICAL_TEST_RT_MS, CL_TIMING.STIMULUS_LIMIT_MS) + CL_TIMING.ITI_MS)
            + (CL_STRUCTURE.BLOCKS - 1) * PAUSE_MS
            + SCREEN_MS
            + NOTICED_MS
            + CL_STRUCTURE.WORDS * (WORD_MS + CONFIDENCE_MS)
            + CL_TIMING.THANKS_MS
    },

    // serial_position.tsx: a start button, the practice (three words, 12 s of
    // recall, "Time is up"), a start button, then per list the fixation, 15
    // words with a blank after each, the recall and "Time is up", with the
    // switch notice between two lists (5 s from the end of the recall to the
    // next fixation, "Time is up" included). Everything is paced by the
    // runner, so both modes agree. v0.20.9: with the filler task 30 s per
    // list and 10 s in the practice (for half of the class the longer run
    // of the students who have it: the class waits for them)
    serial_position: (config) => {
        const BUTTON_MS = 2000
        const lists = config.lists
        const word = SP_TIMING.WORD_MS + SP_TIMING.BLANK_MS
        const filler = config.fillerTask === SP_FILLER.ALL || config.fillerTask === SP_FILLER.HALF
        return BUTTON_MS
            + SP_STRUCTURE.PRACTICE_WORDS * word + (filler ? SP_TIMING.PRACTICE_FILLER_MS : 0) + SP_TIMING.PRACTICE_RECALL_MS + SP_TIMING.RECALL_END_MS
            + BUTTON_MS
            + lists * (SP_TIMING.FIXATION_MS + SP_STRUCTURE.LIST_LENGTH * word + (filler ? SP_TIMING.FILLER_MS : 0) + config.recallSeconds * 1000 + SP_TIMING.RECALL_END_MS)
            + (lists - 1) * (SP_TIMING.SWITCH_MS - SP_TIMING.RECALL_END_MS)
    },

    // anchoring.tsx: four questions in two pages each, read and answered at
    // the student's own pace (a comparison, then a typed estimate), then
    // the closing line. No time limits.
    anchoring: (config, respond) => {
        const ITEMS = 4
        const COMPARE_MS = 12000
        const ESTIMATE_MS = 25000
        return ITEMS * (respond(COMPARE_MS) + respond(ESTIMATE_MS)) + ANCHORING_TIMING.DONE_MS
    },

    // representativeness.tsx: two conjunction cases and two base-rate cases,
    // one page each, read and answered at the student's own pace, with the
    // one-sentence transition between the parts and the closing line.
    representativeness: (config, respond) => {
        const CONJUNCTION_MS = 35000
        const BASE_RATE_MS = 50000
        const TRANSITION_MS = 3000
        return 2 * respond(CONJUNCTION_MS) + TRANSITION_MS + 2 * respond(BASE_RATE_MS) + REPRESENTATIVENESS_TIMING.DONE_MS
    },

    // framing.tsx: one page with the situation and the two programmes, read
    // and decided at the student's own pace, then the closing line. No
    // time limits.
    framing: (config, respond) => {
        const READ_MS = 30000
        const TYPICAL_DECISION_MS = 15000
        return READ_MS + respond(TYPICAL_DECISION_MS) + FRAMING_TIMING.DONE_MS
    },

    // semantic_priming.tsx: the start screen (a click), 12 practice trials
    // (FIXATION, PRIME, TARGET up to the limit, FEEDBACK, ITI), the "Start
    // test" screen, 96 test trials (FIXATION, PRIME, TARGET, ITI) with two
    // block pauses and the closing line. A repeated practice is not part of
    // the estimate.
    semantic_priming: (config, respond) => {
        const START_MS = 4000
        const SCREEN_MS = 3000
        const PAUSE_MS = 5000
        const TYPICAL_RT_MS = 650
        const lead = SPM_TIMING.FIXATION_MS + SPM_TIMING.PRIME_MS
        const practice = SPM_STRUCTURE.PRACTICE_TRIALS
        const test = SPM_STRUCTURE.BLOCKS * SPM_STRUCTURE.TRIALS_PER_BLOCK
        return START_MS
            + practice * (lead + respond(TYPICAL_RT_MS, SPM_TIMING.TARGET_LIMIT_MS) + SPM_TIMING.PRACTICE_FEEDBACK_MS + SPM_TIMING.ITI_MS)
            + SCREEN_MS
            + test * (lead + respond(TYPICAL_RT_MS, SPM_TIMING.TARGET_LIMIT_MS) + SPM_TIMING.ITI_MS)
            + (SPM_STRUCTURE.BLOCKS - 1) * PAUSE_MS
            + SPM_TIMING.THANKS_MS
    },

    // affective_priming.tsx: the start screen (a click), 12 practice trials
    // (FIXATION, PRIME, BLANK, TARGET up to the limit, 300 ms feedback and
    // 200 ms blank), the "Section 1 of 3 – Start" screen, 96 trials
    // (FIXATION, PRIME, BLANK, TARGET, 500 ms blank) with two pauses that
    // wait for "Continue", and the closing line. The start screen carries
    // the key mapping to read; an evaluative decision takes a little longer
    // than a lexical one. A repeated practice is not part of the estimate.
    affective_priming: (config, respond) => {
        const START_MS = 8000
        const SCREEN_MS = 5000
        const PAUSE_MS = 6000
        const TYPICAL_RT_MS = 750
        const lead = AFP_TIMING.FIXATION_MS + AFP_TIMING.PRIME_MS + AFP_TIMING.BLANK_MS
        const trial = lead + respond(TYPICAL_RT_MS, AFP_TIMING.TARGET_LIMIT_MS) + AFP_TIMING.ITI_MS
        return START_MS
            + AFP_STRUCTURE.PRACTICE_TRIALS * trial
            + SCREEN_MS
            + AFP_STRUCTURE.MAIN_TRIALS * trial
            + (AFP_STRUCTURE.SECTIONS - 1) * PAUSE_MS
            + AFP_TIMING.THANKS_MS
    },

    // font_size_jol.tsx: the start button, the practice (two words with
    // their judgement pages and blanks, 10 s of recall, "Time is up"), the
    // "Start main task" button, then the fixation, 24 words (1.5 s word, the
    // judgement page up to 5 s, 500 ms blank), the recall (60 or 45 s) and
    // "Time is up". A judgement typically takes about two seconds; "limit"
    // waits out every judgement page: 229 s of test (24 x 7 s + 1 s + 60 s)
    // and 24 s of practice, as the specification counts.
    font_size_jol: (config, respond) => {
        const BUTTON_MS = 2000
        const TYPICAL_JOL_MS = 2000
        const word = FSJ_TIMING.WORD_MS + respond(TYPICAL_JOL_MS, FSJ_TIMING.JOL_LIMIT_MS) + FSJ_TIMING.BLANK_MS
        return BUTTON_MS
            + FSJ_STRUCTURE.PRACTICE_WORDS * word + FSJ_TIMING.PRACTICE_RECALL_MS + FSJ_TIMING.RECALL_END_MS
            + BUTTON_MS
            + FSJ_TIMING.FIXATION_MS + FSJ_STRUCTURE.WORDS * word + config.recallSeconds * 1000
            + FSJ_TIMING.RECALL_END_MS
    },

    // color_report.tsx: the start screen (a click), the untimed try-out with
    // its 1 s feedback, the practice screen, a frame measurement (60 frames,
    // about 1 s), 6 practice trials (500 ms fixation, 200 ms array, 900 ms
    // retention, the answer up to 8 s, 1 s of feedback or of the omission
    // note, 400 ms pause), the screen before the main part, a measurement,
    // 24 trials, the self-ended pause, a measurement, 24 trials and the
    // closing line. An answer typically takes about 2.5 s; "limit" waits out
    // every 8 s (and shows the omission note each time).
    color_report: (_config, respond) => {
        const BUTTON_MS = 3000
        // the try-out has no time limit: the same estimate in both modes
        const DEMO_MS = 12000
        const MEASURE_MS = 1000
        const PAUSE_MS = 6000
        const TYPICAL_ANSWER_MS = 2500
        const lead = CCR_TIMING.FIXATION_MS + CCR_TIMING.ARRAY_MS + CCR_TIMING.RETENTION_MS
        const answer = respond(TYPICAL_ANSWER_MS, CCR_TIMING.RESPONSE_LIMIT_MS)
        const practiceTrial = lead + answer + CCR_TIMING.FEEDBACK_MS + CCR_TIMING.ITI_MS
        const mainTrial = lead + answer + (answer >= CCR_TIMING.RESPONSE_LIMIT_MS ? CCR_TIMING.OMISSION_MS : 0) + CCR_TIMING.ITI_MS
        return BUTTON_MS + DEMO_MS + CCR_TIMING.FEEDBACK_MS + CCR_TIMING.ITI_MS
            + BUTTON_MS + MEASURE_MS + CCR_STRUCTURE.PRACTICE_TRIALS * practiceTrial
            + BUTTON_MS + MEASURE_MS + CCR_STRUCTURE.TRIALS_PER_BLOCK * mainTrial
            + PAUSE_MS + MEASURE_MS + CCR_STRUCTURE.TRIALS_PER_BLOCK * mainTrial
            + CCR_TIMING.THANKS_MS
    },

    // iat_flowers_insects.tsx: the category overview (20 words to read, a
    // click), seven section screens (the new categories to read, a click),
    // the 500 ms empty word area at the start of every section, then 190
    // words without a deadline: about 750 ms to the correct answer in the
    // single-category sections 1, 2 and 5 (70 words) and about 1000 ms in
    // the combined sections (120 words), corrections after a cross
    // included, each followed by 250 ms of empty word area; the closing
    // line. No time limit, so both modes agree. The catalogue shows the
    // specification's span instead (DURATION_RANGES); pauses come on top.
    iat_flowers_insects: () => {
        const OVERVIEW_MS = 40000
        const SECTION_SCREEN_MS = 12000
        const SINGLE_RT_MS = 750
        const COMBINED_RT_MS = 1000
        const trials = IAT_STRUCTURE.SECTION_TRIALS
        const single = trials[0] + trials[1] + trials[4]
        const combined = trials[2] + trials[3] + trials[5] + trials[6]
        return OVERVIEW_MS
            + IAT_STRUCTURE.SECTIONS * (SECTION_SCREEN_MS + IAT_TIMING.SECTION_BLANK_MS)
            + single * (SINGLE_RT_MS + IAT_TIMING.ITI_MS)
            + combined * (COMBINED_RT_MS + IAT_TIMING.ITI_MS)
            + IAT_TIMING.THANKS_MS
    },

    // truth_effect.tsx: the start screen (a click), the optional practice
    // (counted: the practice sentence for 6 s, 300 ms blank, two digits of
    // 3 s, one truth rating up to 12 s with 300 ms blank, "Practice
    // finished"), 300 ms before the first statement, 12 exposure
    // statements of exactly 6 s with 300 ms blank (75.6 s), the filler
    // screen, 300 ms, 10 digits of 3 s, the test screen (three sentences to
    // read), 300 ms, 24 truth ratings (typically about 5 s, at most 12 s
    // followed by 1 s of "No answer recorded") with 300 ms blank each, and
    // the closing line. The catalogue shows the specification's span
    // (DURATION_RANGES).
    truth_effect: (_config, respond) => {
        const START_MS = 3000
        const SCREEN_MS = 4000
        const TEST_SCREEN_MS = 6000
        const PRACTICE_DONE_MS = 2000
        const TYPICAL_RATING_MS = 5000
        // a rating at its limit is followed by the note
        const rating = () => {
            const answer = respond(TYPICAL_RATING_MS, TE_TIMING.TRUTH_LIMIT_MS)
            return answer + (answer >= TE_TIMING.TRUTH_LIMIT_MS ? TE_TIMING.NO_ANSWER_MS : 0) + TE_TIMING.BLANK_MS
        }
        const exposure = TE_TIMING.EXPOSURE_MS + TE_TIMING.BLANK_MS
        const practice = TE_TIMING.BLANK_MS + exposure + TE_STRUCTURE.PRACTICE_DIGITS * TE_TIMING.DIGIT_MS + TE_TIMING.BLANK_MS + rating() + PRACTICE_DONE_MS
        return START_MS
            + practice
            + TE_TIMING.BLANK_MS + TE_STRUCTURE.EXPOSED * exposure
            + SCREEN_MS + TE_TIMING.BLANK_MS + TE_STRUCTURE.FILLER_DIGITS * TE_TIMING.DIGIT_MS
            + TEST_SCREEN_MS + TE_TIMING.BLANK_MS + TE_STRUCTURE.STATEMENTS * rating()
            + TE_TIMING.DONE_MS
    },

    // gabor_contrast.tsx: the start screen (reading and a click), a frame
    // measurement (60 frames, about 1 s), 8 practice trials (500 ms
    // fixation, 100 ms pattern, 200 ms blank, the answer up to 1.8 s, 500 ms
    // of feedback, 300 ms pause), the screen before the main part, a
    // measurement, 30 trials (no feedback; after a timeout "No answer
    // recorded." stands during the 300 ms pause itself), the self-ended
    // pause (about 5 s), a measurement, 30
    // trials and the closing line. An answer typically takes about 0.7 s;
    // "limit" waits out every 1.8 s. The catalogue shows the
    // specification's span (3-4 min, slow up to about 5) instead.
    gabor_contrast: (_config, respond) => {
        const START_MS = 4000
        const MEASURE_MS = 1100
        const SCREEN_MS = 3000
        const PAUSE_MS = 5000
        const TYPICAL_ANSWER_MS = 700
        const lead = GABOR_TIMING.FIXATION_MS + GABOR_TIMING.PATTERN_MS + GABOR_TIMING.BLANK_MS
        const answer = respond(TYPICAL_ANSWER_MS, GABOR_TIMING.RESPONSE_LIMIT_MS)
        const practiceTrial = lead + answer + GABOR_TIMING.FEEDBACK_MS + GABOR_TIMING.ITI_MS
        const mainTrial = lead + answer + GABOR_TIMING.ITI_MS
        return START_MS + MEASURE_MS + GABOR_STRUCTURE.PRACTICE_TRIALS * practiceTrial
            + SCREEN_MS + MEASURE_MS + GABOR_STRUCTURE.TRIALS_PER_BLOCK * mainTrial
            + PAUSE_MS + MEASURE_MS + GABOR_STRUCTURE.TRIALS_PER_BLOCK * mainTrial
            + GABOR_TIMING.THANKS_MS
    },

    // affect_misattribution.tsx: the start screen (the content note and the
    // mapping to read, a click), a frame measurement (60 frames, about 1 s),
    // 6 practice trials (fixation 500, photo 75, blank 125, symbol 100 ms,
    // the answer from the mask's onset up to 5 s, 1000 ms with "Answer
    // recorded"), the screen before the sections, a measurement, 30 trials
    // (the same lead-in, the answer, 300 ms), the voluntary pause and a
    // measurement, 30 trials, the closing question and line. A judgement
    // from the first impression typically takes about 1.2 s; "limit" waits
    // out every 5 s (the main part alone then takes about 6 min). A repeated
    // practice is not part of the estimate. The catalogue shows the
    // specification's span (3-5 min, slow up to about 7) instead.
    affect_misattribution: (_config, respond) => {
        const START_MS = 8000
        const MEASURE_MS = 1100
        const SCREEN_MS = 4000
        const PAUSE_MS = 5000
        const QUESTION_MS = 6000
        const TYPICAL_ANSWER_MS = 1200
        const lead = AMP_TIMING.FIXATION_MS + AMP_TIMING.PRIME_MS + AMP_TIMING.BLANK_MS + AMP_TIMING.SYMBOL_MS
        const answer = respond(TYPICAL_ANSWER_MS, AMP_TIMING.RESPONSE_LIMIT_MS)
        return START_MS + MEASURE_MS
            + AMP_STRUCTURE.PRACTICE_TRIALS * (lead + answer + AMP_TIMING.PRACTICE_ITI_MS)
            + SCREEN_MS + MEASURE_MS
            + AMP_STRUCTURE.TRIALS_PER_SECTION * (lead + answer + AMP_TIMING.ITI_MS)
            + PAUSE_MS + MEASURE_MS
            + AMP_STRUCTURE.TRIALS_PER_SECTION * (lead + answer + AMP_TIMING.ITI_MS)
            + QUESTION_MS + AMP_TIMING.THANKS_MS
    },

    // drm_false_recognition.tsx: the start screen (the side of "Seen" to
    // read, a click), the practice (two words of 1.2 s with 300 ms blank,
    // two decisions up to the response window with 300 ms blank), the
    // practice-done screen, the study phase on its fixed schedule (41 s),
    // the 5 s transition, 28 questions (300 ms fixation, the answer up to
    // 6 s, or 10 s in the accessible mode, 300 ms blank) and the closing
    // line. A recognition answer typically takes about 1.2 s; "limit" waits
    // out every window: 15.6 s of practice, 41 s of study, 5 s of
    // transition and 184.8 s of test, the specification's 246.4 s, plus the
    // two screens and the closing line. The catalogue shows the span of the
    // response window (DURATION_RANGES)
    drm_false_recognition: (config, respond) => {
        const START_MS = 6000
        const PRACTICE_DONE_MS = 5000
        const TYPICAL_ANSWER_MS = 1200
        const answer = respond(TYPICAL_ANSWER_MS, config.responseWindowS * 1000)
        const word = DRM_TIMING.WORD_MS + DRM_TIMING.BLANK_MS
        const study = DRM_STRUCTURE.LISTS * (DRM_TIMING.FIXATION_MS + DRM_STRUCTURE.LIST_LENGTH * word) + (DRM_STRUCTURE.LISTS - 1) * DRM_TIMING.NEXT_LIST_MS
        return START_MS
            + DRM_STRUCTURE.PRACTICE_WORDS * word
            + DRM_STRUCTURE.PRACTICE_QUESTIONS * (answer + DRM_TIMING.QUESTION_BLANK_MS)
            + PRACTICE_DONE_MS
            + study
            + DRM_TIMING.TRANSITION_MS
            + DRM_STRUCTURE.QUESTIONS * (DRM_TIMING.QUESTION_FIXATION_MS + answer + DRM_TIMING.QUESTION_BLANK_MS)
            + DRM_TIMING.THANKS_MS
    },

    // sperling_partial_report.tsx: the start screen, 3 untimed examples
    // (reading, entering four letters, the marks and Next: about 12 s each),
    // the practice screen, a frame measurement (60 frames, about 1 s), 6
    // practice trials (500 ms fixation, 50 ms field, a blank of 0 or 1,000
    // ms: 500 on average, 200 ms cue, the answer up to 8 s, 1 s feedback,
    // 300 ms), the screen before the main part, three blocks of 12 trials
    // without feedback, each after a measurement, two self-ended pauses
    // (about 5 s each) and the closing line. Entering a row typically takes
    // about 3.5 s; "limit" waits out every 8 s (the examples have no
    // limit). The catalogue shows the specification's span (4-5 min, slow
    // up to about 8) instead. v0.20.9: the field and the answer limit of the
    // session's settings (a 3-letter row is entered a little faster)
    sperling_partial_report: (config, respond) => {
        const START_MS = 5000
        const EXAMPLE_MS = 12000
        const SCREEN_MS = 4000
        const MEASURE_MS = 1100
        const PAUSE_MS = 5000
        const TYPICAL_ANSWER_MS = config.rowLength === 3 ? 3000 : 3500
        const lead = (delayMs: number) => SPR_TIMING.FIXATION_MS + config.fieldMs + delayMs + SPR_TIMING.CUE_MS
        const meanLead = (lead(0) + lead(SPR_TIMING.LONG_DELAY_MS)) / 2
        const answer = respond(TYPICAL_ANSWER_MS, config.answerSeconds * 1000)
        const practiceTrial = meanLead + answer + SPR_TIMING.FEEDBACK_MS + SPR_TIMING.ITI_MS
        const mainTrial = meanLead + answer + SPR_TIMING.ITI_MS
        return START_MS + SPR_STRUCTURE.EXAMPLES * EXAMPLE_MS
            + SCREEN_MS + MEASURE_MS + SPR_STRUCTURE.PRACTICE_TRIALS * practiceTrial
            + SCREEN_MS + SPR_STRUCTURE.BLOCKS * MEASURE_MS + SPR_STRUCTURE.MAIN_TRIALS * mainTrial
            + (SPR_STRUCTURE.BLOCKS - 1) * PAUSE_MS
            + SPR_TIMING.THANKS_MS
    },

    // transitive_inference.tsx: the start screen, 4 practice questions
    // (400 ms fixation, the pair until the answer or 4 s, 800 ms feedback,
    // 300 ms blank), the screen before learning, the learning blocks of 20
    // questions with the same timing and a 3-s note between two blocks, the
    // page before the test, 48 test questions (300 ms fixation, the pair up
    // to 4 s, 300 ms blank) and the closing line. A decision typically takes
    // about 1.3 s and learning three blocks; "limit" waits out every 4 s and
    // runs all four blocks: the specification's ceiling of 691.8 s plus the
    // screens. The catalogue shows the specification's span (6-9 min, up to
    // about 11½ plus the introduction) instead
    transitive_inference: (_config, respond) => {
        const START_MS = 5000
        const SCREEN_MS = 5000
        const TEST_INTRO_MS = 6000
        const TYPICAL_ANSWER_MS = 1300
        const answer = respond(TYPICAL_ANSWER_MS, TI_TIMING.PAIR_LIMIT_MS)
        // three blocks typically, all four at the limit
        const blocks = respond(3, TI_STRUCTURE.MAX_BLOCKS)
        const learningQuestion = TI_TIMING.LEARN_FIXATION_MS + answer + TI_TIMING.FEEDBACK_MS + TI_TIMING.LEARN_BLANK_MS
        const testQuestion = TI_TIMING.TEST_FIXATION_MS + answer + TI_TIMING.TEST_BLANK_MS
        return START_MS
            + TI_STRUCTURE.PRACTICE_TRIALS * learningQuestion
            + SCREEN_MS
            + blocks * TI_STRUCTURE.BLOCK_TRIALS * learningQuestion
            + (blocks - 1) * TI_TIMING.BLOCK_NOTE_MS
            + TEST_INTRO_MS
            + TI_STRUCTURE.TEST_TRIALS * testQuestion
            + TI_TIMING.DONE_MS
    },

    // GET_READY, then per trial FIXATION + STIMULUS; ITI between trials.
    // v0.25.0: a practice trial adds its FEEDBACK (600 ms correct, 1500 ms
    // wrong or too slow); the "Start the real task" button replaces the ITI
    // after the last practice trial
    symbol_digit_substitution: (config, respond) => {
        const GET_READY_MS = 1000
        const FIXATION_MS = 250
        const ITI_MS = 200
        const TYPICAL_RT_MS = 850
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const practice = config.practiceTrials
        const trials = practice + Math.floor(config.trialsCount)
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        const perTrial = FIXATION_MS + respond(TYPICAL_RT_MS, config.timeoutMs)
        return GET_READY_MS + trials * perTrial
            // typical: every practice answer correct; limit: every one too slow
            + practice * respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS)
            + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS : 0)
    },

    // GET_READY, INSTRUCTION A + ACTIVE A, ITI, INSTRUCTION B + ACTIVE B (8 nodes per board).
    // v0.25.0: with practiceTrials circles (4, 6 or 8) a practice board comes
    // before each part: its INSTRUCTION, the board (same time limit), its
    // FEEDBACK (600 ms without a wrong tap, 1500 ms with one or too slow) and
    // the "Start the real task" button, then the part as before
    trail_making: (config, respond) => {
        const GET_READY_MS = 1000
        const INSTRUCTION_A_MS = 2500
        const INSTRUCTION_B_MS = 3500
        const ITI_MS = 500
        const NODES = 8
        const TYPICAL_CLICK_A_MS = 700
        const TYPICAL_CLICK_B_MS = 1100
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        const practice = config.practiceTrials
        const practiceBoard = (instructionMs: number, clickMs: number) => practice > 0
            ? instructionMs + respond(practice * clickMs, config.timeoutMs) + respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS) + PRACTICE_BUTTON_MS
            : 0
        const partA = INSTRUCTION_A_MS + respond(NODES * TYPICAL_CLICK_A_MS, config.timeoutMs)
        const partB = INSTRUCTION_B_MS + respond(NODES * TYPICAL_CLICK_B_MS, config.timeoutMs)
        return GET_READY_MS
            + practiceBoard(INSTRUCTION_A_MS, TYPICAL_CLICK_A_MS) + partA
            + ITI_MS
            + practiceBoard(INSTRUCTION_B_MS, TYPICAL_CLICK_B_MS) + partB
    },

    // card_sorting.tsx (2.0): GET_READY; practice = ACTIVE + FEEDBACK per
    // identity card, then the "Start the real task" button; main = ACTIVE per
    // card, FEEDBACK between cards, none after the last card. The length is
    // adaptive: the run ends after 6 categories or maxCards cards. "typical"
    // assumes criterionRun + 3 cards per category (the unavoidable error per
    // change plus some searching and slips). A response at the time limit is
    // no sort and resets the run, so in "limit" no category is ever completed
    // and all maxCards cards time out. The timeout pauses in the background;
    // the model assumes the page stays in front.
    card_sorting: (config, respond) => {
        const GET_READY_MS = 1000
        const FEEDBACK_MS = 800
        const TYPICAL_PRACTICE_RT_MS = 1200
        const TYPICAL_RT_MS = 2000
        const TYPICAL_EXTRA_CARDS_PER_CATEGORY = 3
        const practice = config.practiceTrials
        const sortMs = respond(TYPICAL_RT_MS, config.timeoutMs)
        const typicalCards = CARD_SORTING_CATEGORIES * (config.criterionRun + TYPICAL_EXTRA_CARDS_PER_CATEGORY)
        const cards = sortMs >= config.timeoutMs ? config.maxCards : Math.min(config.maxCards, typicalCards)
        const practiceMs = practice > 0
            ? practice * (respond(TYPICAL_PRACTICE_RT_MS, config.timeoutMs) + FEEDBACK_MS) + PRACTICE_BUTTON_MS
            : 0
        return GET_READY_MS + practiceMs + cards * sortMs + (cards - 1) * FEEDBACK_MS
    },

    // GET_READY, then per trial INSTRUCTION + PRESENT (digits + blank) + RESPONSE; ITI between trials
    // digit_span.tsx (2.0): per block a short intro with one practice
    // sequence (feedback, then "Start this direction"), then per sequence
    // HINT + FIXATION + digits (on + blank) + RESPONSE; ITI between
    // sequences. Two sequences per length; a typical student passes forward
    // up to 7 and backward up to 5 digits and then misses twice at the next
    // length, so the "typical" run has fewer sequences than the plan allows.
    // In "limit" mode every response runs out the clock, which means every
    // length is administered (a miss at a length only happens with two
    // misses, and the model then stops as the runner would).
    // The previous protocol (sequencesPerLength 1) keeps its 1.0 model.
    digit_span: (config, respond) => {
        const settings = validateDigitSpanConfig(config)
        const TYPICAL_FORWARD_MS = { start: 1500, perDigit: 500 }
        const TYPICAL_BACKWARD_MS = { start: 2000, perDigit: 800 }
        const typicalOf = (direction: "forward" | "backward") => direction === "forward" ? TYPICAL_FORWARD_MS : TYPICAL_BACKWARD_MS

        // one sequence per length (digit_span_legacy.tsx): 3..maxSpan forward,
        // then backward; "Repeat ..." 1200 ms, digits 700 ms, 300 ms, entry, 500 ms between
        if (settings.sequencesPerLength !== 2) {
            let trials = 0
            let trialsMs = 0
            for (const direction of ["forward", "backward"] as const) {
                for (let length = 3; length <= settings.maxSpan; length++) {
                    trials += 1
                    trialsMs += DS_TIMING.LEGACY_INSTRUCTION_MS + length * DS_TIMING.LEGACY_DIGIT_MS + DS_TIMING.LEGACY_END_MS
                        + respond(typicalOf(direction).start + length * typicalOf(direction).perDigit, settings.responseTimeoutMs)
                }
            }
            return DS_TIMING.GET_READY_MS + trialsMs + Math.max(0, trials - 1) * DS_TIMING.ITI_MS
        }

        // two sequences per length: a typical student passes forward up to 7
        // and backward up to 5 digits and then misses twice at the next length.
        // In "limit" mode every response runs out the clock (with the "Time is
        // up" note after it); a full entry is still scored, so the run goes to
        // the longest length, as the runner would.
        const directions = (["forward", "backward"] as const).filter((direction) => direction === "forward" ? settings.forwardBlock === 1 : settings.backwardBlock === 1)
        const TYPICAL_SPAN = { forward: 7, backward: 5 }
        const PRACTICE_FEEDBACK_MS = 1500
        const INTRO_READING_MS = 4000
        const limitRun = respond(1, 2) === 2
        const sequenceMs = (direction: "forward" | "backward", length: number) =>
            DS_TIMING.HINT_MS + DS_TIMING.FIXATION_MS + length * (DS_TIMING.DIGIT_MS + DS_TIMING.BLANK_MS)
            + respond(typicalOf(direction).start + length * typicalOf(direction).perDigit, settings.responseTimeoutMs)
            + (limitRun ? DS_TIMING.TIMEOUT_NOTE_MS : 0)
        let total = DS_TIMING.GET_READY_MS
        for (const direction of directions) {
            const start = direction === "forward" ? 3 : 2
            const max = direction === "forward" ? settings.forwardMaxLength : settings.backwardMaxLength
            const passed = Math.min(TYPICAL_SPAN[direction], max)
            const lastLength = limitRun ? max : Math.min(max, passed + 1)
            const practiceLength = direction === "forward" ? 3 : 2
            total += INTRO_READING_MS + sequenceMs(direction, practiceLength) + PRACTICE_FEEDBACK_MS + PRACTICE_BUTTON_MS
            let sequences = 0
            for (let length = start; length <= lastLength; length++) {
                sequences += 2
                total += 2 * sequenceMs(direction, length)
            }
            total += Math.max(0, sequences - 1) * DS_TIMING.ITI_MS
        }
        return total
    },

    // GET_READY, then per trial PRESENTATION (flashes) + RETENTION + RESPONSE; ITI between trials.
    // v0.25.0: practice sequences of the shortest length first, each with its
    // FEEDBACK (600 ms correct, 1500 ms wrong or too slow); after the last one
    // the "Start the real task" button and the get-ready screen again
    spatial_working_memory: (config, respond) => {
        const GET_READY_MS = 1000
        const FLASH_MS = 600
        const RETENTION_MS = 1000
        const ITI_MS = 500
        const FEEDBACK_CORRECT_MS = 600
        const FEEDBACK_ERROR_MS = 1500
        // clicking the sequence: start-up time plus time per square
        const TYPICAL_START_MS = 450
        const TYPICAL_CLICK_MS = 650
        const LENGTHS = [3, 4, 5, 6, 7]
        const practice = config.practiceTrials
        const sequenceMs = (length: number) => length * FLASH_MS + RETENTION_MS
            + respond(TYPICAL_START_MS + length * TYPICAL_CLICK_MS, config.timeoutMs)
        let trials = practice
        // typical: every practice answer correct; limit: every one too slow
        let trialsMs = practice * (sequenceMs(LENGTHS[0]) + respond(FEEDBACK_CORRECT_MS, FEEDBACK_ERROR_MS))
        // sequence lengths cycle through 3..7 in the order of the trial index
        for (let index = 0; index < config.trialsCount; index++) {
            const length = LENGTHS[index % LENGTHS.length]
            trials += 1
            trialsMs += sequenceMs(length)
        }
        const pauses = trials - 1 - (practice > 0 ? 1 : 0)
        return GET_READY_MS + trialsMs + pauses * ITI_MS
            + (practice > 0 ? PRACTICE_BUTTON_MS + GET_READY_MS : 0)
    },
    // >>> b3:21
    // false_consensus.tsx: four questions in two pages each, read and
    // answered at the student's own pace (a choice, then a typed estimate),
    // then the closing line (FALSE_CONSENSUS_TIMING.DONE_MS). No time limits.
    false_consensus: (config, respond) => {
        const ITEMS = 4
        const CHOICE_MS = 12000
        const ESTIMATE_MS = 16000
        const DONE_MS = 1000
        return ITEMS * (respond(CHOICE_MS) + respond(ESTIMATE_MS)) + DONE_MS
    },
    // <<< b3:21
    // >>> b3:22a
    // allais_choices.tsx: the comprehension question (a retry is not part of
    // the estimate), two self-paced decision pages with two offers to read
    // and the closing line (ALLAIS_TIMING.DONE_MS, kept as a number here: the
    // import line of this module is shared); no time limits, so both modes
    // agree. The catalogue shows the specification's span (2-4 min) instead
    allais_choices: (_config, respond) => {
        const QUESTION_MS = 25000
        const DECISION_MS = 50000
        const DONE_MS = 1200
        return respond(QUESTION_MS) + 2 * respond(DECISION_MS) + DONE_MS
    },
    // <<< b3:22a
    // >>> b3:22b
    // repeated_pair_choices.tsx: the comprehension question (about 20 s),
    // 40 self-paced decisions (about 6.5 s each: reading the two cards,
    // choosing, "Save decision"), three voluntary pauses between the
    // sections (about 8 s each) and the closing line (RPC_TIMING.DONE_MS).
    // No time limits, so "limit" equals "typical". The catalogue shows the
    // specification's span 5-8 min
    repeated_pair_choices: (_config, respond) => {
        const COMPREHENSION_MS = 20000
        const DECISION_MS = 6500
        const DECISIONS = 40
        const PAUSES = 3
        const PAUSE_MS = 8000
        const DONE_MS = 1500
        return respond(COMPREHENSION_MS) + DECISIONS * respond(DECISION_MS) + PAUSES * PAUSE_MS + DONE_MS
    },
    // <<< b3:22b
    // >>> b3:23
    // mere_exposure.tsx: the start screen (reading and a click), the viewing
    // phase on its fixed schedule (1000 ms empty field, then 40 x 1000 ms
    // shape + 500 ms empty field: 61 s), the transition page with the scale
    // explanation (reading and a click), twelve ratings of about 4 s each (a
    // choice and Save; no time limit) with 300 ms of empty field after each,
    // and the closing line. No time limit, so both modes agree. The numbers
    // are ME_TIMING's (written out: this module's import list is shared; the
    // unit test compares them). The catalogue shows the specification's
    // span (DURATION_RANGES)
    mere_exposure: () => {
        const START_MS = 4000
        const LEAD_MS = 1000
        const SHAPE_MS = 1000
        const BLANK_MS = 500
        const PRESENTATIONS = 40
        const TRANSITION_MS = 10000
        const TYPICAL_RATING_MS = 4000
        const RATING_BLANK_MS = 300
        const RATINGS = 12
        const DONE_MS = 800
        return START_MS + LEAD_MS + PRESENTATIONS * (SHAPE_MS + BLANK_MS) + TRANSITION_MS + RATINGS * (TYPICAL_RATING_MS + RATING_BLANK_MS) + DONE_MS
    },
    // <<< b3:23
    // >>> b3:24
    // ease_of_retrieval.tsx: the start page (the instruction and the privacy
    // sentence, read), the recall phase (at most 120 s from the start
    // press; three or eight keywords typed, typically about 90 s), the
    // self-rating and the ease of recall at the student's own pace (no time
    // limits) and the closing line. The numbers mirror EOR_TIMING
    // (RECALL_MS 120000, DONE_MS 1000; tests/easeOfRetrieval.test.ts checks
    // them; this module's import line is shared, so they are written here)
    ease_of_retrieval: (config, respond) => {
        const READ_MS = 25000
        const RECALL_TYPICAL_MS = 90000
        const RECALL_LIMIT_MS = 120000
        const SELF_MS = 10000
        const EASE_MS = 8000
        const DONE_MS = 1000
        return READ_MS + respond(RECALL_TYPICAL_MS, RECALL_LIMIT_MS) + respond(SELF_MS) + respond(EASE_MS) + DONE_MS
    },
    // <<< b3:24
    // >>> b3:25
    // visual_masking.tsx: the start screen, a frame measurement (60 frames,
    // about 1.1 s), 8 practice trials (500 ms fixation, the T for 33.3 ms,
    // 300 ms to the answer, an answer of about 0.8 s, 700 ms feedback,
    // 400 ms), the screen before the main part, two blocks of 32 trials
    // without feedback, each after a measurement, one self-ended pause
    // (about 5 s) and the closing line; "limit" waits out every 2-s answer
    // window. The numbers mirror MSK_TIMING and MSK_STRUCTURE (written out
    // here, tests/visualMasking.test.ts checks them against the constants).
    // The catalogue shows the specification's span (3-5 min) instead.
    visual_masking: (_config, respond) => {
        const START_MS = 5000
        const SCREEN_MS = 4000
        const MEASURE_MS = 1100
        const PAUSE_MS = 5000
        const TYPICAL_ANSWER_MS = 800
        const FIXATION_MS = 500
        const TARGET_MS = 100 / 3
        const ANSWER_ONSET_MS = 300
        const RESPONSE_LIMIT_MS = 2000
        const FEEDBACK_MS = 700
        const ITI_MS = 400
        const THANKS_MS = 1500
        const PRACTICE_TRIALS = 8
        const MAIN_TRIALS = 64
        const BLOCKS = 2
        const lead = FIXATION_MS + TARGET_MS + ANSWER_ONSET_MS
        const answer = respond(TYPICAL_ANSWER_MS, RESPONSE_LIMIT_MS)
        return START_MS + MEASURE_MS + PRACTICE_TRIALS * (lead + answer + FEEDBACK_MS + ITI_MS)
            + SCREEN_MS + BLOCKS * MEASURE_MS + MAIN_TRIALS * (lead + answer + ITI_MS)
            + (BLOCKS - 1) * PAUSE_MS
            + THANKS_MS
    },
    // <<< b3:25
    // >>> b3:26
    // line_bisection.tsx: the start screen (reading and a click), 4
    // practice lines and 24 lines, each a release of Ready (about 0.9 s),
    // 250 ms of empty field, the marking (about 1.5 s, at most 10 s; after
    // the limit "No marking recorded" for 1 s) and 350 ms to the next Ready;
    // the screen before the 24 lines and the closing line. The numbers are
    // LB_TIMING's (taskMetadata.ts); tests/lineBisection.test.ts checks them.
    // 1.1 (marking 1, the default): after the first press about 1.2 s to
    // adjust the marker and choose "Confirm", at most 20 s
    // (LB_TIMING.ADJUST_LIMIT_MS). "limit" takes the slower of the two
    // slow lines: no first press (the 10 s and the note) or a first press
    // after the usual 1.5 s whose marker waits out its 20 s; the second is
    // the slower one, so with marking 1 a run without any press is shorter
    // than "limit" (marking 0 keeps the 1.0 model, where it is equal)
    line_bisection: (config, respond) => {
        const START_MS = 4000
        const SCREEN_MS = 3000
        const READY_MS = 900
        const BLANK_MS = 250
        const LINE_LIMIT_MS = 10000
        const OMISSION_NOTE_MS = 1000
        const ITI_MS = 350
        const THANKS_MS = 1500
        const CONFIRM_MS = 1200
        const ADJUST_LIMIT_MS = 20000
        const answer = respond(1500, LINE_LIMIT_MS)
        const single = READY_MS + BLANK_MS + answer + (answer >= LINE_LIMIT_MS ? OMISSION_NOTE_MS : 0) + ITI_MS
        const confirmed = READY_MS + BLANK_MS + respond(1500) + respond(CONFIRM_MS, ADJUST_LIMIT_MS) + ITI_MS
        const line = config.marking === 0 ? single : answer >= LINE_LIMIT_MS ? Math.max(single, confirmed) : confirmed
        return START_MS + 4 * line + SCREEN_MS + 24 * line + THANKS_MS
    },
    // <<< b3:26
    // >>> b3:27
    // weather_prediction.tsx: the start screen, 4 practice trials and 112
    // main trials (300 ms fixation, the cards until the answer or 2.5 s,
    // 700 ms of weather, 200 ms blank), the screen before the main part,
    // three untimed pauses (counted with a short click each), the closing
    // line. A prediction typically takes about 1 s; "limit" waits out every
    // 2.5 s: the specification's ceiling of 116 x 3.7 s = 429.2 s plus the
    // screens. The numbers are copies of WP_TIMING / WP_STRUCTURE (checked by
    // tests/weatherPrediction.test.ts). The catalogue shows the
    // specification's span (5-8 min, pauses extra) instead
    weather_prediction: (_config, respond) => {
        const START_MS = 5000
        const SCREEN_MS = 6000
        const PAUSE_MS = 6000
        const DONE_MS = 1500
        const FIXATION_MS = 300
        const RESPONSE_LIMIT_MS = 2500
        const FEEDBACK_MS = 700
        const BLANK_MS = 200
        const TYPICAL_ANSWER_MS = 1000
        const TRIALS = 4 + 112
        const PAUSES = 3
        const trial = FIXATION_MS + respond(TYPICAL_ANSWER_MS, RESPONSE_LIMIT_MS) + FEEDBACK_MS + BLANK_MS
        return START_MS + TRIALS * trial + SCREEN_MS + PAUSES * PAUSE_MS + DONE_MS
    },
    // <<< b3:27
    // >>> b3:28
    // evaluative_conditioning.tsx: the start screen (reading the
    // introduction, a click), the practice rating (no limit) and Continue,
    // 6 name ratings before (an answer up to 6 s, then 200 ms blank; after a
    // timeout "No rating recorded" for 1 s instead), the screen before the
    // pairings, two blocks of 24 pairings of 2.4 s with a self-ended pause,
    // the sentence before the ratings after, 6 name ratings, the screen
    // before the word check, 12 word ratings (up to 4 s), the screen before
    // the questions, 6 questions (up to 6 s) and the closing line. A name
    // rating typically takes about 2 s, a word about 1.5 s, a question about
    // 2.2 s; "limit" waits out every window (the specification's 277.2 s with
    // 1 s instead of 200 ms after each of the 30 timeouts, plus the screens).
    // The catalogue shows the specification's span (3-5 min, slow up to
    // about 6) instead
    evaluative_conditioning: (_config, respond) => {
        const START_MS = 8000
        const PRACTICE_MS = 7000
        const SCREEN_MS = 4000
        const PAUSE_MS = 5000
        const TYPICAL_NAME_MS = 2000
        const TYPICAL_WORD_MS = 1500
        const TYPICAL_QUESTION_MS = 2200
        const item = (typicalMs: number, limitMs: number) => {
            const answer = respond(typicalMs, limitMs)
            return answer + (answer >= limitMs ? EC_TIMING.NO_RATING_MS : EC_TIMING.RATING_BLANK_MS)
        }
        const name = item(TYPICAL_NAME_MS, EC_TIMING.NAME_LIMIT_MS)
        const word = item(TYPICAL_WORD_MS, EC_TIMING.WORD_LIMIT_MS)
        const question = item(TYPICAL_QUESTION_MS, EC_TIMING.QUESTION_LIMIT_MS)
        const pairing = EC_TIMING.FIXATION_MS + EC_TIMING.NAME_MS + EC_TIMING.NAME_WORD_MS + EC_TIMING.PAIR_BLANK_MS
        return START_MS + PRACTICE_MS
            + EC_STRUCTURE.NAMES * name + SCREEN_MS
            + EC_STRUCTURE.PAIRINGS * pairing + PAUSE_MS
            + SCREEN_MS + EC_STRUCTURE.NAMES * name
            + SCREEN_MS + EC_STRUCTURE.WORDS * word
            + SCREEN_MS + EC_STRUCTURE.QUESTIONS * question
            + EC_TIMING.DONE_MS
    },
    // <<< b3:28
    // >>> b3:29
    // schema_scene_memory.tsx: the size check (self-paced; reading, the two
    // examples and the confirmation, about 35 s), the screen before the
    // picture, the picture (30 s on one frame schedule), the ten digits
    // (3 s each on one fixed schedule), the test instruction, 16 items
    // (300 ms fixation, an answer of about 1.3 s, at most 6 s) and the
    // closing line. The numbers mirror SCM_TIMING and SCM_STRUCTURE
    // (taskMetadata.ts; tests/schemaSceneMemory.test.ts checks them); "limit"
    // waits out every 6-s window. The catalogue shows the specification's
    // span 3-5 min instead (DURATION_RANGES)
    schema_scene_memory: (_config, respond) => {
        const SIZE_CHECK_MS = 35000
        const READY_MS = 8000
        const STUDY_MS = 30000
        const DIGITS_MS = 10 * 3000
        const TEST_INTRO_MS = 8000
        const ITEMS = 16
        const FIXATION_MS = 300
        const THANKS_MS = 1500
        const answer = respond(1300, 6000)
        return SIZE_CHECK_MS + READY_MS + STUDY_MS + DIGITS_MS + TEST_INTRO_MS + ITEMS * (FIXATION_MS + answer) + THANKS_MS
    },
    // <<< b3:29
    // >>> b3:30
    // endowment_hypothetical.tsx: the role page (the object and the role
    // text), the role question, the price page and the awareness question,
    // each at the student's own pace, then the closing line
    // (ENDOWMENT_TIMING.DONE_MS, 1.2 s; the test checks the two agree). No
    // time limits; a second wrong role answer ends sooner.
    endowment_hypothetical: (config, respond) => {
        const ROLE_MS = 30000
        const CHECK_MS = 10000
        const PRICE_MS = 30000
        const AWARE_MS = 5000
        const DONE_MS = 1200
        return respond(ROLE_MS) + respond(CHECK_MS) + respond(PRICE_MS) + respond(AWARE_MS) + DONE_MS
    },
    // <<< b3:30
    // >>> b4:31
    // cancellation_task.tsx: the start screen (reading and a click), the
    // practice field (about 15 s, at most 30 s) and its resolution, the
    // screen before the two fields, two fields (about 40 s each, at most
    // 60 s), the recommended 5 s pause between them and the closing line
    // (3 s after a field whose time ran out). The numbers are CT_TIMING's
    // (taskMetadata.ts); tests/cancellationTask.test.ts checks them
    cancellation_task: (_config, respond) => {
        const START_MS = 5000
        const PRACTICE_LIMIT_MS = 30000
        const RESOLUTION_MS = 6000
        const INTRO_MS = 4000
        const FIELD_LIMIT_MS = 60000
        const PAUSE_MS = 5000
        const THANKS_MS = 1500
        const THANKS_TIME_UP_MS = 3000
        const practice = respond(15000, PRACTICE_LIMIT_MS)
        const first = respond(40000, FIELD_LIMIT_MS)
        const second = respond(40000, FIELD_LIMIT_MS)
        return START_MS + practice + RESOLUTION_MS + INTRO_MS + first + PAUSE_MS + second + (second >= FIELD_LIMIT_MS ? THANKS_TIME_UP_MS : THANKS_MS)
    },
    // <<< b4:31
    // >>> b4:32
    // emotional_stroop.tsx: the colour check (reading the legend and the
    // content note), 12 practice trials and 96 main trials (400 ms cross,
    // the word until the answer or 1800 ms, 500 ms blank), the screen after
    // the practice, three automatic 10-s pauses and the closing line. A
    // colour answer typically takes about 750 ms; "limit" waits out every
    // 1800 ms. A second practice round (12 more trials) is not in the
    // default. The numbers are copies of ES_TIMING / ES_STRUCTURE (checked by
    // tests/emotionalStroop.test.ts). The catalogue shows the specification's
    // span (4-6 min, slow up to about 7) instead
    emotional_stroop: (_config, respond) => {
        const START_MS = 20000
        const SCREEN_MS = 5000
        const THANKS_MS = 1500
        const FIXATION_MS = 400
        const WORD_LIMIT_MS = 1800
        const BLANK_MS = 500
        const PAUSE_MS = 10000
        const TYPICAL_RT_MS = 750
        const TRIALS = 12 + 96
        const PAUSES = 3
        const trial = FIXATION_MS + respond(TYPICAL_RT_MS, WORD_LIMIT_MS) + BLANK_MS
        return START_MS + TRIALS * trial + SCREEN_MS + PAUSES * PAUSE_MS + THANKS_MS
    },
    // <<< b4:32
    // >>> b4:33
    // emotional_attentional_blink.tsx: the start screen, a frame measurement
    // (60 frames, about 1.1 s) before the practice and before each block, 8
    // practice trials (400 ms fixation, 18 words at 100 ms, 200 ms empty,
    // two questions of about 1.1 s each and at most 3 s, 800 ms feedback,
    // 300 ms), the screen before the main part, two blocks of 24 trials
    // without feedback, one self-ended pause (about 5 s) and the closing
    // line; "limit" waits out every 3-s question. The numbers mirror
    // EAB_TIMING and EAB_STRUCTURE (written out here,
    // tests/emotionalAttentionalBlink.test.ts checks them against the
    // constants). The catalogue shows the specification's span (4-6 min,
    // slowly up to about 9) instead.
    emotional_attentional_blink: (_config, respond) => {
        const START_MS = 5000
        const SCREEN_MS = 4000
        const MEASURE_MS = 1100
        const PAUSE_MS = 5000
        const TYPICAL_ANSWER_MS = 1100
        const FIXATION_MS = 400
        const POSITIONS = 18
        const SOA_MS = 100
        const POST_STREAM_MS = 200
        const RESPONSE_LIMIT_MS = 3000
        const FEEDBACK_MS = 800
        const ITI_MS = 300
        const THANKS_MS = 1500
        const PRACTICE_TRIALS = 8
        const MAIN_TRIALS = 48
        const BLOCKS = 2
        const lead = FIXATION_MS + POSITIONS * SOA_MS + POST_STREAM_MS
        const answers = 2 * respond(TYPICAL_ANSWER_MS, RESPONSE_LIMIT_MS)
        return START_MS + MEASURE_MS + PRACTICE_TRIALS * (lead + answers + FEEDBACK_MS + ITI_MS)
            + SCREEN_MS + BLOCKS * MEASURE_MS + MAIN_TRIALS * (lead + answers + ITI_MS)
            + (BLOCKS - 1) * PAUSE_MS
            + THANKS_MS
    },
    // <<< b4:33
    // >>> b4:34
    // valence_contingency.tsx: the start screen with the word table, 12
    // practice trials and 144 main trials (300 ms fixation, 250 ms letter
    // string, the word until the answer or 1.8 s, 300 ms feedback, 200 ms
    // blank), the practice screen, two self-ended pauses, the screen before
    // the questions, four questions (an answer of about 2.5 s or the 6-s
    // limit, 200 ms blank) and the closing line. An answer typically takes
    // about 700 ms; "limit" waits out every 1.8-s and 6-s window: the
    // specification's ceiling of 156 x 2.85 s + 24.8 s = 469.4 s plus the
    // screens. The numbers are copies of VCL_TIMING / VCL_STRUCTURE (checked
    // by tests/valenceContingency.test.ts). The catalogue shows the
    // specification's span (4-6 min, pauses extra) instead
    valence_contingency: (_config, respond) => {
        const START_MS = 20000
        const PRACTICE_END_MS = 10000
        const PAUSE_MS = 8000
        const QUESTION_INTRO_MS = 4000
        const DONE_MS = 1500
        const FIXATION_MS = 300
        const NONWORD_MS = 250
        const TARGET_LIMIT_MS = 1800
        const FEEDBACK_MS = 300
        const BLANK_MS = 200
        const TYPICAL_ANSWER_MS = 700
        const QUESTION_LIMIT_MS = 6000
        const TYPICAL_QUESTION_MS = 2500
        const QUESTION_BLANK_MS = 200
        const TRIALS = 12 + 144
        const PAUSES = 2
        const QUESTIONS = 4
        const trial = FIXATION_MS + NONWORD_MS + respond(TYPICAL_ANSWER_MS, TARGET_LIMIT_MS) + FEEDBACK_MS + BLANK_MS
        const question = respond(TYPICAL_QUESTION_MS, QUESTION_LIMIT_MS) + QUESTION_BLANK_MS
        return START_MS + TRIALS * trial + PRACTICE_END_MS + PAUSES * PAUSE_MS + QUESTION_INTRO_MS + QUESTIONS * question + DONE_MS
    },
    // <<< b4:34
    // >>> b4:35
    // classical_expectancy.tsx: the start screen, 2 practice trials of
    // exactly 4.8 s, the screen before the initial estimates, 2 initial
    // estimates (the scale until the first choice, typically about 2 s, at
    // most 6 s, then 200 ms blank), the screen before the main part, 48 trials
    // of exactly 4.8 s (fixed whatever the answer) and the closing line.
    // Literal copies of CE_TIMING / CE_STRUCTURE (checked by
    // tests/classicalExpectancy.test.ts): typical 262.9 s, limit 270.9 s. The
    // catalogue shows the specification's span (4-6 min) instead
    classical_expectancy: (_config, respond) => {
        const START_MS = 6000
        const PRACTICE_DONE_MS = 6000
        const MAIN_READY_MS = 5000
        const TRIAL_MS = 4800
        const BASELINE_LIMIT_MS = 6000
        const BASELINE_BLANK_MS = 200
        const TYPICAL_ESTIMATE_MS = 2000
        const DONE_MS = 1500
        const PRACTICE_TRIALS = 2
        const BASELINE_ITEMS = 2
        const MAIN_TRIALS = 48
        return START_MS
            + PRACTICE_TRIALS * TRIAL_MS
            + PRACTICE_DONE_MS
            + BASELINE_ITEMS * (respond(TYPICAL_ESTIMATE_MS, BASELINE_LIMIT_MS) + BASELINE_BLANK_MS)
            + MAIN_READY_MS
            + MAIN_TRIALS * TRIAL_MS
            + DONE_MS
    },
    // <<< b4:35
    // >>> b4:36
    // operant_fixed_schedules.tsx: the input choice, the practice screen, a
    // 3-s countdown and 20 s of practice, the screen before the main rounds,
    // four rounds of a 3-s countdown and 75 s, three untimed pauses (a short
    // click each) and the last screen. Nothing waits for a response, so
    // "limit" equals "typical". Literal copies of OP_TIMING (checked by
    // tests/operantFixedSchedules.test.ts). The catalogue shows the
    // specification's span (6-7 min, pauses extra) instead
    operant_fixed_schedules: () => {
        const CHOOSE_MS = 8000
        const PRACTICE_SCREEN_MS = 5000
        const COUNTDOWN_MS = 3000
        const PRACTICE_MS = 20000
        const MAIN_SCREEN_MS = 6000
        const ROUND_MS = 75000
        const PAUSE_MS = 5000
        const LAST_SCREEN_MS = 3000
        const ROUNDS = 4
        return CHOOSE_MS + PRACTICE_SCREEN_MS + COUNTDOWN_MS + PRACTICE_MS + MAIN_SCREEN_MS + ROUNDS * (COUNTDOWN_MS + ROUND_MS) + (ROUNDS - 1) * PAUSE_MS + LAST_SCREEN_MS
    },
    // <<< b4:36
    // >>> b4:37
    // approach_avoidance_zoom.tsx: the start screen (the rule and the field
    // mapping to read, a click), then twice: a frame measurement (about
    // 1.1 s), 8 practice trials (400 ms fixation, the word until the answer,
    // 400 ms zoom, 300 ms feedback in the empty frame), the screen before
    // the section, a measurement and 64 main trials of the same timing;
    // between the sections the voluntary pause and the new rule; the
    // closing line. An answer typically takes about 800 ms; the word has no
    // limit since task version 2.0, so both modes agree (about 5.2 min; the
    // specification's 4-6 min). A repeated practice is not part of the
    // estimate. The numbers mirror AAZ_TIMING and AAZ_STRUCTURE
    // (written out: this module's import line is shared;
    // tests/approachAvoidanceZoom.test.ts checks them). The catalogue shows
    // the specification's span (DURATION_RANGES)
    approach_avoidance_zoom: (_config, respond) => {
        const START_MS = 10000
        const MEASURE_MS = 1100
        const SCREEN_MS = 4000
        const PAUSE_MS = 5000
        const RULE_MS = 8000
        const TYPICAL_RT_MS = 800
        const FIXATION_MS = 400
        const ZOOM_MS = 400
        const BLANK_MS = 300
        const THANKS_MS = 1500
        const PRACTICE_TRIALS = 8
        const TRIALS_PER_SECTION = 64
        const trial = FIXATION_MS + respond(TYPICAL_RT_MS) + ZOOM_MS + BLANK_MS
        const section = MEASURE_MS + PRACTICE_TRIALS * trial + SCREEN_MS + MEASURE_MS + TRIALS_PER_SECTION * trial
        return START_MS + 2 * section + PAUSE_MS + RULE_MS + THANKS_MS
    },
    // <<< b4:37
    // >>> b4:38
    // emotional_word_memory.tsx: the start screen (the content note, about
    // 6 s), the two practice words (1.5 s each), the 10-s practice recall and
    // its closing line (1.5 s), the screen before the list with the digits'
    // rules (about 10 s), the 1-s fixation and 36 words of 1.5 s on one
    // schedule, ten digits of 3 s, the 90-s recall and its closing line
    // (2 s). Every timed part runs to its end ("limit" = "typical"; an early
    // finish of a recall is shorter). The catalogue shows the
    // specification's span 3-5 min
    emotional_word_memory: (_config, respond) => {
        const START_MS = 6000
        const PRACTICE_DONE_MS = 10000
        const WORD_MS = 1200 + 300
        return respond(START_MS)
            + 2 * WORD_MS + 10000 + 1500
            + respond(PRACTICE_DONE_MS)
            + 1000 + 36 * WORD_MS
            + 10 * 3000
            + 90000 + 2000
    },
    // <<< b4:38
    // >>> b4:39
    // emotional_dot_probe.tsx: the start screen, a frame measurement before
    // the practice and each block (60 frames, about 1.1 s), 8 practice
    // trials (400 ms cross, 500 ms words, an answer of about 0.5 s, 500 ms
    // feedback, 300 ms), the screen before the main part, 96 trials without
    // feedback (the 500 ms note only after a timeout), one self-ended pause
    // (about 6 s) and the closing line; "limit" waits out every 1.5-s
    // window. The numbers mirror EDP_TIMING and EDP_STRUCTURE (written out
    // here, tests/emotionalDotProbe.test.ts checks them against the
    // constants). The catalogue shows the specification's span (4-5 min,
    // slow up to about 6) instead.
    emotional_dot_probe: (_config, respond) => {
        const START_MS = 6000
        const SCREEN_MS = 4000
        const MEASURE_MS = 1100
        const PAUSE_MS = 6000
        const TYPICAL_ANSWER_MS = 500
        const FIXATION_MS = 400
        const WORDS_MS = 500
        const RESPONSE_LIMIT_MS = 1500
        const ITI_MS = 300
        const FEEDBACK_MS = 500
        const TIMEOUT_NOTE_MS = 500
        const THANKS_MS = 1500
        const PRACTICE_TRIALS = 8
        const MAIN_TRIALS = 96
        const BLOCKS = 2
        const answer = respond(TYPICAL_ANSWER_MS, RESPONSE_LIMIT_MS)
        // "No answer recorded" only after a timeout
        const note = respond(0, TIMEOUT_NOTE_MS)
        return START_MS + MEASURE_MS + PRACTICE_TRIALS * (FIXATION_MS + WORDS_MS + answer + FEEDBACK_MS + ITI_MS)
            + SCREEN_MS + BLOCKS * MEASURE_MS + MAIN_TRIALS * (FIXATION_MS + WORDS_MS + answer + note + ITI_MS)
            + (BLOCKS - 1) * PAUSE_MS
            + THANKS_MS
    },
    // <<< b4:39
    // >>> b4:40
    // emotional_face_search.tsx: the start screen, the intros of the two
    // practice halves and of the four blocks (blocks 2-4 with their pause,
    // about 5 s each), a field check with a frame measurement (60 frames,
    // about 1.1 s) before the practice and before each block, 8 practice
    // trials (500 ms fixation, an answer of about 0.9 s, 700 ms solution,
    // 300 ms blank), 64 main trials (500 ms, the answer, 300 ms; after a
    // timeout 700 ms "No answer recorded" first), two ratings of about 4 s
    // and the closing line; "limit" waits out every 3-s field. The numbers
    // mirror EFS_TIMING and EFS_STRUCTURE (written out here,
    // tests/emotionalFaceSearch.test.ts checks them against the constants).
    // The catalogue shows the specification's span (3-5 min, slow up to 6)
    emotional_face_search: (_config, respond) => {
        const START_MS = 5000
        const PRACTICE_INTRO_MS = 8000
        const SECOND_INTRO_MS = 4000
        const BLOCK_INTRO_MS = 5000
        const MEASURE_MS = 1100
        const RATING_MS = 4000
        const TYPICAL_ANSWER_MS = 900
        const FIXATION_MS = 500
        const SEARCH_LIMIT_MS = 3000
        const SOLUTION_MS = 700
        const TIMEOUT_NOTE_MS = 700
        const BLANK_MS = 300
        const THANKS_MS = 1500
        const PRACTICE_TRIALS = 8
        const MAIN_TRIALS = 64
        const BLOCKS = 4
        const RATINGS = 2
        const answer = respond(TYPICAL_ANSWER_MS, SEARCH_LIMIT_MS)
        // a field that runs to its limit shows the note before the blank
        const note = answer >= SEARCH_LIMIT_MS ? TIMEOUT_NOTE_MS : 0
        return START_MS + PRACTICE_INTRO_MS + SECOND_INTRO_MS + BLOCKS * BLOCK_INTRO_MS + (1 + BLOCKS) * MEASURE_MS
            + PRACTICE_TRIALS * (FIXATION_MS + answer + SOLUTION_MS + BLANK_MS)
            + MAIN_TRIALS * (FIXATION_MS + answer + note + BLANK_MS)
            + RATINGS * RATING_MS
            + THANKS_MS
    },
    // <<< b4:40
    // >>> b4:41
    // four_deck_learning.tsx: the start screen, 2 practice draws, the
    // transition screen, 100 self-paced decisions, each followed by 800 ms
    // of gain, 1,200 ms of the whole result and 300 ms of a neutral view,
    // and the closing line. A choice typically takes about 2.5 s (no time
    // limit: both modes agree). The numbers are copies of FDL_TIMING /
    // FDL_STRUCTURE (checked by tests/fourDeckLearning.test.ts). The
    // catalogue shows the specification's span (8-12 min, pauses extra)
    four_deck_learning: (_config, respond) => {
        const START_MS = 8000
        const PRACTICE_CHOICE_MS = 2000
        const TRANSITION_MS = 5000
        const TYPICAL_CHOICE_MS = 2500
        const GAIN_MS = 800
        const TOTAL_MS = 1200
        const INTERIM_MS = 300
        const DONE_MS = 1500
        const PRACTICE_DRAWS = 2
        const DECISIONS = 100
        const feedback = GAIN_MS + TOTAL_MS + INTERIM_MS
        return START_MS + PRACTICE_DRAWS * (respond(PRACTICE_CHOICE_MS) + feedback) + TRANSITION_MS + DECISIONS * (respond(TYPICAL_CHOICE_MS) + feedback) + DONE_MS
    },
    // <<< b4:41
    // >>> b4:42
    // discrimination_generalization.tsx: the start screen (reading, a
    // click), 2 practice and 32 learning trials of exactly 4.8 s (300 ms
    // fixation, 500 ms circle alone, 3,000 ms rating, 700 ms outcome, 300 ms
    // blank), the screen before the learning phase, the transition text, 28
    // test questions (300 + 500 ms, the rating until the first choice or at
    // most 4 s, 300 ms blank) and the closing line. A test rating typically
    // takes about 1.5 s; "limit" waits out every 4 s: the specification's
    // 306 s of timed work plus the screens. The numbers are copies of
    // DG_TIMING / DG_STRUCTURE (checked by
    // tests/discriminationGeneralization.test.ts). The catalogue shows the
    // specification's span (4-6 min) instead
    discrimination_generalization: (_config, respond) => {
        const START_MS = 8000
        const SCREEN_MS = 6000
        const TRANSITION_MS = 8000
        const DONE_MS = 1500
        const FIXATION_MS = 300
        const CUE_ALONE_MS = 500
        const RATING_MS = 3000
        const OUTCOME_MS = 700
        const BLANK_MS = 300
        const TEST_LIMIT_MS = 4000
        const TYPICAL_TEST_MS = 1500
        const LEARNING_TRIALS = 2 + 32
        const TEST_TRIALS = 28
        const learning = FIXATION_MS + CUE_ALONE_MS + RATING_MS + OUTCOME_MS + BLANK_MS
        const test = FIXATION_MS + CUE_ALONE_MS + respond(TYPICAL_TEST_MS, TEST_LIMIT_MS) + BLANK_MS
        return START_MS + LEARNING_TRIALS * learning + SCREEN_MS + TRANSITION_MS + TEST_TRIALS * test + DONE_MS
    },
    // <<< b4:42
    // >>> b5:43
    // paired_associate_interference.tsx: the start screen (about 20 s), two
    // practice pairs (1-s lead, 4 s + 0.5 s each), the practice-question
    // screen (5 s), two practice questions with 1.5 s feedback, the screen
    // after the practice (6 s), two lists of a 1-s lead and 15 pairs of
    // 4.5 s, the break (6 s), the first test intro (10 s), 10 questions, the
    // second intro (6 s), 10 questions, the final question (6 s) and the
    // closing line (1.5 s). A question: the answer (typical 6 s, at most
    // 12 s, then 0.5 s "Time is up") and a 300-ms gap. The catalogue shows
    // the specification's span 5-7 min, slow up to 9
    paired_associate_interference: (_config, respond) => {
        const STEP_MS = 4000 + 500
        const LEAD_MS = 1000
        const GAP_MS = 300
        const answer = respond(6000, 12000)
        const question = answer + (answer >= 12000 ? 500 : 0) + GAP_MS
        const screens = respond(20000) + respond(5000) + respond(6000) + respond(6000) + respond(10000) + respond(6000) + respond(6000) + 1500
        return LEAD_MS + 2 * STEP_MS
            + 2 * (LEAD_MS + 15 * STEP_MS)
            + 22 * question + 2 * 1500
            + screens
    },
    // <<< b5:43
    // >>> b5:44
    // retrieval_induced_forgetting.tsx: the screens (start 6 s, before the
    // sample questions 5 s, before the study 6 s, before the interim quiz
    // 9 s, before the digits 6 s, before the final quiz 6.5 s, the closing
    // line 1.5 s), the two practice pairs (3.5 s each), two sample questions
    // (0.4 s gap, an answer of about 4.5 s, at most 8 s, 1.5 s feedback), the
    // 1-s fixation and 24 pairs of 3.5 s on one schedule, 18 interim
    // questions (0.4 s gap, about 4 s, at most 7 s), ten digits of 3 s and 24
    // final questions (0.4 s gap, about 4.5 s, at most 8 s); "limit" uses
    // every answer window to the full. The numbers mirror RIF_TIMING and
    // RIF_STRUCTURE (written out here; tests/retrievalInducedForgetting.test.ts
    // checks them against the constants). The catalogue shows the
    // specification's span instead (6-8 min with the instructions, up to
    // about 9½)
    retrieval_induced_forgetting: (_config, respond) => {
        const SCREENS_MS = 6000 + 5000 + 6000 + 9000 + 6000 + 6500 + 1500
        const PAIR_MS = 3000 + 500
        const GAP_MS = 400
        return respond(SCREENS_MS)
            + 2 * PAIR_MS
            + 2 * (GAP_MS + respond(4500, 8000) + 1500)
            + 1000 + 24 * PAIR_MS
            + 18 * (GAP_MS + respond(4000, 7000))
            + 10 * 3000
            + 24 * (GAP_MS + respond(4500, 8000))
    },
    // <<< b5:44
    // >>> b5:45
    // wason_selection.tsx: two self-paced problem pages (about 60 s for the
    // letter rule, 35 s for the drinks rule: reading, choosing, saving), the
    // closing question (about 8 s) and the closing line (WASON_TIMING.DONE_MS).
    // No time limits, so "limit" equals "typical" (about 104 s); the
    // catalogue shows the specification's span 2-4 min
    wason_selection: (_config, respond) => {
        const LETTER_MS = 60000
        const DRINK_MS = 35000
        const QUESTION_MS = 8000
        const DONE_MS = 1200
        return respond(LETTER_MS) + respond(DRINK_MS) + respond(QUESTION_MS) + DONE_MS
    },
    // <<< b5:45
    // >>> b5:46
    // psychological_refractory_period.tsx: the start screen, a frame
    // measurement before the practice and before each block (60 frames, about
    // 1.1 s), 8 practice trials (700 ms empty frames, 500 ms fixation, on
    // average 500 ms SOA, the answers about 0.9 s or the 3-s window, then the
    // feedback of 600 ms or 1.5 s), the screen before the main part, 80
    // trials (the same lead-in, the answers about 0.71 s, a feedback after
    // about one trial in ten: 100 ms on average, 1 s at the limit), one
    // self-ended pause (about 6 s) and the closing line; "limit" waits out
    // every 3-s window with its feedback. The numbers mirror PRP_TIMING and
    // PRP_STRUCTURE (written out here, tests/psychologicalRefractoryPeriod.test.ts
    // checks them against the constants). The catalogue shows the
    // specification's span (4-6 min, slow up to about 9) instead.
    psychological_refractory_period: (_config, respond) => {
        const START_MS = 6000
        const SCREEN_MS = 4000
        const MEASURE_MS = 1100
        const PAUSE_MS = 6000
        const THANKS_MS = 1500
        const ITI_MS = 700
        const FIXATION_MS = 500
        const MEAN_SOA_MS = 500
        const DEADLINE_MS = 3000
        const PRACTICE_ANSWER_MS = 900
        const MAIN_ANSWER_MS = 710
        const PRACTICE_FEEDBACK_CORRECT_MS = 600
        const PRACTICE_FEEDBACK_ERROR_MS = 1500
        const MAIN_FEEDBACK_TYPICAL_MS = 100
        const MAIN_FEEDBACK_MS = 1000
        const PRACTICE_TRIALS = 8
        const MAIN_TRIALS = 80
        const BLOCKS = 2
        const lead = ITI_MS + FIXATION_MS + MEAN_SOA_MS
        return START_MS + SCREEN_MS + (BLOCKS + 1) * MEASURE_MS + (BLOCKS - 1) * PAUSE_MS + THANKS_MS
            + PRACTICE_TRIALS * (lead + respond(PRACTICE_ANSWER_MS, DEADLINE_MS) + respond(PRACTICE_FEEDBACK_CORRECT_MS, PRACTICE_FEEDBACK_ERROR_MS))
            + MAIN_TRIALS * (lead + respond(MAIN_ANSWER_MS, DEADLINE_MS) + respond(MAIN_FEEDBACK_TYPICAL_MS, MAIN_FEEDBACK_MS))
    },
    // <<< b5:46
    // >>> b5:47
    // habituation_sensitisation.tsx: the start screen, a frame measurement
    // before the practice and each part (60 frames, about 1.1 s), 8 practice
    // trials (the cross 400-700 ms, 550 on average, 100 ms more, the arrow
    // and an answer of about 0.45 s, 500 ms feedback, 400 ms empty), the
    // screen before part 1, 180 main trials (the 500 ms note only after a
    // timeout), two self-ended breaks (about 6 s each), the 8 squares of part
    // 3 (300 + 200 + 1000 ms), the final question and the closing line;
    // "limit" waits out every 1.5-s window. The numbers mirror HS_TIMING and
    // HS_STRUCTURE (written out here; tests/habituationSensitisation.test.ts
    // checks them against the constants). The catalogue shows the
    // specification's span (5-7 min, slow up to about 8) instead.
    habituation_sensitisation: (_config, respond) => {
        const START_MS = 6000
        const SCREEN_MS = 4000
        const MEASURE_MS = 1100
        const PAUSE_MS = 6000
        const QUESTION_MS = 5000
        const TYPICAL_ANSWER_MS = 450
        const MEAN_FIXATION_MS = 550
        const PRE_TARGET_MS = 100
        const RESPONSE_LIMIT_MS = 1500
        const ITI_MS = 400
        const FEEDBACK_MS = 500
        const TIMEOUT_NOTE_MS = 500
        const EVENT_UNIT_MS = 300 + 200 + 1000
        const THANKS_MS = 1500
        const PRACTICE_TRIALS = 8
        const MAIN_TRIALS = 180
        const PARTS = 3
        const UNITS = 8
        // the arrow runs its 200 ms; a typical answer comes after it and ends the trial
        const answer = respond(TYPICAL_ANSWER_MS, RESPONSE_LIMIT_MS)
        // "No answer recorded" only after a timeout
        const note = respond(0, TIMEOUT_NOTE_MS)
        return START_MS + MEASURE_MS + PRACTICE_TRIALS * (MEAN_FIXATION_MS + PRE_TARGET_MS + answer + FEEDBACK_MS + ITI_MS)
            + SCREEN_MS + PARTS * MEASURE_MS + MAIN_TRIALS * (MEAN_FIXATION_MS + PRE_TARGET_MS + answer + note + ITI_MS)
            + (PARTS - 1) * PAUSE_MS + UNITS * EVENT_UNIT_MS
            + QUESTION_MS + THANKS_MS
    },
    // <<< b5:47
    // >>> b6:48
    // risky_lotteries.tsx: the question on probabilities (about 20 s), 14
    // self-paced decision pages (about 7 s each) with 400 ms of empty page
    // after each save (RL_TIMING.BETWEEN_MS), the final question (about 5 s)
    // and the closing line (RL_TIMING.DONE_MS). No time limits, so "limit"
    // equals "typical" (129.8 s); the catalogue shows the specification's
    // span of 3-5 min including the instructions. The numbers are written out
    // here; tests/riskyLotteries.test.ts checks them against RL_TIMING and
    // RL_STRUCTURE
    risky_lotteries: (_config, respond) => {
        const QUESTION_MS = 20000
        const DECISION_MS = 7000
        const DECISIONS = 14
        const BETWEEN_MS = 400
        const PRIOR_MS = 5000
        const DONE_MS = 1200
        return respond(QUESTION_MS) + DECISIONS * (respond(DECISION_MS) + BETWEEN_MS) + respond(PRIOR_MS) + DONE_MS
    },
    // <<< b6:48
    // >>> b6:49
    // mouselab_search.tsx: the start screen (about 4 s), the practice with two
    // cafés (about 20 s), the screen between (about 6 s), two decisions with
    // 2 rooms (about 18 s each) and two with 5 rooms (about 35 s each), three
    // times 300 ms of empty stage after a save (MLS_TIMING.BLANK_MS) and the
    // closing line (MLS_TIMING.DONE_MS). No time limits, so "limit" equals
    // "typical" (138.1 s); the catalogue shows the specification's span. The
    // numbers are written out here; tests/mouselabSearch.test.ts checks them
    // against MLS_TIMING and MLS_STRUCTURE
    mouselab_search: (_config, respond) => {
        const START_MS = 4000
        const PRACTICE_MS = 20000
        const TRANSITION_MS = 6000
        const SMALL_DECISIONS = 2
        const SMALL_MS = 18000
        const LARGE_DECISIONS = 2
        const LARGE_MS = 35000
        const BLANKS = 3
        const BLANK_MS = 300
        const DONE_MS = 1200
        return respond(START_MS) + respond(PRACTICE_MS) + respond(TRANSITION_MS) + SMALL_DECISIONS * respond(SMALL_MS) + LARGE_DECISIONS * respond(LARGE_MS) + BLANKS * BLANK_MS + DONE_MS
    },
    // <<< b6:49
    // >>> b6:50
    // oddball.tsx: the start screen (about 6 s), the practice-end screen
    // (about 4 s), three frame measurements (60 frames, about 1.1 s each),
    // the break (about 6 s), the closing line; 8 practice trials (300 ms
    // empty, the mean cross of 450 ms, an answer of about 0.5 s or the 1.5-s
    // window, the feedback of 600 ms or 1.5 s) and 168 main trials (the same
    // lead-in, an answer of about 0.5 s or 1.5 s, no feedback after a valid
    // answer, 500 ms after an error at the limit). A repeated practice round
    // and the instructions page are not in the model. The numbers mirror
    // ODD_TIMING and ODD_STRUCTURE (written out here; tests/oddball.test.ts
    // checks them against the constants): typical 245.6 s, limit 512.8 s.
    oddball: (_config, respond) => {
        const START_MS = 6000
        const PRACTICE_END_MS = 4000
        const MEASURE_MS = 1100
        const MEASUREMENTS = 3
        const BREAK_MS = 6000
        const THANKS_MS = 1500
        const BLANK_MS = 300
        // the mean of the four cross durations 300, 400, 500 and 600 ms
        const FIXATION_MEAN_MS = 450
        const ANSWER_MS = 500
        const RESPONSE_LIMIT_MS = 1500
        const PRACTICE_FEEDBACK_CORRECT_MS = 600
        const PRACTICE_FEEDBACK_ERROR_MS = 1500
        const MAIN_FEEDBACK_MS = 500
        const PRACTICE_TRIALS = 8
        const MAIN_TRIALS = 168
        const lead = BLANK_MS + FIXATION_MEAN_MS
        return START_MS + PRACTICE_END_MS + MEASUREMENTS * MEASURE_MS + BREAK_MS + THANKS_MS
            + PRACTICE_TRIALS * (lead + respond(ANSWER_MS, RESPONSE_LIMIT_MS) + respond(PRACTICE_FEEDBACK_CORRECT_MS, PRACTICE_FEEDBACK_ERROR_MS))
            + MAIN_TRIALS * (lead + respond(ANSWER_MS, RESPONSE_LIMIT_MS) + respond(0, MAIN_FEEDBACK_MS))
    },
    // <<< b6:50
    // >>> b6:51
    // response_priming.tsx: the start screen (about 6 s), the practice end
    // before block 1 (about 5 s), the break (about 6 s), the screen before
    // the identification part (about 8 s), four frame measurements (60
    // frames, about 1.1 s each) and the closing line; 12 practice trials
    // (300 ms empty field, 400 ms cross, the mean 100 ms from the small to
    // the large arrow, an answer of about 560 ms or the 1.5-s window, the
    // feedback of about 600 ms or 1 s), 168 main trials (the same lead-in
    // with the mean 90.5 ms, feedback only after errors: about 48 ms on
    // average or 800 ms) and 24 identification trials (the lead-in with the
    // mean 400 ms from the small arrow to the question, an answer of about
    // 1.2 s or the 4-s window and the 500-ms note). A repeated practice
    // round, a pause with a new measurement and the instructions page are
    // not in the model. The numbers mirror RPR_TIMING and RPR_STRUCTURE
    // (written out here; tests/responsePriming.test.ts checks them against
    // the constants): typical 344.6 s, limit 724.1 s.
    response_priming: (_config, respond) => {
        const START_MS = 6000
        const MAIN_SCREEN_MS = 5000
        const BREAK_MS = 6000
        const ID_SCREEN_MS = 8000
        const THANKS_MS = 1500
        const MEASURE_MS = 1100
        const MEASUREMENTS = 4
        const ITI_MS = 300
        const FIXATION_MS = 400
        // prime onset to target onset: 33.3 ms (k) or 133.3 ms (v, l) at 60 Hz
        const PRACTICE_LEAD_MS = 100
        const MAIN_LEAD_MS = 90.48
        // prime onset to the question: the prime, mask or empty field, target, 200 ms
        const ID_LEAD_MS = 400
        const ANSWER_MS = 560
        const RESPONSE_LIMIT_MS = 1500
        const PRACTICE_FEEDBACK_MS = 600
        const PRACTICE_FEEDBACK_ERROR_MS = 1000
        const MAIN_FEEDBACK_MS = 48
        const MAIN_FEEDBACK_ERROR_MS = 800
        const ID_ANSWER_MS = 1200
        const ID_LIMIT_MS = 4000
        const ID_NOTE_MS = 500
        const PRACTICE_TRIALS = 12
        const MAIN_TRIALS = 168
        const ID_TRIALS = 24
        const lead = ITI_MS + FIXATION_MS
        return START_MS + MEASUREMENTS * MEASURE_MS + MAIN_SCREEN_MS + BREAK_MS + ID_SCREEN_MS + THANKS_MS
            + PRACTICE_TRIALS * (lead + PRACTICE_LEAD_MS + respond(ANSWER_MS, RESPONSE_LIMIT_MS) + respond(PRACTICE_FEEDBACK_MS, PRACTICE_FEEDBACK_ERROR_MS))
            + MAIN_TRIALS * (lead + MAIN_LEAD_MS + respond(ANSWER_MS, RESPONSE_LIMIT_MS) + respond(MAIN_FEEDBACK_MS, MAIN_FEEDBACK_ERROR_MS))
            + ID_TRIALS * (lead + ID_LEAD_MS + respond(ID_ANSWER_MS, ID_LIMIT_MS + ID_NOTE_MS))
    },
    // <<< b6:51
    // >>> b6:52
    // prior_entry.tsx: the start screen (about 8 s), two practice-end
    // screens (about 4 s each), the switch screen (about 8 s), four frame
    // measurements (60 frames, about 1.1 s each), the closing line; per part
    // 4 practice trials (400 ms boxes, the mean cross of 650 ms, the 100 ms
    // from the marking to the first shape, the mean onset difference of the
    // practice: 133.3 ms in the order part, 66.7 ms in the simultaneity part;
    // an answer of about 850 ms or the 2.5-s window, the feedback of 600 ms
    // or 1.5 s) and 108 main trials (the same lead-in with the mean onset
    // difference of 74.07 ms, an answer of about 850 ms or 2.5 s, no line
    // after an answer, 500 ms after none at the limit). A repeated practice
    // round, a pause with a new measurement and the instructions page are not
    // in the model. The numbers mirror PEN_TIMING and PEN_STRUCTURE (written
    // out here; tests/priorEntry.test.ts checks them against the constants):
    // typical 275.5 s, limit 528.1 s.
    prior_entry: (_config, respond) => {
        const START_MS = 8000
        const PRACTICE_END_MS = 4000
        const PRACTICE_ENDS = 2
        const SWITCH_MS = 8000
        const MEASURE_MS = 1100
        const MEASUREMENTS = 4
        const THANKS_MS = 1500
        const BLANK_MS = 400
        // the mean of the four cross durations 500, 600, 700 and 800 ms
        const FIXATION_MEAN_MS = 650
        const CTI_MS = 100
        // the mean |k| x 33.3 ms over the nine levels, and the practice's
        const MAIN_SOA_MEAN_MS = 74.07
        const TOJ_PRACTICE_SOA_MEAN_MS = 133.33
        const SJ_PRACTICE_SOA_MEAN_MS = 66.67
        const ANSWER_MS = 850
        const RESPONSE_LIMIT_MS = 2500
        const PRACTICE_FEEDBACK_CORRECT_MS = 600
        const PRACTICE_FEEDBACK_ERROR_MS = 1500
        const MAIN_TIMEOUT_FEEDBACK_MS = 500
        const PRACTICE_TRIALS = 4
        const MAIN_TRIALS = 108
        const lead = BLANK_MS + FIXATION_MEAN_MS + CTI_MS
        const practice = (soa: number) => PRACTICE_TRIALS * (lead + soa + respond(ANSWER_MS, RESPONSE_LIMIT_MS) + respond(PRACTICE_FEEDBACK_CORRECT_MS, PRACTICE_FEEDBACK_ERROR_MS))
        return START_MS + PRACTICE_ENDS * PRACTICE_END_MS + SWITCH_MS + MEASUREMENTS * MEASURE_MS + THANKS_MS
            + practice(TOJ_PRACTICE_SOA_MEAN_MS) + practice(SJ_PRACTICE_SOA_MEAN_MS)
            + MAIN_TRIALS * (lead + MAIN_SOA_MEAN_MS + respond(ANSWER_MS, RESPONSE_LIMIT_MS) + respond(0, MAIN_TIMEOUT_FEEDBACK_MS))
    },
    // <<< b6:52
    // >>> b6:53
    // counting_bounces.tsx: the start screen (about 15 s), the ready screen of
    // round 1 (about 3 s) and those of rounds 2-4 with their feedback or
    // announcement (about 4 s each), four rounds of 1 s still frame and 15 s
    // of motion (CB_TIMING.STILL_MS, MOTION_MS), three number pages (about 6 s
    // each), four questions (about 9 s each) and the closing line
    // (CB_TIMING.DONE_MS). No time limits, so "limit" equals "typical"
    // (149.5 s); the catalogue shows the specification's 3-5 min including
    // the instructions. tests/countingBounces.test.ts checks the numbers
    // against CB_TIMING and CB_STRUCTURE
    counting_bounces: (_config, respond) => {
        const START_MS = 15000
        const READY_FIRST_MS = 3000
        const READY_MS = 4000
        const ROUNDS = 4
        const STILL_MS = 1000
        const MOTION_MS = 15000
        const COUNTS = 3
        const COUNT_MS = 6000
        const QUESTIONS = 4
        const QUESTION_MS = 9000
        const DONE_MS = 1500
        return respond(START_MS) + respond(READY_FIRST_MS) + (ROUNDS - 1) * respond(READY_MS) + ROUNDS * (STILL_MS + MOTION_MS) + COUNTS * respond(COUNT_MS) + QUESTIONS * respond(QUESTION_MS) + DONE_MS
    },
    // <<< b6:53
    // >>> b6:54
    // change_blindness.tsx: the start screen (about 6 s), two frame
    // measurements (60 frames, about 1.1 s each), the practice-end screen
    // (about 6 s), the closing line (1.5 s); per picture the 600 ms grey
    // field, the search (without the grey field about 1.5 s, with it an
    // assumed 9 s until the pilot; at most 30 s), choosing the box (about
    // 3 s) and the feedback (about 2.5 s). Practice: 1 picture without and 1
    // with the grey field; main part: 6 and 6. A limit run counts every
    // search at 30 s (and keeps the box time: an overestimate of up to
    // 14 x 3 s). Pauses, end dialogs and the instructions page are not in
    // the model. The numbers mirror CHB_TIMING and CHB_STRUCTURE (written
    // out here; tests/changeBlindness.test.ts checks them against the
    // constants): typical 174.6 s, limit 521.1 s.
    change_blindness: (_config, respond) => {
        const START_MS = 6000
        const MEASURE_MS = 1100
        const MEASUREMENTS = 2
        const PRACTICE_END_MS = 6000
        const DONE_MS = 1500
        const PRE_MS = 600
        const SEARCH_DIRECT_MS = 1500
        const SEARCH_FLICKER_MS = 9000
        const LIMIT_MS = 30000
        const LOCATE_MS = 3000
        const FEEDBACK_MS = 2500
        const PER_CONDITION = 6
        const picture = (search: number) => PRE_MS + respond(search, LIMIT_MS) + LOCATE_MS + FEEDBACK_MS
        return START_MS + MEASUREMENTS * MEASURE_MS + PRACTICE_END_MS + DONE_MS
            + picture(SEARCH_DIRECT_MS) + picture(SEARCH_FLICKER_MS)
            + PER_CONDITION * (picture(SEARCH_DIRECT_MS) + picture(SEARCH_FLICKER_MS))
    },
    // <<< b6:54
    // >>> b6:55
    // snarc.tsx: the start screen with the assignment (about 8 s), the
    // switch screen (about 8 s), two practice ends (about 4 s each), four
    // frame measurements (60 frames, about 1.1 s each), the closing line; 16
    // practice trials (300 ms empty, 400 ms cross, an answer of about 0.85 s
    // or the 1.5-s window, then the feedback of 600 ms or 1.5 s) and 160 main
    // trials (the same lead-in, an answer of about 0.7 s, the 500-ms feedback
    // after about one trial in twenty: 25 ms on average, 500 ms at the
    // limit); "limit" waits out every 1.5-s window with its feedback. Repeated
    // practice rounds and the instructions page are not in the model. The
    // numbers mirror SNARC_TIMING and SNARC_STRUCTURE (written out here;
    // tests/snarc.test.ts checks them against the constants). The catalogue
    // shows the specification's span (4-6 min, slow up to about 9) instead.
    snarc: (_config, respond) => {
        const START_MS = 8000
        const SWITCH_MS = 8000
        const PRACTICE_END_MS = 4000
        const MEASURE_MS = 1100
        const THANKS_MS = 1500
        const BLANK_MS = 300
        const FIXATION_MS = 400
        const RESPONSE_LIMIT_MS = 1500
        const PRACTICE_ANSWER_MS = 850
        const MAIN_ANSWER_MS = 700
        const PRACTICE_FEEDBACK_CORRECT_MS = 600
        const PRACTICE_FEEDBACK_ERROR_MS = 1500
        const MAIN_FEEDBACK_TYPICAL_MS = 25
        const MAIN_FEEDBACK_MS = 500
        const PRACTICE_TRIALS = 16
        const MAIN_TRIALS = 160
        const MEASUREMENTS = 4
        const PRACTICE_ENDS = 2
        const lead = BLANK_MS + FIXATION_MS
        return START_MS + SWITCH_MS + PRACTICE_ENDS * PRACTICE_END_MS + MEASUREMENTS * MEASURE_MS + THANKS_MS
            + PRACTICE_TRIALS * (lead + respond(PRACTICE_ANSWER_MS, RESPONSE_LIMIT_MS) + respond(PRACTICE_FEEDBACK_CORRECT_MS, PRACTICE_FEEDBACK_ERROR_MS))
            + MAIN_TRIALS * (lead + respond(MAIN_ANSWER_MS, RESPONSE_LIMIT_MS) + respond(MAIN_FEEDBACK_TYPICAL_MS, MAIN_FEEDBACK_MS))
    },
    // <<< b6:55
    // visual_foraging.tsx: the start screen, and per part the screen with
    // its targets, the practice field (10 targets, about 6 s, at most 30 s),
    // the screen before the scored fields and the scored fields of the
    // setting (30 targets, about 12 s, at most 60 s; a button before each;
    // 0.4 s of empty field after each field), then the closing line. Replacement fields after a wrong press and a
    // second practice field are not in the model. The limits are VF_TIMING's
    // (taskMetadata.ts); tests/visualForaging.test.ts checks them
    visual_foraging: (config, respond) => {
        const START_MS = 8000
        const PART_INTRO_MS = 10000
        const PRACTICE_LIMIT_MS = 30000
        const AFTER_PRACTICE_MS = 5000
        const NEXT_FIELD_MS = 2000
        const FIELD_LIMIT_MS = 60000
        const HOLD_MS = 400
        const THANKS_MS = 1500
        const PARTS = 2
        const fields = Number.isFinite(config.fieldsPerCondition) ? config.fieldsPerCondition : 4
        const part = PART_INTRO_MS + respond(6000, PRACTICE_LIMIT_MS) + HOLD_MS + AFTER_PRACTICE_MS + fields * (NEXT_FIELD_MS + respond(12000, FIELD_LIMIT_MS) + HOLD_MS)
        return START_MS + PARTS * part + THANKS_MS
    },
}

export function hasDurationModel(taskName: string): boolean {
    return Object.prototype.hasOwnProperty.call(MODELS, taskName)
}

// null for an unknown task or a model that does not return a positive, finite time
export function estimateTaskDurationMs(taskName: string, config?: unknown, mode: DurationMode = "typical"): number | null {
    const definition = getTaskDefinition(taskName)
    if (!definition || !hasDurationModel(taskName)) return null
    // the same two steps the create route applies: what is estimated is the
    // session that would be created, also while a value is still being typed
    // (out of range, or a fraction). It also bounds the models that loop over
    // a count.
    const validConfig = clampConfigToFields(
        definition,
        definition.validateConfig(config ?? definition.defaultConfig)
    ) as Record<string, number>
    const durationMs = MODELS[taskName](validConfig, createRespond(mode))
    return Number.isFinite(durationMs) && durationMs > 0 ? durationMs : null
}

// What the interface prints: "under a minute", or minutes in half steps.
// v0.16.3: a span of minutes for a task whose own description gives one
// (self-paced sections without a deadline: the IAT's "6–9 min, pauses
// extra"); typicalMinutes keeps the model's value for the dashboard.
// v0.16.4: a span can name its slow end ("4–6 min; slow up to about 8":
// slowMax, the truth effect's fully used answer windows).
// v0.16.9: "introExtra" names the ceiling with the introduction on top
// ("6–9 min, up to about 11½ plus introduction": transitive inference)
export interface DurationRange {
    min: number
    max: number
    note?: "pausesExtra" | "introExtra"
    slowMax?: number
}

export type DurationLabel =
    | { kind: "underMinute" }
    | { kind: "minutes"; minutes: number }
    | ({ kind: "range"; typicalMinutes: number } & DurationRange)

// the spans shown instead of the model's single value, by task; v0.16.7:
// a span may follow the settings (DRM's response window), given the
// validated config
const DURATION_RANGES: Record<string, DurationRange | ((config: Record<string, number>) => DurationRange)> = {
    // the specification's span: 190 self-paced classifications, the open
    // pauses between the seven sections come on top
    iat_flowers_insects: { min: 6, max: 9, note: "pausesExtra" },
    // the specification's span: 4-6 min with the instructions, up to about
    // 8 when every answer window is used to the full
    truth_effect: { min: 4, max: 6, slowMax: 8 },
    // the specification's span: 3-4 min, slow 4-5
    gabor_contrast: { min: 3, max: 4, slowMax: 5 },
    // the specification's span: 3-5 min, slow up to about 7 (answers that
    // use the full 5 s: the main part alone almost 6 min)
    affect_misattribution: { min: 3, max: 5, slowMax: 7 },
    // the owner's decision: typically about 2-2.5 min; when every answer
    // window is used to the full about 4.5 min (the specification's 4 min
    // 6 s plus the screens), in the accessible mode (10 s) about 6.5
    drm_false_recognition: (config) => ({ min: 2, max: 2.5, slowMax: config.responseWindowS === 10 ? 6.5 : 4.5 }),
    // the specification's span: 4-5 min, slow 7-8 (shown as "slow up to about 8")
    // v0.20.9: a longer answer time adds to the slow end only (every limit
    // waited out: 42 timed trials x the extra seconds), to the half minute
    sperling_partial_report: (config) => ({ min: 4, max: 5, slowMax: 8 + Math.round((42 * Math.max(0, config.answerSeconds - 8)) / 30) / 2 }),
    // the specification's span: 6-9 min, up to about 11½ (every 4-s window
    // and four learning blocks) plus the introduction
    transitive_inference: { min: 6, max: 9, slowMax: 11.5, note: "introExtra" },
    // >>> b3:21
    // the specification's span: 2-4 min
    false_consensus: { min: 2, max: 4 },
    // <<< b3:21
    // >>> b3:22a
    // the specification's span: 2-4 min for the two decisions
    allais_choices: { min: 2, max: 4 },
    // <<< b3:22a
    // >>> b3:22b
    // the specification's span: 5-8 min for the 40 repeated pair choices
    repeated_pair_choices: { min: 5, max: 8 },
    // <<< b3:22b
    // >>> b3:23
    // the specification's span: 3-5 min (the viewing phase takes about one minute)
    mere_exposure: { min: 3, max: 5 },
    // <<< b3:23
    // >>> b3:24
    // the specification's span: 3-5 min (the introduction, at most two
    // minutes of recall and two questions without a time limit)
    ease_of_retrieval: { min: 3, max: 5 },
    // <<< b3:24
    // >>> b3:25
    // the specification's span: 3-5 min
    visual_masking: { min: 3, max: 5 },
    // <<< b3:25
    // >>> b3:26
    // the specification's span: typically 2-3 min including the
    // instructions; slow answers and long pauses before Ready add to it (up
    // to about 11 when every marker waits out its 20 s, with marking 0 up
    // to about 6 when every line waits out its 10 s)
    line_bisection: (config) => ({ min: 2, max: 3, slowMax: config.marking === 0 ? 6 : 11 }),
    // <<< b3:26
    // >>> b3:27
    // the specification's span: 5-8 min, the free pauses between the blocks on top
    weather_prediction: { min: 5, max: 8, note: "pausesExtra" },
    // <<< b3:27
    // >>> b3:28
    // the specification's span: 3-5 min, slower up to about 6 (every rating
    // window used, the timeout note after each)
    evaluative_conditioning: { min: 3, max: 5, slowMax: 6 },
    // <<< b3:28
    // >>> b3:29
    // the specification's span: 3-5 min (the size check and the instructions
    // are self-paced; 30 s picture and 30 s digits are fixed)
    schema_scene_memory: { min: 3, max: 5 },
    // <<< b3:29
    // >>> b3:30
    // <<< b3:30
    // >>> b4:31
    // the specification's span: 2-4 min including the instructions
    cancellation_task: { min: 2, max: 4 },
    // <<< b4:31
    // >>> b4:32
    // the specification's span: 4-6 min, slower answers and a second practice about 7
    emotional_stroop: { min: 4, max: 6, slowMax: 7 },
    // <<< b4:32
    // >>> b4:33
    // the specification's span: 4-6 min, with slow choices up to about 9
    // (every 3-s question window used; the owner accepted the long worst case)
    emotional_attentional_blink: { min: 4, max: 6, slowMax: 9 },
    // <<< b4:33
    // >>> b4:34
    // the specification's span: 4-6 minutes, about 8 when every time limit
    // is used, the introduction and the self-ended pauses on top (the
    // catalogue shows "4-6 min, pauses extra")
    valence_contingency: { min: 4, max: 6, slowMax: 8, note: "pausesExtra" },
    // <<< b4:34
    // >>> b4:35
    // the specification's span: 4-6 min (a fixed main part of about 3 min 50 s
    // plus the practice, the introduction and the initial estimates)
    classical_expectancy: { min: 4, max: 6 },
    // <<< b4:35
    // >>> b4:36
    // the specification's span: about 6-7 min, the free pauses between the rounds on top
    operant_fixed_schedules: { min: 6, max: 7, note: "pausesExtra" },
    // <<< b4:36
    // >>> b4:37
    // the specification's span: 4-6 min, slower up to about 8 (repeated
    // practice, pauses, every word waiting out its 1.5 s)
    approach_avoidance_zoom: { min: 4, max: 6, slowMax: 8 },
    // <<< b4:37
    // >>> b4:38
    // the specification's span: 3-5 min
    emotional_word_memory: { min: 3, max: 5 },
    // <<< b4:38
    // >>> b4:39
    // the specification's span: 4-5 min, up to about 6 when many answer windows run out
    emotional_dot_probe: { min: 4, max: 5, slowMax: 6 },
    // <<< b4:39
    // >>> b4:40
    // the specification's span: 3-5 min, slow answers up to about 6
    emotional_face_search: { min: 3, max: 5, slowMax: 6 },
    // <<< b4:40
    // >>> b4:41
    // the specification's span: 8-12 min, self-paced also longer (owner: "pauses extra")
    four_deck_learning: { min: 8, max: 12, note: "pausesExtra" },
    // <<< b4:41
    // >>> b4:42
    // the specification's span: 4-6 min (at most about 5 min of timed trials)
    discrimination_generalization: { min: 4, max: 6 },
    // <<< b4:42
    // >>> b5:43
    // the specification's span: 5-7 min, up to about 9 when every answer runs to its limit
    paired_associate_interference: { min: 5, max: 7, slowMax: 9 },
    // <<< b5:43
    // >>> b5:44
    // the specification's span: 6-8 min with the instructions, up to about
    // 9½ when every answer window is used to the full
    retrieval_induced_forgetting: { min: 6, max: 8, slowMax: 9.5 },
    // <<< b5:44
    // >>> b5:45
    // the specification's span: 2-4 min including the instructions
    wason_selection: { min: 2, max: 4 },
    // <<< b5:45
    // >>> b5:46
    // the specification's span: 4-6 min, up to about 9 when every answer window runs out
    psychological_refractory_period: { min: 4, max: 6, slowMax: 9 },
    // <<< b5:46
    // >>> b5:47
    // the specification's span: 5-7 min, up to about 8 with slow answers
    habituation_sensitisation: { min: 5, max: 7, slowMax: 8 },
    // <<< b5:47
    // >>> b6:48
    // the specification's span: 3-5 min including the instructions
    risky_lotteries: { min: 3, max: 5 },
    // <<< b6:48
    // >>> b6:49
    // the specification's span: 2-4 min, up to about 6 for slow searchers,
    // plus the instructions (3-5 min with them, as the lectureHallFit says)
    mouselab_search: { min: 2, max: 4, slowMax: 6, note: "introExtra" },
    // <<< b6:49
    // >>> b6:50
    // the specification's span: 4-5 min in the task, up to about 9 with every window used up
    oddball: { min: 4, max: 5, slowMax: 9 },
    // <<< b6:50
    // >>> b6:51
    // the specification's span: 6-7 min with the instructions, up to about 13 with every window used up
    response_priming: { min: 6, max: 7, slowMax: 13 },
    // <<< b6:51
    // >>> b6:52
    // the specification's span: 5-6 min in the task, up to about 9 with every window used up
    prior_entry: { min: 5, max: 6, slowMax: 9 },
    // <<< b6:52
    // >>> b6:53
    // the specification's span: 3-5 min including the instructions
    counting_bounces: { min: 3, max: 5 },
    // <<< b6:53
    // >>> b6:54
    // the specification's span: 3-5 min in the task, up to about 8 when many pictures run to the limit
    change_blindness: { min: 3, max: 5, slowMax: 8 },
    // <<< b6:54
    // >>> b6:55
    // the specification's span: 4-6 min, up to about 9 with every window used up
    snarc: { min: 4, max: 6, slowMax: 9 },
    // <<< b6:55
}

// config: the session's settings (a span that follows them); without it
// the task's default settings
export function getTaskDurationRange(taskName: string, config?: unknown): DurationRange | null {
    if (!Object.prototype.hasOwnProperty.call(DURATION_RANGES, taskName)) return null
    const range = DURATION_RANGES[taskName]
    if (typeof range !== "function") return range
    const definition = getTaskDefinition(taskName)
    if (!definition) return null
    return range(clampConfigToFields(definition, definition.validateConfig(config ?? definition.defaultConfig)) as Record<string, number>)
}

const UNDER_MINUTE_LIMIT_MS = 45_000

export function toDurationLabel(durationMs: number): DurationLabel {
    if (durationMs < UNDER_MINUTE_LIMIT_MS) return { kind: "underMinute" }
    // nearest half minute: 45-74 s -> 1, 75-104 s -> 1.5, 105-134 s -> 2, ...
    return { kind: "minutes", minutes: Math.round(durationMs / 30_000) / 2 }
}

export function getTaskDurationLabel(taskName: string, config?: unknown): DurationLabel | null {
    const durationMs = estimateTaskDurationMs(taskName, config)
    if (durationMs === null) return null
    const range = getTaskDurationRange(taskName, config)
    if (range) return { kind: "range", ...range, typicalMinutes: Math.round(durationMs / 30_000) / 2 }
    return toDurationLabel(durationMs)
}
