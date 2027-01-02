// The material specs of the tasks without a materials file (v0.22.0, Batch 7,
// module B2): one line each. No material data here (the tasks draw shapes,
// colours, digits, arrows, Latin letters or photos in their runners), so the
// runners that freeze a language at the start (the seven uiLanguage pins) can
// import their spec without pulling in anything else.
//
// Three groups:
//   neutral     material without language ("zxx"): every UI locale gets it,
//               never a notice or a badge
//   uiLanguage  neutral stimuli whose descriptions, labels or copy tables in
//               code follow the interface language (de, else en), or whose
//               class result counts the runs per interface language; the
//               class pools both
//   codeTable   words in a copy table inside the runner (stroop_short's colour
//               words, left_right's LEFT/RIGHT): de and en, no version string;
//               word material, kept apart by version
//
// The 40 *Materials.ts files and the word pools of serial_position and
// contingency_learning (their logic files) declare their own specs.

import {
    CHB_MATERIAL_VERSION,
    EFS_MATERIAL_VERSION,
    HS_MATERIAL_VERSION,
    MSK_MATERIAL_VERSION,
    PEN_MATERIAL_VERSION,
    SNARC_MATERIAL_VERSION
} from "../taskMetadata"
import { defineMaterialSpec } from "./resolve"
import { NO_LINGUISTIC_CONTENT, type MaterialKind, type TaskMaterialSpec } from "./types"

// no language: one "zxx" variant, the material version (or "" for a task without one)
function neutral(taskName: string, kinds: readonly MaterialKind[], version = ""): TaskMaterialSpec<null> {
    return defineMaterialSpec({
        taskName,
        kinds,
        variants: [{ language: NO_LINGUISTIC_CONTENT, version, material: null }],
        fallback: NO_LINGUISTIC_CONTENT,
        whenMissing: "fallback-badge",
        pooling: "pooled"
    })
}

// texts in code that follow the interface language: de and en with the same
// version string, English for every other language
function uiLanguage(taskName: string, kinds: readonly MaterialKind[], version = "", further: readonly string[] = []): TaskMaterialSpec<null> {
    return defineMaterialSpec({
        taskName,
        kinds,
        variants: ["de", "en", ...further].map((language) => ({ language, version, material: null })),
        fallback: "en",
        whenMissing: "fallback-badge",
        pooling: "pooled"
    })
}

// words in a copy table inside the runner: de and en without a version
// string, English for every other language; word material, so a further
// language's words are kept apart in the class result ("by-version")
function codeTable(taskName: string, further: readonly string[] = []): TaskMaterialSpec<null> {
    return defineMaterialSpec({
        taskName,
        kinds: ["words"],
        variants: ["de", "en", ...further].map((language) => ({ language, version: "", material: null })),
        fallback: "en",
        whenMissing: "fallback-badge",
        pooling: "by-version"
    })
}

// --- uiLanguage: the seven runners that freeze the language at the start (and record it)
export const CHANGE_BLINDNESS_MATERIAL_SPEC = uiLanguage("change_blindness", ["pictures"], CHB_MATERIAL_VERSION)
export const HABITUATION_SENSITISATION_MATERIAL_SPEC = uiLanguage("habituation_sensitisation", ["neutral"], HS_MATERIAL_VERSION)
export const PRIOR_ENTRY_MATERIAL_SPEC = uiLanguage("prior_entry", ["neutral"], PEN_MATERIAL_VERSION)
export const SNARC_MATERIAL_SPEC = uiLanguage("snarc", ["neutral"], SNARC_MATERIAL_VERSION)
// (oddball, psychological_refractory_period and response_priming: their materials files)

// --- uiLanguage: the interface language counted in the class result's methods rows
export const CANCELLATION_TASK_MATERIAL_SPEC = uiLanguage("cancellation_task", ["neutral"])
export const VISUAL_FORAGING_MATERIAL_SPEC = uiLanguage("visual_foraging", ["neutral"])
export const EMOTIONAL_FACE_SEARCH_MATERIAL_SPEC = uiLanguage("emotional_face_search", ["pictures"], EFS_MATERIAL_VERSION)
// (four_deck_learning and mere_exposure: their materials files)

// --- uiLanguage: copy tables and descriptions in code
export const CARD_SORTING_MATERIAL_SPEC = uiLanguage("card_sorting", ["neutral"])
// the further material languages with their own stimulus words in codeCopyWords.ts
// (tests/codeCopyWords.test.ts keeps both in step); "pt" serves the pt-BR pages
const CODE_WORD_LANGUAGES: readonly string[] = ["fr", "es", "it", "pt", "el", "pl", "tr", "zh", "ja", "ar", "fa", "he", "hu"]
export const HEARTS_AND_FLOWERS_MATERIAL_SPEC = uiLanguage("hearts_and_flowers", ["neutral"], "", CODE_WORD_LANGUAGES)

// --- codeTable: stimulus words in the runner's copy table
export const STROOP_SHORT_MATERIAL_SPEC = codeTable("stroop_short", CODE_WORD_LANGUAGES)
export const LEFT_RIGHT_MATERIAL_SPEC = codeTable("left_right", CODE_WORD_LANGUAGES)

// --- Latin letters (the same in every language; a localised letter set would be a new version)
export const ATTENTIONAL_BLINK_MATERIAL_SPEC = neutral("attentional_blink", ["letters"])
export const MENTAL_ROTATION_LETTERS_MATERIAL_SPEC = neutral("mental_rotation_letters", ["letters"])
export const N_BACK_MATERIAL_SPEC = neutral("n_back", ["letters"])
export const NAVON_GLOBAL_LOCAL_MATERIAL_SPEC = neutral("navon_global_local", ["letters"])
export const POSNER_LETTER_MATCH_MATERIAL_SPEC = neutral("posner_letter_match", ["letters"])
export const SPERLING_PARTIAL_REPORT_MATERIAL_SPEC = neutral("sperling_partial_report", ["letters"])
export const TASK_SWITCHING_MATERIAL_SPEC = neutral("task_switching", ["letters"])
export const TRAIL_MAKING_MATERIAL_SPEC = neutral("trail_making", ["letters"])

// --- money without words in the material (the sentences are interface copy)
export const DELAY_DISCOUNTING_MATERIAL_SPEC = neutral("delay_discounting", ["money"])

// --- neutral: shapes, colours, digits, arrows, lines, gratings
export const ATTENTIONAL_NETWORK_MATERIAL_SPEC = neutral("attentional_network", ["neutral"])
export const CHANGE_DETECTION_MATERIAL_SPEC = neutral("change_detection", ["neutral"])
export const DIGIT_SPAN_MATERIAL_SPEC = neutral("digit_span", ["neutral"])
export const DONDERS_RESPONSE_TYPES_MATERIAL_SPEC = neutral("donders_response_types", ["neutral"])
export const FLANKER_MATERIAL_SPEC = neutral("flanker", ["neutral"])
export const GABOR_CONTRAST_MATERIAL_SPEC = neutral("gabor_contrast", ["neutral"])
export const INHIBITION_OF_RETURN_MATERIAL_SPEC = neutral("inhibition_of_return", ["neutral"])
export const LINE_BISECTION_MATERIAL_SPEC = neutral("line_bisection", ["neutral"])
export const LOCATION_PROBABILITY_MATERIAL_SPEC = neutral("location_probability", ["neutral"])
export const MENTAL_ROTATION_OBJECTS_MATERIAL_SPEC = neutral("mental_rotation_objects", ["neutral"])
export const MOTION_DECISION_MATERIAL_SPEC = neutral("motion_decision", ["neutral"])
export const MUELLER_LYER_MATERIAL_SPEC = neutral("mueller_lyer", ["neutral"])
export const NEGATIVE_PRIMING_MATERIAL_SPEC = neutral("negative_priming", ["neutral"])
export const POPOUT_SEARCH_MATERIAL_SPEC = neutral("popout_search", ["neutral"])
export const POSNER_CUEING_MATERIAL_SPEC = neutral("posner_cueing", ["neutral"])
export const PSYCHOMOTOR_VIGILANCE_MATERIAL_SPEC = neutral("psychomotor_vigilance", ["neutral"])
export const RAPID_VISUAL_PROCESSING_MATERIAL_SPEC = neutral("rapid_visual_processing", ["neutral"])
export const REDUNDANT_TARGET_MATERIAL_SPEC = neutral("redundant_target", ["neutral"])
export const SERIAL_REACTION_TIME_MATERIAL_SPEC = neutral("serial_reaction_time", ["neutral"])
export const SIGNAL_DETECTION_MATERIAL_SPEC = neutral("signal_detection", ["neutral"])
export const SIMON_MATERIAL_SPEC = neutral("simon", ["neutral"])
export const SPATIAL_WORKING_MEMORY_MATERIAL_SPEC = neutral("spatial_working_memory", ["neutral"])
export const STIMULUS_QUALITY_MATERIAL_SPEC = neutral("stimulus_quality", ["neutral"])
export const STOP_SIGNAL_MATERIAL_SPEC = neutral("stop_signal", ["neutral"])
export const SYMBOL_DIGIT_SUBSTITUTION_MATERIAL_SPEC = neutral("symbol_digit_substitution", ["neutral"])
export const VISUAL_MASKING_MATERIAL_SPEC = neutral("visual_masking", ["neutral"], MSK_MATERIAL_VERSION)
export const VISUAL_SEARCH_2AFC_MATERIAL_SPEC = neutral("visual_search_2afc", ["neutral"])
