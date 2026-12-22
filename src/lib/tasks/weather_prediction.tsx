"use client"
// Probabilistic category learning: weather prediction, shown to students as
// "Predicting the weather from cues" (v0.17.7). Four own black symbols
// (circle, triangle, square, plus) on 56 x 56 CSS px cards in four fixed
// places, left to right in that order for everyone; one to three of them on
// each screen, missing places stay empty. The server assigns which symbol
// stands for which internal cue (24 orders) and the side of the answer "Sun"
// (F = left, J = right); the sequence of combinations and weather is
// prepared from one seed before the start (weatherPredictionLogic.ts) and
// kept in the tab for the session run (a reload keeps it and is a repeat).
//
// The run: "Start 4 practice trials" (a separate star once in each place,
// sun, rain, rain, sun; not scored), "Start 112 predictions", four blocks of
// 28 with an untimed pause after the first three ("Continue" starts the next
// block). A trial: 300 ms fixation dot; the cards and the two answer areas
// until the answer or 2,500 ms; 700 ms of the weather prepared for the trial
// with "Your prediction was right" / "It turned out differently today" (or
// "No prediction made"), the cards still in their places; 200 ms blank. A
// timeout never lengthens the trial. The only progress shown is "Prediction
// n of 112": no score, no running accuracy, no progress bar. Answers count
// from 150 ms after the onset (earlier presses are discarded, never
// buffered), only for keys pressed after it (a key held from before must be
// released first, useKeyPressGuard; a press while the other key is held is
// ignored), and only the first one; a finger resting on the screen never
// answers (pointer down after the onset only).
//
// A hidden page, another window in front or a change of the window width,
// the browser zoom or the pinch zoom during a main trial (fixation to blank)
// ends the run as interrupted: the trial on screen is technically invalid,
// a page says the run is not part of the class results, and the run is sent
// with qualityExclude. The pauses are not guarded. In the practice a hidden
// page or another window only pauses and shows the question again. "End
// task" stands on every screen up to the end; pressed during a trial it
// opens its dialog after that trial (the prepared trial is never cut), on
// the other screens at once; ending sends an aborted run (no learning curve).
// The first main trial sets the session's repeat marker on the device
// (repeatMarker.ts). Material: weatherPredictionMaterials.ts; sequence and
// scoring: weatherPredictionLogic.ts; numbers: taskMetadata.ts (WP_*).
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { cn } from "@/lib/utils"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import type { StageInterruption } from "./stageGuard"
import { NO_VALUE } from "./summaryFormat"
import { WEATHER_PREDICTION_TASK_VERSION, WP_CARD_GAP_PX, WP_CARD_PX, WP_STRUCTURE, WP_SYMBOLS, WP_TIMING, type WeatherPredictionSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { seededRandom } from "./taskSequence"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useStageGuard } from "./useStageGuard"
import {
    buildWpRun,
    computeWeatherPredictionSummary,
    weatherOfSide,
    wpAnswersByCombination,
    wpAssignmentFrom,
    wpCauseAfterHidden,
    wpClearRun,
    wpIsRepeat,
    wpLoadRun,
    wpParsePipe,
    wpRunStorageKey,
    wpWriteRun,
    type WpEndRecord,
    type WpInputMethod,
    type WpInterruptReason,
    type WpRecord,
    type WpResult,
    type WpRunPhase,
    type WpRunStore,
    type WpSide,
    type WpSummary,
    type WpTrialRecord
} from "./weatherPredictionLogic"
import {
    cardsOf,
    parseCueMapping,
    WP_COMBINATIONS,
    WP_MAJORITY_RULE_PCT,
    wpCombinationByCode,
    wpMaterialVersion,
    type WpSymbol,
    type WpWeather
} from "./weatherPredictionMaterials"
import { numberTag } from "../locale"
import { keyToken } from "@/lib/keys"

// --- the material on screen -------------------------------------------------------------

// the stage: four places of 56 px with 8 px between them, never scaled with the window
const STAGE_WIDTH_PX = WP_STRUCTURE.CUES * WP_CARD_PX + (WP_STRUCTURE.CUES - 1) * WP_CARD_GAP_PX
const CARD_STYLE: React.CSSProperties = { width: `${WP_CARD_PX}px`, height: `${WP_CARD_PX}px` }
const CARD_CLASS = "flex shrink-0 select-none items-center justify-center rounded-lg border-2 border-slate-400 bg-white text-black shadow-sm [forced-color-adjust:none]"
const SYMBOL_PX = 34

// the four own symbols and the practice star: black on white, told apart by
// shape alone
function SymbolGlyph({ symbol, size = SYMBOL_PX }: { symbol: WpSymbol | "star"; size?: number }) {
    return (
        <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false" data-wp-symbol={symbol}>
            {symbol === "circle" && <circle cx="16" cy="16" r="13" fill="#000" />}
            {symbol === "triangle" && <polygon points="16,3 30,28 2,28" fill="#000" />}
            {symbol === "square" && <rect x="4" y="4" width="24" height="24" fill="#000" />}
            {symbol === "plus" && <path d="M12 2h8v10h10v8H20v10h-8V20H2v-8h10z" fill="#000" />}
            {symbol === "star" && <polygon points="16,1.5 20.2,11.2 30.6,11.6 22.4,18.1 25.3,28.5 16,22.6 6.7,28.5 9.6,18.1 1.4,11.6 11.8,11.2" fill="#000" />}
        </svg>
    )
}

// the self-drawn sun and rain signs; the written name always stands beside them
function WeatherGlyph({ weather, size = 28 }: { weather: WpWeather; size?: number | string }) {
    if (weather === "S") {
        return (
            <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false" className="shrink-0 text-amber-700 [forced-color-adjust:auto]" data-wp-weather-icon="S">
                <circle cx="16" cy="16" r="6.5" fill="currentColor" />
                <g stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                    <path d="M16 2.5v4M16 25.5v4M2.5 16h4M25.5 16h4M6.4 6.4l2.8 2.8M22.8 22.8l2.8 2.8M6.4 25.6l2.8-2.8M22.8 9.2l2.8-2.8" />
                </g>
            </svg>
        )
    }
    return (
        <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false" className="shrink-0 text-sky-800 [forced-color-adjust:auto]" data-wp-weather-icon="R">
            <path d="M9 19.5h14.5a5.5 5.5 0 0 0 .6-11A7.5 7.5 0 0 0 9.8 9.6 5 5 0 0 0 9 19.5z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
            <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M11 23l-1.6 4M17 23l-1.6 4M23 23l-1.6 4" />
            </g>
        </svg>
    )
}

// one screen place: a card with its symbol, or an empty place of the same size
function Place({ symbol, place }: { symbol: WpSymbol | "star" | null; place: number }) {
    if (!symbol) return <div style={CARD_STYLE} className="shrink-0" data-wp-place={place} data-wp-card="" />
    return (
        <div style={CARD_STYLE} className={CARD_CLASS} data-wp-place={place} data-wp-card={symbol}>
            <SymbolGlyph symbol={symbol} />
        </div>
    )
}

function WeatherName({ weather }: { weather: WpWeather }) {
    return weather === "S" ? <span>Sun</span> : <span>Rain</span>
}

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Predicting the weather from cues</h3>
        {/* the specification's introduction and operation text (German: verbatim) */}
        <p>On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.</p>
        <p>F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.</p>
        <p>In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">4 practice trials, then 112 predictions in 4 blocks with a pause after each of the first three</p>
    </div>
)

// a static example of one screen: three cards and the two answer areas
const PREVIEW_MAPPING: readonly WpSymbol[] = ["circle", "triangle", "square", "plus"]
const PreviewComp = () => {
    const example = cardsOf(PREVIEW_MAPPING, [true, true, false, true])
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3" aria-hidden="true">
            <div className="flex" style={{ gap: `${WP_CARD_GAP_PX}px` }}>
                {example.map((symbol, place) => <Place key={place} symbol={symbol} place={place} />)}
            </div>
            <div className="grid grid-cols-2 gap-2" style={{ width: `${STAGE_WIDTH_PX}px` }}>
                {(["S", "R"] as const).map((weather) => (
                    <div key={weather} className="flex min-h-[56px] items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-2 text-base font-semibold text-slate-900">
                        <WeatherGlyph weather={weather} size={24} />
                        <WeatherName weather={weather} />
                    </div>
                ))}
            </div>
        </div>
    )
}

// --- the run's seed, kept for the tab ------------------------------------------------------

// the tab's sessionStorage (blocked: none, the seed lives in memory only);
// the key and the rules: wpRunStorageKey / wpLoadRun
function tabStore(): WpRunStore | null {
    try {
        return typeof window !== "undefined" ? window.sessionStorage : null
    } catch {
        return null
    }
}

// the page of a run outside a session (/try)
function pagePath(): string {
    return typeof window !== "undefined" ? `${window.location.pathname}${window.location.search}` : ""
}

function isAnswerKey(key: string): boolean {
    const lower = key.toLowerCase()
    return lower === "f" || lower === "j"
}

// --- runner ---------------------------------------------------------------------------------

type Phase = "START" | "TRIAL" | "PRACTICE_DONE" | "PAUSE" | "PRACTICE_PAUSED" | "INTERRUPTED" | "ABORT_CONFIRM" | "DONE" | "COMPLETE"
type Stage = "practice" | "main"
type Step = "fixation" | "response" | "feedback" | "blank"

interface TrialState {
    stage: Stage
    // the block (1-4); 0 in the practice
    block: number
    // 0-based within the block or the practice
    index: number
    step: Step
    result: WpResult | null
    response: WpWeather | null
}

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_DONE", "PAUSE", "PRACTICE_PAUSED", "INTERRUPTED", "ABORT_CONFIRM"])
// keys that would scroll the page: never while a trial is on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
const FIRST_TRIAL: TrialState = { stage: "practice", block: 0, index: 0, step: "fixation", result: null, response: null }

function inputMethodOf(pointerType: string): WpInputMethod {
    if (pointerType === "touch") return "touch"
    if (pointerType === "pen") return "pen"
    return "mouse"
}

function lengthOf(stage: Stage): number {
    return stage === "practice" ? WP_STRUCTURE.PRACTICE_TRIALS : WP_STRUCTURE.BLOCK_TRIALS
}

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: WeatherPredictionSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: WpRecord[]) => void
}) => {
    const locale = useLocale()
    // the F / J hints where a keyboard is likely (useKeyboardLikely)
    const keyboardLikely = useKeyboardLikely()
    const keyGuard = useKeyPressGuard()
    // the run's key in the tab: the session run (a reset of the session or
    // another session starts clean), on /try the page
    const [runKey] = useState(() => wpRunStorageKey(runContext, pagePath()))
    // the seed of the run (kept for the tab) and whether this start follows a reload
    const [run] = useState(() => wpLoadRun(tabStore(), runKey))
    // the symbols of the cues and the side of "Sun": the server's assignment
    // (a runner without one draws them from the seed, so a reload keeps them)
    const [design] = useState(() => wpAssignmentFrom(assignment, seededRandom(run.seed ^ 0x5bd1e995)))
    const [mapping] = useState(() => parseCueMapping(design.cueMapping) ?? [...WP_SYMBOLS])
    // the whole prepared run: the practice and the four blocks
    const [prepared] = useState(() => buildWpRun(run.seed))
    const markerKey = repeatMarkerKey("weather_prediction", runContext)
    // a later start on this device in the same session run, or a restart
    // after a reload in a session (/try has no class: never a repeat)
    const [repeat] = useState(() => wpIsRepeat(runContext, hasRepeatMarker(markerKey), run.reloadRestart))
    // a session run keeps its seed after the end; fixed at mount, so no
    // callback depends on the page's runContext object (a new one at every
    // render of the session page would restart the step timers)
    const [isSession] = useState(() => runContext?.kind === "session")
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))

    const [phase, setPhase] = useState<Phase>("START")
    const [trial, setTrial] = useState<TrialState>(FIRST_TRIAL)
    // the block that follows the pause
    const [nextBlock, setNextBlock] = useState(2)
    // "End task" was pressed during a trial: the dialog follows after it
    const [endPending, setEndPending] = useState(false)
    // what ended the run, for the interruption page
    const [interruptReason, setInterruptReason] = useState<WpInterruptReason | null>(null)

    const recordsRef = useRef<WpRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const trialRef = useRef<TrialState>(FIRST_TRIAL)
    // one record per presentation
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    // the cards' onset: performance.now() at the commit, then their first frame
    const onsetRef = useRef<number | null>(null)
    const earlyRef = useRef(0)
    const armedAtRef = useRef(0)
    const mainStartRef = useRef<number | null>(null)
    const endPendingRef = useRef(false)
    const interruptRef = useRef<Pick<WpEndRecord, "interrupted" | "interruptReason" | "interruptTrial">>({ interrupted: false, interruptReason: null, interruptTrial: null })
    // an interruption by "blur": its trial and moment (a hidden page right
    // after it makes the cause "hidden", wpCauseAfterHidden)
    const blurInterruptRef = useRef<{ state: TrialState; at: number } | null>(null)
    // what Continue does after "Continue" in the end dialog
    const dialogResumeRef = useRef<() => void>(() => undefined)
    // the part of the run an end belongs to
    const abortPhaseRef = useRef<WpRunPhase>("start")
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const endButtonRef = useRef<HTMLButtonElement>(null)
    const refocusEndRef = useRef(false)
    const interruptHandlerRef = useRef<(reason: WpInterruptReason) => void>(() => undefined)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    // the window must keep its width, zoom and pinch zoom during the blocks
    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageInterruption>(useCallback((reason: StageInterruption) => interruptHandlerRef.current(reason), []))

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + WP_TIMING.ARM_MS
        setPhase(next)
    }, [])
    // the first screen arms like the later ones
    useEffect(() => {
        armedAtRef.current = performance.now() + WP_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    // the screen's main button takes the focus, so keyboard users press Enter
    useEffect(() => {
        if (phase === "START" || phase === "PRACTICE_DONE" || phase === "PAUSE" || phase === "PRACTICE_PAUSED" || phase === "INTERRUPTED") {
            screenButtonRef.current?.focus({ preventScroll: true })
        }
    }, [phase])
    // after "Continue" in the end dialog the focus returns to "End task"
    useEffect(() => {
        if (!refocusEndRef.current || phase === "ABORT_CONFIRM") return
        refocusEndRef.current = false
        ;(endButtonRef.current ?? screenButtonRef.current)?.focus({ preventScroll: true })
    }, [phase])

    const setTrialState = useCallback((next: TrialState) => {
        trialRef.current = next
        setTrial(next)
    }, [])

    const setPending = useCallback((value: boolean) => {
        endPendingRef.current = value
        setEndPending(value)
    }, [])

    // --- the end of the run ------------------------------------------------------------------

    const finish = useCallback((aborted: boolean) => {
        disarmGuard()
        wakeLock.release()
        setPending(false)
        const end: WpEndRecord = {
            kind: "end",
            materialVersion: wpMaterialVersion(locale),
            uiLanguage: locale,
            cueMapping: design.cueMapping,
            sunSide: design.sunSide,
            seed: run.seed,
            blocks: prepared.blocks,
            aborted,
            abortPhase: aborted ? abortPhaseRef.current : null,
            ...interruptRef.current,
            repeat,
            reloadRestart: run.reloadRestart,
            durationSec: mainStartRef.current !== null ? Math.round((performance.now() - mainStartRef.current) / 1000) : null
        }
        recordsRef.current = [...recordsRef.current, end]
        // on /try the next start draws a new sequence; in a session the seed
        // stays for the session run (never drawn anew after an end)
        if (!isSession) wpClearRun(tabStore(), runKey)
        if (aborted || interruptRef.current.interrupted) {
            go("COMPLETE")
            onCompleteRef.current(recordsRef.current)
            return
        }
        go("DONE")
    }, [design, disarmGuard, go, isSession, locale, prepared, repeat, run, runKey, setPending, wakeLock])

    // --- the trials --------------------------------------------------------------------------

    const record = useCallback((state: TrialState, result: WpResult, response: WpWeather | null, rtMs: number | null, method: WpInputMethod | null, technicalReason: WpInterruptReason | null) => {
        const practiceItem = state.stage === "practice" ? prepared.practice[state.index] : null
        const mainItem = state.stage === "main" ? prepared.blocks[state.block - 1]?.[state.index] : null
        if (!practiceItem && !mainItem) return
        const entry: WpTrialRecord = {
            kind: "trial",
            phase: state.stage,
            isPractice: state.stage === "practice",
            block: state.block,
            position: state.index + 1,
            code: mainItem ? mainItem.code : 0,
            place: practiceItem ? practiceItem.place : null,
            outcome: (practiceItem ?? mainItem)!.outcome,
            result,
            response,
            rtMs,
            inputMethod: method,
            earlyPresses: earlyRef.current,
            technicalReason
        }
        // a practice question shown again replaces its earlier record
        recordsRef.current = [
            ...recordsRef.current.filter((item) => !(item.kind === "trial" && item.phase === entry.phase && item.block === entry.block && item.position === entry.position)),
            entry
        ]
    }, [prepared])

    const startTrial = useCallback((stage: Stage, block: number, index: number) => {
        presentationRef.current += 1
        onsetRef.current = null
        earlyRef.current = 0
        setTrialState({ stage, block, index, step: "fixation", result: null, response: null })
        go("TRIAL")
    }, [go, setTrialState])

    // the start of a block: the guard records the window, the screen stays on
    const startBlock = useCallback((block: number) => {
        armGuard()
        wakeLock.request()
        startTrial("main", block, 0)
        if (document.hidden) interruptHandlerRef.current("hidden")
    }, [armGuard, startTrial, wakeLock])

    // an answer or the limit ends the cards and the answer areas at once:
    // the weather of the trial follows
    const finishTrial = useCallback((result: "answer" | "timeout", response: WpWeather | null, atMs: number | null, method: WpInputMethod | null) => {
        const state = trialRef.current
        if (answeredRef.current === presentationRef.current || state.step !== "response") return
        const onset = onsetRef.current
        if (result === "answer" && onset === null) return
        answeredRef.current = presentationRef.current
        let rt = result === "answer" && onset !== null && atMs !== null ? Math.max(0, Math.round(atMs - onset)) : null
        let final: "answer" | "timeout" = result
        // an answer after the limit (a late event) is no answer
        if (rt !== null && rt > WP_TIMING.RESPONSE_LIMIT_MS) {
            final = "timeout"
            rt = null
        }
        record(state, final, final === "answer" ? response : null, rt, final === "answer" ? method : null, null)
        setTrialState({ ...state, step: "feedback", result: final, response: final === "answer" ? response : null })
    }, [record, setTrialState])

    // after a trial: the next one, the pause after a block, the end of the
    // practice or of the run
    const proceed = useCallback(() => {
        const state = trialRef.current
        if (state.index + 1 < lengthOf(state.stage)) {
            startTrial(state.stage, state.block, state.index + 1)
            return
        }
        if (state.stage === "practice") {
            // the frame's practice label goes off now
            reportPracticeEnded()
            go("PRACTICE_DONE")
            return
        }
        if (state.block < WP_STRUCTURE.BLOCKS) {
            disarmGuard()
            wakeLock.release()
            setNextBlock(state.block + 1)
            go("PAUSE")
            return
        }
        finish(false)
    }, [disarmGuard, finish, go, startTrial, wakeLock])

    const advance = useCallback(() => {
        const state = trialRef.current
        const lastOfRun = state.stage === "main" && state.block === WP_STRUCTURE.BLOCKS && state.index + 1 >= WP_STRUCTURE.BLOCK_TRIALS
        // "End task" during the trial: its dialog now (not after the last one)
        if (endPendingRef.current && !lastOfRun) {
            setPending(false)
            abortPhaseRef.current = state.stage === "practice" ? "practice" : "main"
            if (state.stage === "main") {
                // the guard stops at its first report: off during the dialog, on again after it
                disarmGuard()
                dialogResumeRef.current = () => {
                    armGuard()
                    proceed()
                }
            } else {
                dialogResumeRef.current = proceed
            }
            go("ABORT_CONFIRM")
            return
        }
        setPending(false)
        proceed()
    }, [armGuard, disarmGuard, go, proceed, setPending])
    // the blank's timer calls the latest advance, so only a new step re-arms the timers
    const advanceRef = useRef(advance)
    useEffect(() => {
        advanceRef.current = advance
    }, [advance])

    // the fixation, the limit from the cards' onset, the weather, the blank;
    // armed once per step (a re-render of the page never restarts them)
    useEffect(() => {
        if (phase !== "TRIAL") return
        if (trial.step === "fixation") {
            const timer = window.setTimeout(() => {
                const state = trialRef.current
                if (phaseRef.current !== "TRIAL" || state.step !== "fixation") return
                setTrialState({ ...state, step: "response" })
            }, WP_TIMING.FIXATION_MS)
            return () => window.clearTimeout(timer)
        }
        if (trial.step === "response") {
            let timer = 0
            const arm = () => {
                const onset = onsetRef.current ?? performance.now()
                const elapsed = performance.now() - onset
                if (elapsed >= WP_TIMING.RESPONSE_LIMIT_MS) {
                    finishTrial("timeout", null, null, null)
                    return
                }
                timer = window.setTimeout(arm, WP_TIMING.RESPONSE_LIMIT_MS - elapsed)
            }
            arm()
            return () => window.clearTimeout(timer)
        }
        if (trial.step === "feedback") {
            const timer = window.setTimeout(() => {
                const state = trialRef.current
                if (phaseRef.current !== "TRIAL" || state.step !== "feedback") return
                setTrialState({ ...state, step: "blank" })
            }, WP_TIMING.FEEDBACK_MS)
            return () => window.clearTimeout(timer)
        }
        const timer = window.setTimeout(() => {
            if (phaseRef.current === "TRIAL" && trialRef.current.step === "blank") advanceRef.current()
        }, WP_TIMING.BLANK_MS)
        return () => window.clearTimeout(timer)
    }, [finishTrial, phase, setTrialState, trial])

    // the cards' onset: the commit, then their first frame
    useLayoutEffect(() => {
        if (phase !== "TRIAL" || trial.step !== "response") return
        onsetRef.current = performance.now()
        const presentation = presentationRef.current
        const frame = requestAnimationFrame((timestamp) => {
            if (presentationRef.current === presentation && answeredRef.current !== presentation) onsetRef.current = timestamp
        })
        return () => cancelAnimationFrame(frame)
    }, [phase, trial])

    // the closing line, then the result
    useEffect(() => {
        if (phase !== "DONE") return
        const timer = window.setTimeout(() => {
            go("COMPLETE")
            onCompleteRef.current(recordsRef.current)
        }, WP_TIMING.DONE_MS)
        return () => window.clearTimeout(timer)
    }, [go, phase])

    // --- interruptions --------------------------------------------------------------------------

    // a main trial: the run ends; the trial on screen is technically invalid
    // (an answer it had is discarded), never shown again
    const interruptMain = useCallback((reason: WpInterruptReason) => {
        if (phaseRef.current !== "TRIAL" || trialRef.current.stage !== "main") return
        const state = trialRef.current
        answeredRef.current = presentationRef.current
        record(state, "technical", null, null, null, reason)
        interruptRef.current = {
            interrupted: true,
            interruptReason: reason,
            interruptTrial: (state.block - 1) * WP_STRUCTURE.BLOCK_TRIALS + state.index + 1
        }
        blurInterruptRef.current = reason === "blur" ? { state, at: performance.now() } : null
        setInterruptReason(reason)
        disarmGuard()
        wakeLock.release()
        setPending(false)
        go("INTERRUPTED")
    }, [disarmGuard, go, record, setPending, wakeLock])

    // a tab or app switch blurs the window first: a hidden page right after
    // an interruption by "blur" records the cause "hidden" (the trial and
    // the run end as before)
    const hiddenAfterBlur = useCallback(() => {
        const blurred = blurInterruptRef.current
        blurInterruptRef.current = null
        if (!blurred || phaseRef.current !== "INTERRUPTED") return
        if (wpCauseAfterHidden("blur", performance.now() - blurred.at) !== "hidden") return
        record(blurred.state, "technical", null, null, null, "hidden")
        interruptRef.current = { ...interruptRef.current, interruptReason: "hidden" }
        setInterruptReason("hidden")
    }, [record])

    // a practice trial: it pauses and is shown again
    const pausePractice = useCallback(() => {
        if (phaseRef.current !== "TRIAL" || trialRef.current.stage !== "practice") return
        answeredRef.current = presentationRef.current
        setPending(false)
        go("PRACTICE_PAUSED")
    }, [go, setPending])

    const onInterruption = useCallback((reason: WpInterruptReason) => {
        if (phaseRef.current !== "TRIAL") return
        if (trialRef.current.stage === "main") {
            interruptMain(reason)
            return
        }
        // the practice is not guarded against window changes
        if (reason === "hidden" || reason === "blur") pausePractice()
    }, [interruptMain, pausePractice])
    useEffect(() => {
        interruptHandlerRef.current = onInterruption
    }, [onInterruption])

    useEffect(() => {
        const onVisibility = () => {
            if (document.hidden) {
                interruptHandlerRef.current("hidden")
                hiddenAfterBlur()
            } else {
                wakeLock.renew()
            }
        }
        const onBlur = (event: FocusEvent) => {
            if (event.target === window) interruptHandlerRef.current("blur")
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
        }
    }, [hiddenAfterBlur, wakeLock])
    useEffect(() => () => wakeLock.release(), [wakeLock])

    // --- answers -------------------------------------------------------------------------------

    // otherHeld: a new press while the other answer key is still down
    const respond = useCallback((side: WpSide, method: WpInputMethod, timeStamp: number, otherHeld = false) => {
        if (phaseRef.current !== "TRIAL") return
        if (trialRef.current.step !== "response" || answeredRef.current === presentationRef.current) return
        const onset = onsetRef.current
        // nothing before the cards' commit, nothing older than their onset
        if (onset === null || timeStamp < onset - 1) return
        // the first 150 ms, or a press while the other key is held: discarded and counted
        if (otherHeld || timeStamp - onset < WP_TIMING.MIN_RT_MS) {
            earlyRef.current += 1
            return
        }
        finishTrial("answer", weatherOfSide(side, design.sunSide), timeStamp, method)
    }, [design, finishTrial])

    // F and J: only a new press (a key held from before must be released
    // first), and none while the other key is still held
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return
            const fresh = keyGuard.keyDown(event)
            if (phaseRef.current !== "TRIAL") return
            // Space keeps its press on a focused screen button ("End task");
            // the answer areas never take a key
            const spaceOnButton = (event.key === " " || event.key === "Spacebar") && event.target instanceof Element && event.target.closest("button") !== null && event.target.closest("[data-wp-area]") === null
            if (SCROLL_KEYS.has(event.key) && !spaceOnButton) event.preventDefault()
            const key = keyToken(event)
            if (key !== "f" && key !== "j") return
            event.preventDefault()
            if (!fresh) return
            respond(key === "f" ? "left" : "right", "key", event.timeStamp, keyGuard.isOtherHeld(event, isAnswerKey))
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [keyGuard, respond])

    // touch, pen and mouse answer on the press itself
    const onAreaPointerDown = (side: WpSide) => (event: React.PointerEvent<HTMLButtonElement>) => {
        if (event.pointerType === "mouse" && event.button !== 0) return
        event.preventDefault()
        respond(side, inputMethodOf(event.pointerType), event.timeStamp)
    }
    // a click without a pointer press before it (assistive technology)
    const onAreaClick = (side: WpSide) => (event: React.MouseEvent<HTMLButtonElement>) => {
        if (event.detail !== 0) return
        respond(side, "key", event.timeStamp)
    }

    // --- the buttons of the screens -------------------------------------------------------------

    const onStartPractice = () => {
        if (!isArmed() || document.hidden) return
        startTrial("practice", 0, 0)
    }
    const onStartMain = () => {
        if (!isArmed() || document.hidden) return
        // from here on the run counts as started on this device and in this tab
        setRepeatMarker(markerKey)
        wpWriteRun(tabStore(), runKey, { seed: run.seed, started: true })
        mainStartRef.current = performance.now()
        startBlock(1)
    }
    const onContinuePause = () => {
        if (!isArmed() || document.hidden) return
        startBlock(nextBlock)
    }
    const onContinuePractice = () => {
        if (!isArmed() || document.hidden) return
        startTrial("practice", 0, trialRef.current.index)
    }
    const onFinishInterrupted = () => {
        if (isArmed()) finish(false)
    }
    // "End task": during a trial after that trial, elsewhere at once
    const onAskEnd = () => {
        const now = phaseRef.current
        if (now === "ABORT_CONFIRM" || now === "DONE" || now === "COMPLETE" || now === "INTERRUPTED") return
        if (now === "TRIAL") {
            setPending(true)
            return
        }
        abortPhaseRef.current = now === "START" ? "start" : now === "PAUSE" ? "pause" : "practice"
        dialogResumeRef.current = () => go(now)
        go("ABORT_CONFIRM")
    }
    const onCancelEnd = () => {
        if (!isArmed()) return
        refocusEndRef.current = true
        dialogResumeRef.current()
    }
    const onConfirmEnd = () => {
        if (isArmed()) finish(true)
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const onTrial = phase === "TRIAL"
    const practiceItem = onTrial && trial.stage === "practice" ? prepared.practice[trial.index] : null
    const mainItem = onTrial && trial.stage === "main" ? prepared.blocks[trial.block - 1]?.[trial.index] : null
    const combination = mainItem ? wpCombinationByCode(mainItem.code) : null
    const showCards = onTrial && (trial.step === "response" || trial.step === "feedback")
    const places: Array<WpSymbol | "star" | null> = !showCards
        ? [null, null, null, null]
        : practiceItem
            ? [0, 1, 2, 3].map((place) => (place === practiceItem.place ? "star" : null))
            : combination ? cardsOf(mapping, combination.cues) : [null, null, null, null]
    const feedback = onTrial && trial.step === "feedback"
    const outcome = (practiceItem ?? mainItem)?.outcome ?? null
    const responding = onTrial && trial.step === "response"
    const mainPosition = trial.stage === "main" ? (trial.block - 1) * WP_STRUCTURE.BLOCK_TRIALS + trial.index + 1 : 0
    const practiceStage = (onTrial && trial.stage === "practice") || phase === "PRACTICE_PAUSED"
    const feedbackKind = !feedback ? "off" : trial.result === "timeout" ? "timeout" : trial.response === outcome ? "hit" : "miss"

    const area = (side: WpSide) => {
        const weather = weatherOfSide(side, design.sunSide)
        return (
            <div key={side} className="flex flex-col items-center gap-1">
                <button
                    type="button"
                    tabIndex={-1}
                    disabled={!responding}
                    aria-hidden={responding ? undefined : true}
                    className={cn(
                        "flex min-h-[60px] w-full touch-manipulation select-none items-center justify-center gap-2 rounded-xl border-2 border-slate-400 bg-white px-2 text-base font-semibold text-slate-900 shadow-sm [forced-color-adjust:none] active:bg-slate-100",
                        !responding && "invisible"
                    )}
                    onPointerDown={onAreaPointerDown(side)}
                    onClick={onAreaClick(side)}
                    data-wp-area={side}
                    data-wp-area-weather={weather}
                >
                    <WeatherGlyph weather={weather} size={26} />
                    <WeatherName weather={weather} />
                </button>
                {/* the key under its answer where a keyboard is likely */}
                {keyboardLikely && <kbd className={cn("font-mono text-xs font-bold text-muted-foreground", !responding && "invisible")} data-wp-key={side}>{side === "left" ? "F" : "J"}</kbd>}
            </div>
        )
    }

    return (
        <div
            className="flex w-full max-w-2xl flex-col items-center gap-4"
            data-wp-phase={phase}
            data-wp-stage={onTrial || phase === "PRACTICE_PAUSED" ? trial.stage : undefined}
            data-wp-step={onTrial ? trial.step : undefined}
            data-wp-block={onTrial ? trial.block : phase === "PAUSE" ? nextBlock : undefined}
            data-wp-index={onTrial ? trial.index + 1 : undefined}
            data-wp-main-index={onTrial && trial.stage === "main" ? mainPosition : undefined}
            data-wp-code={responding && mainItem ? mainItem.code : undefined}
            data-wp-sun-side={design.sunSide}
            data-wp-mapping={design.cueMapping}
            data-wp-repeat={repeat ? "true" : undefined}
            data-wp-end-pending={endPending ? "true" : undefined}
        >
            {practiceStage && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-wp-start-screen="">
                    <p className="text-lg font-semibold">First, four practice trials with a star card. They are not scored.</p>
                    <p className="text-base text-foreground/85">
                        {keyboardLikely
                            ? <span>F stands for the left answer, J for the right one. You can also tap or click an answer.</span>
                            : <span>Tap the answer Sun or Rain.</span>}
                    </p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartPractice} data-wp-start="">Start 4 practice trials</Button>
                </div>
            )}

            {/* one stage for every trial: the counter, the four places, the
                weather line and the answer areas keep their places */}
            {onTrial && (
                <div className="flex flex-col items-center gap-3" style={{ width: `${STAGE_WIDTH_PX}px` }} data-wp-stage-box="">
                    {/* two lines of room: the counter wraps on narrow screens without moving the cards */}
                    <div role="status" className="flex min-h-[2.5rem] w-[min(320px,calc(100vw-32px))] items-end justify-center text-center text-sm font-medium leading-snug text-muted-foreground" data-wp-progress="">
                        {trial.stage === "practice"
                            ? <span><span>Practice trial </span>{trial.index + 1}<span> of 4</span></span>
                            : <span><span>Prediction </span>{mainPosition}<span> of 112</span></span>}
                    </div>
                    <div className="relative" aria-hidden="true">
                        <div className="flex" style={{ gap: `${WP_CARD_GAP_PX}px` }} data-wp-cards="">
                            {places.map((symbol, place) => <Place key={place} symbol={symbol} place={place} />)}
                        </div>
                        {/* an SVG dot in the text colour: forced colours (high contrast) keep it visible */}
                        {trial.step === "fixation" && (
                            <svg viewBox="0 0 8 8" width="8" height="8" aria-hidden="true" focusable="false" className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-foreground" data-wp-fixation="">
                                <circle cx="4" cy="4" r="4" fill="currentColor" />
                            </svg>
                        )}
                    </div>
                    {/* the weather of the trial; the line keeps its height, so nothing moves */}
                    <div role="status" className="flex min-h-[4.75rem] w-[min(320px,calc(100vw-32px))] flex-col items-center justify-center gap-1 text-center" data-wp-feedback={feedbackKind} data-wp-outcome={feedback && outcome ? outcome : undefined}>
                        {feedback && outcome && (
                            <>
                                <p className="flex items-center justify-center gap-2 text-lg font-bold leading-tight text-foreground">
                                    <WeatherGlyph weather={outcome} size={32} />
                                    {outcome === "S" ? <span>Today: Sun</span> : <span>Today: Rain</span>}
                                </p>
                                <p className="text-base font-semibold leading-snug text-foreground/85">
                                    {feedbackKind === "timeout"
                                        ? <span>No prediction made</span>
                                        : feedbackKind === "hit"
                                            ? <span>Your prediction was right</span>
                                            : <span>It turned out differently today</span>}
                                </p>
                            </>
                        )}
                    </div>
                    <div className="grid w-full grid-cols-2 gap-2" data-wp-areas="">
                        {area("left")}
                        {area("right")}
                    </div>
                </div>
            )}

            {phase === "PRACTICE_DONE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-wp-practice-done="">
                    <p className="text-lg font-semibold">The practice is over. Now 112 predictions follow with four other cards.</p>
                    <p className="text-base leading-relaxed text-foreground/85">After every prediction you see the weather of that day. After 28, 56 and 84 predictions there is a pause.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartMain} data-wp-start-main="">Start 112 predictions</Button>
                </div>
            )}

            {phase === "PAUSE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-wp-pause={nextBlock}>
                    {/* the owner's wording; no block number (the only progress is "Prediction n of 112") */}
                    <p role="status" className="text-lg font-semibold">Pause. When you are ready, press “Continue”.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onContinuePause} data-wp-continue="">Continue</Button>
                </div>
            )}

            {phase === "PRACTICE_PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-wp-practice-paused="">
                    <p role="status" className="text-lg font-semibold">The practice paused because the page was in the background or another window was in front. This practice trial is shown again.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onContinuePractice} data-wp-continue-practice="">Continue</Button>
                </div>
            )}

            {phase === "INTERRUPTED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-wp-interrupted={interruptReason ?? ""}>
                    <p role="alert" className="text-lg font-semibold">Run interrupted</p>
                    <p className="text-base leading-relaxed text-foreground/85">The page was in the background, another window was in front, or the window size or zoom changed during a prediction. This run therefore ends here and is not part of the class results.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onFinishInterrupted} data-wp-finish-interrupted="">Continue</Button>
                </div>
            )}

            {phase === "ABORT_CONFIRM" && (
                <div role="alertdialog" aria-labelledby="wp-end-question" className="flex max-w-xl flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-center" data-wp-confirm-end="">
                    <p id="wp-end-question" className="text-base font-semibold">The run will remain incomplete and will give no learning curve. End the task?</p>
                    <div className="flex flex-wrap justify-center gap-2">
                        <Button autoFocus variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onCancelEnd} data-wp-confirm-end-no="">Continue</Button>
                        <Button variant="destructive" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onConfirmEnd} data-wp-confirm-end-yes="">End task</Button>
                    </div>
                </div>
            )}

            {phase === "DONE" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold" data-wp-done="">Done. Thank you.</p>
            )}

            {/* the only way out, on every screen up to the end; during a trial
                its dialog follows after that trial */}
            {phase !== "ABORT_CONFIRM" && phase !== "DONE" && phase !== "INTERRUPTED" && (
                <Button
                    ref={endButtonRef}
                    variant="ghost"
                    size="sm"
                    aria-pressed={endPending ? true : undefined}
                    className={cn("min-h-[44px] text-muted-foreground", endPending && "bg-muted text-foreground ring-2 ring-ring")}
                    onKeyDown={ignoreRepeat}
                    onClick={onAskEnd}
                    data-wp-end-task=""
                >
                    End task
                </Button>
            )}
        </div>
    )
}

// --- summary --------------------------------------------------------------------------------

function formatNumber(value: number | null, locale: string, digits = 1): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: digits }).format(value)
}

function formatSigned(value: number | null, locale: string): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    const text = new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 1 }).format(Math.abs(value))
    return value > 0 ? `+${text}` : value < 0 ? `−${text}` : text
}

// the person's own curve: the four block values on a fixed 0-100 axis with
// the 50 % line (a block without a value stays open)
const OwnCurve = ({ values }: { values: Array<number | null> }) => {
    const width = 300
    const height = 160
    const left = 34
    const right = 12
    const top = 10
    const bottom = 26
    const x = (index: number) => left + ((width - left - right) * index) / (values.length - 1)
    const y = (value: number) => top + ((height - top - bottom) * (100 - value)) / 100
    const points = values.map((value, index) => (value === null ? null : { x: x(index), y: y(value) }))
    const segments: string[] = []
    points.forEach((point, index) => {
        const previous = index > 0 ? points[index - 1] : null
        if (point && previous) segments.push(`M${previous.x},${previous.y}L${point.x},${point.y}`)
    })
    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full max-w-[320px] text-foreground" role="img" aria-labelledby="wp-own-curve-title" data-wp-own-curve="">
            <title id="wp-own-curve-title">Your choices of the more frequent category per block</title>
            {[0, 50, 100].map((tick) => (
                <g key={tick}>
                    <line x1={left} x2={width - right} y1={y(tick)} y2={y(tick)} stroke="currentColor" strokeOpacity={tick === 50 ? 0.55 : 0.15} strokeDasharray={tick === 50 ? "4 3" : undefined} />
                    <text x={left - 6} y={y(tick) + 4} textAnchor="end" fontSize="11" fill="currentColor" fillOpacity="0.7">{tick}</text>
                </g>
            ))}
            <path d={segments.join("")} fill="none" stroke="currentColor" strokeWidth="2.2" />
            {points.map((point, index) => (
                <g key={index}>
                    {point && <circle cx={point.x} cy={point.y} r="4.5" fill="currentColor" />}
                    <text x={x(index)} y={height - 8} textAnchor="middle" fontSize="11" fill="currentColor" fillOpacity="0.75">{index + 1}</text>
                </g>
            ))}
        </svg>
    )
}

// a symbol's name for screen readers (the glyphs are aria-hidden)
const SymbolName = ({ symbol }: { symbol: WpSymbol }) => (
    symbol === "circle" ? <span>circle</span> : symbol === "triangle" ? <span>triangle</span> : symbol === "square" ? <span>square</span> : <span>plus</span>
)

// the cards of a combination with the person's own symbols, small; screen
// readers read the symbols' names ("circle, square")
const MiniPlaces = ({ cards }: { cards: Array<WpSymbol | null> }) => (
    <>
        <span className="inline-flex gap-1 align-middle" aria-hidden="true">
            {cards.map((symbol, place) => (
                <span key={place} className={cn("inline-flex h-6 w-6 items-center justify-center rounded border [forced-color-adjust:none]", symbol ? "border-slate-400 bg-white" : "border-dashed border-slate-300 bg-transparent")}>
                    {symbol && <SymbolGlyph symbol={symbol} size={16} />}
                </span>
            ))}
        </span>
        <span className="sr-only" data-wp-row-name="">
            {cards.filter((symbol): symbol is WpSymbol => symbol !== null).map((symbol, index) => (
                <React.Fragment key={symbol}>{index > 0 && <span>, </span>}<SymbolName symbol={symbol} /></React.Fragment>
            ))}
        </span>
    </>
)

// the table, the more sunny combinations first
const TABLE_ROWS = [...WP_COMBINATIONS].sort((a, b) => (b.sunCount - a.sunCount) || (a.code - b.code))

// "View the probability table": the person's own symbols and all 14 combinations
const ProbabilityTable = ({ summary }: { summary: WpSummary }) => {
    const locale = useLocale()
    const mapping = parseCueMapping(summary.cueMapping)
    const answers = wpAnswersByCombination(summary)
    return (
        <details className="rounded-xl border border-border/80 bg-muted/30 px-4 py-3" data-wp-table="">
            <summary className="cursor-pointer text-sm font-medium">View the probability table</summary>
            <div className="mt-3 space-y-3">
                {/* a run that ended before the 112th prediction saw some combinations less often */}
                {summary.complete
                    ? <p className="text-sm leading-relaxed text-foreground/85" data-wp-table-intro="complete">Every combination appeared 8 times. The table shows how often it was followed by sun, which weather was more frequent and how you predicted it. The cards are in the same places as on your screen.</p>
                    : <p className="text-sm leading-relaxed text-foreground/85" data-wp-table-intro="incomplete">Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.</p>}
                {/* the person's own assignment of the symbols to the internal cues */}
                {mapping && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm" data-wp-own-mapping="">
                        <span className="font-medium">Your symbols for cues 1 to 4:</span>
                        {mapping.map((symbol, index) => (
                            <span key={symbol} className="inline-flex items-center gap-1" data-wp-own-cue={index + 1}>
                                <span className="font-mono text-xs text-muted-foreground">{index + 1}</span>
                                <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-400 bg-white [forced-color-adjust:none]"><SymbolGlyph symbol={symbol} size={16} /></span>
                                <span className="sr-only"><SymbolName symbol={symbol} /></span>
                            </span>
                        ))}
                    </div>
                )}
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[320px] border-collapse text-sm tabular-nums" data-wp-table-rows="">
                        <thead>
                            <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                <th scope="col" className="py-1 pr-2 font-medium">Cards</th>
                                <th scope="col" className="px-2 py-1 font-medium">Sun of 8</th>
                                <th scope="col" className="px-2 py-1 font-medium">More frequent</th>
                                <th scope="col" className="py-1 pl-2 font-medium">Your predictions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {TABLE_ROWS.map((combination) => {
                                const own = answers.get(combination.code)
                                return (
                                    <tr key={combination.code} className="border-b border-border/40 align-middle" data-wp-row={combination.bits}>
                                        <td className="py-1.5 pr-2">{mapping ? <MiniPlaces cards={cardsOf(mapping, combination.cues)} /> : combination.bits}</td>
                                        <td className="whitespace-nowrap px-2 py-1.5">{combination.sunCount}<span> (</span>{formatNumber(combination.pSun * 100, locale)}<span>&nbsp;%)</span></td>
                                        <td className="px-2 py-1.5">
                                            {combination.majority === "S"
                                                ? <span className="inline-flex items-center gap-1 font-medium"><WeatherGlyph weather="S" size={18} /><span>Sun</span></span>
                                                : combination.majority === "R"
                                                    ? <span className="inline-flex items-center gap-1 font-medium"><WeatherGlyph weather="R" size={18} /><span>Rain</span></span>
                                                    // the specification's tie sentence
                                                    : <span className="text-xs leading-snug text-foreground/80" data-wp-tie="">For this combination both kinds of weather are equally frequent.</span>}
                                        </td>
                                        <td className="whitespace-nowrap py-1.5 pl-2 text-foreground/85">
                                            {own ? <><span>Sun </span>{own.sun}<span> · Rain </span>{own.rain}{own.none > 0 && <><span> · none </span>{own.none}</>}</> : NO_VALUE}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </details>
    )
}

const SummaryComp = ({ summary }: { summary: WpSummary; shared?: boolean }) => {
    const locale = useLocale()
    const nonTieValid = wpParsePipe(summary.nonTieValidByBlock, WP_STRUCTURE.BLOCKS)
    const majCorrect = wpParsePipe(summary.majCorrectByBlock, WP_STRUCTURE.BLOCKS)
    const curve = [summary.majB1, summary.majB2, summary.majB3, summary.majB4]
    const tie0110 = wpParsePipe(summary.tie0110, 3)
    const tie1001 = wpParsePipe(summary.tie1001, 3)
    const tieTotal = (index: number) => (tie0110[index] ?? 0) + (tie1001[index] ?? 0)

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Probabilistic category learning: weather prediction</p>

            {summary.aborted && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-wp-personal="aborted">You ended the task early. This run gives no learning curve.</p>
            )}
            {summary.interrupted && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-wp-personal="interrupted">The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during a prediction. It is not part of the class results; your values describe this run only.</p>
            )}
            {summary.repeat && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-wp-personal="repeat">This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.</p>
            )}

            <div className="space-y-2" data-wp-curve={summary.curveEvaluable ? "complete" : "incomplete"}>
                <p className="text-base font-semibold text-foreground">Choice of the more frequent category</p>
                {/* the figure only for a learning curve (all four blocks, at
                    least 18 in each); an ended, interrupted or too short run
                    keeps its counts per block */}
                {summary.curveEvaluable && <OwnCurve values={curve} />}
                <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-foreground/85">
                    {curve.map((value, index) => (
                        <li key={index} className="tabular-nums" data-wp-block-result={index + 1}>
                            <span>Block </span>{index + 1}<span>: </span>
                            {value !== null
                                ? <>{majCorrect[index] ?? NO_VALUE}<span> of </span>{nonTieValid[index] ?? NO_VALUE}<span> (</span>{formatNumber(value, locale)}<span>&nbsp;%)</span></>
                                : <span>no value</span>}
                        </li>
                    ))}
                </ul>
                {!summary.curveEvaluable && !summary.aborted && !summary.interrupted && (
                    // the specification's sentence
                    <p className="text-sm leading-relaxed text-foreground/85" data-wp-curve-missing="">No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.</p>
                )}
                <p className="text-xs leading-relaxed text-muted-foreground">The twelve combinations with a more frequent category are counted: a prediction fits when it names the category that is more frequent for these cards, whatever the weather of that day.</p>
            </div>

            <SummaryGrid>
                <SummaryTile label="Block 4 minus block 1" value={formatSigned(summary.majDelta, locale)} unit="points" emphasis sub={<span>choice of the more frequent category</span>} />
                {/* the weather hits only for a complete run with at least 84 answered predictions */}
                <SummaryTile
                    label="Hits on the actual weather"
                    value={summary.weatherEvaluable ? formatNumber(summary.weatherPct, locale) : NO_VALUE}
                    unit="%"
                    sub={summary.weatherEvaluable
                        ? <>{summary.weatherHits}<span> of </span>{summary.weatherValid}<span> answered predictions</span></>
                        : <span>only for a complete run with at least 84 answered predictions</span>}
                />
                <SummaryTile label="No prediction in time" value={summary.omissions} sub={<><span>of </span>{summary.mainShown}<span> predictions shown</span></>} />
            </SummaryGrid>

            <div className="space-y-1 text-sm leading-relaxed text-foreground/85" data-wp-weather="">
                <p>
                    <span>Always choosing the more frequent category (and one fixed choice on the two 50/50 combinations) hits exactly 76 of 112 days, </span>{formatNumber(WP_MAJORITY_RULE_PCT, locale)}<span>&nbsp;%, with every prepared sequence: a good prediction can still be wrong on a single day.</span>
                </p>
                {/* only a complete run has all 16 predictions on the two 50/50 combinations */}
                {summary.complete && (
                    <p data-wp-ties="">
                        <span>On the two 50/50 combinations (16 predictions): Sun </span>{tieTotal(0)}<span>, Rain </span>{tieTotal(1)}<span>, no prediction </span>{tieTotal(2)}<span>.</span>
                    </p>
                )}
            </div>

            <p className="text-sm leading-relaxed text-foreground/85">These values describe this one run. They are not a diagnosis or a grade, and they do not measure memory ability.</p>

            <ProbabilityTable summary={summary} />
        </div>
    )
}

// --- the projector's table after the reveal -----------------------------------------------------

// the cue numbers in their slots (every student had their own symbols);
// screen readers read the cues present ("Cues 1, 2")
const CueSlots = ({ cues }: { cues: readonly boolean[] }) => {
    const present = cues.flatMap((on, index) => (on ? [index + 1] : []))
    return (
        <>
            <span className="inline-flex gap-[0.4em] align-middle" aria-hidden="true">
                {cues.map((on, index) => (
                    <span key={index} className={cn("inline-flex h-[1.45em] w-[1.45em] items-center justify-center rounded-md border-2 text-[0.9em] font-bold leading-none", on ? "border-slate-800 bg-slate-800 text-white" : "border-dashed border-slate-300 text-slate-300")}>
                        {index + 1}
                    </span>
                ))}
            </span>
            <span className="sr-only" data-wp-projector-row-name="">{present.length === 1 ? <span>Cue </span> : <span>Cues </span>}{present.join(", ")}</span>
        </>
    )
}

const ProjectorTableComp = () => {
    const locale = useLocale()
    return (
        <div className="space-y-[1.2vmin] text-slate-900" data-wp-projector-table="">
            <p className="text-[clamp(0.8rem,1.7vmin,1.3rem)] leading-snug">Every student had their own symbols for cues 1 to 4 (24 balanced assignments); their personal result shows their own. Each combination appeared 8 times; 56 days were sunny and 56 rainy.</p>
            <table className="w-full border-collapse text-[clamp(0.78rem,1.6vmin,1.3rem)] leading-tight tabular-nums">
                <thead>
                    <tr className="border-b border-slate-300 text-left text-slate-600">
                        <th scope="col" className="py-[0.25vmin] pr-3 font-medium">Cues present</th>
                        <th scope="col" className="px-3 py-[0.25vmin] font-medium">Sun of 8</th>
                        <th scope="col" className="px-3 py-[0.25vmin] font-medium">P(sun)</th>
                        <th scope="col" className="py-[0.25vmin] pl-3 font-medium">More frequent</th>
                    </tr>
                </thead>
                <tbody>
                    {TABLE_ROWS.map((combination) => (
                        <tr key={combination.code} className="border-b border-slate-100" data-wp-projector-row={combination.bits}>
                            <td className="py-[0.15vmin] pr-3"><CueSlots cues={combination.cues} /></td>
                            <td className="px-3 py-[0.15vmin]">{combination.sunCount}</td>
                            <td className="whitespace-nowrap px-3 py-[0.15vmin]">{formatNumber(combination.pSun * 100, locale)}<span>&nbsp;%</span></td>
                            <td className="py-[0.15vmin] pl-3">
                                {combination.majority === "S"
                                    ? <span className="inline-flex items-center gap-1 font-semibold"><WeatherGlyph weather="S" size="1.3em" /><span>Sun</span></span>
                                    : combination.majority === "R"
                                        ? <span className="inline-flex items-center gap-1 font-semibold"><WeatherGlyph weather="R" size="1.3em" /><span>Rain</span></span>
                                        : <span className="text-[0.85em] leading-snug text-slate-700">For this combination both kinds of weather are equally frequent.</span>}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <p className="text-[clamp(0.75rem,1.5vmin,1.1rem)] leading-snug text-slate-600">Cues 1 and 2 point towards rain, cues 3 and 4 towards sun, cues 1 and 4 most strongly. The weights −2, −1, +1 and +2 were only used to build the table: P(sun) = (4 + the sum of the weights) / 8.</p>
        </div>
    )
}

export const weatherPredictionTask: TaskNode<WeatherPredictionSettings, WpRecord, WpSummary> = {
    taskName: "weather_prediction",
    taskVersion: WEATHER_PREDICTION_TASK_VERSION,
    displayName: "Predicting the weather from cues",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Preview: PreviewComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    ProjectorPanel: { label: "View the probability table", labelKey: "pages.instructorSession.projector.taskPanel.weather_prediction", Component: ProjectorTableComp },
    computeSummary: (records) => computeWeatherPredictionSummary(records),
    validateConfig: () => ({})
}
