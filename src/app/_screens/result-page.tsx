"use client"

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"
import { AlertTriangle, CheckCircle2, Download, EyeOff, Send, Share2, Sparkles } from "lucide-react"
import { InTestingBadge } from "@/components/ui/in-testing"

import { useExperimentStore } from "@/lib/store"
import { getTask } from "@/lib/tasks/registry"
import { resultHintText, showsResultHint } from "@/lib/tasks/resultHint"
import { ANALYTICS_EVENTS, track } from "@/lib/analytics"
import { useRouter } from "@/lib/i18nNavigation"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ResultCelebration } from "@/components/ui/result-celebration"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { FeedbackDialog } from "@/components/feedback/FeedbackDialog"
import { ACK_NOTHING_STORED, ACK_SUMMARY_OUTDATED_APP, INSTRUCTOR_TOKEN_HEADER, SummaryEvent, ServerAck } from "@/lib/apiContract"
import { BenchmarkNote } from "@/components/presenter/BenchmarkNote"
import { ClassComparisonCard } from "@/components/presenter/ClassComparisonCard"
import { ClassGroupsCard } from "@/components/presenter/ClassGroupsCard"
import { createDelayFormatter } from "@/lib/delayDisplay"
import { formatStepValue } from "@/lib/histogram"
import { isExperimentalConfig, getTaskDefinition, summaryTaskVersion } from "@/lib/tasks/taskMetadata"
import { useClassResults } from "@/lib/client/classResults"
import { getDeviceClass } from "@/lib/client/deviceClass"
import { readStoredInstructorToken } from "@/lib/client/instructorToken"
import { safeLocalStorage } from "@/lib/client/safeStorage"
import { useSessionStateSync } from "@/lib/client/sessionSync"
import { SUMMARY_RETRY_QUIET_ATTEMPTS, classifySummaryAck, isStoredRunDelivered, onlineRetryDelayMs, summaryRetryDelayMs } from "@/lib/client/summaryDelivery"
import { AppEyebrow, FlowStep, InfoDisclosure, MetaRow } from "@/components/ui/experience"
import { getLocalizedTaskCatalogEntry, getLocalizedHeadline } from "@/lib/tasks/catalog"
import {
    applyFreshJoin,
    applyStudentSessionResolution,
    applySyncedSessionState,
    getCelebrationKey,
    getSummaryQueueKey,
    getSummaryWithdrawKey,
    holdsOwnResult,
    isSummaryOfStoredRun,
    resolveStudentSession
} from "@/lib/client/studentSession"
import { countCompletedTrials } from "@/lib/trialCount"
import { displayTag, isRtlLocale, numberTag } from "@/lib/locale"
import { studentResultCsv } from "@/lib/studentResultCsv"
import { withSummaryLocaleFields } from "@/lib/tasks/material/summaryFields"
import { runMaterialLanguage } from "@/lib/tasks/material/sessionLanguage"
import { SessionMaterialLanguageProvider } from "@/components/tasks/SessionMaterialLanguage"

// the answers of the server, the delivered state and the retry delays live in
// src/lib/client/summaryDelivery.ts: transient failures are retried with
// jitter for as long as this page is open, terminal answers stop at once

// order of the "terms briefly explained" entries; texts live under pages.result.glossary.*
const GLOSSARY_KEYS = ["rt", "congruency", "median", "ci", "negative", "quality"] as const
// tasks without reaction times explain their own terms instead
const TASK_GLOSSARY_KEYS: Record<string, readonly string[]> = {
    delay_discounting: ["equivalenceDelay", "discountRate", "median", "ci"],
    // means instead of medians, no congruency, no interval on the tiles; the
    // effect can be negative
    contingency_learning: ["rt", "negative", "quality"],
    // no reaction times and no interval; primacy and recency can be negative
    serial_position: ["negative"],
    // means instead of medians, no congruency, no interval on the tiles; the
    // effect can be negative
    semantic_priming: ["rt", "negative", "quality"],
    // one decision: the class compares shares in percentage points
    framing: ["points"],
    // four estimates: the class compares medians per question
    anchoring: ["median", "negative"],
    // two shares and two means in percentage points
    representativeness: ["points"],
    // medians of correct answers per condition; the difference can be
    // negative; the task's own exclusion categories (under 200 ms, timeouts,
    // technical) instead of the generic suspect / timeout entry
    affective_priming: ["rt", "median", "negative", "technical"],
    // two differences in percentage points, both can be negative
    font_size_jol: ["points", "negative"],
    // degrees on the colour wheel (not visual angle); the difference can be
    // negative; omissions and technically invalid trials
    color_report: ["wheelDegrees", "negative", "colorOmissions"],
    // the D score (a difference in sorting speed, with correction times);
    // it can be negative
    iat_flowers_insects: ["dScore", "negative"],
    // differences of ratings on the scale 1 to 6; they can be negative
    truth_effect: ["scalePoints", "negative"],
    // shares of correct answers: the nominal image contrast and the chance
    // level; no reaction times
    gabor_contrast: ["nominalContrast", "chanceLevel"],
    // shares in percent and their difference in percentage points, which
    // can be negative
    affect_misattribution: ["points", "negative"],
    // shares "seen" in percent and the difference of the theme words in
    // percentage points, which can be negative
    drm_false_recognition: ["points", "negative"],
    // shares of letters at their original position and their difference in
    // percentage points, which can be negative
    sperling_partial_report: ["points", "negative"],
    // accuracies in percent, the rank-distance difference in percentage
    // points (it can be negative) and medians of the correct answers
    transitive_inference: ["points", "negative", "median"],
    // >>> b3:21
    // the difference of the two choice groups in percentage points; it can
    // be negative
    false_consensus: ["points", "negative"],
    // <<< b3:21
    // >>> b3:22a
    // no reaction times: the answer pattern and the class share behind the
    // class card (shown also while the result is held, so neutral)
    allais_choices: ["allaisPattern", "allaisShare"],
    // <<< b3:22a
    // >>> b3:22b
    // a neutral term only (the cases of 24 on the cards): the glossary is
    // open while the result is held, so pair directions, triads and directed
    // cycles are explained in the personal view after the reveal
    repeated_pair_choices: ["rpcCases"],
    // <<< b3:22b
    // >>> b3:23
    // differences of liking ratings on the scale 1 to 7; they can be negative
    mere_exposure: ["likingScalePoints", "negative"],
    // <<< b3:23
    // >>> b3:24
    // two answers on 1-7 scales, the class card's means per version (no
    // reaction times, no difference on the card)
    ease_of_retrieval: ["easeOfRetrievalScale"],
    // <<< b3:24
    // >>> b3:25
    // shares of correct identifications, their difference in percentage
    // points (it can be negative) and the chance level with four options
    visual_masking: ["points", "negative", "visualMaskingChance"],
    // <<< b3:25
    // >>> b3:26
    // signed deviations in % of the line length; its text says what the
    // minus sign means (left of the true middle)
    line_bisection: ["lineBisectionDeviation"],
    // <<< b3:26
    // >>> b3:27
    // shares in percent and the difference block 4 minus block 1 in
    // percentage points, which can be negative
    weather_prediction: ["points", "negative"],
    // <<< b3:27
    // >>> b3:28
    // ratings from -3 to +3 and their changes in scale points, which can be negative
    evaluative_conditioning: ["evaluativeConditioningScale", "negative"],
    // <<< b3:28
    // >>> b3:29
    // the four shares in percent and the difference of the false
    // recognitions in percentage points, which can be negative
    schema_scene_memory: ["points", "negative"],
    // <<< b3:29
    // >>> b3:30
    // one price judgement per person, no times, no interval: only the
    // median of the stated prices per role (the class card), in the task's
    // own words; the labels spell out WTA and WTP
    endowment_hypothetical: ["endowmentMedian"],
    // <<< b3:30
    // >>> b4:31
    // the specification's terms (hits, omissions, false marks, revisits,
    // the side measure, the first search side, the selection path); the
    // side measure can be negative
    cancellation_task: ["cancellationHit", "cancellationOmission", "cancellationFalseMark", "cancellationRevisit", "cancellationSideMeasure", "cancellationFirstSide", "cancellationSelectionPath", "negative"],
    // <<< b4:31
    // >>> b4:32
    // medians of correct colour answers per block; the difference can be
    // negative; the task's own exclusion categories (under 200 ms, timeouts,
    // technical) without naming the word groups (the glossary is open while
    // the result is held)
    emotional_stroop: ["rt", "median", "negative", "emotionalStroopExclusions"],
    // <<< b4:32
    // >>> b4:33
    // shares in percent and their differences in percentage points, which
    // can be negative (an explicit list: the default would show congruency and quality)
    emotional_attentional_blink: ["points", "negative"],
    // <<< b4:33
    // >>> b4:34
    // reaction times (medians of correct answers) and their difference in
    // ms, which can be negative
    valence_contingency: ["rt", "median", "negative"],
    // <<< b4:34
    // >>> b4:35
    // the difference CS+ - CS- in points and its minus sign; the default list
    // (RT, congruency, quality) does not fit the task
    classical_expectancy: ["points", "negative"],
    // <<< b4:35
    // >>> b4:36
    // only the minus sign of FR − FI: "points" means percentage points on the
    // platform (the task's points are game points), and the default list
    // (RT, congruency, quality) does not fit
    operant_fixed_schedules: ["negative"],
    // <<< b4:36
    // >>> b4:37
    // reaction times and their medians; the class difference I − C can be negative
    approach_avoidance_zoom: ["rt", "median", "negative"],
    // <<< b4:37
    // >>> b4:38
    // shares of words recalled in percent and their differences in
    // percentage points, which can be negative
    emotional_word_memory: ["points", "negative"],
    // <<< b4:38
    // >>> b4:39
    // reaction times, medians and a difference that can be negative; no
    // "congruency" before the reveal (the glossary is open while held)
    emotional_dot_probe: ["rt", "median", "negative"],
    // <<< b4:39
    // >>> b4:40
    // medians of correct answers in ms and their differences, which can be
    // negative; the default list would name congruency and quality
    emotional_face_search: ["rt", "median", "negative"],
    // <<< b4:40
    // >>> b4:41
    // shares in percent and the learning value block 5 minus block 1 in
    // percentage points, which can be negative
    four_deck_learning: ["points", "negative"],
    // <<< b4:41
    // >>> b4:42
    // expectations in percent and the near-minus-far contrast in percentage
    // points, which can be negative (a reversed gradient is kept)
    discrimination_generalization: ["points", "negative"],
    // <<< b4:42
    // >>> b5:43
    // shares in percent and their differences in percentage points, which
    // can be negative
    paired_associate_interference: ["points", "negative"],
    // <<< b5:43
    // >>> b5:44
    // shares in percent and two differences in percentage points, which can
    // be negative; the comparison words (rifBaseline) are explained in the
    // personal view after the reveal, since the glossary is open while held
    retrieval_induced_forgetting: ["points", "negative"],
    // <<< b5:44
    // >>> b5:45
    // <<< b5:45
    // >>> b5:46
    // reaction times, medians and a difference that can be negative; no
    // "congruency" before the reveal (the glossary is open while held)
    psychological_refractory_period: ["rt", "median", "negative"],
    // <<< b5:46
    // >>> b5:47
    // response times, a mean slowing and a decrease that can be negative
    habituation_sensitisation: ["rt", "median", "negative"],
    // <<< b5:47
    // >>> b6:48
    // shares in percent and their difference in points (losses minus
    // gains), which can be negative
    risky_lotteries: ["points", "negative"],
    // <<< b6:48
    // >>> b6:49
    // shares in percent, their difference in points (five minus two rooms,
    // usually negative) and the two task terms of the own result
    mouselab_search: ["points", "negative", "mouselabOpenedShare", "mouselabSearchIndex"],
    // <<< b6:49
    // >>> b6:50
    // the neutral terms only (none of them names how often a shape came:
    // the glossary is open while the result is held)
    oddball: ["rt", "median", "negative", "points"],
    // <<< b6:50
    // >>> b6:51
    // response times, medians and a value that can be negative; no
    // "congruency" (the glossary is open while the result is held)
    response_priming: ["rt", "median", "negative"],
    // <<< b6:51
    // >>> b6:52
    // only "negative" (a value can be negative): no term that names the
    // effect before the reveal (the glossary is open while the result is held)
    prior_entry: ["negative"],
    // <<< b6:52
    // >>> b6:53
    // percentage points and their sign (the difference counted black minus
    // counted white); no reaction-time terms, also while the result is held
    counting_bounces: ["points", "negative"],
    // <<< b6:53
    // >>> b6:54
    // medians, a value that can be negative and the neutral "search time"
    // (no term that names the comparison: the glossary is open while the result is held)
    change_blindness: ["median", "negative", "changeBlindnessSearchTime"],
    // <<< b6:54
    // >>> b6:55
    // the neutral terms only: a term for the slope would name the analysed
    // relation while the result is held (the glossary is open then)
    snarc: ["rt", "median", "negative"],
    // <<< b6:55
    // a mean and a value that can be negative; no term for the runs while the result is held
    visual_foraging: ["negative"],
}
// tasks whose class card shows its values with fixed decimals in the
// language of the page (v0.16.3: the IAT's D, as in the personal sentence;
// the default formats with a decimal point)
const TASK_CLASS_DECIMALS: Record<string, number> = {
    iat_flowers_insects: 2,
    // scale points with two decimals, as on the tiles (v0.16.4)
    truth_effect: 2,
    // points with one decimal, as in the personal sentence (v0.16.6; the
    // summary keeps three)
    affect_misattribution: 1,
    // >>> b3:21
    // <<< b3:21
    // >>> b3:22a
    // <<< b3:22a
    // >>> b3:22b
    // <<< b3:22b
    // >>> b3:23
    // scale points with two decimals, as on the tiles
    mere_exposure: 2,
    // <<< b3:23
    // >>> b3:24
    // <<< b3:24
    // >>> b3:25
    // the class mean of the personal differences in points with one decimal,
    // as in the personal sentence (in the language of the page)
    visual_masking: 1,
    // <<< b3:25
    // >>> b3:26
    // % of the line length with one decimal, as in the personal sentence
    line_bisection: 1,
    // <<< b3:26
    // >>> b3:27
    // points with one decimal, as on the personal tile
    weather_prediction: 1,
    // <<< b3:27
    // >>> b3:28
    // scale points with two decimals (the personal contrast moves in steps of 0.5)
    evaluative_conditioning: 2,
    // <<< b3:28
    // >>> b3:29
    // points with one decimal, as in the personal sentence (v0.17.9)
    schema_scene_memory: 1,
    // <<< b3:29
    // >>> b3:30
    // <<< b3:30
    // >>> b4:31
    // the hit share in % with one decimal (multiples of 2.5)
    cancellation_task: 1,
    // <<< b4:31
    // >>> b4:32
    // whole ms on the class card, as in the personal sentence
    emotional_stroop: 0,
    // <<< b4:32
    // >>> b4:33
    // the class card's mean of the Lag-3 contrasts in points
    emotional_attentional_blink: 1,
    // <<< b4:33
    // >>> b4:34
    // whole milliseconds on the class card
    valence_contingency: 0,
    // <<< b4:34
    // >>> b4:35
    // a difference of two mean estimates in points, one decimal
    classical_expectancy: 1,
    // <<< b4:35
    // >>> b4:36
    // presses per minute with one decimal, as on the personal tiles
    operant_fixed_schedules: 1,
    // <<< b4:36
    // >>> b4:37
    // whole ms with a sign
    approach_avoidance_zoom: 0,
    // <<< b4:37
    // >>> b4:38
    // points with one decimal, as in the personal sentence
    emotional_word_memory: 1,
    // <<< b4:38
    // >>> b4:39
    // whole ms on the class card
    emotional_dot_probe: 0,
    // <<< b4:39
    // >>> b4:40
    // whole ms, as in the personal sentence
    emotional_face_search: 0,
    // <<< b4:40
    // >>> b4:41
    // percentage points with one decimal, as on the personal tile
    four_deck_learning: 1,
    // <<< b4:41
    // >>> b4:42
    // points with one decimal, as on the personal tile
    discrimination_generalization: 1,
    // <<< b4:42
    // >>> b5:43
    // points with one decimal (the class mean of the retroactive interference)
    paired_associate_interference: 1,
    // <<< b5:43
    // >>> b5:44
    retrieval_induced_forgetting: 1,
    // <<< b5:44
    // >>> b5:45
    // the specification's whole percent for the class share of the letter
    // rule; not read yet: the class card formats a headline in steps with
    // formatStepValue (one decimal, "14.3") before it looks at this map
    wason_selection: 0,
    // <<< b5:45
    // >>> b5:46
    // whole ms on the class card
    psychological_refractory_period: 0,
    // <<< b5:46
    // >>> b5:47
    // whole ms on the class card
    habituation_sensitisation: 0,
    // <<< b5:47
    // >>> b6:48
    // whole points, as on the own result's tile
    risky_lotteries: 0,
    // <<< b6:48
    // >>> b6:49
    // whole points, as on the own result's tile
    mouselab_search: 0,
    // <<< b6:49
    // >>> b6:50
    // the difference rare minus frequent in whole ms on the class card
    oddball: 0,
    // <<< b6:50
    // >>> b6:51
    // the priming effect with the pattern together with the large arrow in whole ms
    response_priming: 0,
    // <<< b6:51
    // >>> b6:52
    // the shift towards the marked shape in whole ms on the class card
    prior_entry: 0,
    // <<< b6:52
    // >>> b6:53
    // <<< b6:53
    // >>> b6:54
    // the difference of the median search times in seconds, one decimal
    change_blindness: 1,
    // <<< b6:54
    // >>> b6:55
    // the slope in ms per number step with one decimal on the class card
    snarc: 1,
    // <<< b6:55
    // the difference of the mean runs per field with one decimal on the class card
    visual_foraging: 1,
}
// tasks whose own result is held until the reveal and that say so in their
// own words (the default is resultCard.heldUntilReveal)
const TASK_HELD_KEYS: Record<string, string> = {
    framing: "resultCard.heldDecision",
    anchoring: "resultCard.heldAnswers",
    representativeness: "resultCard.heldAnswers",
    affective_priming: "resultCard.heldFinished",
    font_size_jol: "resultCard.heldAnswers",
    color_report: "resultCard.heldAnswers",
    // the specification's closing line: "Du bist fertig. Warte bitte auf die
    // gemeinsame Auswertung."
    iat_flowers_insects: "resultCard.heldFinished",
    // the specification's two sentences: answers recorded, and the
    // statements contain deliberate errors whose resolution follows
    truth_effect: "resultCard.heldTruthEffect",
    gabor_contrast: "resultCard.heldAnswers",
    // the specification's closing line: "Du bist fertig. Warte bitte auf die
    // gemeinsame Auswertung."
    affect_misattribution: "resultCard.heldFinished",
    // answers saved, the resolution with the lists follows (no word about
    // themes or false memories before it)
    drm_false_recognition: "resultCard.heldDrm",
    sperling_partial_report: "resultCard.heldAnswers",
    // answers saved; the words "inner pair" and "endpoint", the expected
    // counts and the ranking stay hidden until the reveal
    transitive_inference: "resultCard.heldAnswers",
    // >>> b3:21
    // the specification's closing line: "Du bist fertig. Warte bitte auf die
    // gemeinsame Auswertung."
    false_consensus: "resultCard.heldFinished",
    // <<< b3:21
    // >>> b3:22a
    // the specification's closing line: "Du bist fertig. Warte bitte auf die
    // gemeinsame Auswertung."
    allais_choices: "resultCard.heldFinished",
    // <<< b3:22a
    // >>> b3:22b
    // the specification's closing line: "Du bist fertig. Warte bitte auf die
    // gemeinsame Auswertung."
    repeated_pair_choices: "resultCard.heldFinished",
    // <<< b3:22b
    // >>> b3:23
    // the specification's closing line: "Du bist fertig. Warte bitte auf die
    // gemeinsame Auswertung."
    mere_exposure: "resultCard.heldFinished",
    // <<< b3:23
    // >>> b3:24
    // the specification's closing line: "Du bist fertig. Warte bitte auf die
    // gemeinsame Auswertung."
    ease_of_retrieval: "resultCard.heldFinished",
    // <<< b3:24
    // >>> b3:25
    visual_masking: "resultCard.heldAnswers",
    // <<< b3:25
    // >>> b3:26
    line_bisection: "resultCard.heldAnswers",
    // <<< b3:26
    // >>> b3:27
    // answers saved; the probability table, the two measures and the
    // majority rule stay hidden until the reveal
    weather_prediction: "resultCard.heldAnswers",
    // <<< b3:27
    // >>> b3:28
    // answers saved; the name-to-word key and the explanation follow at the reveal
    evaluative_conditioning: "resultCard.heldAnswers",
    // <<< b3:28
    // >>> b3:29
    // answers saved; the pictures, the objects and the solution follow at the reveal
    schema_scene_memory: "resultCard.heldAnswers",
    // <<< b3:29
    // >>> b3:30
    // the specification's line before the reveal: "Du bist fertig. Warte
    // bitte auf die gemeinsame Auswertung." (also after a failed role question)
    endowment_hypothetical: "resultCard.heldFinished",
    // <<< b3:30
    // >>> b4:31
    cancellation_task: "resultCard.heldAnswers",
    // <<< b4:31
    // >>> b4:32
    // answers saved; the word groups and the comparison follow at the reveal
    emotional_stroop: "resultCard.heldAnswers",
    // <<< b4:32
    // >>> b4:33
    emotional_attentional_blink: "resultCard.heldAnswers",
    // <<< b4:33
    // >>> b4:34
    valence_contingency: "resultCard.heldAnswers",
    // <<< b4:34
    // >>> b4:35
    // the student's estimates are saved; the frequencies stay hidden until the reveal
    classical_expectancy: "resultCard.heldAnswers",
    // <<< b4:35
    // >>> b4:36
    // the run is done; the rules and the rates stay hidden until the reveal
    operant_fixed_schedules: "resultCard.heldFinished",
    // <<< b4:36
    // >>> b4:37
    // the specification's closing line before the reveal: "You are done. Please wait for the joint evaluation."
    approach_avoidance_zoom: "resultCard.heldFinished",
    // <<< b4:37
    // >>> b4:38
    // answers saved; the word groups and the shares wait for the reveal
    emotional_word_memory: "resultCard.heldAnswers",
    // <<< b4:38
    // >>> b4:39
    emotional_dot_probe: "resultCard.heldAnswers",
    // <<< b4:39
    // >>> b4:40
    emotional_face_search: "resultCard.heldFinished",
    // <<< b4:40
    // >>> b4:41
    // decisions saved; the types, schedules and the learning value stay
    // hidden until the reveal
    four_deck_learning: "resultCard.heldAnswers",
    // <<< b4:41
    // >>> b4:42
    // answers saved; the names, the contingencies and the curve follow at the reveal
    discrimination_generalization: "resultCard.heldAnswers",
    // <<< b4:42
    // >>> b5:43
    // answers saved; the explanation and the own values wait for the reveal
    paired_associate_interference: "resultCard.heldAnswers",
    // <<< b5:43
    // >>> b5:44
    retrieval_induced_forgetting: "resultCard.heldAnswers",
    // <<< b5:44
    // >>> b5:45
    // the specification's held line: answers saved, the resolution follows
    wason_selection: "resultCard.heldAnswers",
    // <<< b5:45
    // >>> b5:46
    // every run but a skipped one (an ended run too)
    psychological_refractory_period: "resultCard.heldAnswers",
    // <<< b5:46
    // >>> b5:47
    // answers saved; habituation, the timing and the shapes' change follow at the reveal
    habituation_sensitisation: "resultCard.heldAnswers",
    // <<< b5:47
    // >>> b6:48
    // the specification's held line: answers saved, the shared resolution follows
    risky_lotteries: "resultCard.heldAnswers",
    // <<< b6:48
    // >>> b6:49
    // the specification's held line: answers saved, the shared resolution follows
    mouselab_search: "resultCard.heldAnswers",
    // <<< b6:49
    // >>> b6:50
    // answers saved; which shape was rare and the difference follow at the reveal
    oddball: "resultCard.heldAnswers",
    // <<< b6:50
    // >>> b6:51
    // answers saved (an ended run too); what the small arrow did follows at the reveal
    response_priming: "resultCard.heldAnswers",
    // <<< b6:51
    // >>> b6:52
    // answers saved (an ended run too); what the marking did follows at the reveal
    prior_entry: "resultCard.heldAnswers",
    // <<< b6:52
    // >>> b6:53
    // the specification's held line: answers saved, the shared explanation follows
    counting_bounces: "resultCard.heldAnswers",
    // <<< b6:53
    // >>> b6:54
    // answers saved (an ended run and a repeat too); the comparison follows at the reveal
    change_blindness: "resultCard.heldAnswers",
    // <<< b6:54
    // >>> b6:55
    // answers saved; the size of the digits and the slope follow at the reveal
    snarc: "resultCard.heldAnswers",
    // <<< b6:55
    // presses saved; the order of the presses and the comparison follow at the reveal
    visual_foraging: "resultCard.heldAnswers",
}
// the held line of a run the student skipped (summary.skipped): no answers
// were given, so not "Your answers are saved"
const TASK_HELD_SKIPPED_KEYS: Record<string, string> = {
    color_report: "resultCard.heldFinished",
    gabor_contrast: "resultCard.heldFinished",
    sperling_partial_report: "resultCard.heldFinished",
    // >>> b3:21
    // <<< b3:21
    // >>> b3:22a
    // <<< b3:22a
    // >>> b3:22b
    // <<< b3:22b
    // >>> b3:23
    // <<< b3:23
    // >>> b3:24
    // <<< b3:24
    // >>> b3:25
    visual_masking: "resultCard.heldFinished",
    // <<< b3:25
    // >>> b3:26
    line_bisection: "resultCard.heldFinished",
    // <<< b3:26
    // >>> b3:27
    // <<< b3:27
    // >>> b3:28
    evaluative_conditioning: "resultCard.heldFinished",
    // <<< b3:28
    // >>> b3:29
    // <<< b3:29
    // >>> b3:30
    // <<< b3:30
    // >>> b4:31
    cancellation_task: "resultCard.heldFinished",
    // <<< b4:31
    // >>> b4:32
    emotional_stroop: "resultCard.heldFinished",
    // <<< b4:32
    // >>> b4:33
    emotional_attentional_blink: "resultCard.heldFinished",
    // <<< b4:33
    // >>> b4:34
    valence_contingency: "resultCard.heldFinished",
    // <<< b4:34
    // >>> b4:35
    // <<< b4:35
    // >>> b4:36
    // <<< b4:36
    // >>> b4:37
    // <<< b4:37
    // >>> b4:38
    // skipped on the start screen
    emotional_word_memory: "resultCard.heldFinished",
    // <<< b4:38
    // >>> b4:39
    // "Skip task" on the start screen
    emotional_dot_probe: "resultCard.heldFinished",
    // <<< b4:39
    // >>> b4:40
    emotional_face_search: "resultCard.heldFinished",
    // <<< b4:40
    // >>> b4:41
    // <<< b4:41
    // >>> b4:42
    discrimination_generalization: "resultCard.heldFinished",
    // <<< b4:42
    // >>> b5:43
    paired_associate_interference: "resultCard.heldFinished",
    // <<< b5:43
    // >>> b5:44
    retrieval_induced_forgetting: "resultCard.heldFinished",
    // <<< b5:44
    // >>> b5:45
    // every page skipped (summary.skipped): no answers were given
    wason_selection: "resultCard.heldFinished",
    // <<< b5:45
    // >>> b5:46
    // "Skip task" on the start screen
    psychological_refractory_period: "resultCard.heldFinished",
    // <<< b5:46
    // >>> b5:47
    // "Skip task" on the start screen
    habituation_sensitisation: "resultCard.heldFinished",
    // <<< b5:47
    // >>> b6:48
    // no decision saved (summary.skipped: the question not solved, or the
    // task ended before the first decision): "You are done. ..."
    risky_lotteries: "resultCard.heldFinished",
    // <<< b6:48
    // >>> b6:49
    // the task skipped (summary.skipped): "You are done. ..."
    mouselab_search: "resultCard.heldFinished",
    // <<< b6:49
    // >>> b6:50
    // "Skip task" on the start screen
    oddball: "resultCard.heldFinished",
    // <<< b6:50
    // >>> b6:51
    // "Skip task" on the start screen or "Skip today" at the display check
    response_priming: "resultCard.heldFinished",
    // <<< b6:51
    // >>> b6:52
    // "Skip task" on the start screen
    prior_entry: "resultCard.heldFinished",
    // <<< b6:52
    // >>> b6:53
    // ended before a number was typed (summary.skipped)
    counting_bounces: "resultCard.heldFinished",
    // <<< b6:53
    // >>> b6:54
    // "Skip task" on the start screen
    change_blindness: "resultCard.heldFinished",
    // <<< b6:54
    // >>> b6:55
    // "Skip task" on the start screen
    snarc: "resultCard.heldFinished",
    // <<< b6:55
    // "Skip task" on the start screen
    visual_foraging: "resultCard.heldFinished",
}
// v0.16.7: the held line of a run that ended during its study phase
// (summary.studyInterrupted): no answers were given and the run is not
// evaluated; the resolution follows all the same
const TASK_HELD_INTERRUPTED_KEYS: Record<string, string> = {
    drm_false_recognition: "resultCard.heldDrmInterrupted",
    // >>> b3:21
    // <<< b3:21
    // >>> b3:22a
    // <<< b3:22a
    // >>> b3:22b
    // <<< b3:22b
    // >>> b3:23
    // <<< b3:23
    // >>> b3:24
    // <<< b3:24
    // >>> b3:25
    // <<< b3:25
    // >>> b3:26
    // <<< b3:26
    // >>> b3:27
    // an interruption ends the run: not evaluated, the resolution follows
    weather_prediction: "resultCard.heldWeatherPredictionInterrupted",
    // <<< b3:27
    // >>> b3:28
    // the pairings were interrupted: not evaluated, the explanation follows all the same
    evaluative_conditioning: "resultCard.heldEvaluativeConditioningInterrupted",
    // <<< b3:28
    // >>> b3:29
    // a run ended during the picture: no answers, not evaluated; the
    // resolution (both pictures, the solution) follows all the same
    schema_scene_memory: "resultCard.heldDrmInterrupted",
    // <<< b3:29
    // >>> b3:30
    // <<< b3:30
    // >>> b4:31
    // <<< b4:31
    // >>> b4:32
    // <<< b4:32
    // >>> b4:33
    // <<< b4:33
    // >>> b4:34
    // <<< b4:34
    // >>> b4:35
    // the 48 trials were interrupted: not part of the class results
    classical_expectancy: "resultCard.heldClassicalExpectancyInterrupted",
    // <<< b4:35
    // >>> b4:36
    // at least one round technically interrupted: not in the class comparison
    operant_fixed_schedules: "resultCard.heldOperantFixedSchedulesInterrupted",
    // <<< b4:36
    // >>> b4:37
    // <<< b4:37
    // >>> b4:38
    // the list or the digits were interrupted: the specification's sentence
    emotional_word_memory: "resultCard.heldEmotionalWordMemoryInterrupted",
    // <<< b4:38
    // >>> b4:39
    // <<< b4:39
    // >>> b4:40
    // <<< b4:40
    // >>> b4:41
    // <<< b4:41
    // >>> b4:42
    // an interruption ends the run: no curve for the class, the explanation follows
    discrimination_generalization: "resultCard.heldDiscriminationGeneralizationInterrupted",
    // <<< b4:42
    // >>> b5:43
    // a study list was interrupted: the own result only, not in the class comparison
    paired_associate_interference: "resultCard.heldPairedAssociateInterferenceInterrupted",
    // <<< b5:43
    // >>> b5:44
    retrieval_induced_forgetting: "resultCard.heldRetrievalInducedForgettingInterrupted",
    // <<< b5:44
    // >>> b5:45
    // <<< b5:45
    // >>> b5:46
    // <<< b5:46
    // >>> b5:47
    // <<< b5:47
    // >>> b6:48
    // <<< b6:48
    // >>> b6:49
    // <<< b6:49
    // >>> b6:50
    // <<< b6:50
    // >>> b6:51
    // <<< b6:51
    // >>> b6:52
    // <<< b6:52
    // >>> b6:53
    // round 3 interrupted or stalled after the cross appeared: not in the
    // class comparison, the shared explanation follows (a neutral line)
    counting_bounces: "resultCard.heldCountingBouncesInterrupted",
    // <<< b6:53
    // >>> b6:54
    // <<< b6:54
    // >>> b6:55
    // <<< b6:55
}

function ResultPageContent() {
    const t = useTranslations("pages.result")
    const tExperimental = useTranslations("common.experimental")
    const translateTask = useTranslations()
    const locale = useLocale()
    const router = useRouter()
    const searchParams = useSearchParams()
    const urlCode = searchParams ? searchParams.get("code") : null

    const {
        clientId,
        sessionCode,
        consentAgreed,
        shareSummary,
        demographics,
        activeConfig,
        results,
        pseudonym,
        testLane,
        summaryAccepted,
        completionUrl,
        acceptedSummaryId,
        resultSummaryId,
        ensureResultSummaryId,
        renewResultSummaryId,
        resetState,
        setPseudonym,
        setSessionCode,
        setShareSummary,
        setSummaryAccepted,
        startNewRun,
        updateConfigState
    } = useExperimentStore()

    const [isMounted, setIsMounted] = useState(false)
    const [robustnessToggled, setRobustnessToggled] = useState(false)
    const [showRaw, setShowRaw] = useState(false)
    const [pseudonymDraft, setPseudonymDraft] = useState("")
    const [showCelebration, setShowCelebration] = useState(false)
    const [showCloseConfirm, setShowCloseConfirm] = useState(false)
    // Ending the sharing (privacy audit 2026-11): sharing goes off on this
    // device at once, then the server is asked to delete this device's
    // summary. "ending": the request is on its way; "done"/"nothing": the
    // server confirmed (deleted, or it held none); "failed": the server
    // could not be reached, so the summary may still be stored there
    const [showEndSharingConfirm, setShowEndSharingConfirm] = useState(false)
    const [endSharingState, setEndSharingState] = useState<"idle" | "ending" | "done" | "nothing" | "failed">("idle")
    // the sync gave up after repeated 404s: the session was purged or expired
    const [isSessionGone, setIsSessionGone] = useState(false)

    const [sendStatus, setSendStatus] = useState<"IDLE" | "SENDING" | "SENT" | "ERROR">("IDLE")
    const [sendMsg, setSendMsg] = useState("")
    const [hasAutoSent, setHasAutoSent] = useState(false)
    const [, setRetryCount] = useState(0)
    // terminal: the server said no for good ("ask your instructor");
    // transient: retries were exhausted ("check your connection and try again");
    // outdated: this page computed the summary in an earlier version of its
    // task ("reload the page")
    const [failureKind, setFailureKind] = useState<"terminal" | "transient" | "outdated" | null>(null)
    const [lastFailedPayload, setLastFailedPayload] = useState<SummaryEvent | null>(null)
    // Screen-reader announcement of submission-state TRANSITIONS only (SENDING →
    // SENT/ERROR). Deliberately not driven by sendMsg: retry attempts update the
    // visible message but must not spam the live region.
    const [sendAnnouncement, setSendAnnouncement] = useState("")
    // Pending retry of the summary. Once a sync reports that this result
    // belongs to an earlier run (instructor reset) or another session, the
    // send is abandoned: the timer is cancelled and nothing is queued again.
    const retryTimerRef = useRef<number | null>(null)
    const sendAbandonedRef = useRef(false)
    // the payload and attempt the pending retry will send: "online" and the
    // page becoming visible again bring that attempt forward
    const pendingRetryRef = useRef<{ payload: SummaryEvent; attempt: number } | null>(null)
    // every send counts up: a failure of an earlier send (one overtaken by
    // "Try again" or by an early retry) schedules nothing, so only one retry
    // chain runs; leaving the page counts up too and ends the chain
    const sendGenerationRef = useRef(0)
    // the request of the send on its way, so that ending the sharing can
    // stop it; and the mark that sharing was ended on this page, under which
    // an answer that still arrives changes nothing
    const sendAbortRef = useRef<AbortController | null>(null)
    const sharingEndedRef = useRef(false)
    const cancelPendingRetry = useCallback(() => {
        if (retryTimerRef.current !== null) {
            window.clearTimeout(retryTimerRef.current)
            retryTimerRef.current = null
        }
        pendingRetryRef.current = null
    }, [])
    // the payloads this page computed itself, as opposed to a payload queued
    // on this device before a reload (possibly by an earlier version of the
    // app). By object: since v0.17.11 both carry the run's stored summaryId
    const builtPayloadsRef = useRef(new WeakSet<SummaryEvent>())

    useEffect(() => {
        if (sendStatus === "SENDING") {
            setSendAnnouncement(t("submission.statusPreparing"))
        } else if (sendStatus === "SENT") {
            setSendAnnouncement(t("submission.statusDelivered"))
        } else if (sendStatus === "ERROR") {
            setSendAnnouncement(t("submission.statusAttention"))
        }
    }, [sendStatus, t])

    const getSendMessage = useCallback((code?: string) => {
        switch (code) {
            case "summary_aggregated":
                return t("submission.sentAt", { time: new Date().toLocaleTimeString(displayTag(locale)) })
            case "submission_rejected_by_session_state":
                return t("submission.sessionRejected")
            case "internal_server_error":
            case "internal_error":
                return t("submission.serverError")
            case "invalid_json":
                return t("submission.invalidPayload")
            case "payload_too_large":
                return t("submission.payloadTooLarge")
            case "summary_invalid_shape":
                return t("submission.invalidShape")
            case "session_full":
                return t("submission.sessionFull")
            case ACK_SUMMARY_OUTDATED_APP:
                return t("submission.outdatedApp")
            default:
                return t("submission.genericError")
        }
    }, [locale, t])

    const sessionResolution = resolveStudentSession({
        sessionCode,
        consentAgreed,
        resultsLength: results.length,
        incomingCode: urlCode,
        // Keep the just-finished result visible on the live result screen.
        discardCompletedSession: false
    })
    const activeCode = sessionResolution.nextSessionCode
    const isResolvingSession = isMounted && (sessionResolution.shouldDiscardSavedState || sessionResolution.shouldAdoptRequestedCode)

    useEffect(() => {
        setIsMounted(true)
    }, [])

    useEffect(() => {
        if (isMounted) setPseudonymDraft(pseudonym ?? "")
    }, [isMounted, pseudonym])

    useEffect(() => {
        // Best-effort fullscreen exit after finishing a task.
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    }, [])

    useEffect(() => {
        if (!isMounted || (!sessionResolution.shouldDiscardSavedState && !sessionResolution.shouldAdoptRequestedCode)) return

        applyStudentSessionResolution(sessionResolution, {
            resetState,
            setSessionCode
        })
    }, [isMounted, resetState, sessionResolution, setSessionCode])

    useSessionStateSync(isResolvingSession ? "" : activeCode, (serverConfig) => {
        // Also detects an instructor reset (see applySyncedSessionState): the
        // old result, its accepted-summary flag (completion link), its queued
        // retry and the celebration flag are cleared, and the "no results"
        // redirect below takes this phone to the task page, which shows the
        // waiting room. Consent and the stored config stay, so this works
        // while joining is locked.
        const outcome = applySyncedSessionState({
            sessionCode: activeCode,
            localConfig: useExperimentStore.getState().activeConfig,
            serverConfig,
            updateConfigState,
            startNewRun,
            resetState
        })
        if (outcome === "newRun" || outcome === "otherSession") {
            sendAbandonedRef.current = true
            cancelPendingRetry()
        }
        if (outcome === "otherSession") router.replace("/")
    }, { onSessionGone: () => setIsSessionGone(true) })

    // "You vs the class": fetched only after the sync above reports the
    // instructor's reveal (and independently gated server-side)
    const classResults = useClassResults(
        isResolvingSession ? "" : activeCode || "",
        activeConfig?.revealStage === "aggregate"
    )

    // Announce the reveal TRANSITION only: the region is mounted empty from
    // the start (live regions rarely announce content they appear with), and
    // the boolean dependency keeps the 30s refresh from re-announcing.
    const classResultsVisible = Boolean(classResults)
    const [classRevealAnnouncement, setClassRevealAnnouncement] = useState("")
    useEffect(() => {
        setClassRevealAnnouncement(classResultsVisible ? t("classComparison.srAnnounce") : "")
    }, [classResultsVisible, t])

    useEffect(() => {
        if (isMounted && !isResolvingSession) {
            if (!activeCode) {
                router.replace("/")
            } else if (!consentAgreed) {
                router.replace(`/consent?code=${activeCode}`)
            } else if (results.length === 0) {
                router.replace(`/task?code=${activeCode}`)
            }
        }
    }, [activeCode, consentAgreed, isMounted, isResolvingSession, results, router])

    const taskDef = activeConfig ? getTask(activeConfig.taskName) : null

    const stats: any = useMemo(() => {
        if (!taskDef || results.length === 0) return null
        // the settings travel along: digit span scores by its protocol
        return taskDef.computeSummary(results, { robustnessToggled, config: activeConfig?.config })
    }, [activeConfig?.config, results, taskDef, robustnessToggled])
    // scored trials only (trialCount.ts): practice trials are not scored, and
    // Letter Search closes its results with an end record. "Trials", the
    // summary card and quality.completedTrials in the payload use this count
    const completedTrials = useMemo(() => countCompletedTrials(results), [results])

    const queueKey = activeCode ? getSummaryQueueKey(activeCode) : "summary_queue"
    const withdrawKey = activeCode ? getSummaryWithdrawKey(activeCode) : "summary_withdraw"
    const celebrationKey = activeCode ? getCelebrationKey(activeCode) : ""

    // One-shot: celebrate only the first render after task completion, never on revisits.
    useEffect(() => {
        if (!isMounted || isResolvingSession || !celebrationKey || results.length === 0) return
        // safe helper: on a phone that blocks storage the plain access threw
        // here and took the page down
        if (safeLocalStorage.getItem(celebrationKey)) return
        safeLocalStorage.setItem(celebrationKey, "1")
        setShowCelebration(true)
    }, [celebrationKey, isMounted, isResolvingSession, results.length])

    const buildSummaryPayload = useCallback((): SummaryEvent | null => {
        if (!activeCode || !stats || !taskDef || !activeConfig || results.length === 0) return null

        const focusLostCount = results[0]?.focusLostCount || 0
        const isLowPrecision = window.innerWidth < 768 || window.navigator.userAgent.toLowerCase().includes("mobile")
        // the run's own id, stored with its results (v0.17.11): a reload,
        // a retry or "send anyway" sends the same id again, which the server
        // treats as a duplicate, so a run sent before a closing reveal never
        // turns into one that arrived after it
        const summaryId = ensureResultSummaryId()

        const payload: SummaryEvent = {
            version: "1.0",
            sessionCode: activeCode,
            clientId,
            summaryId,
            taskName: activeConfig.taskName,
            // the version this app computed the summary in, not the
            // session's: a session created before the task changed its unit
            // (visual search 2.0) then refuses the summary (the server
            // compares versions) instead of mixing two units, and a session
            // of the current version answers an out-of-date page with
            // summary_rejected_outdated_app, so that it asks for a reload
            // (digit span: the version of the session's protocol)
            // v0.21.0: a session created before a variant version existed keeps its stored version (summaryTaskVersion), so
            // its summaries are not refused as outdated after the update
            taskVersion: summaryTaskVersion(getTaskDefinition(activeConfig.taskName), activeConfig.config, activeConfig.taskVersion) ?? taskDef.taskVersion,
            // v0.22.0: the page locale and the run's material language (and the
            // currency of the money tasks) as three extra keys; stored, never a
            // CSV column or an aggregate (SUMMARY_LOCALE_FIELD_NAMES). The run's
            // own language field wins (summaryMaterialLanguage); v0.25: a run
            // without one took the session's material language, if it fixes one
            summary: withSummaryLocaleFields(activeConfig.taskName, stats, locale, runMaterialLanguage(activeConfig.taskName, stats, activeConfig.materialLanguage)),
            quality: {
                // rates are per scored trial (completedTrials: main trials
                // without practice and without an end record): task summaries
                // count suspect trials in the main block only, so practice
                // trials must not dilute the rate. completedTrials is the same
                // count the result page shows (CSV column
                // quality_completedTrials; nothing on the server reads it).
                suspectRate: stats.suspectCount !== undefined && completedTrials > 0 ? (stats.suspectCount / completedTrials) : 0,
                // task summaries report timeoutRate as 0-100 percent; quality rates are 0-1 proportions
                timeoutRate: stats.timeoutRate !== undefined ? stats.timeoutRate / 100 : 0,
                completedTrials,
                focusLostRate: completedTrials > 0 ? focusLostCount / completedTrials : 0,
                isLowPrecision
            },
            meta: {
                userAgent: window.navigator.userAgent,
                // the device class of this participation (v0.15.0); the
                // server prefers the class sent with the first ping
                deviceClass: getDeviceClass(),
                viewportWidth: window.innerWidth,
                viewportHeight: window.innerHeight
            },
            demographics: activeConfig?.collectDemographics && demographics ? demographics : undefined,
            // rehearsal test lane: the server stores this run outside the class results
            isTest: testLane || undefined,
            // the run this result was produced in; the server rejects it if
            // the instructor has reset the session since
            runId: activeConfig.runId,
            sentAtIso: new Date().toISOString()
        }
        builtPayloadsRef.current.add(payload)
        return payload
    }, [activeCode, activeConfig, clientId, completedTrials, demographics, ensureResultSummaryId, locale, results, stats, taskDef, testLane])

    const flushPayload = useCallback(async function flushQueuedPayload(dataPayload: SummaryEvent, attempt = 1) {
        // this send replaces a pending retry; an earlier send still on its
        // way schedules nothing when it fails (generation below)
        cancelPendingRetry()
        const generation = ++sendGenerationRef.current

        const failTransient = (message: string) => {
            // result superseded by a reset: neither queue nor retry it; an
            // overtaken send or a page that was left: no second chain
            if (sendAbandonedRef.current || generation !== sendGenerationRef.current) return

            safeLocalStorage.setItem(queueKey, JSON.stringify(dataPayload))
            setRetryCount(attempt)
            if (attempt <= SUMMARY_RETRY_QUIET_ATTEMPTS) {
                setSendStatus("SENDING")
                setSendMsg(t("submission.retrying", { attempt }))
            } else {
                // after about a minute the student is asked to look at the
                // connection and gets the button; the page goes on trying
                setSendStatus("ERROR")
                setFailureKind("transient")
                setLastFailedPayload(dataPayload)
                setSendMsg(`${message} ${t("submission.keepTryingHint")}`)
            }
            // no last attempt: retried for as long as this page is open,
            // until the server accepts it or answers terminally
            pendingRetryRef.current = { payload: dataPayload, attempt: attempt + 1 }
            retryTimerRef.current = window.setTimeout(() => {
                retryTimerRef.current = null
                pendingRetryRef.current = null
                void flushQueuedPayload(dataPayload, attempt + 1)
            }, summaryRetryDelayMs(attempt))
        }

        if (sendAbandonedRef.current || sharingEndedRef.current) return
        const abortController = new AbortController()
        sendAbortRef.current = abortController

        // The instructor's rehearsal run on the device that holds the
        // dashboard sends the instructor key, so that the test lane gets the
        // completion link too. Header only, never the URL; a normal summary
        // never carries it.
        const instructorToken = dataPayload.isTest === true ? readStoredInstructorToken(dataPayload.sessionCode) : null

        try {
            const response = await fetch("/api/summary", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(instructorToken ? { [INSTRUCTOR_TOKEN_HEADER]: instructorToken } : {})
                },
                body: JSON.stringify(dataPayload),
                signal: abortController.signal
            })
            const payload = await response.json() as ServerAck

            // a reset arrived while the request was in flight: the answer
            // belongs to the earlier run and must not mark the new run as
            // accepted (completion link); the same after the sharing was ended
            if (sendAbandonedRef.current || sharingEndedRef.current) return

            // a refusal of this very summary after the server had accepted
            // it before (the session has closed since) is no failure
            const storedState = useExperimentStore.getState()
            const deliveredEarlier = isSummaryOfStoredRun(storedState, dataPayload) && isStoredRunDelivered({
                summaryAccepted: storedState.summaryAccepted,
                acceptedSummaryId: storedState.acceptedSummaryId,
                resultSummaryId: dataPayload.summaryId
            })
            const outcome = classifySummaryAck({ ok: response.ok && payload.ok === true, code: payload.code, reason: payload.reason }, { deliveredEarlier })

            if (outcome === "accepted") {
                setSendStatus("SENT")
                // the completion link of an online sample comes only with
                // this acknowledgement, never with the session config; an
                // answer that arrives after the student left for another
                // session must not hand that session this link
                if (isSummaryOfStoredRun(useExperimentStore.getState(), dataPayload)) {
                    setSummaryAccepted(true, payload.completionUrl, dataPayload.summaryId)
                }
                setSendMsg(getSendMessage(payload.code))
                safeLocalStorage.removeItem(queueKey)
                setFailureKind(null)
                setLastFailedPayload(null)
                setRetryCount(0)
                track(ANALYTICS_EVENTS.summarySent, { task: dataPayload.taskName })
                return
            }

            // Computed in an earlier version of the task. A payload queued on
            // this device before the reload is computed again from the stored
            // trials and sent once; when this page's own summary is refused,
            // the page itself is out of date, and only a reload helps
            if (outcome === "outdated") {
                safeLocalStorage.removeItem(queueKey)
                const recomputed = builtPayloadsRef.current.has(dataPayload) ? null : buildSummaryPayload()
                if (recomputed) {
                    void flushQueuedPayload(recomputed, 1)
                    return
                }
                setSendStatus("ERROR")
                setFailureKind("outdated")
                setLastFailedPayload(null)
                setSendMsg(getSendMessage(payload.code))
                return
            }

            // this device took the summary back (in another tab, or this
            // copy was still on its way when it did): no failure, sharing is
            // off, and this page stops sending
            if (outcome === "sharingEnded") {
                setShareSummary(false)
                setSendStatus("IDLE")
                setFailureKind(null)
                setLastFailedPayload(null)
                setRetryCount(0)
                setSendMsg(t("submission.notShared"))
                safeLocalStorage.removeItem(queueKey)
                return
            }

            // the session has closed (or was deleted) after it had accepted
            // this result: said calmly, without "ask your instructor"
            if (outcome === "closedDelivered") {
                setSendStatus("SENT")
                setFailureKind(null)
                setLastFailedPayload(null)
                setRetryCount(0)
                setSendMsg(t("submission.closedDeliveredEarlier"))
                safeLocalStorage.removeItem(queueKey)
                return
            }

            if (outcome === "terminal") {
                setSendStatus("ERROR")
                setFailureKind("terminal")
                setLastFailedPayload(null)
                setSendMsg(`${getSendMessage(payload.code)} ${t("submission.terminalHint")}`)
                safeLocalStorage.removeItem(queueKey)
                return
            }

            failTransient(getSendMessage(payload.code))
        } catch {
            failTransient(t("submission.networkError"))
        }
    }, [buildSummaryPayload, cancelPendingRetry, getSendMessage, queueKey, setShareSummary, setSummaryAccepted, t])

    // A failed summary waits for its next attempt: when the browser reports
    // that it is online again (after a short random spread, since the whole
    // lecture hall hears it at once) or the student comes back to the page,
    // that attempt is made now. Leaving the page ends the retries; the
    // summary stays queued on this device for the next visit.
    const flushPayloadRef = useRef(flushPayload)
    useEffect(() => {
        flushPayloadRef.current = flushPayload
    }, [flushPayload])

    useEffect(() => {
        const retrySoon = (delayMs: number) => {
            const pending = pendingRetryRef.current
            if (!pending || sendAbandonedRef.current) return
            if (retryTimerRef.current !== null) window.clearTimeout(retryTimerRef.current)
            retryTimerRef.current = window.setTimeout(() => {
                retryTimerRef.current = null
                pendingRetryRef.current = null
                void flushPayloadRef.current(pending.payload, pending.attempt)
            }, delayMs)
        }
        const handleOnline = () => retrySoon(onlineRetryDelayMs())
        const handleVisibility = () => {
            if (document.visibilityState === "visible") retrySoon(0)
        }
        window.addEventListener("online", handleOnline)
        document.addEventListener("visibilitychange", handleVisibility)
        return () => {
            window.removeEventListener("online", handleOnline)
            document.removeEventListener("visibilitychange", handleVisibility)
            sendGenerationRef.current += 1
            cancelPendingRetry()
        }
    }, [cancelPendingRetry])

    const handleSendSummary = useCallback(async (sendAnyway = false) => {
        if (!shareSummary && !sendAnyway) {
            setSendStatus("IDLE")
            setSendMsg(t("submission.notShared"))
            return
        }

        if (!stats || !taskDef || !activeConfig || results.length === 0) return
        // no client-side "ended" gate: the server accepts summaries for a
        // 10-minute grace window after session end and answers terminally beyond it

        // sharing again after it was ended: the summary that was taken back
        // keeps its id on the server, which refuses that id from now on
        // (v0.36.0), so the result goes out under a new one
        if (sendAnyway && !shareSummary) renewResultSummaryId()

        const payload = buildSummaryPayload()
        if (!payload) return

        if (sendAnyway && !shareSummary) {
            // a deletion that still waits for the server is dropped with it
            sharingEndedRef.current = false
            safeLocalStorage.removeItem(withdrawKey)
            setEndSharingState("idle")
            setShareSummary(true)
        }

        setSendStatus("SENDING")
        setFailureKind(null)
        await flushPayload(payload, 1)
    }, [activeConfig, buildSummaryPayload, flushPayload, renewResultSummaryId, results.length, setShareSummary, shareSummary, stats, t, taskDef, withdrawKey])

    // The server deletes this device's summary of the session. The mark in
    // the device's storage stays until the server has confirmed, so a visit
    // of this page after a failed attempt asks again.
    const requestSummaryDeletion = useCallback(async () => {
        if (!activeCode) return
        setEndSharingState("ending")
        try {
            const response = await fetch("/api/summary/withdraw", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                // the run and the summary this page stands for (v0.36.0): a
                // request of the run before a reset deletes nothing of the
                // new run, and the server refuses a copy of this summary
                // that arrives after the deletion
                body: JSON.stringify({
                    sessionCode: activeCode,
                    clientId,
                    runId: activeConfig?.runId,
                    summaryId: useExperimentStore.getState().resultSummaryId ?? undefined
                })
            })
            const ack = await response.json() as ServerAck
            if (!response.ok || ack.ok !== true) throw new Error("not confirmed")
            safeLocalStorage.removeItem(withdrawKey)
            // sharing was switched on again while the request was on its way
            if (!sharingEndedRef.current) return
            setEndSharingState(ack.code === ACK_NOTHING_STORED ? "nothing" : "done")
            setSendAnnouncement(t(ack.code === ACK_NOTHING_STORED ? "submission.endSharingNothing" : "submission.endSharingDone"))
        } catch {
            if (sharingEndedRef.current) setEndSharingState("failed")
        }
    }, [activeCode, activeConfig?.runId, clientId, t, withdrawKey])

    // Sharing ends on this device first: no send of this run leaves it from
    // here on (the one on its way is stopped, the queued one removed), and
    // the completion link of an online sample goes with the summary.
    const handleEndSharing = useCallback(() => {
        setShowEndSharingConfirm(false)
        sharingEndedRef.current = true
        cancelPendingRetry()
        sendGenerationRef.current += 1
        sendAbortRef.current?.abort()
        safeLocalStorage.removeItem(queueKey)
        safeLocalStorage.setItem(withdrawKey, "1")
        setShareSummary(false)
        setSummaryAccepted(false)
        setFailureKind(null)
        setLastFailedPayload(null)
        setRetryCount(0)
        setSendStatus("IDLE")
        void requestSummaryDeletion()
    }, [cancelPendingRetry, queueKey, requestSummaryDeletion, setShareSummary, setSummaryAccepted, withdrawKey])

    // a deletion the server never confirmed (the page was closed, the phone
    // was offline): asked again on this visit
    useEffect(() => {
        if (!isMounted || isResolvingSession || !activeCode || shareSummary || endSharingState !== "idle") return
        if (safeLocalStorage.getItem(withdrawKey) !== "1") return
        sharingEndedRef.current = true
        void requestSummaryDeletion()
    }, [activeCode, endSharingState, isMounted, isResolvingSession, requestSummaryDeletion, shareSummary, withdrawKey])

    // auto-send: once per visit of the page
    useEffect(() => {
        if (!isMounted || isResolvingSession || !activeCode) return

        // The server accepted this run's summary on an earlier visit (an old
        // tab reopened, a reload): it is not sent again. An ended or deleted
        // session would refuse the re-send and the page would report a
        // delivered result as a failure.
        if (!hasAutoSent && sendStatus === "IDLE" && results.length > 0 && isStoredRunDelivered({ summaryAccepted, acceptedSummaryId, resultSummaryId })) {
            setHasAutoSent(true)
            safeLocalStorage.removeItem(queueKey)
            setSendStatus("SENT")
            setSendMsg(t("submission.deliveredEarlier"))
            return
        }

        if (!shareSummary) {
            safeLocalStorage.removeItem(queueKey)
            if (sendStatus === "IDLE") {
                setSendMsg(t("submission.notShared"))
            }
            return
        }

        if (!stats || results.length === 0 || hasAutoSent || sendStatus !== "IDLE") return

        setHasAutoSent(true)

        const queued = safeLocalStorage.getItem(queueKey)
        if (queued) {
            try {
                const parsed = JSON.parse(queued) as SummaryEvent
                setSendStatus("SENDING")
                setSendMsg(t("submission.retryingQueued"))
                void flushPayload(parsed)
                return
            } catch {
                safeLocalStorage.removeItem(queueKey)
            }
        }

        void handleSendSummary()
    }, [acceptedSummaryId, activeCode, flushPayload, handleSendSummary, hasAutoSent, isMounted, isResolvingSession, queueKey, resultSummaryId, results.length, sendStatus, shareSummary, stats, summaryAccepted, t])

    if (!isMounted || isResolvingSession || !activeConfig || !activeCode || !consentAgreed || results.length === 0) return null
    if (!taskDef) return <div className="flex flex-1 items-center justify-center p-4">{t("errors.missingPlugin")}</div>

    const handleFinish = () => {
        track(ANALYTICS_EVENTS.resultExit, { task: activeConfig.taskName })
        if (celebrationKey) safeLocalStorage.removeItem(celebrationKey)
        resetState()
        router.push("/")
    }

    const handleJoinSuccessor = (successorCode: string) => {
        if (celebrationKey) safeLocalStorage.removeItem(celebrationKey)
        const href = applyFreshJoin({
            requestedCode: successorCode,
            sessionCode: activeCode,
            consentAgreed,
            resultsLength: results.length,
            resetState,
            setSessionCode
        })
        router.push(href)
    }

    const handleRetrySend = () => {
        const payload = lastFailedPayload ?? buildSummaryPayload()
        if (!payload) return
        setSendStatus("SENDING")
        setFailureKind(null)
        setSendMsg(t("submission.retryingQueued"))
        void flushPayload(payload, 1)
    }

    const commitPseudonym = () => {
        const trimmed = pseudonymDraft.trim()
        setPseudonym(trimmed ? trimmed : null)
    }

    const taskEntry = getLocalizedTaskCatalogEntry(activeConfig.taskName, translateTask)
    // v0.29.0: the result hint of the run's settings (a settings variant may have its own)
    const resultHint = resultHintText(taskEntry, activeConfig.config)
    // the status the session was created with; older sessions and /try fall
    // back to the task's current status
    const experimental = activeConfig.experimental ?? isExperimentalConfig(taskEntry, activeConfig.config)
    const delayFormatter = taskEntry?.distribution.valueFormat === "delayStage" ? createDelayFormatter(translateTask) : null
    // the class card in the page's number format where the task asks for it
    const classDecimals = TASK_CLASS_DECIMALS[activeConfig.taskName]
    const decimalNumberFormat = typeof classDecimals === "number"
        ? new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: classDecimals, maximumFractionDigits: classDecimals })
        : null
    // a value that rounds to zero at these decimals carries no sign ("0,0", never "-0,0"; v0.17.11)
    const decimalFormat = decimalNumberFormat && typeof classDecimals === "number"
        ? { format: (value: number) => decimalNumberFormat.format(Number(value.toFixed(classDecimals)) === 0 ? 0 : value) }
        : null
    // v0.16.7: a headline of steps (DRM) labels every row with its step
    // (v0.21.3: in the page's notation with a real minus sign, as on the dashboard)
    const classSteps = taskEntry?.distribution.steps
    const formatClassValue = classSteps ? (value: number) => formatStepValue(value, classSteps.signed, locale) : decimalFormat ? (value: number) => decimalFormat.format(value) : delayFormatter?.plain
    const formatClassBin = classSteps
        ? (bin: { start: number; end: number }) => formatStepValue(bin.start, classSteps.signed, locale)
        : decimalFormat
        ? (bin: { start: number; end: number }) => (bin.start === bin.end ? decimalFormat.format(bin.start) : `${decimalFormat.format(bin.start)} – ${decimalFormat.format(bin.end)}`)
        : delayFormatter ? (bin: { start: number; end: number }) => delayFormatter.outcomes(bin.start, bin.end - 1) : undefined
    const TaskSummaryView = taskDef.SummaryView
    // a private view while the own result is held (v0.16.4: the facts of
    // the statements a deliberately ended truth-effect run had seen)
    const TaskHeldView = taskDef.HeldView
    const resultsHidden = activeConfig.revealStage === "hidden"
    // tasks whose own result would tell classmates who are still working what
    // the task is about (holdResultUntilReveal) keep tiles, hint, download and
    // raw data back until the reveal or the session's end; the summary is
    // still computed and sent as usual, and the session sync lifts the hold
    // (also when it finds the session gone)
    const holdOwnResult = holdsOwnResult({
        holdResultUntilReveal: taskEntry?.holdResultUntilReveal,
        revealStage: activeConfig.revealStage,
        status: activeConfig.status,
        isSessionGone
    })

    // the student's own headline value, computed on-device from the local
    // summary — the class card only positions it against anonymous bin counts
    // the headline of the session's settings (digit span: by protocol)
    const headline = getLocalizedHeadline(taskEntry, activeConfig.config, translateTask)
    const ownHeadlineValue = (() => {
        if (!taskEntry || !stats) return null
        const value = taskEntry.distribution.getValue(stats)
        return typeof value === "number" && Number.isFinite(value) ? value : null
    })()

    const sendStatusLabel = sendStatus === "SENT"
        ? t("submission.statusDelivered")
        : sendStatus === "ERROR"
            ? t("submission.statusAttention")
            : shareSummary
                ? t("submission.statusPreparing")
                : t("submission.statusDisabled")

    const statusPresentation = sendStatus === "SENT"
        ? { icon: CheckCircle2, container: "border-success/30 bg-success/10", iconClass: "text-success" }
        : sendStatus === "ERROR"
            ? { icon: AlertTriangle, container: "border-destructive/20 bg-destructive/5", iconClass: "text-destructive" }
            : shareSummary
                ? { icon: Send, container: "border-primary/20 bg-primary/5", iconClass: "text-primary" }
                : { icon: EyeOff, container: "border-border/80 bg-muted/20", iconClass: "text-muted-foreground" }
    const StatusIcon = statusPresentation.icon
    // after the sharing was ended, the status says what became of the summary
    const endSharingMessage = shareSummary || sendStatus !== "IDLE" || endSharingState === "idle"
        ? null
        : endSharingState === "ending"
            ? t("submission.endSharingWorking")
            : endSharingState === "done"
                ? t("submission.endSharingDone")
                : endSharingState === "nothing"
                    ? t("submission.endSharingNothing")
                    : t("submission.endSharingFailed")

    // Online samples (e.g. Prolific): the session config says only whether a
    // completion link exists; the link itself arrives with the server's
    // acknowledgement of this student's summary and is stored with
    // summaryAccepted (remembered from an earlier visit, since a re-send
    // after a reload can be refused once the session has ended). Pending,
    // failed, rejected or switched-off sharing show a note in its place.
    // Not gated on holdOwnResult: participants must be able to finish while
    // it holds. A test run gets the link only with the instructor key (the
    // rehearsal run on the device that holds the dashboard); elsewhere its
    // accepted summary comes without one, and a note says why.
    const hasCompletionLink = activeConfig.hasCompletionLink === true || Boolean(completionUrl)
    const completionReady = summaryAccepted && Boolean(completionUrl)
    const completionNote = testLane && summaryAccepted
        ? t("completion.testRunWithoutKey")
        : sendStatus === "ERROR"
            ? t("completion.notSent")
            : shareSummary
                ? t("completion.pending")
                : t("completion.sharingOff")

    const handleDownloadResult = () => {
        if (!stats) return

        const dateStamp = new Date().toISOString().slice(0, 10)
        // Metric/Value CSV that opens cleanly in Excel: UTF-8 BOM, RFC 4180
        // quoting, CRLF line ends, the formula-injection guard of
        // src/lib/server/csv.ts, and (v0.24.0, LANG-6) the CSV style of the
        // page's language (studentResultCsv: comma in English, semicolon and
        // decimal comma in German, French, Spanish, Italian and Portuguese)
        const rows: unknown[][] = [
            [taskEntry?.displayName || activeConfig.taskName],
            // Arabic, Persian, Hebrew: the plain date of the file name (no marks, no Persian year)
            [isRtlLocale(locale) ? dateStamp : new Date().toLocaleDateString(locale)],
            // device-local only: the pseudonym goes into the student's own file, never the payload
            ...(pseudonym ? [[t("pseudonym.downloadLine", { name: pseudonym })]] : []),
            [],
            [t("download.metricHeader"), t("download.valueHeader")],
            ...Object.entries(stats)
        ]
        const csv = studentResultCsv(rows, locale)

        // BOM so Excel detects UTF-8 when the file is opened by double-click
        const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" })
        const url = URL.createObjectURL(blob)
        const anchor = document.createElement("a")
        anchor.href = url
        anchor.download = `classperiment-result-${activeConfig.taskName}-${dateStamp}.csv`
        anchor.click()
        URL.revokeObjectURL(url)
        track(ANALYTICS_EVENTS.resultCsv, { task: activeConfig.taskName })
    }

    return (
        <div className="page-transition flex flex-1 justify-center py-4 sm:py-8">
            {/* the width of a laptop screen (v0.15.1): the tiles get the room */}
            <div className="w-full max-w-6xl space-y-6">
                <div className="space-y-3">
                    <FlowStep step={3} total={3} label={t("flowStep")} icon={CheckCircle2} />
                    <AppEyebrow icon={Sparkles} label={t("eyebrow")} />
                    {/* break-words + hyphens-auto: a long pseudonym or German
                        compound must wrap instead of widening the page on phones */}
                    <h1 className="break-words text-4xl font-semibold tracking-tight text-foreground hyphens-auto sm:text-5xl">
                        {pseudonym ? t("hero.titleNamed", { name: pseudonym }) : t("hero.title")}
                    </h1>
                    <p className="max-w-2xl text-base leading-relaxed text-foreground/70 sm:text-lg">
                        {t("hero.subtitle")}
                    </p>
                </div>

                <MetaRow
                    items={[
                        { label: t("meta.task"), value: taskEntry?.displayName || activeConfig.taskName },
                        { label: t("meta.trials"), value: t("meta.trialsValue", { count: completedTrials }) },
                        { label: t("meta.session"), value: activeCode, valueClassName: "font-mono tracking-[0.18em]" }
                    ]}
                    className="sm:grid-cols-3 lg:grid-cols-3"
                />

                {/* above the result card so a paid participant finds it without
                    scrolling past the summary on a phone */}
                {hasCompletionLink && (
                    <div className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${completionReady ? "border-primary/20 bg-primary/5" : "border-border/80 bg-muted/20"}`}>
                        <div className="min-w-0">
                            <div className="text-sm font-semibold text-foreground">{t("completion.title")}</div>
                            <p className="mt-1 text-sm leading-relaxed text-foreground/75">
                                {completionReady ? t("completion.ready") : completionNote}
                            </p>
                        </div>
                        {/* plain link, the same for everyone: nothing is appended,
                            and noreferrer keeps even the session code out of the
                            request to the recruiting platform */}
                        {completionReady && completionUrl && (
                            <Button asChild size="lg" className="w-full sm:w-auto sm:shrink-0">
                                <a href={completionUrl} rel="noreferrer">
                                    {t("completion.button")}
                                </a>
                            </Button>
                        )}
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                    <Card className="relative overflow-hidden">
                        {showCelebration && <ResultCelebration />}
                        <CardHeader>
                            <CardTitle>{t("resultCard.title")}</CardTitle>
                            <CardDescription>{t("resultCard.description", { count: completedTrials })}</CardDescription>
                            {experimental && (
                                <div className="flex flex-wrap items-center gap-2 pt-1 text-sm text-amber-900">
                                    <InTestingBadge label={tExperimental("badge")} className="uppercase tracking-wide" />
                                    <span>{tExperimental("resultNote")}</span>
                                </div>
                            )}
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {(stats?.timeoutWarning || stats?.suspectWarning) && (
                                <div className="space-y-3">
                                    {stats?.timeoutWarning && (
                                        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                                            {t("resultCard.timeoutWarning")}
                                        </div>
                                    )}
                                    {stats?.suspectWarning && (
                                        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/80 px-4 py-3 text-sm text-amber-900">
                                            {t("resultCard.suspectWarning")}
                                        </div>
                                    )}
                                </div>
                            )}

                            {holdOwnResult && TaskHeldView && stats && taskDef.heldViewFor?.(stats) === true ? (
                                <div className="rounded-2xl border border-border/80 bg-card p-5" data-result-held-view="">
                                    <TaskHeldView summary={stats} />
                                </div>
                            ) : holdOwnResult ? (
                                <div className="flex items-start gap-3 rounded-2xl border border-border/80 bg-card p-5">
                                    <EyeOff className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                                    <p className="text-sm leading-relaxed text-foreground/75" data-result-held="">{t(((stats?.studyInterrupted === true ? TASK_HELD_INTERRUPTED_KEYS[activeConfig.taskName] : undefined) ?? (stats?.skipped === true ? TASK_HELD_SKIPPED_KEYS[activeConfig.taskName] : undefined) ?? TASK_HELD_KEYS[activeConfig.taskName] ?? "resultCard.heldUntilReveal") as never)}</p>
                                </div>
                            ) : (
                                // no padded box: the tiles (SummaryGrid) sit right in the
                                // card. The plain div keeps space-y working in German,
                                // where the view is wrapped in a display: contents element.
                                <div>
                                    {/* v0.25: the run's material in the session's language */}
                                    <SessionMaterialLanguageProvider language={activeConfig.materialLanguage}>
                                        <TaskSummaryView summary={stats} shared={shareSummary} config={activeConfig.config} />
                                    </SessionMaterialLanguageProvider>
                                </div>
                            )}

                            {/* v0.20.0 (Batch 6 Lane G): a task may leave the hint out for a run (resultHintFor: a skipped run);
                                v0.29.0: a settings variant may have a hint of its own (resultHintText) */}
                            {!holdOwnResult && resultHint && showsResultHint(taskDef, stats) && (
                                <div className="rounded-2xl border border-border/80 bg-muted/20 px-4 py-3">
                                    <div className="text-sm font-medium text-foreground">{t("resultCard.explainTitle")}</div>
                                    <p className="mt-1 text-sm leading-relaxed text-foreground/75">{resultHint}</p>
                                </div>
                            )}

                            <InfoDisclosure title={t("glossary.title")}>
                                <dl className="space-y-3">
                                    {(TASK_GLOSSARY_KEYS[activeConfig.taskName] ?? GLOSSARY_KEYS).map((key) => (
                                        <div key={key}>
                                            <dt className="text-sm font-medium text-foreground">{t(`glossary.${key}.term` as never)}</dt>
                                            <dd className="mt-0.5 text-sm leading-relaxed text-foreground/75">{t(`glossary.${key}.text` as never)}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </InfoDisclosure>

                            {!holdOwnResult && headline?.benchmark && (
                                <BenchmarkNote
                                    benchmark={headline.benchmark}
                                    value={ownHeadlineValue}
                                    metricLabel={headline.label}
                                    audience="student"
                                />
                            )}

                            {!holdOwnResult && (
                                <div className="flex justify-end">
                                    <Button variant="outline" onClick={handleDownloadResult} className="w-full gap-2 sm:w-auto">
                                        <Download className="h-4 w-4" aria-hidden="true" />
                                        {t("downloadButton")}
                                    </Button>
                                </div>
                            )}
                            {/* quiet text link: feedback is welcome here but must not compete
                                with the download/submission actions */}
                            <div className="flex justify-center sm:justify-end">
                                <FeedbackDialog trigger="link" audience="student" className="text-sm" />
                            </div>

                            <form
                                className="rounded-2xl border border-border/80 bg-muted/20 p-4"
                                onSubmit={(event) => {
                                    event.preventDefault()
                                    commitPseudonym()
                                }}
                            >
                                <Label htmlFor="result-pseudonym" className="text-foreground">
                                    {t("pseudonym.label")}
                                </Label>
                                <Input
                                    id="result-pseudonym"
                                    value={pseudonymDraft}
                                    maxLength={24}
                                    autoComplete="off"
                                    placeholder={t("pseudonym.placeholder")}
                                    onChange={(event) => setPseudonymDraft(event.target.value)}
                                    onBlur={commitPseudonym}
                                    className="mt-2 h-10 text-sm"
                                />
                                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                    {t("pseudonym.hint")}
                                </p>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <AppEyebrow icon={Send} label={t("submission.badge")} />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* persistent live regions (sr-only, zero layout impact): errors
                                interrupt via role=alert, other transitions announce politely */}
                            <div role="status" className="sr-only">{sendStatus !== "ERROR" ? sendAnnouncement : ""}</div>
                            <div role="alert" className="sr-only">{sendStatus === "ERROR" ? sendAnnouncement : ""}</div>
                            <div className={`flex items-start gap-3 rounded-2xl border p-4 ${statusPresentation.container}`}>
                                <StatusIcon className={`mt-0.5 h-5 w-5 shrink-0 ${statusPresentation.iconClass}`} aria-hidden="true" />
                                <div className="min-w-0">
                                    <div className="text-sm font-semibold text-foreground">{sendStatusLabel}</div>
                                    <p className="mt-1 text-sm leading-relaxed text-foreground/75">
                                        {endSharingMessage ?? (sendMsg || t("submission.waitingForUpdate"))}
                                    </p>
                                </div>
                            </div>

                            {testLane && (
                                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/80 px-4 py-3 text-sm text-amber-900">
                                    {t("submission.testLaneNote")}
                                </div>
                            )}

                            <div className="rounded-2xl border border-border/80 bg-card p-4">
                                <div className="text-sm font-medium text-foreground">{t("submission.projectorTitle")}</div>
                                <p className="mt-2 text-sm leading-relaxed text-foreground/75">
                                    {resultsHidden ? t("submission.projectorHidden") : t("submission.projectorVisible")}
                                </p>
                            </div>

                            {sendStatus === "ERROR" && failureKind === "transient" && (
                                <Button onClick={handleRetrySend} className="w-full">
                                    {t("submission.tryAgainButton")}
                                </Button>
                            )}

                            {/* a reload loads the current app, which computes the
                                summary again from the stored trials and sends it */}
                            {sendStatus === "ERROR" && failureKind === "outdated" && (
                                <Button onClick={() => window.location.reload()} className="w-full">
                                    {t("submission.reloadButton")}
                                </Button>
                            )}

                            {/* the server could not be reached: the summary may still be stored there */}
                            {!shareSummary && endSharingState === "failed" && (
                                <div role="alert" className="space-y-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4" data-end-sharing="failed">
                                    <p className="text-sm leading-relaxed text-foreground/85">{t("submission.endSharingFailedHint")}</p>
                                    <Button variant="outline" onClick={() => void requestSummaryDeletion()} className="w-full">
                                        {t("submission.endSharingRetryButton")}
                                    </Button>
                                </div>
                            )}

                            {/* not while a deletion is on its way: it would remove the summary sent again */}
                            {!shareSummary && sendStatus !== "SENT" && sendStatus !== "ERROR" && (
                                <Button variant="outline" disabled={endSharingState === "ending"} onClick={() => void handleSendSummary(true)} className="w-full">
                                    {t("submission.shareNow")}
                                </Button>
                            )}

                            {/* as easy as giving it: sharing is ended here, and the server deletes the summary */}
                            {shareSummary && (
                                <Button variant="ghost" onClick={() => setShowEndSharingConfirm(true)} className="h-auto min-h-11 w-full whitespace-normal py-2 text-muted-foreground" data-end-sharing="button">
                                    {t("submission.endSharingButton")}
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div role="status" className="sr-only">{classRevealAnnouncement}</div>
                {classResults && (classResults.groups ? (
                    // a between-subjects session: the class value per version
                    <ClassGroupsCard
                        snapshot={classResults}
                        // a task's own closing line (v0.17.1: false consensus, whose groups are its result)
                        caption={t.has(`classComparison.groupsTaskCaptions.${activeConfig.taskName}` as never) ? t(`classComparison.groupsTaskCaptions.${activeConfig.taskName}` as never) : undefined}
                    />
                ) : (
                    <ClassComparisonCard
                        snapshot={classResults}
                        ownValue={ownHeadlineValue}
                        metricLabel={headline?.label || activeConfig.taskName}
                        formatValue={formatClassValue}
                        formatBin={formatClassBin}
                        captionKey={delayFormatter ? "captionPreference" : "caption"}
                        // a task's own closing line (v0.16.3: the IAT)
                        caption={t.has(`classComparison.taskCaptions.${activeConfig.taskName}` as never) ? t(`classComparison.taskCaptions.${activeConfig.taskName}` as never) : undefined}
                    />
                ))}

                {activeConfig.successorCode && (
                    <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                            <div className="text-sm font-semibold text-foreground">{t("followUp.title")}</div>
                            <p className="mt-1 text-sm leading-relaxed text-foreground/75">
                                {t("followUp.description")}
                            </p>
                        </div>
                        <Button
                            size="lg"
                            onClick={() => handleJoinSuccessor(activeConfig.successorCode as string)}
                            className="w-full sm:w-auto sm:shrink-0"
                        >
                            {t("followUp.joinButton")}
                        </Button>
                    </div>
                )}

                <InfoDisclosure>
                    <div className="space-y-5">
                        <label className="flex items-center gap-3 rounded-2xl border border-border/80 bg-muted/20 px-4 py-3">
                            <Checkbox
                                id="robustness"
                                checked={robustnessToggled}
                                onCheckedChange={(checked) => setRobustnessToggled(checked as boolean)}
                            />
                            <span className="text-sm text-foreground/85">{t("moreInfo.robustness")}</span>
                        </label>

                        <div className="rounded-2xl border border-border/80 bg-card p-4">
                            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                                {resultsHidden ? <EyeOff className="h-4 w-4 text-primary" /> : <Share2 className="h-4 w-4 text-primary" />}
                                {t("moreInfo.sharingTitle")}
                            </div>
                            <p className="mt-2 text-sm leading-relaxed text-foreground/75">
                                {shareSummary
                                    ? t("moreInfo.sharingEnabled")
                                    : t("moreInfo.sharingDisabled")}
                            </p>
                        </div>

                        {/* the raw trial records name the design too (held like the tiles) */}
                        {!holdOwnResult && (
                            <div className="space-y-3">
                                <Button variant="outline" onClick={() => setShowRaw((current) => !current)} className="w-full sm:w-auto">
                                    {showRaw ? t("moreInfo.hideRaw") : t("moreInfo.showRaw")}
                                </Button>
                                {showRaw && (
                                    <div className="max-h-64 overflow-y-auto rounded-2xl border border-border/80 bg-slate-950 p-4 font-mono text-xs text-white">
                                        <pre>{JSON.stringify(results, null, 2)}</pre>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </InfoDisclosure>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    {activeConfig.feedbackUrl ? (
                        <a
                            href={activeConfig.feedbackUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
                        >
                            {t("feedbackLink")}
                        </a>
                    ) : (
                        <span aria-hidden="true" />
                    )}
                    <Button onClick={() => setShowCloseConfirm(true)} size="lg">
                        {t("doneButton")}
                    </Button>
                </div>

                <ConfirmDialog
                    open={showCloseConfirm}
                    title={t("closeConfirm.title")}
                    description={t("closeConfirm.body")}
                    confirmLabel={t("closeConfirm.confirm")}
                    cancelLabel={t("closeConfirm.cancel")}
                    onConfirm={handleFinish}
                    onCancel={() => setShowCloseConfirm(false)}
                />
                <ConfirmDialog
                    open={showEndSharingConfirm}
                    title={t("submission.endSharingConfirmTitle")}
                    description={t("submission.endSharingConfirmBody")}
                    confirmLabel={t("submission.endSharingConfirmButton")}
                    cancelLabel={t("submission.endSharingCancelButton")}
                    onConfirm={handleEndSharing}
                    onCancel={() => setShowEndSharingConfirm(false)}
                />
            </div>
        </div>
    )
}

export default function ResultPage() {
    const t = useTranslations("pages.result")

    return (
        <Suspense fallback={<div className="p-4 text-center">{t("loading")}</div>}>
            <ResultPageContent />
        </Suspense>
    )
}
