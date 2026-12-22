import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import ts from "typescript"

import type { SummaryEvent } from "../src/lib/apiContract"
import { TASK_SUMMARY_COLUMNS, summaryColumnSetFor, type SummaryColumnKind, type TaskSummaryColumnSet } from "../src/lib/codebook/summaryColumns"
import { buildSessionCsv, CSV_EXCLUDED_SUMMARY_KEYS } from "../src/lib/server/sessionCsv"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { taskDefinitions, validateDigitSpanConfig } from "../src/lib/tasks/taskMetadata"
import { seededRandom } from "../src/lib/tasks/taskSequence"
import { computeAffectMisattributionSummary } from "../src/lib/tasks/affectMisattributionLogic"
import { computeAffectivePrimingSummary } from "../src/lib/tasks/affectivePrimingLogic"
import { computeAllaisSummary } from "../src/lib/tasks/allaisChoicesLogic"
import { computeAnchoringSummary } from "../src/lib/tasks/anchoringLogic"
import { computeAazSummary } from "../src/lib/tasks/approachAvoidanceZoomLogic"
import { computeBlinkSummary } from "../src/lib/tasks/attentionalBlinkLogic"
import { computeCancellationSummary } from "../src/lib/tasks/cancellationTaskLogic"
import { computeCardSortingSummary } from "../src/lib/tasks/cardSortingLogic"
import { computeChangeBlindnessSummary } from "../src/lib/tasks/changeBlindnessLogic"
import { computeChangeSummary } from "../src/lib/tasks/changeDetectionLogic"
import { computeClassicalExpectancySummary } from "../src/lib/tasks/classicalExpectancyLogic"
import { computeColorReportSummary, toLargerLoad } from "../src/lib/tasks/colorReportLogic"
import { computeContingencyLearningSummary } from "../src/lib/tasks/contingencyLearningLogic"
import { computeCountingBouncesSummary } from "../src/lib/tasks/countingBouncesLogic"
import { computeDelayDiscountingSummary } from "../src/lib/tasks/delayDiscountingLogic"
import { computeDigitSpanSummary, isTwoSequenceProtocol } from "../src/lib/tasks/digitSpanLogic"
import { computeLegacyDigitSpanSummary } from "../src/lib/tasks/digitSpanLegacyLogic"
import { computeDiscriminationGeneralizationSummary } from "../src/lib/tasks/discriminationGeneralizationLogic"
import { computeDondersSummary } from "../src/lib/tasks/dondersLogic"
import { computeDrmSummary } from "../src/lib/tasks/drmLogic"
import { computeEaseOfRetrievalSummary } from "../src/lib/tasks/easeOfRetrievalLogic"
import { computeEmotionalAttentionalBlinkSummary } from "../src/lib/tasks/emotionalAttentionalBlinkLogic"
import { computeEmotionalDotProbeSummary } from "../src/lib/tasks/emotionalDotProbeLogic"
import { computeEmotionalFaceSearchSummary } from "../src/lib/tasks/emotionalFaceSearchLogic"
import { computeEmotionalStroopSummary } from "../src/lib/tasks/emotionalStroopLogic"
import { computeEwmSummary } from "../src/lib/tasks/emotionalWordMemoryLogic"
import { computeEndowmentSummary } from "../src/lib/tasks/endowmentHypotheticalLogic"
import { computeEcSummary } from "../src/lib/tasks/evaluativeConditioningLogic"
import { computeFalseConsensusSummary } from "../src/lib/tasks/falseConsensusLogic"
import { computeFontSizeJolSummary } from "../src/lib/tasks/fontSizeJolLogic"
import { computeFourDeckLearningSummary } from "../src/lib/tasks/fourDeckLearningLogic"
import { computeFramingSummary } from "../src/lib/tasks/framingLogic"
import { computeGaborSummary } from "../src/lib/tasks/gaborLogic"
import { computeHabituationSummary } from "../src/lib/tasks/habituationSensitisationLogic"
import { computeHeartsAndFlowersSummary } from "../src/lib/tasks/heartsAndFlowersLogic"
import { computeIatSummary } from "../src/lib/tasks/iatLogic"
import { computeIorSummary } from "../src/lib/tasks/inhibitionOfReturnLogic"
import { computeLeftRightSummary } from "../src/lib/tasks/leftRightLogic"
import { computeLineBisectionSummary } from "../src/lib/tasks/lineBisectionLogic"
import { computeLplSummary } from "../src/lib/tasks/locationProbabilityLogic"
import { computeRotationLettersSummary, computeRotationObjectsSummary } from "../src/lib/tasks/mentalRotationLogic"
import { computeMereExposureSummary } from "../src/lib/tasks/mereExposureLogic"
import { computeMotionSummary } from "../src/lib/tasks/motionDecisionLogic"
import { computeMouselabSearchSummary } from "../src/lib/tasks/mouselabSearchLogic"
import { computeNBackSummary } from "../src/lib/tasks/nBackLogic"
import { computeNavonSummary } from "../src/lib/tasks/navonLogic"
import { computeNegativePrimingSummary } from "../src/lib/tasks/negativePrimingLogic"
import { computeOddballSummary } from "../src/lib/tasks/oddballLogic"
import { computeOperantFixedSchedulesSummary } from "../src/lib/tasks/operantFixedSchedulesLogic"
import { computePaiSummary } from "../src/lib/tasks/pairedAssociateInterferenceLogic"
import { computePopoutSummary } from "../src/lib/tasks/popoutSearchLogic"
import { computePosnerSummary } from "../src/lib/tasks/posnerCueingLogic"
import { computePosnerLetterMatchSummary } from "../src/lib/tasks/posnerLetterMatchLogic"
import { computePriorEntrySummary } from "../src/lib/tasks/priorEntryLogic"
import { computePrpSummary } from "../src/lib/tasks/psychologicalRefractoryPeriodLogic"
import { computePsychomotorVigilanceSummary } from "../src/lib/tasks/psychomotorVigilanceLogic"
import { computeRapidVisualProcessingSummary } from "../src/lib/tasks/rapidVisualProcessingLogic"
import { computeRedundantTargetSummary } from "../src/lib/tasks/redundantTargetLogic"
import { computeRepeatedPairChoicesSummary } from "../src/lib/tasks/repeatedPairChoicesLogic"
import { computeRepresentativenessSummary } from "../src/lib/tasks/representativenessLogic"
import { computeResponsePrimingSummary } from "../src/lib/tasks/responsePrimingLogic"
import { computeRifSummary } from "../src/lib/tasks/retrievalInducedForgettingLogic"
import { computeRiskyLotteriesSummary } from "../src/lib/tasks/riskyLotteriesLogic"
import { computeSchemaSceneSummary } from "../src/lib/tasks/schemaSceneLogic"
import { computeSemanticPrimingSummary } from "../src/lib/tasks/semanticPrimingLogic"
import { computeSerialPositionSummary } from "../src/lib/tasks/serialPositionLogic"
import { computeSignalSummary } from "../src/lib/tasks/signalDetectionLogic"
import { computeSimonSummary } from "../src/lib/tasks/simonLogic"
import { computeSnarcSummary } from "../src/lib/tasks/snarcLogic"
import { computeVisualForagingSummary } from "../src/lib/tasks/visualForagingLogic"
import { computeCorsiSummary } from "../src/lib/tasks/spatialWorkingMemoryLogic"
import { computeSperlingSummary } from "../src/lib/tasks/sperlingLogic"
import { computeStimulusQualitySummary } from "../src/lib/tasks/stimulusQualityLogic"
import { computeSymbolDigitSubstitutionSummary } from "../src/lib/tasks/symbolDigitSubstitutionLogic"
import { computeTrailMakingSummary } from "../src/lib/tasks/trailMakingLogic"
import { computeTransitiveInferenceSummary } from "../src/lib/tasks/transitiveInferenceLogic"
import { computeTruthEffectSummary } from "../src/lib/tasks/truthEffectLogic"
import { computeValenceContingencySummary } from "../src/lib/tasks/valenceContingencyLogic"
import { computeVisualMaskingSummary } from "../src/lib/tasks/visualMaskingLogic"
import { computeVisualSearchSummary } from "../src/lib/tasks/visualSearchLogic"
import { computeWasonSummary } from "../src/lib/tasks/wasonSelectionLogic"
import { computeWeatherPredictionSummary } from "../src/lib/tasks/weatherPredictionLogic"

// v0.25.0 (owner decisions 1 and 2): every task's summary columns in the class
// CSV are pinned against src/lib/codebook/summaryColumns.ts, the list the
// codebook page shows. A renamed, added or removed summary key fails here
// instead of silently changing the files lecturers download.
//
// The source of each task's summary:
// - The simulated student of the rehearsal ("Simulate a class",
//   serverStore.simulateClass -> buildSimulatedSummaryEvent). The simulator
//   has no summary of its own: it clones a seed run (the instructor's own
//   run) and jitters it, and a task with a reconciler builds fresh runs
//   scored by the task's own summary function. The seed here is the task's
//   own summary function over an empty run, the function the runner module
//   names as computeSummary (checked in the source below).
// - NO_SIMULATED_SUMMARY: the tasks whose summary function is defined inside
//   the runner module (a client module with the @/ alias, which the unit
//   tests cannot load). For them the simulator cannot produce a summary in
//   a test, so the keys of the object literal that function returns are
//   read from the source with the TypeScript parser.

const TASKS_DIR = path.resolve(process.cwd(), "src/lib/tasks")
type Compute = (config: Record<string, unknown>) => unknown

interface ComputedTask {
    file: string
    fn: string
    compute: Compute
}

// taskName -> the runner module, the summary function it names, and that function over an empty run
const COMPUTED: Record<string, ComputedTask> = {
    affect_misattribution: { file: "affect_misattribution.tsx", fn: "computeAffectMisattributionSummary", compute: () => computeAffectMisattributionSummary([]) },
    affective_priming: { file: "affective_priming.tsx", fn: "computeAffectivePrimingSummary", compute: () => computeAffectivePrimingSummary([]) },
    allais_choices: { file: "allais_choices.tsx", fn: "computeAllaisSummary", compute: () => computeAllaisSummary([]) },
    anchoring: { file: "anchoring.tsx", fn: "computeAnchoringSummary", compute: () => computeAnchoringSummary([]) },
    approach_avoidance_zoom: { file: "approach_avoidance_zoom.tsx", fn: "computeAazSummary", compute: () => computeAazSummary([]) },
    attentional_blink: { file: "attentional_blink.tsx", fn: "computeBlinkSummary", compute: () => computeBlinkSummary([]) },
    cancellation_task: { file: "cancellation_task.tsx", fn: "computeCancellationSummary", compute: () => computeCancellationSummary([]) },
    card_sorting: { file: "card_sorting.tsx", fn: "computeCardSortingSummary", compute: () => computeCardSortingSummary([]) },
    change_blindness: { file: "change_blindness.tsx", fn: "computeChangeBlindnessSummary", compute: () => computeChangeBlindnessSummary([]) },
    change_detection: { file: "change_detection.tsx", fn: "computeChangeSummary", compute: () => computeChangeSummary([]) },
    classical_expectancy: { file: "classical_expectancy.tsx", fn: "computeClassicalExpectancySummary", compute: () => computeClassicalExpectancySummary([]) },
    // v0.33.0: the end record carries the run's larger load (four or six colours), and the columns follow it
    color_report: {
        file: "color_report.tsx",
        fn: "computeColorReportSummary",
        compute: (config) => computeColorReportSummary([{
            kind: "end", skipped: false, seed: 1, generatorVersion: "test", uiLanguage: "en",
            largerLoad: toLargerLoad(config.largerLoad), frameMsPractice: null, frameMsBlock1: null, frameMsBlock2: null
        }])
    },
    contingency_learning: { file: "contingency_learning.tsx", fn: "computeContingencyLearningSummary", compute: () => computeContingencyLearningSummary([]) },
    counting_bounces: { file: "counting_bounces.tsx", fn: "computeCountingBouncesSummary", compute: () => computeCountingBouncesSummary([]) },
    delay_discounting: { file: "delay_discounting.tsx", fn: "computeDelayDiscountingSummary", compute: () => computeDelayDiscountingSummary([]) },
    // the runner's computeSummary picks the protocol's function by the settings (digit_span.tsx)
    digit_span: {
        file: "digit_span.tsx",
        fn: "computeDigitSpanSummary",
        compute: (config) => {
            const settings = validateDigitSpanConfig(config)
            return isTwoSequenceProtocol(settings) ? computeDigitSpanSummary([], settings) : computeLegacyDigitSpanSummary([])
        }
    },
    discrimination_generalization: { file: "discrimination_generalization.tsx", fn: "computeDiscriminationGeneralizationSummary", compute: () => computeDiscriminationGeneralizationSummary([]) },
    donders_response_types: { file: "donders_response_types.tsx", fn: "computeDondersSummary", compute: () => computeDondersSummary([]) },
    drm_false_recognition: { file: "drm_false_recognition.tsx", fn: "computeDrmSummary", compute: () => computeDrmSummary([]) },
    ease_of_retrieval: { file: "ease_of_retrieval.tsx", fn: "computeEaseOfRetrievalSummary", compute: () => computeEaseOfRetrievalSummary([]) },
    emotional_attentional_blink: { file: "emotional_attentional_blink.tsx", fn: "computeEmotionalAttentionalBlinkSummary", compute: () => computeEmotionalAttentionalBlinkSummary([]) },
    emotional_dot_probe: { file: "emotional_dot_probe.tsx", fn: "computeEmotionalDotProbeSummary", compute: () => computeEmotionalDotProbeSummary([]) },
    emotional_face_search: { file: "emotional_face_search.tsx", fn: "computeEmotionalFaceSearchSummary", compute: () => computeEmotionalFaceSearchSummary([]) },
    emotional_stroop: { file: "emotional_stroop.tsx", fn: "computeEmotionalStroopSummary", compute: () => computeEmotionalStroopSummary([]) },
    emotional_word_memory: { file: "emotional_word_memory.tsx", fn: "computeEwmSummary", compute: () => computeEwmSummary([]) },
    endowment_hypothetical: { file: "endowment_hypothetical.tsx", fn: "computeEndowmentSummary", compute: () => computeEndowmentSummary([]) },
    evaluative_conditioning: { file: "evaluative_conditioning.tsx", fn: "computeEcSummary", compute: () => computeEcSummary([]) },
    false_consensus: { file: "false_consensus.tsx", fn: "computeFalseConsensusSummary", compute: () => computeFalseConsensusSummary([]) },
    font_size_jol: { file: "font_size_jol.tsx", fn: "computeFontSizeJolSummary", compute: () => computeFontSizeJolSummary([]) },
    four_deck_learning: { file: "four_deck_learning.tsx", fn: "computeFourDeckLearningSummary", compute: () => computeFourDeckLearningSummary([]) },
    framing: { file: "framing.tsx", fn: "computeFramingSummary", compute: () => computeFramingSummary([]) },
    gabor_contrast: { file: "gabor_contrast.tsx", fn: "computeGaborSummary", compute: () => computeGaborSummary([]) },
    habituation_sensitisation: { file: "habituation_sensitisation.tsx", fn: "computeHabituationSummary", compute: () => computeHabituationSummary([]) },
    hearts_and_flowers: { file: "hearts_and_flowers.tsx", fn: "computeHeartsAndFlowersSummary", compute: () => computeHeartsAndFlowersSummary([]) },
    iat_flowers_insects: { file: "iat_flowers_insects.tsx", fn: "computeIatSummary", compute: () => computeIatSummary([]) },
    inhibition_of_return: { file: "inhibition_of_return.tsx", fn: "computeIorSummary", compute: () => computeIorSummary([]) },
    left_right: { file: "left_right.tsx", fn: "computeLeftRightSummary", compute: () => computeLeftRightSummary([]) },
    line_bisection: { file: "line_bisection.tsx", fn: "computeLineBisectionSummary", compute: () => computeLineBisectionSummary([]) },
    location_probability: { file: "location_probability.tsx", fn: "computeLplSummary", compute: () => computeLplSummary([]) },
    mental_rotation_letters: { file: "mental_rotation_letters.tsx", fn: "computeRotationLettersSummary", compute: () => computeRotationLettersSummary([]) },
    mental_rotation_objects: { file: "mental_rotation_objects.tsx", fn: "computeRotationObjectsSummary", compute: () => computeRotationObjectsSummary([]) },
    mere_exposure: { file: "mere_exposure.tsx", fn: "computeMereExposureSummary", compute: () => computeMereExposureSummary([]) },
    motion_decision: { file: "motion_decision.tsx", fn: "computeMotionSummary", compute: () => computeMotionSummary([]) },
    mouselab_search: { file: "mouselab_search.tsx", fn: "computeMouselabSearchSummary", compute: () => computeMouselabSearchSummary([]) },
    n_back: { file: "n_back.tsx", fn: "computeNBackSummary", compute: () => computeNBackSummary([]) },
    navon_global_local: { file: "navon_global_local.tsx", fn: "computeNavonSummary", compute: () => computeNavonSummary([]) },
    negative_priming: { file: "negative_priming.tsx", fn: "computeNegativePrimingSummary", compute: () => computeNegativePrimingSummary([]) },
    oddball: { file: "oddball.tsx", fn: "computeOddballSummary", compute: () => computeOddballSummary([]) },
    operant_fixed_schedules: { file: "operant_fixed_schedules.tsx", fn: "computeOperantFixedSchedulesSummary", compute: () => computeOperantFixedSchedulesSummary([]) },
    paired_associate_interference: { file: "paired_associate_interference.tsx", fn: "computePaiSummary", compute: () => computePaiSummary([]) },
    popout_search: { file: "popout_search.tsx", fn: "computePopoutSummary", compute: () => computePopoutSummary([]) },
    posner_cueing: { file: "posner_cueing.tsx", fn: "computePosnerSummary", compute: () => computePosnerSummary([]) },
    posner_letter_match: { file: "posner_letter_match.tsx", fn: "computePosnerLetterMatchSummary", compute: () => computePosnerLetterMatchSummary([]) },
    prior_entry: { file: "prior_entry.tsx", fn: "computePriorEntrySummary", compute: () => computePriorEntrySummary([]) },
    psychological_refractory_period: { file: "psychological_refractory_period.tsx", fn: "computePrpSummary", compute: () => computePrpSummary([]) },
    psychomotor_vigilance: { file: "psychomotor_vigilance.tsx", fn: "computePsychomotorVigilanceSummary", compute: () => computePsychomotorVigilanceSummary([]) },
    rapid_visual_processing: { file: "rapid_visual_processing.tsx", fn: "computeRapidVisualProcessingSummary", compute: () => computeRapidVisualProcessingSummary([]) },
    redundant_target: { file: "redundant_target.tsx", fn: "computeRedundantTargetSummary", compute: () => computeRedundantTargetSummary([]) },
    repeated_pair_choices: { file: "repeated_pair_choices.tsx", fn: "computeRepeatedPairChoicesSummary", compute: () => computeRepeatedPairChoicesSummary([]) },
    representativeness: { file: "representativeness.tsx", fn: "computeRepresentativenessSummary", compute: () => computeRepresentativenessSummary([]) },
    response_priming: { file: "response_priming.tsx", fn: "computeResponsePrimingSummary", compute: () => computeResponsePrimingSummary([]) },
    retrieval_induced_forgetting: { file: "retrieval_induced_forgetting.tsx", fn: "computeRifSummary", compute: () => computeRifSummary([]) },
    risky_lotteries: { file: "risky_lotteries.tsx", fn: "computeRiskyLotteriesSummary", compute: () => computeRiskyLotteriesSummary([]) },
    schema_scene_memory: { file: "schema_scene_memory.tsx", fn: "computeSchemaSceneSummary", compute: () => computeSchemaSceneSummary([]) },
    semantic_priming: { file: "semantic_priming.tsx", fn: "computeSemanticPrimingSummary", compute: () => computeSemanticPrimingSummary([]) },
    serial_position: { file: "serial_position.tsx", fn: "computeSerialPositionSummary", compute: (config) => computeSerialPositionSummary([], { config: config as never }) },
    signal_detection: { file: "signal_detection.tsx", fn: "computeSignalSummary", compute: () => computeSignalSummary([]) },
    snarc: { file: "snarc.tsx", fn: "computeSnarcSummary", compute: () => computeSnarcSummary([]) },
    spatial_working_memory: { file: "spatial_working_memory.tsx", fn: "computeCorsiSummary", compute: () => computeCorsiSummary([]) },
    visual_foraging: { file: "visual_foraging.tsx", fn: "computeVisualForagingSummary", compute: () => computeVisualForagingSummary([]) },
    sperling_partial_report: { file: "sperling_partial_report.tsx", fn: "computeSperlingSummary", compute: () => computeSperlingSummary([]) },
    simon: { file: "simon.tsx", fn: "computeSimonSummary", compute: () => computeSimonSummary([]) },
    stimulus_quality: { file: "stimulus_quality.tsx", fn: "computeStimulusQualitySummary", compute: () => computeStimulusQualitySummary([]) },
    symbol_digit_substitution: { file: "symbol_digit_substitution.tsx", fn: "computeSymbolDigitSubstitutionSummary", compute: () => computeSymbolDigitSubstitutionSummary([]) },
    trail_making: { file: "trail_making.tsx", fn: "computeTrailMakingSummary", compute: () => computeTrailMakingSummary([]) },
    transitive_inference: { file: "transitive_inference.tsx", fn: "computeTransitiveInferenceSummary", compute: () => computeTransitiveInferenceSummary([]) },
    truth_effect: { file: "truth_effect.tsx", fn: "computeTruthEffectSummary", compute: () => computeTruthEffectSummary([]) },
    valence_contingency: { file: "valence_contingency.tsx", fn: "computeValenceContingencySummary", compute: () => computeValenceContingencySummary([]) },
    visual_masking: { file: "visual_masking.tsx", fn: "computeVisualMaskingSummary", compute: () => computeVisualMaskingSummary([]) },
    visual_search_2afc: { file: "visual_search.tsx", fn: "computeVisualSearchSummary", compute: () => computeVisualSearchSummary([]) },
    wason_selection: { file: "wason_selection.tsx", fn: "computeWasonSummary", compute: () => computeWasonSummary([]) },
    weather_prediction: { file: "weather_prediction.tsx", fn: "computeWeatherPredictionSummary", compute: () => computeWeatherPredictionSummary([]) }
}

// the tasks without a simulated summary in a test: their summary function lives in the runner module
const NO_SIMULATED_SUMMARY: Record<string, { file: string; fn: string }> = {
    attentional_network: { file: "attentional_network.tsx", fn: "computeAntSummary" },
    flanker: { file: "flanker.tsx", fn: "computeFlankerSummary" },
    mueller_lyer: { file: "mueller_lyer.tsx", fn: "computeMuellerLyerSummary" },
    serial_reaction_time: { file: "serial_reaction_time.tsx", fn: "computeSerialReactionTimeSummary" },
    stop_signal: { file: "stop_signal.tsx", fn: "computeStopSignalSummary" },
    stroop_short: { file: "stroop.tsx", fn: "computeStroopSummary" },
    task_switching: { file: "task_switching.tsx", fn: "computeSwitchSummary" }
}

// settings that give a variant version whose columns differ (the standard set is checked with the default settings)
const VARIANT_SETTINGS: Record<string, Record<string, Record<string, unknown>>> = {
    digit_span: { "1.0": { sequencesPerLength: 1 } },
    color_report: { "1.0-load4": { largerLoad: 4 } }
}

type Definition = (typeof taskDefinitions)[keyof typeof taskDefinitions]
const definitions = taskDefinitions as Record<string, Definition>

function readTaskSource(file: string): ts.SourceFile {
    const text = fs.readFileSync(path.join(TASKS_DIR, file), "utf8")
    return ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
}

// the task name and the computeSummary initializer of a runner module's TaskNode
function taskNodeOf(file: string): { taskName: string | null; computeSummary: string } {
    const source = readTaskSource(file)
    let taskName: string | null = null
    let computeSummary = ""
    const visit = (node: ts.Node) => {
        if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name)) {
            if (node.name.text === "taskName" && ts.isStringLiteral(node.initializer) && taskName === null) taskName = node.initializer.text
            if (node.name.text === "computeSummary") computeSummary = node.initializer.getText(source)
        }
        ts.forEachChild(node, visit)
    }
    visit(source)
    return { taskName, computeSummary }
}

// the keys of the object literals a function declared in the module returns (one list per return)
function returnedKeys(file: string, fn: string): string[][] {
    const source = readTaskSource(file)
    let declaration: ts.FunctionDeclaration | undefined
    ts.forEachChild(source, (node) => {
        if (ts.isFunctionDeclaration(node) && node.name?.text === fn) declaration = node
    })
    assert.ok(declaration?.body, `${file}: function ${fn}`)
    const lists: string[][] = []
    const walk = (node: ts.Node) => {
        if (node !== declaration && ts.isFunctionLike(node)) return
        if (ts.isReturnStatement(node)) {
            let expression = node.expression
            while (expression && (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression))) expression = expression.expression
            assert.ok(expression && ts.isObjectLiteralExpression(expression), `${file} ${fn}: every return is an object literal`)
            lists.push(expression.properties.map((property) => {
                assert.ok((ts.isPropertyAssignment(property) || ts.isShorthandPropertyAssignment(property)) && (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)), `${file} ${fn}: a plain key (${property.getText(source)})`)
                return property.name.text
            }))
        }
        ts.forEachChild(node, walk)
    }
    walk(declaration.body)
    return lists
}

function seedEvent(taskName: string, taskVersion: string, summary: Record<string, unknown>): SummaryEvent {
    return {
        version: "1.0",
        sessionCode: "COLS01",
        clientId: "seed",
        summaryId: "seed-summary",
        taskName,
        taskVersion,
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 0, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "column-test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-11-14T10:00:00.000Z"
    }
}

const KIND_OF: Record<string, SummaryColumnKind> = { number: "number", string: "text", boolean: "boolean" }

function describeSet(taskName: string, set: TaskSummaryColumnSet, keys: string[], kinds: Record<string, SummaryColumnKind>): string {
    return `${taskName} ${set.versions.join("/")}: the summary now has these columns; put them into src/lib/codebook/summaryColumns.ts (and check the codebook descriptions):\n`
        + keys.map((key) => `                [${JSON.stringify(key)}, ${JSON.stringify(kinds[key] ?? set.columns.find(([k]) => k === key)?.[1] ?? "number")}]`).join(",\n")
}

// the summary columns of a CSV header: between material_language and the quality columns
function csvSummaryColumns(header: string[]): string[] {
    return header.slice(header.indexOf("material_language") + 1, header.indexOf("quality_suspectRate"))
}

test("summary columns: every task has a list, and its sets cover exactly the task's versions", () => {
    assert.deepEqual(Object.keys(TASK_SUMMARY_COLUMNS).sort(), Object.keys(taskDefinitions).sort())
    for (const [taskName, definition] of Object.entries(definitions)) {
        const sets = TASK_SUMMARY_COLUMNS[taskName]
        const versions = sets.flatMap((set) => [...set.versions]).sort()
        assert.deepEqual(versions, [...(definition.versions ?? [definition.taskVersion])].sort(), taskName)
        const standard = definition.versionFor ? definition.versionFor(definition.defaultConfig) : definition.taskVersion
        assert.ok(sets[0].versions.includes(standard), `${taskName}: the first set is the standard version`)
        for (const set of sets) {
            const keys = set.columns.map(([key]) => key)
            assert.equal(new Set(keys).size, keys.length, `${taskName}: no key twice`)
            for (const key of keys) assert.ok(!/^\d+$/.test(key), `${taskName}.${key}: an integer-like key would change the order of an object`)
        }
    }
})

test("summary columns: every task is pinned by exactly one source, and the list of tasks without a simulated summary is exact", () => {
    for (const taskName of Object.keys(taskDefinitions)) {
        assert.equal(Number(taskName in COMPUTED) + Number(taskName in NO_SIMULATED_SUMMARY), 1, taskName)
    }
    // a runner module that defines its summary function itself is listed; one that imports it is not
    for (const [taskName, entry] of [...Object.entries(COMPUTED), ...Object.entries(NO_SIMULATED_SUMMARY)]) {
        const node = taskNodeOf(entry.file)
        assert.equal(node.taskName, taskName, entry.file)
        assert.match(node.computeSummary, new RegExp(`\\b${entry.fn}\\b`), `${entry.file}: computeSummary uses ${entry.fn}`)
        const source = fs.readFileSync(path.join(TASKS_DIR, entry.file), "utf8")
        const definedHere = new RegExp(`^(export )?function ${entry.fn}\\(`, "m").test(source)
        assert.equal(definedHere, taskName in NO_SIMULATED_SUMMARY, `${taskName}: ${definedHere ? "defines" : "imports"} ${entry.fn}`)
    }
    assert.deepEqual(Object.keys(NO_SIMULATED_SUMMARY).sort(), [
        "attentional_network", "flanker", "mueller_lyer", "serial_reaction_time", "stop_signal", "stroop_short", "task_switching"
    ])
})

test("summary columns: the simulated student's summary has exactly the listed columns, in order and of the listed kind", () => {
    for (const [taskName, entry] of Object.entries(COMPUTED)) {
        const definition = definitions[taskName]
        for (const set of TASK_SUMMARY_COLUMNS[taskName]) {
            const variant = Object.entries(VARIANT_SETTINGS[taskName] ?? {}).find(([version]) => set.versions.includes(version))
            const config = { ...definition.defaultConfig, ...(variant ? variant[1] : {}) }
            const version = definition.versionFor ? definition.versionFor(config) : definition.taskVersion
            assert.ok(set.versions.includes(version), `${taskName}: settings for ${set.versions.join("/")}`)
            const seed = entry.compute(config) as Record<string, unknown>
            const simulated = [1, 2, 3].map((n) => buildSimulatedSummaryEvent(seedEvent(taskName, version, seed), { clientId: `sim-${n}`, summaryId: `sim-${n}-s`, sentAtIso: "2026-11-14T10:00:00.000Z", rng: seededRandom(n) }))
            const expected = set.columns.map(([key]) => key)
            for (const summary of [seed, ...simulated.map((event) => event.summary as Record<string, unknown>)]) {
                const keys = Object.keys(summary).filter((key) => !CSV_EXCLUDED_SUMMARY_KEYS.includes(key))
                const kinds: Record<string, SummaryColumnKind> = {}
                for (const key of keys) if (summary[key] !== null && summary[key] !== undefined) kinds[key] = KIND_OF[typeof summary[key]]
                assert.deepEqual(keys, expected, describeSet(taskName, set, keys, kinds))
                for (const [key, kind] of set.columns) {
                    if (kinds[key] !== undefined) assert.equal(kinds[key], kind, `${taskName}.${key}: a ${kind}`)
                }
            }
            // and the file: the summary columns of the CSV are the list
            const session = { sessionCode: "COLS01", taskName, config, isTest: true }
            const csv = buildSessionCsv(session, simulated, [], "comma")
            assert.deepEqual(csvSummaryColumns(csv.split("\r\n")[0].split(",")), expected, `${taskName}: the CSV's summary columns`)
        }
    }
})

test("summary columns: a task whose summary function lives in its runner module returns exactly the listed columns", () => {
    for (const [taskName, entry] of Object.entries(NO_SIMULATED_SUMMARY)) {
        const sets = TASK_SUMMARY_COLUMNS[taskName]
        assert.equal(sets.length, 1, taskName)
        const expected = sets[0].columns.map(([key]) => key)
        const lists = returnedKeys(entry.file, entry.fn)
        assert.ok(lists.length > 0, taskName)
        for (const keys of lists) assert.deepEqual(keys, expected, describeSet(taskName, sets[0], keys, {}))
    }
})

test("summary columns: no summary key is named like a fixed column of the CSV (it would be dropped)", () => {
    const fixed = new Set(["task", "task_version", "app_version", "participant", "submittedAtIso", "simulated", "device_class", "after_reveal", "in_class_result", "ui_locale", "material_language", ...CSV_EXCLUDED_SUMMARY_KEYS])
    for (const [taskName, sets] of Object.entries(TASK_SUMMARY_COLUMNS)) {
        for (const set of sets) {
            for (const [key] of set.columns) {
                assert.ok(!fixed.has(key) && !/^(quality|setting|assigned)_/.test(key), `${taskName}.${key}`)
            }
        }
    }
    assert.deepEqual(summaryColumnSetFor("digit_span", "1.0")?.columns.map(([key]) => key), ["forwardSpan", "backwardSpan", "combinedSpan", "accForward", "accBackward", "timeoutWarning", "suspectWarning"])
    assert.equal(summaryColumnSetFor("stroop_short", "9.9"), undefined)
})
