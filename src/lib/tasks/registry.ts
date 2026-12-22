import React from "react"
import { localizeTaskNode } from "./runtimeLocalization"
import type { TaskRunContext } from "./runContext"

// v0.18.0 (Lane Q2): what a task's panel (TaskNode.ProjectorPanel) receives
export interface ProjectorPanelProps {
    // the presenter's panelData (a JSON object), absent before any run
    data?: Record<string, unknown>
    // the projector's panel view, or the dashboard's disclosure
    variant?: "projector" | "dashboard"
}

export interface TaskNode<ConfigType = any, TrialType = any, SummaryType = any> {
    taskName: string
    taskVersion: string
    displayName: string
    defaultConfig: ConfigType

    // UI Components rendered in the host pages
    Instructions: React.ComponentType<{ config: ConfigType }>
    Runner: React.ComponentType<{
        config: ConfigType
        onComplete: (trials: TrialType[]) => void
        // the versions assigned to this student (TaskAssignmentDesign,
        // v0.14.0): by the server in a session, drawn at random on /try;
        // absent for a task without a design, and on pages from before it,
        // when the runner draws as it always did
        assignment?: Record<string, string>
        // where the runner runs: a session (code and run) or /try
        // (v0.16.1); a task that flags repeated runs needs it
        runContext?: TaskRunContext
    }>
    // shared (v0.16.3): the result page of a session where the student
    // shares the run with the class; absent on /try and on the dashboard,
    // so a view never claims a run is counted where nothing is.
    // v0.29.0: config, the run's settings where the page knows them (the
    // result page, /try); a view whose tiles depend on a setting reads it
    // (Posner cueing's central arrow has no Neutral tile), every other view
    // ignores it, and without it the view shows what it always showed
    SummaryView: React.ComponentType<{ summary: SummaryType; shared?: boolean; config?: ConfigType }>
    // optional static example of one trial frame, shown on the instructions
    // page ("Example" box); mirrors the runner's stimulus visuals in miniature.
    // v0.21.0: config, where the page knows the settings (the create page's
    // setup pane passes the form's effective settings); a preview whose
    // picture depends on a setting draws it, every other preview ignores it,
    // and without it the preview draws the defaults
    Preview?: React.ComponentType<{ config?: ConfigType }>
    // v0.21.0: the preview's box in CSS px, the same for every setting; the
    // setup pane reserves it, so a changed setting never moves the pane
    previewSize?: { width: number; height: number }
    // v0.16.4: a private view the result page shows while the own result
    // is otherwise held until the reveal, for a run where heldViewFor says
    // so (the truth effect: a deliberately ended run sees the facts of the
    // statements it saw at once); without it the held sentence stands
    HeldView?: React.ComponentType<{ summary: SummaryType }>
    heldViewFor?: (summary: SummaryType) => boolean
    // v0.20.0 (Batch 6 Lane G, piece A): whether the task's result hint
    // stands under this run's result, on the result page and on /try:
    // false leaves it out (a skipped run, where the specification says
    // so); without the function, or without a summary, the hint shows as
    // before (the rule: showsResultHint in resultHint.ts)
    resultHintFor?: (summary: SummaryType) => boolean
    // v0.16.4: a panel the projector offers after the reveal next to the
    // class result (the truth effect: "Check the facts", every statement
    // with its correction, no ratings); its button label by message key.
    // v0.18.0 (Lane Q2): the component receives the class data of the
    // task's presenter (PresenterTaskDefinition.panelData; absent before
    // any run and for a task without it) and where it stands; dashboard:
    // the same component also on the dashboard after the reveal, in a
    // disclosure titled with the label (combined view only). A panel must
    // render without data and keep its own clicks inside (the projector
    // closes on a click outside the panel's box)
    // v0.18.13: `title` names the open panel's heading where the button's
    // label is an imperative ("Show the point schedules"); without it the
    // heading repeats the label
    ProjectorPanel?: { label: string; labelKey: string; title?: string; titleKey?: string; Component: React.ComponentType<ProjectorPanelProps>; dashboard?: true }

    // Pure logic
    computeSummary: (trials: TrialType[], meta?: any) => SummaryType
    validateConfig: (config: any) => ConfigType
}

// Global Registry Mapping
import { stroopTask } from "@/lib/tasks/stroop"
import { flankerTask } from "@/lib/tasks/flanker"
import { visualSearchTask } from "@/lib/tasks/visual_search"

// New Tasks
import { simonTask } from "@/lib/tasks/simon"
import { posnerCueingTask } from "@/lib/tasks/posner_cueing"
import { popoutSearchTask } from "@/lib/tasks/popout_search"
import { locationProbabilityTask } from "@/lib/tasks/location_probability"
import { changeDetectionTask } from "@/lib/tasks/change_detection"
import { signalDetectionTask } from "@/lib/tasks/signal_detection"
import { attentionalBlinkTask } from "@/lib/tasks/attentional_blink"
import { motionDecisionTask } from "@/lib/tasks/motion_decision"
import { nBackTask } from "@/lib/tasks/n_back"
import { muellerLyerTask } from "@/lib/tasks/mueller_lyer"
import { stopSignalTask } from "@/lib/tasks/stop_signal"
import { attentionalNetworkTask } from "@/lib/tasks/attentional_network"
import { digitSpanTask } from "@/lib/tasks/digit_span"
import { serialReactionTimeTask } from "@/lib/tasks/serial_reaction_time"
import { leftRightTask } from "@/lib/tasks/left_right"
import { dondersResponseTypesTask } from "@/lib/tasks/donders_response_types"
import { stimulusQualityTask } from "@/lib/tasks/stimulus_quality"
import { posnerLetterMatchTask } from "@/lib/tasks/posner_letter_match"
import { heartsAndFlowersTask } from "@/lib/tasks/hearts_and_flowers"
import { psychomotorVigilanceTask } from "@/lib/tasks/psychomotor_vigilance"
import { redundantTargetTask } from "@/lib/tasks/redundant_target"
import { delayDiscountingTask } from "@/lib/tasks/delay_discounting"
import { contingencyLearningTask } from "@/lib/tasks/contingency_learning"
import { serialPositionTask } from "@/lib/tasks/serial_position"
import { semanticPrimingTask } from "@/lib/tasks/semantic_priming"
import { framingTask } from "@/lib/tasks/framing"
import { anchoringTask } from "@/lib/tasks/anchoring"
import { representativenessTask } from "@/lib/tasks/representativeness"
import { affectivePrimingTask } from "@/lib/tasks/affective_priming"
import { fontSizeJolTask } from "@/lib/tasks/font_size_jol"
import { colorReportTask } from "@/lib/tasks/color_report"
import { iatFlowersInsectsTask } from "@/lib/tasks/iat_flowers_insects"
import { truthEffectTask } from "@/lib/tasks/truth_effect"
import { gaborContrastTask } from "@/lib/tasks/gabor_contrast"
import { affectMisattributionTask } from "@/lib/tasks/affect_misattribution"
import { drmFalseRecognitionTask } from "@/lib/tasks/drm_false_recognition"
import { sperlingPartialReportTask } from "@/lib/tasks/sperling_partial_report"
import { transitiveInferenceTask } from "@/lib/tasks/transitive_inference"
import { rapidVisualProcessingTask } from "@/lib/tasks/rapid_visual_processing"
import { symbolDigitSubstitutionTask } from "@/lib/tasks/symbol_digit_substitution"
import { trailMakingTask } from "@/lib/tasks/trail_making"
import { cardSortingTask } from "@/lib/tasks/card_sorting"

// Batch 2 Tasks
import { navonTask } from "@/lib/tasks/navon_global_local"
import { spatialWorkingMemoryTask } from "@/lib/tasks/spatial_working_memory"
import { mentalRotationLettersTask } from "@/lib/tasks/mental_rotation_letters"
import { inhibitionOfReturnTask } from "@/lib/tasks/inhibition_of_return"
import { taskSwitchingParadigm } from "@/lib/tasks/task_switching"
import { mentalRotationObjectsTask } from "@/lib/tasks/mental_rotation_objects"
import { negativePrimingTask } from "@/lib/tasks/negative_priming"
// >>> b3:21
import { falseConsensusTask } from "@/lib/tasks/false_consensus"
// <<< b3:21
// >>> b3:22a
import { allaisChoicesTask } from "@/lib/tasks/allais_choices"
// <<< b3:22a
// >>> b3:22b
import { repeatedPairChoicesTask } from "@/lib/tasks/repeated_pair_choices"
// <<< b3:22b
// >>> b3:23
import { mereExposureTask } from "@/lib/tasks/mere_exposure"
// <<< b3:23
// >>> b3:24
import { easeOfRetrievalTask } from "@/lib/tasks/ease_of_retrieval"
// <<< b3:24
// >>> b3:25
import { visualMaskingTask } from "@/lib/tasks/visual_masking"
// <<< b3:25
// >>> b3:26
import { lineBisectionTask } from "@/lib/tasks/line_bisection"
// <<< b3:26
// >>> b3:27
import { weatherPredictionTask } from "@/lib/tasks/weather_prediction"
// <<< b3:27
// >>> b3:28
import { evaluativeConditioningTask } from "@/lib/tasks/evaluative_conditioning"
// <<< b3:28
// >>> b3:29
import { schemaSceneMemoryTask } from "@/lib/tasks/schema_scene_memory"
// <<< b3:29
// >>> b3:30
import { endowmentHypotheticalTask } from "@/lib/tasks/endowment_hypothetical"
// <<< b3:30
// >>> b4:31
import { cancellationTask } from "@/lib/tasks/cancellation_task"
// <<< b4:31
// >>> b4:32
import { emotionalStroopTask } from "@/lib/tasks/emotional_stroop"
// <<< b4:32
// >>> b4:33
import { emotionalAttentionalBlinkTask } from "@/lib/tasks/emotional_attentional_blink"
// <<< b4:33
// >>> b4:34
import { valenceContingencyTask } from "@/lib/tasks/valence_contingency"
// <<< b4:34
// >>> b4:35
import { classicalExpectancyTask } from "@/lib/tasks/classical_expectancy"
// <<< b4:35
// >>> b4:36
import { operantFixedSchedulesTask } from "@/lib/tasks/operant_fixed_schedules"
// <<< b4:36
// >>> b4:37
import { approachAvoidanceZoomTask } from "@/lib/tasks/approach_avoidance_zoom"
// <<< b4:37
// >>> b4:38
import { emotionalWordMemoryTask } from "@/lib/tasks/emotional_word_memory"
// <<< b4:38
// >>> b4:39
import { emotionalDotProbeTask } from "@/lib/tasks/emotional_dot_probe"
// <<< b4:39
// >>> b4:40
import { emotionalFaceSearchTask } from "@/lib/tasks/emotional_face_search"
// <<< b4:40
// >>> b4:41
import { fourDeckLearningTask } from "@/lib/tasks/four_deck_learning"
// <<< b4:41
// >>> b4:42
import { discriminationGeneralizationTask } from "@/lib/tasks/discrimination_generalization"
// <<< b4:42
// >>> b5:43
import { pairedAssociateInterferenceTask } from "@/lib/tasks/paired_associate_interference"
// <<< b5:43
// >>> b5:44
import { retrievalInducedForgettingTask } from "@/lib/tasks/retrieval_induced_forgetting"
// <<< b5:44
// >>> b5:45
import { wasonSelectionTask } from "@/lib/tasks/wason_selection"
// <<< b5:45
// >>> b5:46
import { psychologicalRefractoryPeriodTask } from "@/lib/tasks/psychological_refractory_period"
// <<< b5:46
// >>> b5:47
import { habituationSensitisationTask } from "@/lib/tasks/habituation_sensitisation"
// <<< b5:47
// >>> b6:48
import { riskyLotteriesTask } from "@/lib/tasks/risky_lotteries"
// <<< b6:48
// >>> b6:49
import { mouselabSearchTask } from "@/lib/tasks/mouselab_search"
// <<< b6:49
// >>> b6:50
import { oddballTask } from "@/lib/tasks/oddball"
// <<< b6:50
// >>> b6:51
import { responsePrimingTask } from "@/lib/tasks/response_priming"
// <<< b6:51
// >>> b6:52
import { priorEntryTask } from "@/lib/tasks/prior_entry"
// <<< b6:52
// >>> b6:53
import { countingBouncesTask } from "@/lib/tasks/counting_bounces"
// <<< b6:53
// >>> b6:54
import { changeBlindnessTask } from "@/lib/tasks/change_blindness"
// <<< b6:54
// >>> b6:55
import { snarcTask } from "@/lib/tasks/snarc"
// <<< b6:55
import { visualForagingTask } from "@/lib/tasks/visual_foraging"

export const taskRegistry: Record<string, TaskNode> = {
    [stroopTask.taskName]: localizeTaskNode(stroopTask),
    [flankerTask.taskName]: localizeTaskNode(flankerTask),
    [visualSearchTask.taskName]: localizeTaskNode(visualSearchTask),
    [simonTask.taskName]: localizeTaskNode(simonTask),
    [posnerCueingTask.taskName]: localizeTaskNode(posnerCueingTask),
    [popoutSearchTask.taskName]: localizeTaskNode(popoutSearchTask),
    [locationProbabilityTask.taskName]: localizeTaskNode(locationProbabilityTask),
    [changeDetectionTask.taskName]: localizeTaskNode(changeDetectionTask),
    [signalDetectionTask.taskName]: localizeTaskNode(signalDetectionTask),
    [attentionalBlinkTask.taskName]: localizeTaskNode(attentionalBlinkTask),
    [motionDecisionTask.taskName]: localizeTaskNode(motionDecisionTask),
    [nBackTask.taskName]: localizeTaskNode(nBackTask),
    [muellerLyerTask.taskName]: localizeTaskNode(muellerLyerTask),
    [stopSignalTask.taskName]: localizeTaskNode(stopSignalTask),
    [attentionalNetworkTask.taskName]: localizeTaskNode(attentionalNetworkTask),
    [digitSpanTask.taskName]: localizeTaskNode(digitSpanTask),
    [serialReactionTimeTask.taskName]: localizeTaskNode(serialReactionTimeTask),
    [leftRightTask.taskName]: localizeTaskNode(leftRightTask),
    [dondersResponseTypesTask.taskName]: localizeTaskNode(dondersResponseTypesTask),
    [stimulusQualityTask.taskName]: localizeTaskNode(stimulusQualityTask),
    [posnerLetterMatchTask.taskName]: localizeTaskNode(posnerLetterMatchTask),
    [heartsAndFlowersTask.taskName]: localizeTaskNode(heartsAndFlowersTask),
    [psychomotorVigilanceTask.taskName]: localizeTaskNode(psychomotorVigilanceTask),
    [redundantTargetTask.taskName]: localizeTaskNode(redundantTargetTask),
    [delayDiscountingTask.taskName]: localizeTaskNode(delayDiscountingTask),
    [contingencyLearningTask.taskName]: localizeTaskNode(contingencyLearningTask),
    [serialPositionTask.taskName]: localizeTaskNode(serialPositionTask),
    [semanticPrimingTask.taskName]: localizeTaskNode(semanticPrimingTask),
    [framingTask.taskName]: localizeTaskNode(framingTask),
    [anchoringTask.taskName]: localizeTaskNode(anchoringTask),
    [representativenessTask.taskName]: localizeTaskNode(representativenessTask),
    [affectivePrimingTask.taskName]: localizeTaskNode(affectivePrimingTask),
    [fontSizeJolTask.taskName]: localizeTaskNode(fontSizeJolTask),
    [colorReportTask.taskName]: localizeTaskNode(colorReportTask),
    [iatFlowersInsectsTask.taskName]: localizeTaskNode(iatFlowersInsectsTask),
    [truthEffectTask.taskName]: localizeTaskNode(truthEffectTask),
    [gaborContrastTask.taskName]: localizeTaskNode(gaborContrastTask),
    [affectMisattributionTask.taskName]: localizeTaskNode(affectMisattributionTask),
    [drmFalseRecognitionTask.taskName]: localizeTaskNode(drmFalseRecognitionTask),
    [sperlingPartialReportTask.taskName]: localizeTaskNode(sperlingPartialReportTask),
    [transitiveInferenceTask.taskName]: localizeTaskNode(transitiveInferenceTask),
    [rapidVisualProcessingTask.taskName]: localizeTaskNode(rapidVisualProcessingTask),
    [symbolDigitSubstitutionTask.taskName]: localizeTaskNode(symbolDigitSubstitutionTask),
    [trailMakingTask.taskName]: localizeTaskNode(trailMakingTask),
    [cardSortingTask.taskName]: localizeTaskNode(cardSortingTask),
    // Batch 2
    [navonTask.taskName]: localizeTaskNode(navonTask),
    [spatialWorkingMemoryTask.taskName]: localizeTaskNode(spatialWorkingMemoryTask),
    [mentalRotationLettersTask.taskName]: localizeTaskNode(mentalRotationLettersTask),
    [inhibitionOfReturnTask.taskName]: localizeTaskNode(inhibitionOfReturnTask),
    [taskSwitchingParadigm.taskName]: localizeTaskNode(taskSwitchingParadigm),
    [mentalRotationObjectsTask.taskName]: localizeTaskNode(mentalRotationObjectsTask),
    [negativePrimingTask.taskName]: localizeTaskNode(negativePrimingTask),
    // >>> b3:21
    [falseConsensusTask.taskName]: localizeTaskNode(falseConsensusTask),
    // <<< b3:21
    // >>> b3:22a
    [allaisChoicesTask.taskName]: localizeTaskNode(allaisChoicesTask),
    // <<< b3:22a
    // >>> b3:22b
    [repeatedPairChoicesTask.taskName]: localizeTaskNode(repeatedPairChoicesTask),
    // <<< b3:22b
    // >>> b3:23
    [mereExposureTask.taskName]: localizeTaskNode(mereExposureTask),
    // <<< b3:23
    // >>> b3:24
    [easeOfRetrievalTask.taskName]: localizeTaskNode(easeOfRetrievalTask),
    // <<< b3:24
    // >>> b3:25
    [visualMaskingTask.taskName]: localizeTaskNode(visualMaskingTask),
    // <<< b3:25
    // >>> b3:26
    [lineBisectionTask.taskName]: localizeTaskNode(lineBisectionTask),
    // <<< b3:26
    // >>> b3:27
    [weatherPredictionTask.taskName]: localizeTaskNode(weatherPredictionTask),
    // <<< b3:27
    // >>> b3:28
    [evaluativeConditioningTask.taskName]: localizeTaskNode(evaluativeConditioningTask),
    // <<< b3:28
    // >>> b3:29
    [schemaSceneMemoryTask.taskName]: localizeTaskNode(schemaSceneMemoryTask),
    // <<< b3:29
    // >>> b3:30
    [endowmentHypotheticalTask.taskName]: localizeTaskNode(endowmentHypotheticalTask),
    // <<< b3:30
    // >>> b4:31
    [cancellationTask.taskName]: localizeTaskNode(cancellationTask),
    // <<< b4:31
    // >>> b4:32
    [emotionalStroopTask.taskName]: localizeTaskNode(emotionalStroopTask),
    // <<< b4:32
    // >>> b4:33
    [emotionalAttentionalBlinkTask.taskName]: localizeTaskNode(emotionalAttentionalBlinkTask),
    // <<< b4:33
    // >>> b4:34
    [valenceContingencyTask.taskName]: localizeTaskNode(valenceContingencyTask),
    // <<< b4:34
    // >>> b4:35
    [classicalExpectancyTask.taskName]: localizeTaskNode(classicalExpectancyTask),
    // <<< b4:35
    // >>> b4:36
    [operantFixedSchedulesTask.taskName]: localizeTaskNode(operantFixedSchedulesTask),
    // <<< b4:36
    // >>> b4:37
    [approachAvoidanceZoomTask.taskName]: localizeTaskNode(approachAvoidanceZoomTask),
    // <<< b4:37
    // >>> b4:38
    [emotionalWordMemoryTask.taskName]: localizeTaskNode(emotionalWordMemoryTask),
    // <<< b4:38
    // >>> b4:39
    [emotionalDotProbeTask.taskName]: localizeTaskNode(emotionalDotProbeTask),
    // <<< b4:39
    // >>> b4:40
    [emotionalFaceSearchTask.taskName]: localizeTaskNode(emotionalFaceSearchTask),
    // <<< b4:40
    // >>> b4:41
    [fourDeckLearningTask.taskName]: localizeTaskNode(fourDeckLearningTask),
    // <<< b4:41
    // >>> b4:42
    [discriminationGeneralizationTask.taskName]: localizeTaskNode(discriminationGeneralizationTask),
    // <<< b4:42
    // >>> b5:43
    [pairedAssociateInterferenceTask.taskName]: localizeTaskNode(pairedAssociateInterferenceTask),
    // <<< b5:43
    // >>> b5:44
    [retrievalInducedForgettingTask.taskName]: localizeTaskNode(retrievalInducedForgettingTask),
    // <<< b5:44
    // >>> b5:45
    [wasonSelectionTask.taskName]: localizeTaskNode(wasonSelectionTask),
    // <<< b5:45
    // >>> b5:46
    [psychologicalRefractoryPeriodTask.taskName]: localizeTaskNode(psychologicalRefractoryPeriodTask),
    // <<< b5:46
    // >>> b5:47
    [habituationSensitisationTask.taskName]: localizeTaskNode(habituationSensitisationTask),
    // <<< b5:47
    // >>> b6:48
    [riskyLotteriesTask.taskName]: localizeTaskNode(riskyLotteriesTask),
    // <<< b6:48
    // >>> b6:49
    [mouselabSearchTask.taskName]: localizeTaskNode(mouselabSearchTask),
    // <<< b6:49
    // >>> b6:50
    [oddballTask.taskName]: localizeTaskNode(oddballTask),
    // <<< b6:50
    // >>> b6:51
    [responsePrimingTask.taskName]: localizeTaskNode(responsePrimingTask),
    // <<< b6:51
    // >>> b6:52
    [priorEntryTask.taskName]: localizeTaskNode(priorEntryTask),
    // <<< b6:52
    // >>> b6:53
    [countingBouncesTask.taskName]: localizeTaskNode(countingBouncesTask),
    // <<< b6:53
    // >>> b6:54
    [changeBlindnessTask.taskName]: localizeTaskNode(changeBlindnessTask),
    // <<< b6:54
    // >>> b6:55
    [snarcTask.taskName]: localizeTaskNode(snarcTask),
    // <<< b6:55
    [visualForagingTask.taskName]: localizeTaskNode(visualForagingTask),
}

export function getTask(taskName: string): TaskNode | undefined {
    // hasOwn: mirrors getTaskDefinition — task names can arrive from URLs
    return Object.prototype.hasOwnProperty.call(taskRegistry, taskName) ? taskRegistry[taskName] : undefined
}
