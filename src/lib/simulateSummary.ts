import type { SummaryEvent } from "./apiContract"
import type { DeviceClass } from "./deviceClass"
import { reconcileSimulatedDelayDiscountingSummary } from "./tasks/delayDiscountingLogic"
import { reconcileSimulatedContingencySummary } from "./tasks/contingencyLearningLogic"
import { reconcileSimulatedSerialPositionSummary } from "./tasks/serialPositionLogic"
import { reconcileSimulatedSemanticPrimingSummary } from "./tasks/semanticPrimingLogic"
import { reconcileSimulatedDigitSpanSummary } from "./tasks/digitSpanLogic"
import { reconcileSimulatedRedundantTargetSummary } from "./tasks/redundantTargetLogic"
import { reconcileSimulatedFramingSummary } from "./tasks/framingLogic"
import { reconcileSimulatedAnchoringSummary } from "./tasks/anchoringLogic"
import { reconcileSimulatedRepresentativenessSummary } from "./tasks/representativenessLogic"
import { reconcileSimulatedAffectivePrimingSummary } from "./tasks/affectivePrimingLogic"
import { reconcileSimulatedFontSizeJolSummary } from "./tasks/fontSizeJolLogic"
import { reconcileSimulatedColorReportSummary } from "./tasks/colorReportLogic"
import { reconcileSimulatedIatSummary } from "./tasks/iatLogic"
import { reconcileSimulatedTruthEffectSummary } from "./tasks/truthEffectLogic"
import { reconcileSimulatedGaborSummary } from "./tasks/gaborLogic"
import { reconcileSimulatedAffectMisattributionSummary } from "./tasks/affectMisattributionLogic"
import { reconcileSimulatedDrmSummary } from "./tasks/drmLogic"
import { reconcileSimulatedSperlingSummary } from "./tasks/sperlingLogic"
import { reconcileSimulatedTransitiveInferenceSummary } from "./tasks/transitiveInferenceLogic"
// >>> b3:21
import { reconcileSimulatedFalseConsensusSummary } from "./tasks/falseConsensusLogic"
// <<< b3:21
// >>> b3:22a
import { reconcileSimulatedAllaisSummary } from "./tasks/allaisChoicesLogic"
// <<< b3:22a
// >>> b3:22b
import { reconcileSimulatedRepeatedPairChoicesSummary } from "./tasks/repeatedPairChoicesLogic"
// <<< b3:22b
// >>> b3:23
import { reconcileSimulatedMereExposureSummary } from "./tasks/mereExposureLogic"
// <<< b3:23
// >>> b3:24
import { reconcileSimulatedEaseOfRetrievalSummary } from "./tasks/easeOfRetrievalLogic"
// <<< b3:24
// >>> b3:25
import { reconcileSimulatedVisualMaskingSummary } from "./tasks/visualMaskingLogic"
// <<< b3:25
// >>> b3:26
import { reconcileSimulatedLineBisectionSummary } from "./tasks/lineBisectionLogic"
// <<< b3:26
// >>> b3:27
import { reconcileSimulatedWeatherPredictionSummary } from "./tasks/weatherPredictionLogic"
// <<< b3:27
// >>> b3:28
import { reconcileSimulatedEvaluativeConditioningSummary } from "./tasks/evaluativeConditioningLogic"
// <<< b3:28
// >>> b3:29
import { reconcileSimulatedSchemaSceneSummary } from "./tasks/schemaSceneLogic"
// <<< b3:29
// >>> b3:30
import { reconcileSimulatedEndowmentSummary } from "./tasks/endowmentHypotheticalLogic"
// <<< b3:30
// >>> b4:31
import { reconcileSimulatedCancellationSummary } from "./tasks/cancellationTaskLogic"
// <<< b4:31
// >>> b4:32
import { reconcileSimulatedEmotionalStroopSummary } from "./tasks/emotionalStroopLogic"
// <<< b4:32
// >>> b4:33
import { reconcileSimulatedEmotionalAttentionalBlinkSummary } from "./tasks/emotionalAttentionalBlinkLogic"
// <<< b4:33
// >>> b4:34
import { reconcileSimulatedValenceContingencySummary } from "./tasks/valenceContingencyLogic"
// <<< b4:34
// >>> b4:35
import { reconcileSimulatedClassicalExpectancySummary } from "./tasks/classicalExpectancyLogic"
// <<< b4:35
// >>> b4:36
import { reconcileSimulatedOperantSummary } from "./tasks/operantFixedSchedulesLogic"
// <<< b4:36
// >>> b4:37
import { reconcileSimulatedApproachAvoidanceZoomSummary } from "./tasks/approachAvoidanceZoomLogic"
// <<< b4:37
// >>> b4:38
import { reconcileSimulatedEmotionalWordMemorySummary } from "./tasks/emotionalWordMemoryLogic"
// <<< b4:38
// >>> b4:39
import { reconcileSimulatedEmotionalDotProbeSummary } from "./tasks/emotionalDotProbeLogic"
// <<< b4:39
// >>> b4:40
import { reconcileSimulatedEmotionalFaceSearchSummary } from "./tasks/emotionalFaceSearchLogic"
// <<< b4:40
// >>> b4:41
import { reconcileSimulatedFourDeckLearningSummary } from "./tasks/fourDeckLearningLogic"
// <<< b4:41
// >>> b4:42
import { reconcileSimulatedDiscriminationGeneralizationSummary } from "./tasks/discriminationGeneralizationLogic"
// <<< b4:42
// >>> b5:43
import { reconcileSimulatedPairedAssociateInterferenceSummary } from "./tasks/pairedAssociateInterferenceLogic"
// <<< b5:43
// >>> b5:44
import { reconcileSimulatedRetrievalInducedForgettingSummary } from "./tasks/retrievalInducedForgettingLogic"
// <<< b5:44
// >>> b5:45
import { reconcileSimulatedWasonSummary } from "./tasks/wasonSelectionLogic"
// <<< b5:45
// >>> b5:46
import { reconcileSimulatedPrpSummary } from "./tasks/psychologicalRefractoryPeriodLogic"
// <<< b5:46
// >>> b5:47
import { reconcileSimulatedHabituationSummary } from "./tasks/habituationSensitisationLogic"
// <<< b5:47
// >>> b6:48
import { reconcileSimulatedRiskyLotteriesSummary } from "./tasks/riskyLotteriesLogic"
// <<< b6:48
// >>> b6:49
import { reconcileSimulatedMouselabSearchSummary } from "./tasks/mouselabSearchLogic"
// <<< b6:49
// >>> b6:50
import { reconcileSimulatedOddballSummary } from "./tasks/oddballLogic"
// <<< b6:50
// >>> b6:51
import { reconcileSimulatedResponsePrimingSummary } from "./tasks/responsePrimingLogic"
// <<< b6:51
// >>> b6:52
import { reconcileSimulatedPriorEntrySummary } from "./tasks/priorEntryLogic"
// <<< b6:52
// >>> b6:53
import { reconcileSimulatedCountingBouncesSummary } from "./tasks/countingBouncesLogic"
// <<< b6:53
// >>> b6:54
import { reconcileSimulatedChangeBlindnessSummary } from "./tasks/changeBlindnessLogic"
// <<< b6:54
// >>> b6:55
import { reconcileSimulatedSnarcSummary } from "./tasks/snarcLogic"
// <<< b6:55
import { reconcileSimulatedVisualForagingSummary } from "./tasks/visualForagingLogic"

// Rehearsal-mode class simulation: synthetic students are cloned from a REAL
// seed run (the instructor's own dry run) with multiplicative jitter on every
// numeric summary field. Task-agnostic by construction — no per-task synthetic
// generators to maintain — at the price of not preserving relations between
// derived fields (a jittered stroopEffect is not exactly the jittered median
// difference). Fine for rehearsal: the session is watermarked TEST DATA and
// can never be published.
//
// The one exception is a task whose effect is much smaller than the jitter
// of the values it is the difference of: there the headline and the paired
// panel would contradict each other, so the task restores the relation after
// the jitter (SIMULATION_RECONCILERS).
//
// v0.21.0: a reconciler also hears the simulated student's device class
// (context). None reads it yet; a task whose reconciler already models the
// input (keys or touch: oddball, the PRP task, the operant schedules, the
// SNARC task) can draw touch for a phone and keys for a laptop instead of
// drawing the input at random, without a new effect.
export interface SimulationContext {
    deviceClass: DeviceClass
}

type SimulationReconciler = (variant: Record<string, unknown>, seed: Record<string, unknown>, rng: () => number, context?: SimulationContext) => Record<string, unknown>

const SIMULATION_RECONCILERS: Record<string, SimulationReconciler> = {
    redundant_target: reconcileSimulatedRedundantTargetSummary,
    // the outcome is a step of a scale: it must stay whole and in range
    delay_discounting: reconcileSimulatedDelayDiscountingSummary,
    // differences follow their means, the awareness answers keep their range
    contingency_learning: reconcileSimulatedContingencySummary,
    // the positions are hits again (0, 50, 100), the totals follow them
    serial_position: reconcileSimulatedSerialPositionSummary,
    // the effect follows the two means
    semantic_priming: reconcileSimulatedSemanticPrimingSummary,
    // spans inside the session's limits, counts inside the lengths given
    digit_span: (variant, seed) => reconcileSimulatedDigitSpanSummary(variant, seed),
    // a fresh decision in the assigned wording, more risky in the loss one
    framing: reconcileSimulatedFramingSummary,
    // fresh estimates around the reference values, pulled towards the assigned anchors
    anchoring: reconcileSimulatedAnchoringSummary,
    // fresh answers: some conjunctions chosen, probabilities that follow the assigned share only partly
    representativeness: reconcileSimulatedRepresentativenessSummary,
    // the cells keep their pattern (one common scale, a little noise each);
    // C, I and the difference follow them, the counts stay whole
    affective_priming: reconcileSimulatedAffectivePrimingSummary,
    // complete runs of the assigned form: fresh judgements and hits per
    // print size, the differences and the calibration follow them
    font_size_jol: reconcileSimulatedFontSizeJolSummary,
    // fresh mean errors around the seed's per load; the load effect, the
    // bins and the confirmed shares follow them, the counts stay whole
    color_report: reconcileSimulatedColorReportSummary,
    // the four section means scaled with a personal A/B gap; D, its halves
    // and the start-order values follow by the formula, the counts and
    // reasons are the seed's
    iat_flowers_insects: reconcileSimulatedIatSummary,
    // complete runs of the assigned form: fresh ratings per statement around
    // a personal level (repeated a little higher than new); the cell means,
    // the differences and the item string follow them
    truth_effect: reconcileSimulatedTruthEffectSummary,
    // fresh runs with a logistic curve per student (threshold 3-10 %),
    // binomial answers and a few runs with many timeouts, scored by the
    // task's own summary, so counts, accuracies, logs and the evaluable
    // flag agree
    gabor_contrast: reconcileSimulatedGaborSummary,
    // fresh runs of the assigned side: a personal base rate of pleasant
    // judgements and a personal photo effect, binomial answers and a few
    // slow runs with too few valid judgements, scored by the task's own
    // summary, so the counts, shares, contrast and trial strings agree
    affect_misattribution: reconcileSimulatedAffectMisattributionSummary,
    // fresh complete runs of the assigned themes, order and side: answer
    // probabilities per category (theme words differing by list), a few
    // timeouts and now and then a voided theme word, scored by the task's
    // own summary, so the theme words, rates, per-theme keys and logs agree
    drm_false_recognition: reconcileSimulatedDrmSummary,
    // fresh runs with an own chance of a correct letter per cue time (an
    // advantage of about 12 points on average, reversed for some), a few
    // "?", empty positions, deadlines and technical failures, scored by the
    // task's own summary, so rates, counts, codes and the headline agree
    sperling_partial_report: reconcileSimulatedSperlingSummary,
    // fresh complete runs: a personal learning curve over two to four
    // blocks (most reach the criterion, some do not), test answers by pair
    // kind with a small distance advantage, now and then a run with many
    // timeouts, scored by the task's own summary, so the criterion, the
    // blocks, the test values, the times and the trial strings agree
    transitive_inference: reconcileSimulatedTransitiveInferenceSummary,
    // >>> b3:21
    // a fresh choice and estimate per question in the assigned order and sides
    false_consensus: reconcileSimulatedFalseConsensusSummary,
    // <<< b3:21
    // >>> b3:22a
    // fresh decisions in the assigned order and card order: most pass the
    // question, pair 1 A about half the time, pair 2 mostly D, a few
    // "equally attractive" and skips, scored by the task's own summary, so
    // the choices, the cell and the pattern shares agree
    allais_choices: reconcileSimulatedAllaisSummary,
    // <<< b3:22a
    // >>> b3:22b
    // fresh runs: a comprehension question failed now and then, persons with
    // Tversky's pattern (neighbouring lotteries by the amount, distant ones
    // by the chance) and persons with a smooth trade-off, a few equal and
    // skipped answers, scored by the task's own summary, so the strings, the
    // directions, the triads and the headline agree
    repeated_pair_choices: reconcileSimulatedRepeatedPairChoicesSummary,
    // <<< b3:22b
    // >>> b3:23
    // fresh runs of the assigned rotation: a personal level of liking, the
    // shapes' small baseline differences and a personal gain after 2 and 8
    // presentations (a small positive mean, reversed for some), now and then
    // a disturbed viewing phase or a skipped rating, scored by the task's
    // own summary, so the means, the differences and the strings agree
    mere_exposure: reconcileSimulatedMereExposureSummary,
    // <<< b3:23
    // >>> b3:24
    // fresh runs of the assigned version: three situations mostly found in
    // time, eight often not (moved on early or the time ran out), a lower
    // ease of recall with eight and a slightly lower self-rating, a few
    // skipped answers and interruptions; counts, reasons and shares agree
    ease_of_retrieval: reconcileSimulatedEaseOfRetrievalSummary,
    // <<< b3:24
    // >>> b3:25
    // fresh runs with an own chance of a correct choice per condition (about
    // 90 % unmasked, a loss of about 30 points at ISI 0 with partial recovery
    // at 50 and 150 ms, small or reversed for some), a few omissions and
    // technical failures, scored by the task's own summary, so accuracies,
    // counts, codes and the headline agree
    visual_masking: reconcileSimulatedVisualMaskingSummary,
    // <<< b3:25
    // >>> b3:26
    // fresh runs with a personal bias (around -0.5 % of the line length,
    // some to the right), a spread of single markings, a small Ready-side
    // shift and now and then many omissions, scored by the task's own
    // summary, so the person values, lengths, counts and trial strings agree
    line_bisection: reconcileSimulatedLineBisectionSummary,
    // <<< b3:26
    // >>> b3:27
    // fresh complete runs of the assigned symbols and side: a personal share
    // of majority choices in block 1 with a personal change per block (most
    // rising a little, some flat or falling), a personal preference on the
    // 50/50 combinations, a few runs with many omissions, scored by the
    // task's own summary, so the blocks, the weather hits and the trial
    // strings agree
    weather_prediction: reconcileSimulatedWeatherPredictionSummary,
    // <<< b3:27
    // >>> b3:28
    // fresh complete runs of the assigned names and pairs: a starting
    // liking per name, a change by the pairing (pleasant names gain,
    // unpleasant ones lose, varying a lot between persons), word ratings in
    // the intended order, mostly matching attributions and a few timeouts,
    // scored by the task's own summary, so the changes, the contrast, the
    // word means, the attribution counts and the logs agree
    evaluative_conditioning: reconcileSimulatedEvaluativeConditioningSummary,
    // <<< b3:28
    // >>> b3:29
    // fresh complete runs of the assigned form and side: a personal chance
    // of "Seen" per cell (missing office-typical objects more often than
    // missing unusual ones, with a personal schema strength), a few timeouts
    // and now and then a voided item, scored by the task's own summary, so
    // the cells, rates, difference and log agree
    schema_scene_memory: reconcileSimulatedSchemaSceneSummary,
    // <<< b3:29
    // >>> b3:30
    // the role the session assigned, a price or an answer type, the awareness answer
    endowment_hypothetical: reconcileSimulatedEndowmentSummary,
    // <<< b3:30
    // >>> b4:31
    // fresh runs with a search strategy of their own (row by row, column by
    // column or scattered), mostly no omissions (a ceiling), now and then a
    // false mark, a revisit or a field that runs into the 60 s, scored by the
    // task's own summary, so the person values, layouts and logs agree
    cancellation_task: reconcileSimulatedCancellationSummary,
    // <<< b4:31
    // >>> b4:32
    // fresh complete runs in the assigned block order and the seed's material
    // language: a personal speed, a personal contrast around +10 ms, a speed-up
    // over the four blocks, 2-6 % errors and now and then a block with many
    // errors, scored by the task's own summary, so the headline, the set
    // medians, the counts and the trial codes agree
    emotional_stroop: reconcileSimulatedEmotionalStroopSummary,
    // <<< b4:32
    // >>> b4:33
    // fresh runs in the seed's word language: a personal chance of a
    // correct first word around 86 %, a blink of about 20 points at Lag 3,
    // a small and uncertain advantage of the negative words, a few "Don't
    // know" answers, timeouts and technical failures (some persons miss the
    // 8-trial rule), scored by the task's own summary, so the cells,
    // counts, codes and the headline agree
    emotional_attentional_blink: reconcileSimulatedEmotionalAttentionalBlinkSummary,
    // <<< b4:33
    // >>> b4:34
    // fresh complete runs of the assigned split and key side: a personal
    // answer time, a personal extra time in rare pairings (most a few tens
    // of ms, some none or negative), a few errors, now and then many
    // timeouts; the questions coded against the assigned split. Scored by
    // the task's own summary, so the medians, the contrasts, the trial
    // strings and the questions agree
    valence_contingency: reconcileSimulatedValenceContingencySummary,
    // <<< b4:34
    // >>> b4:35
    // fresh complete runs of the assigned CS+ shape: estimates that follow
    // the prepared outcomes at a personal rate (CS+ rising, CS- falling, both
    // falling once the star stays away), now and then a person who keeps one
    // value and a few timeouts, scored by the task's own summary, so the
    // sections, the late values, the decreases and the trial strings agree
    classical_expectancy: reconcileSimulatedClassicalExpectancySummary,
    // <<< b4:35
    // >>> b4:36
    // fresh complete runs of the assigned rule order and circle rule: press
    // sequences of a plausible person (keyboard faster than taps, usually
    // more presses under the fixed ratio, pauses after points, now and then
    // a rising rate before the next interval point or a person who mostly
    // watches), played through the task's own engine and scored by its own
    // summary, so the rates, the points, the segments and the stored press
    // times agree; about one in 25 has a round voided by another window
    operant_fixed_schedules: reconcileSimulatedOperantSummary,
    // <<< b4:36
    // >>> b4:37
    // fresh simulated runs of the assigned rule order and side of "bring
    // closer": a personal speed, a personal contrast varying a lot between
    // persons, a few errors, timeouts, fast answers and interruptions (about
    // one in twelve too careless for a contrast), scored by the task's own
    // summary, so the cell medians, C, I, the contrast, the counts, the
    // reasons and the trial strings agree
    approach_avoidance_zoom: reconcileSimulatedApproachAvoidanceZoomSummary,
    // <<< b4:37
    // >>> b4:38
    // fresh simulated runs scored with the task's own summary (counts,
    // shares and differences stay consistent; the offset follows the
    // session's blocks, the material language the seed run)
    emotional_word_memory: reconcileSimulatedEmotionalWordMemorySummary,
    // <<< b4:38
    // >>> b4:39
    // fresh complete runs of the seed's language: a stable personal base RT,
    // a tiny true difference, trial noise with a slow tail, a few errors,
    // premature answers, timeouts and technical trials, scored by the task's
    // own summary, so D1 and D2 scatter beside stable base RTs and the
    // cells, counts and codes agree
    emotional_dot_probe: reconcileSimulatedEmotionalDotProbeSummary,
    // <<< b4:39
    // >>> b4:40
    // fresh runs of the assigned block order and key: a personal speed, an
    // increase from 4 to 8 faces (larger without the target), a personal
    // shift for the angry-looking target of either sign (no built-in
    // direction), a few misses, false alarms, timeouts and technical
    // failures, scored by the task's own summary, so medians, differences,
    // cells and codes agree
    emotional_face_search: reconcileSimulatedEmotionalFaceSearchSummary,
    // <<< b4:40
    // >>> b4:41
    // fresh complete runs of the assigned deck order: a personal share of
    // favourable choices in block 1 with a personal change per block (most
    // rising, some flat or falling), a frequent preference for B among the
    // unfavourable decks, a tendency to stay with a deck; replayed through
    // the real schedules and scored by the task's own summary, so the
    // strings, counts, points and the headline agree
    four_deck_learning: reconcileSimulatedFourDeckLearningSummary,
    // <<< b4:41
    // >>> b4:42
    // fresh complete runs of the assigned circle with the star: the
    // criterion, the curve and the trial strings follow the same records
    discrimination_generalization: reconcileSimulatedDiscriminationGeneralizationSummary,
    // <<< b4:42
    // >>> b5:43
    // fresh simulated runs scored with the task's own summary (codes,
    // counts, shares and differences stay consistent; the rotation follows
    // the session's blocks, the material language the seed run)
    paired_associate_interference: reconcileSimulatedPairedAssociateInterferenceSummary,
    // <<< b5:43
    // >>> b5:44
    // fresh complete runs of the assigned list version: the codes, the
    // shares, the differences and the strings follow the same records
    retrieval_induced_forgetting: reconcileSimulatedRetrievalInducedForgettingSummary,
    // <<< b5:44
    // >>> b5:45
    // fresh runs in the seed's material language at the specification's
    // simulation rates (familiarity, patterns by familiarity, skips, hidden
    // pages), scored by the task's own summary, so patterns, cards, statuses,
    // the difference and the counts agree
    wason_selection: reconcileSimulatedWasonSummary,
    // <<< b5:45
    // >>> b5:46
    // fresh complete runs answered by a central-bottleneck model (RT2 falls
    // with a slope near -1 at short SOAs, RT1 stays flat; a few errors,
    // grouped answers at short SOAs, order errors, slow and technical trials;
    // key or touch only), scored by the task's own summary, so the medians,
    // statuses and tokens agree; the seed's interface language, frame time
    // and pixel ratio are kept, a skipped seed stays skipped
    psychological_refractory_period: reconcileSimulatedPrpSummary,
    // <<< b5:46
    // >>> b5:47
    // fresh complete runs of the assigned shape and square order from the
    // task's own plan, scored by its own summary, so the cells, the strings
    // and the values always agree; never seen on the device before
    habituation_sensitisation: reconcileSimulatedHabituationSummary,
    // <<< b5:47
    // >>> b6:48
    // fresh runs at the specification's simulation rates with the assigned
    // side of the sure card and the seed's material language, scored by the
    // task's own summary, so the choices, the counts, the shares, the
    // headline and the paired panel agree
    risky_lotteries: reconcileSimulatedRiskyLotteriesSummary,
    // <<< b6:48
    // >>> b6:49
    // a fresh search at the specification's assumptions with the assigned
    // layout and order (the variant's, the seed's only as a fallback) in the
    // seed's material language, scored by the task's own summary, so the
    // tokens, the shares, the indices and the reasons always agree
    mouselab_search: reconcileSimulatedMouselabSearchSummary,
    // <<< b6:49
    // >>> b6:50
    // fresh complete runs of the assigned rare shape of part 1 from the
    // task's own plan, answered by the planning model (keys or touch, never a
    // mouse or pen: a reconciler does not see the device class) and scored
    // by the task's own summary, so the tokens, the medians and the values
    // always agree
    oddball: reconcileSimulatedOddballSummary,
    // <<< b6:50
    // >>> b6:51
    // fresh complete runs of the task's own plan, answered by the planning
    // model (own planning values, no literature values) and scored by the
    // task's own summary, so the tokens, the medians and the effects agree
    response_priming: reconcileSimulatedResponsePrimingSummary,
    // <<< b6:51
    // >>> b6:52
    // fresh complete runs of the assigned order of the parts from the task's
    // own plan, answered by the planning model (own planning values, no
    // literature values) and scored by the task's own summary, so the
    // tokens, the curves and the values always agree
    prior_entry: reconcileSimulatedPriorEntrySummary,
    // <<< b6:52
    // >>> b6:53
    // a fresh run of the assigned colour in the seed's interface language
    // (the specification's simulation rates, without calling the generator),
    // scored by the task's own summary, so the answers, the reasons, the
    // comparison and the lines always agree
    counting_bounces: reconcileSimulatedCountingBouncesSummary,
    // <<< b6:53
    // >>> b6:54
    // fresh complete runs of the assigned scene set from the task's own plan,
    // answered by the planning model (own planning values, no literature
    // values) and scored by the task's own summary, so the tokens, the
    // medians and the differences always agree
    change_blindness: reconcileSimulatedChangeBlindnessSummary,
    // <<< b6:54
    // >>> b6:55
    // fresh complete runs of the assigned first assignment from the task's
    // own plan, answered by the planning model (every simulated person with
    // the keyboard model: a reconciler does not see the device class) and
    // scored by the task's own summary, so the cells, the strings and the
    // values always agree
    snarc: reconcileSimulatedSnarcSummary,
    // <<< b6:55
    // fresh complete runs with the seed run's setting, a part order and a
    // target set of their own, collected by a drawn profile and scored by the
    // task's own summary, so the strings, the runs and the means always agree
    visual_foraging: reconcileSimulatedVisualForagingSummary,
}

const JITTER_SPREAD = 0.25

function jitterNumber(value: number, rng: () => number): number {
    if (!Number.isFinite(value)) return value
    if (value === 0) return 0
    const factor = 1 + (rng() * 2 - 1) * JITTER_SPREAD
    const jittered = value * factor
    // integers stay integers (trial counts, spans); everything else keeps
    // sub-millisecond noise out of the plots
    return Number.isInteger(value) ? Math.round(jittered) : Number(jittered.toFixed(2))
}

// Jitter must not leave a field's possible range: accOverall 90 × 1.25
// would read 112.5 % on the rehearsal dashboard. The task summaries follow
// field-name conventions (checked against the presenter's percent fields in
// tests/simulateSummary.test.ts): accuracy levels (acc…, …Acc…, …Accuracy),
// error rates (err + capital letter, e.g. errCongruent), …Rate and …Pct are
// 0-100 percentages; PVT's lapseRate is the one 0-1 proportion. Letter
// Search's awarenessCorrect (100 or 0 per student, a share of the class on
// the dashboard) is a percentage outside the conventions. Differences of
// percentages (slopeAcc, blinkMagnitude, …Effect, …Cost) can be negative and
// have no such range, so they are left alone.
const PROPORTION_FIELDS = new Set(["lapseRate"])
const PERCENT_FIELDS = new Set(["awarenessCorrect"])
const DIFFERENCE_FIELD_PATTERN = /^slope|Slope|Effect|Cost|Benefit|Magnitude|Delta/
const PERCENT_FIELD_PATTERN = /^acc|Acc|^err[A-Z]|Rate$|Pct$/

export function getSummaryFieldBounds(key: string): { min: number; max: number } | null {
    if (PROPORTION_FIELDS.has(key)) return { min: 0, max: 1 }
    if (PERCENT_FIELDS.has(key)) return { min: 0, max: 100 }
    if (DIFFERENCE_FIELD_PATTERN.test(key)) return null
    return PERCENT_FIELD_PATTERN.test(key) ? { min: 0, max: 100 } : null
}

// Applied after the jitter. A seed outside the range (a negative value in a
// field the conventions call a percentage) is a difference after all and
// stays unbounded. Multiplicative jitter keeps the sign, so counts and other
// non-negative values stay non-negative; the max(0) only makes that explicit.
function boundJittered(key: string, seedValue: number, jittered: number): number {
    if (!Number.isFinite(jittered)) return jittered
    const bounds = getSummaryFieldBounds(key)
    if (bounds && seedValue >= bounds.min && seedValue <= bounds.max) {
        return Math.min(bounds.max, Math.max(bounds.min, jittered))
    }
    return seedValue >= 0 ? Math.max(0, jittered) : jittered
}

function decimalsOf(text: string): number {
    const dot = text.indexOf(".")
    // capped: toFixed throws beyond 100 digits, and a crafted summary string
    // (up to 400 chars pass ingest validation) must not crash the simulator
    return dot === -1 ? 0 : Math.min(6, text.length - dot - 1)
}

// Jitters numeric fields (including numeric strings like "4.2", which keep
// their string type and decimal places — the aggregate pipeline parses them)
// within each field's range (see getSummaryFieldBounds); booleans, nulls, and
// non-numeric strings are copied unchanged.
export function jitterSummary(seed: Record<string, unknown>, rng: () => number = Math.random): Record<string, unknown> {
    const variant: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(seed)) {
        if (typeof value === "number") {
            variant[key] = boundJittered(key, value, jitterNumber(value, rng))
        } else if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) {
            const seedValue = Number(value)
            variant[key] = boundJittered(key, seedValue, jitterNumber(seedValue, rng)).toFixed(decimalsOf(value))
        } else {
            variant[key] = value
        }
    }
    return variant
}

// A simulated student's summary follows the versions the session assigned
// them (v0.14.0): every factor the seed's summary records as a field is set
// to the assigned level, as a number where the summary holds a number (the
// material version 1 or 2, the form of a recall list)
export function applyAssignmentToSummary(summary: Record<string, unknown>, assignment: Record<string, string>): void {
    for (const [key, level] of Object.entries(assignment)) {
        if (!(key in summary)) continue
        summary[key] = typeof summary[key] === "number" ? Number(level) : level
    }
}

// The device classes of a simulated class (v0.21.0): about as a lecture
// hall brings them, 70 % phones, 25 % laptops, 5 % tablets (the tablets
// count in the combined view only). The students of a stream (a session's
// class, or one version of a between-subjects task) take their classes from
// a fixed cycle of 20 (14 phones, 5 laptops, 1 tablet, spread evenly) at an
// offset drawn from the stream's key, so any 20 students in a row hold
// exactly that mix and 25 hold 6 or 7 laptops. A further click continues
// each stream where the last one ended (simulatedStreamCounts), so two
// clicks of 25 on a task with two versions give each version 25 students
// in a row of its cycle; the same session always gets the same classes.
export const SIMULATED_DEVICE_MIX: ReadonlyArray<{ deviceClass: DeviceClass; share: number }> = [
    { deviceClass: "phone", share: 0.7 },
    { deviceClass: "laptop", share: 0.25 },
    { deviceClass: "tablet", share: 0.05 }
]
const SIMULATED_DEVICE_CYCLE_LENGTH = 20

// the cycle: at every step the class furthest behind its share (ties in the
// order of the mix), which spreads each class evenly over the 20
const SIMULATED_DEVICE_CYCLE: readonly DeviceClass[] = (() => {
    const counts = SIMULATED_DEVICE_MIX.map(() => 0)
    const cycle: DeviceClass[] = []
    for (let step = 1; step <= SIMULATED_DEVICE_CYCLE_LENGTH; step++) {
        let best = 0
        for (let index = 1; index < SIMULATED_DEVICE_MIX.length; index++) {
            const lag = SIMULATED_DEVICE_MIX[index].share * step - counts[index]
            if (lag > SIMULATED_DEVICE_MIX[best].share * step - counts[best] + 1e-9) best = index
        }
        counts[best]++
        cycle.push(SIMULATED_DEVICE_MIX[best].deviceClass)
    }
    return cycle
})()

// FNV-1a, 32 bit: a stable number for a stream's key
function streamOffset(key: string): number {
    let hash = 0x811c9dc5
    for (let index = 0; index < key.length; index++) {
        hash ^= key.charCodeAt(index)
        hash = Math.imul(hash, 0x01000193) >>> 0
    }
    return hash % SIMULATED_DEVICE_CYCLE_LENGTH
}

// the device class of the index-th (0, 1, …) simulated student of a stream;
// streamKey: the session code, with the version for a between-subjects task
export function simulatedDeviceClass(streamKey: string, index: number): DeviceClass {
    const position = Number.isInteger(index) && index >= 0 ? index : 0
    return SIMULATED_DEVICE_CYCLE[(streamOffset(streamKey) + position) % SIMULATED_DEVICE_CYCLE_LENGTH]
}

// the user agent every simulated student reports (meta.userAgent)
export const SIMULATED_USER_AGENT = "cogclass-simulated-student"

// where each stream continues on the next click: the number of simulated
// students a session already holds, by stream key (streamKeyOf: the session
// code, with the version for a between-subjects task, as for
// simulatedDeviceClass); real students and the instructor's own run are
// not counted
export function simulatedStreamCounts<T extends Pick<SummaryEvent, "meta">>(events: Iterable<T>, streamKeyOf: (event: T) => string): Record<string, number> {
    const counts: Record<string, number> = Object.create(null)
    for (const event of events) {
        if (event.meta?.userAgent !== SIMULATED_USER_AGENT) continue
        const key = streamKeyOf(event)
        counts[key] = (counts[key] ?? 0) + 1
    }
    return counts
}

// the screen a simulated student reports with the device class
const SIMULATED_VIEWPORTS: Record<DeviceClass, { width: number; height: number }> = {
    phone: { width: 390, height: 844 },
    laptop: { width: 1280, height: 800 },
    tablet: { width: 820, height: 1180 },
    unknown: { width: 1280, height: 800 }
}

// a device class drawn from the mix, for a student built without one
function drawSimulatedDeviceClass(rng: () => number): DeviceClass {
    let draw = rng()
    for (const entry of SIMULATED_DEVICE_MIX) {
        if (draw < entry.share) return entry.deviceClass
        draw -= entry.share
    }
    return SIMULATED_DEVICE_MIX[0].deviceClass
}

export function buildSimulatedSummaryEvent(
    seed: SummaryEvent,
    // assignment: the versions the session assigned this synthetic student
    // (v0.14.0); applied before the task's reconciler, which may draw the
    // outcome by version (framing: more risky choices in the loss wording)
    // deviceClass: the device class of the synthetic student (v0.15.0);
    // without it one is drawn from the mix (v0.21.0: SIMULATED_DEVICE_MIX)
    overrides?: { clientId?: string; summaryId?: string; sentAtIso?: string; rng?: () => number; assignment?: Record<string, string>; deviceClass?: DeviceClass }
): SummaryEvent {
    const rng = overrides?.rng ?? Math.random
    const deviceClass = overrides?.deviceClass ?? drawSimulatedDeviceClass(rng)
    const viewport = SIMULATED_VIEWPORTS[deviceClass]
    const seedSummary = seed.summary ?? {}
    const jittered = jitterSummary(seedSummary, rng)
    if (overrides?.assignment) applyAssignmentToSummary(jittered, overrides.assignment)
    const reconcile = Object.prototype.hasOwnProperty.call(SIMULATION_RECONCILERS, seed.taskName) ? SIMULATION_RECONCILERS[seed.taskName] : undefined

    return {
        version: seed.version,
        sessionCode: seed.sessionCode,
        clientId: overrides?.clientId ?? crypto.randomUUID(),
        summaryId: overrides?.summaryId ?? crypto.randomUUID(),
        taskName: seed.taskName,
        taskVersion: seed.taskVersion,
        summary: reconcile ? reconcile(jittered, seedSummary, rng, { deviceClass }) : jittered,
        quality: {
            suspectRate: Number((rng() * 0.08).toFixed(3)),
            timeoutRate: Number((rng() * 0.08).toFixed(3)),
            completedTrials: seed.quality?.completedTrials ?? 0,
            focusLostRate: 0,
            isLowPrecision: rng() < 0.3
        },
        meta: {
            userAgent: SIMULATED_USER_AGENT,
            viewportWidth: viewport.width,
            viewportHeight: viewport.height,
            // the device class (v0.15.0): the rehearsal fills the device
            // groups of the dashboard's "by device" view
            deviceClass
        },
        // demographics deliberately absent: bucket counts from fake students
        // would only muddy the rehearsal
        sentAtIso: overrides?.sentAtIso ?? new Date().toISOString()
    }
}
