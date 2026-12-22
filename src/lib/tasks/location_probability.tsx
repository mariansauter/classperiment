"use client"
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { TaskNode } from "./registry"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import { reportTaskProgress } from "./taskProgress"
import { median } from "./taskMath"
import { PracticeBadge, PracticeNotice, PracticeTransition } from "./practice"
import {
    buildLplPlan,
    computeLplSummary,
    createRng,
    decideMount,
    LPL_DEFAULT_CONFIG,
    LPL_GEOMETRY,
    LPL_RULES,
    LPL_TASK_VERSION,
    LPL_TIMING,
    lplBoxSize,
    lplDesignTestTrials,
    lplItemPath,
    lplResponseOutcome,
    lplRunKey,
    readRunStore,
    validateLplConfig,
    writeRunStore,
    type LplConfig,
    type LplEndRecord,
    type LplPlan,
    type LplQuadrant,
    type LplRecord,
    type LplRunStore,
    type LplSummary,
    type LplTrialRecord,
    type StorageLike
} from "./locationProbabilityLogic"
import { useCoverPause } from "./useCoverPause"
import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useExperimentStore } from "@/lib/store"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

// Letter Search (location probability learning). Plan, layout, summary and
// run store live in locationProbabilityLogic.ts; this module only renders and
// times. Nothing a student sees before the final question mentions location,
// frequency or parts: the effect depends on the student not knowing.

// Fixed colours in both themes: the panel is a stimulus surface, not chrome
const PANEL_FILL = "#f4f4f5"
const PANEL_BORDER = "#a1a1aa"
const INK = "#18181b"
const FEEDBACK_GOOD = "#15803d"
const FEEDBACK_BAD = "#b91c1c"
const QUARTER_DIVIDER = `1.5px solid ${PANEL_BORDER}`

const FIXATION_PATH = "M 172 120 H 188 M 180 112 V 128"

// Below this content box nothing is drawn (the box would be unreadable)
const MIN_DRAW_W = 100
const MIN_DRAW_H = 80

// Final question: gap between the text and the 3:2 answer box, its width cap,
// and the width below which the confidence buttons stack. The buttons do not
// wrap their text, so the row is about 430 px wide in English and 580 px in
// German, plus 16 px padding; 640 leaves room for font differences.
const QUESTION_GAP_PX = 12
const QUESTION_MAX_WIDTH_PX = 720
const CONFIDENCE_STACK_BELOW_PX = 640

type LplRunnerPhase = "GET_READY" | "FIXATION" | "SEARCH" | "POST" | "PRACTICE_TRANSITION" | "QUESTION" | "CONFIDENCE" | "DONE"
type LplFeedback = "correct" | "wrong" | "slow" | null

// Rotated phone (useCoverPause): in these phases the trial at trialIdx starts
// again from its fixation cross, with the same display. The restart goes to
// FIXATION, never to GET_READY, whose timer measures the frame interval and
// resets the trial index. Every other phase holds: GET_READY and POST (the
// trial is recorded, the index moves on only when it ends) start their timer
// again in full, the practice-complete screen and the two questions wait.
const RESTART_PHASES: readonly LplRunnerPhase[] = ["FIXATION", "SEARCH"]

// QA hook values (data-lpl-phase on the runner root)
const PHASE_ATTRIBUTE: Record<LplRunnerPhase, string> = {
    GET_READY: "get-ready",
    FIXATION: "fixation",
    SEARCH: "search",
    POST: "post",
    PRACTICE_TRANSITION: "practice-transition",
    QUESTION: "question",
    CONFIDENCE: "confidence",
    DONE: "done"
}

// Measured content box of the runner root, plus the bottom strip kept free
// for the focus-loss pill
interface LplArea {
    w: number
    h: number
    reserve: number
}

// What the run store needs about the current run, kept in a ref
interface LplRunInfo {
    runKey: string
    richQuadrant: LplQuadrant
    priorTrainingTrials: number
    priorRuns: number
    // training trials completed in this mount
    trainingDone: number
    questionResumed: boolean
    seed: number
    // session run at mount (undefined on /try)
    runId: string | undefined
}

function isDrawable(area: LplArea): boolean {
    return area.w >= MIN_DRAW_W && area.h >= MIN_DRAW_H
}

// The accessor itself throws when site data is blocked (and in some preview
// panes), so it is wrapped too; the store functions catch the rest
function safeSessionStorage(): StorageLike | null {
    try {
        return typeof window === "undefined" ? null : window.sessionStorage
    } catch {
        return null
    }
}

function saveRun(
    info: LplRunInfo,
    status: LplRunStore["status"],
    questions?: { completedTrials: LplTrialRecord[]; frameMs: number | null }
) {
    const value: LplRunStore = {
        runKey: info.runKey,
        writtenAt: Date.now(),
        status,
        richQuadrant: info.richQuadrant,
        priorTrainingTrials: info.priorTrainingTrials,
        priorRuns: info.priorRuns,
        trainingDone: info.trainingDone,
        seed: info.seed,
        runId: info.runId
    }
    // the finished trials are kept only while the questions are open, so a
    // remount at the question can resume there
    if (questions) {
        value.completedTrials = questions.completedTrials
        value.frameMs = questions.frameMs
    }
    writeRunStore(safeSessionStorage(), value)
}

// A T lying on its side, drawn with the runner's own path
const TGlyph = ({ orientation, size = 40 }: { orientation: "left" | "right"; size?: number }) => (
    <svg
        viewBox="-16 -16 32 32"
        width={size}
        height={size}
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
    >
        <path d={lplItemPath("T", orientation, 0)} />
    </svg>
)

const InstructionsComp = ({ config }: { config: LplConfig }) => {
    const settings = validateLplConfig(config)
    const isTouchDevice = useTouchDevice()

    // Every sentence is its own element and no text shares a JSX line with a
    // component, so the German runtime copy matches without stray spaces
    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Letter Search</h3>
            <p>Each screen shows one T among several Ls. The T lies on its side.</p>
            <p>Find the T and decide which way its stem points.</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 grid grid-cols-2 gap-4 mt-4 shadow-inner">
                <div className="flex flex-col items-center gap-2 text-center">
                    <TGlyph orientation="left" />
                    <span className="font-bold">Stem points left</span>
                    {isTouchDevice ? (
                        <span className="text-sm text-muted-foreground">Tap the left button</span>
                    ) : (
                        <span className="font-mono text-sm">Press F</span>
                    )}
                </div>
                <div className="flex flex-col items-center gap-2 text-center">
                    <TGlyph orientation="right" />
                    <span className="font-bold">Stem points right</span>
                    {isTouchDevice ? (
                        <span className="text-sm text-muted-foreground">Tap the right button</span>
                    ) : (
                        <span className="font-mono text-sm">Press J</span>
                    )}
                </div>
            </div>
            <p>Answer as quickly as you can without making mistakes.</p>
            {settings.errorFeedback === 1 && (
                <p>A short message appears after a wrong or late answer.</p>
            )}
            <p>Look at the cross in the middle before each screen.</p>
            {isTouchDevice ? (
                <p>Rest your thumbs on the outer half of the two buttons and hold your phone the same way until the end.</p>
            ) : (
                <p>Keep your fingers on F and J.</p>
            )}
            <p>There are no breaks.</p>
            <PracticeNotice practiceTrials={settings.practiceTrials} />
        </div>
    )
}

// One row of letters without any quadrant structure, so the example cannot
// hint at a location: L 0°, L 90°, the T (stem right), L 180°, L 270°
const PREVIEW_ITEMS: { x: number; kind: "T" | "L"; rotation: number }[] = [
    { x: 20, kind: "L", rotation: 0 },
    { x: 60, kind: "L", rotation: 90 },
    { x: 100, kind: "T", rotation: 0 },
    { x: 140, kind: "L", rotation: 180 },
    { x: 180, kind: "L", rotation: 270 }
]

const PreviewComp = () => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="flex flex-col items-center gap-3">
            <svg viewBox="0 0 200 40" style={{ width: 220, maxWidth: "100%", height: "auto" }} aria-hidden="true">
                <rect x={0.75} y={0.75} width={198.5} height={38.5} rx={4} fill={PANEL_FILL} stroke={PANEL_BORDER} strokeWidth={1.5} />
                <g fill="none" stroke={INK} strokeWidth={LPL_GEOMETRY.STROKE}>
                    {PREVIEW_ITEMS.map((item) => (
                        <path
                            key={item.x}
                            d={lplItemPath(item.kind, "right", LPL_DEFAULT_CONFIG.lOffset)}
                            transform={`translate(${item.x} 20) rotate(${item.rotation})`}
                        />
                    ))}
                </g>
            </svg>
            <div className="flex justify-center gap-2 text-xs">
                <div className="flex items-center gap-2 rounded-md border border-primary/20 bg-primary/5 px-2 py-1">
                    <TGlyph orientation="left" size={20} />
                    {!isTouchDevice && <span className="font-mono font-bold">F</span>}
                    <span className="font-bold">Stem left</span>
                </div>
                <div className="flex items-center gap-2 rounded-md border border-primary/20 bg-primary/5 px-2 py-1">
                    <TGlyph orientation="right" size={20} />
                    {!isTouchDevice && <span className="font-mono font-bold">J</span>}
                    <span className="font-bold">Stem right</span>
                </div>
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Final questions
// ---------------------------------------------------------------------------

// Hover backgrounds of the answer buttons wait for a real pointer movement.
// The mouse usually rests where it last clicked (the practice transition, or
// the quarter before the confidence question), and a button appearing under
// it would look selected without any movement, which can steer the answer.
// Some browsers send a move event for a resting pointer when the layout
// changes, so the first position is only noted and a later event at another
// position switches hover on. Keyboard focus rings do not depend on this.
function useHoverAfterMove(): { hoverReady: boolean; onPointerMove: (event: React.PointerEvent) => void } {
    const [hoverReady, setHoverReady] = useState(false)
    const firstPointRef = useRef<{ x: number; y: number } | null>(null)

    const onPointerMove = useCallback((event: React.PointerEvent) => {
        const first = firstPointRef.current
        if (first === null) {
            firstPointRef.current = { x: event.clientX, y: event.clientY }
        } else if (event.clientX !== first.x || event.clientY !== first.y) {
            setHoverReady(true)
        }
    }, [])

    return { hoverReady, onPointerMove }
}

// "In which quarter did the T appear most often?" with a 3:2 box split into
// four buttons. The prompt takes focus so Tab reaches the first quarter; no
// quarter is focused by default, so Enter cannot answer by accident.
const QuestionScreen = ({ area, onAnswer }: { area: LplArea; onAnswer: (choice: LplQuadrant) => void }) => {
    const textRef = useRef<HTMLDivElement>(null)
    const promptRef = useRef<HTMLParagraphElement>(null)
    const [textHeight, setTextHeight] = useState(0)
    const { hoverReady, onPointerMove } = useHoverAfterMove()

    useEffect(() => {
        promptRef.current?.focus({ preventScroll: true })
    }, [])

    // the box takes the height the text leaves, so the text is measured
    useEffect(() => {
        const block = textRef.current
        if (!block) return
        const observer = new ResizeObserver((entries) => {
            const entry = entries[entries.length - 1]
            if (entry) setTextHeight(Math.ceil(entry.contentRect.height))
        })
        observer.observe(block)
        return () => observer.disconnect()
    }, [])

    const width = textHeight > 0
        ? Math.max(0, Math.floor(Math.min(
            area.w,
            (area.h - area.reserve - textHeight - QUESTION_GAP_PX) * 1.5,
            QUESTION_MAX_WIDTH_PX
        )))
        : 0
    const quarterClass = hoverReady
        ? "outline-none transition-colors hover:bg-[#e4e4e7] active:bg-[#d4d4d8] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        : "outline-none transition-colors active:bg-[#d4d4d8] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"

    return (
        <div
            className="absolute inset-x-0 top-0 flex flex-col items-center justify-center px-2"
            style={{ bottom: area.reserve, gap: QUESTION_GAP_PX }}
            onPointerMove={onPointerMove}
        >
            <div ref={textRef} className="flex max-w-md flex-col items-center gap-1 text-center">
                <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground">One last question</div>
                <p ref={promptRef} tabIndex={-1} className="text-lg font-semibold leading-snug outline-none">In which quarter did the T appear most often?</p>
                <p className="text-sm text-muted-foreground">Choose that quarter. If you are not sure, guess.</p>
            </div>
            {width > 0 && (
                <div
                    className="grid shrink-0 grid-cols-2 grid-rows-2 overflow-hidden rounded"
                    style={{ width, height: Math.floor(width / 1.5), background: PANEL_FILL, border: QUARTER_DIVIDER }}
                >
                    <button
                        type="button"
                        aria-label="Top left quarter"
                        data-lpl-answer="TL"
                        className={quarterClass}
                        style={{ borderRight: QUARTER_DIVIDER, borderBottom: QUARTER_DIVIDER }}
                        onClick={() => onAnswer("TL")}
                    />
                    <button
                        type="button"
                        aria-label="Top right quarter"
                        data-lpl-answer="TR"
                        className={quarterClass}
                        style={{ borderBottom: QUARTER_DIVIDER }}
                        onClick={() => onAnswer("TR")}
                    />
                    <button
                        type="button"
                        aria-label="Bottom left quarter"
                        data-lpl-answer="BL"
                        className={quarterClass}
                        style={{ borderRight: QUARTER_DIVIDER }}
                        onClick={() => onAnswer("BL")}
                    />
                    <button
                        type="button"
                        aria-label="Bottom right quarter"
                        data-lpl-answer="BR"
                        className={quarterClass}
                        onClick={() => onAnswer("BR")}
                    />
                </div>
            )}
        </div>
    )
}

const ConfidenceScreen = ({ area, onAnswer }: { area: LplArea; onAnswer: (value: 1 | 2 | 3) => void }) => {
    const promptRef = useRef<HTMLParagraphElement>(null)
    const { hoverReady, onPointerMove } = useHoverAfterMove()

    useEffect(() => {
        promptRef.current?.focus({ preventScroll: true })
    }, [])

    // three buttons in a row overflow a phone stage, in German even a
    // landscape iPhone's 522 px
    const stacked = area.w < CONFIDENCE_STACK_BELOW_PX
    // the button sits where the clicked quarter was; until the pointer moves,
    // these classes win over the outline variant's hover look (tailwind-merge)
    const confidenceClass = hoverReady ? undefined : "hover:bg-background hover:text-inherit hover:shadow-none"

    return (
        <div
            className="absolute inset-x-0 top-0 flex flex-col items-center justify-center gap-4 px-2"
            style={{ bottom: area.reserve }}
            onPointerMove={onPointerMove}
        >
            <p ref={promptRef} tabIndex={-1} className="text-center text-lg font-semibold leading-snug outline-none">How sure are you?</p>
            <div className={stacked ? "flex w-full max-w-xs flex-col gap-2" : "flex flex-row justify-center gap-3"}>
                <Button type="button" variant="outline" className={confidenceClass} data-lpl-confidence="1" onClick={() => onAnswer(1)}>
                    I guessed
                </Button>
                <Button type="button" variant="outline" className={confidenceClass} data-lpl-confidence="2" onClick={() => onAnswer(2)}>
                    I had a feeling
                </Button>
                <Button type="button" variant="outline" className={confidenceClass} data-lpl-confidence="3" onClick={() => onAnswer(3)}>
                    I am fairly sure
                </Button>
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Trial Runner
// ---------------------------------------------------------------------------

const RunnerComp = ({ config, onComplete }: { config: LplConfig, onComplete: (records: LplRecord[]) => void }) => {
    // Validated once per mount with a stable identity, so it can be read
    // during render and never re-triggers the onset effect; config changes
    // during a run are ignored
    const [settings] = useState(() => validateLplConfig(config))
    const [plan, setPlan] = useState<LplPlan | null>(null)
    const [trialIdx, setTrialIdx] = useState(0)
    const [phase, setPhase] = useState<LplRunnerPhase>("GET_READY")
    const [feedback, setFeedback] = useState<LplFeedback>(null)
    const [area, setArea] = useState<LplArea>({ w: 0, h: 0, reserve: LPL_GEOMETRY.RESERVE_NORMAL_PX })

    // Every mutable run value lives in a ref: the key listener, the deadline
    // and the store writes read them without re-subscribing per trial
    const rootRef = useRef<HTMLDivElement>(null)
    const startedRef = useRef(false)
    const planRef = useRef<LplPlan | null>(null)
    const recordsRef = useRef<LplTrialRecord[]>([])
    const runInfoRef = useRef<LplRunInfo | null>(null)
    const onsetRef = useRef(0)
    // index of the trial that accepts a response, null outside the search
    const searchTrialRef = useRef<number | null>(null)
    // Re-entrancy guard: a key, a rail tap and the deadline can all arrive
    // before React re-renders. Set synchronously, so each trial is finalized
    // exactly once.
    const answeredRef = useRef(-1)
    const frameMsRef = useRef<number | null>(null)
    const boxWidthRef = useRef(0)
    const onsetBoxPxRef = useRef(0)
    const questionShownAtRef = useRef(0)
    const questionAnsweredRef = useRef(false)
    const awarenessRef = useRef<{ choice: LplQuadrant | null; rtMs: number | null }>({ choice: null, rtMs: null })
    const confidenceRef = useRef<1 | 2 | 3 | null>(null)
    const doneRef = useRef(false)
    const onCompleteRef = useRef(onComplete)

    // The restart drops the search on screen (no response is taken until the
    // next onset) and shows the same trial from its fixation. The plan, the
    // records and the saved run stay as they are.
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => {
        searchTrialRef.current = null
        setPhase("FIXATION")
    })

    // The host passes a new onComplete on every render; the question timers
    // must not restart because of it
    useEffect(() => {
        onCompleteRef.current = onComplete
    })

    // Mount: resume at the question after a remount, or start a run. The
    // plan is built here, never during render. The guard makes the StrictMode
    // double run harmless.
    useEffect(() => {
        if (startedRef.current) return
        startedRef.current = true

        const { sessionCode, activeConfig } = useExperimentStore.getState()
        const runKey = lplRunKey(window.location.pathname, sessionCode ?? "", settings)
        // the session run: after Reset Session the stored questions of the
        // earlier run must not resume (decideMount)
        const runId = activeConfig?.runId
        const stored = readRunStore(safeSessionStorage(), runKey)
        const decision = decideMount(stored, Date.now(), runId)

        if (decision.resumeQuestions && stored && stored.completedTrials) {
            recordsRef.current = [...stored.completedTrials]
            frameMsRef.current = stored.frameMs ?? null
            runInfoRef.current = {
                runKey,
                richQuadrant: stored.richQuadrant,
                priorTrainingTrials: decision.priorTrainingTrials,
                priorRuns: decision.priorRuns,
                // kept, so a later re-run still counts these training trials
                trainingDone: stored.trainingDone,
                questionResumed: true,
                seed: stored.seed ?? 0,
                runId
            }
            const completed = recordsRef.current.length
            reportTaskProgress(completed, completed)
            setPhase("QUESTION")
            return
        }

        const seed = crypto.getRandomValues(new Uint32Array(1))[0]
        const newPlan = buildLplPlan(settings, createRng(seed), decision.richQuadrant)
        planRef.current = newPlan
        runInfoRef.current = {
            runKey,
            richQuadrant: newPlan.richQuadrant,
            priorTrainingTrials: decision.priorTrainingTrials,
            priorRuns: decision.priorRuns,
            trainingDone: 0,
            questionResumed: false,
            seed,
            runId
        }
        saveRun(runInfoRef.current, "running")
        // resets a bar that still shows a previous mount's progress
        reportTaskProgress(0, newPlan.trials.length)
        setPlan(newPlan)
        setPhase("GET_READY")
    }, [settings])

    // Content box of the root. The reserve is re-read on every change because
    // crossing 480 px height switches the page into focus mode (and the pill
    // moves into the stage).
    useLayoutEffect(() => {
        const root = rootRef.current
        if (!root) return
        const observer = new ResizeObserver((entries) => {
            const entry = entries[entries.length - 1]
            if (!entry) return
            const reserve = window.matchMedia("(max-height: 480px)").matches
                ? LPL_GEOMETRY.RESERVE_FOCUS_PX
                : LPL_GEOMETRY.RESERVE_NORMAL_PX
            const next: LplArea = { w: Math.floor(entry.contentRect.width), h: Math.floor(entry.contentRect.height), reserve }
            boxWidthRef.current = isDrawable(next) ? lplBoxSize(next.w, next.h, next.reserve).width : 0
            setArea((previous) => (
                previous.w === next.w && previous.h === next.h && previous.reserve === next.reserve ? previous : next
            ))
        })
        observer.observe(root)
        return () => observer.disconnect()
    }, [])

    // Records the trial in the search phase. Stable for the whole run (it
    // reads refs and the never-changing settings), so the key listener is
    // registered once.
    const finalize = useCallback((response: "left" | "right" | null, event: KeyboardEvent | null) => {
        // covered: nothing is recorded (the restart shows the trial again)
        if (isPaused()) return
        const index = searchTrialRef.current
        const currentPlan = planRef.current
        const info = runInfoRef.current
        if (index === null || answeredRef.current === index || !currentPlan || !info) return
        answeredRef.current = index
        searchTrialRef.current = null

        const planned = currentPlan.trials[index]
        if (!planned) return

        // The event's own timestamp is closer to the key press than "now";
        // fall back when a browser reports none or an implausible one
        const now = performance.now()
        const stamp = event && Number.isFinite(event.timeStamp) && event.timeStamp > 0 && event.timeStamp <= now + 1
            ? event.timeStamp
            : now
        // a press stamped after the deadline is a timeout, even when it beats
        // the slightly late deadline timer
        const outcome = lplResponseOutcome(response, stamp - onsetRef.current, settings.timeoutMs)
        const { timeout, rtMs } = outcome
        const correct = outcome.response === planned.orientation

        recordsRef.current.push({
            kind: "trial",
            trialIndex: planned.trialIndex,
            isPractice: planned.isPractice,
            phase: planned.phase,
            block: planned.block,
            quadrant: planned.quadrant,
            isRich: planned.isRich,
            cellClass: planned.cellClass,
            targetX: planned.targetX,
            targetY: planned.targetY,
            orientation: planned.orientation,
            lag1Repeat: planned.lag1Repeat,
            lag2Repeat: planned.lag2Repeat,
            response: outcome.response,
            correct,
            rtMs,
            timeout,
            suspectRT: !timeout && rtMs < LPL_RULES.SUSPECT_MS,
            // the side rails dispatch synthetic key events
            input: timeout ? null : event?.isTrusted ? "key" : "rail",
            boxPx: onsetBoxPxRef.current,
            timestampIso: new Date().toISOString()
        })
        reportTaskProgress(index + 1, currentPlan.trials.length)

        // every training trial is counted at once, so a remount knows how
        // much biased exposure came before it
        if (planned.phase === "train") {
            runInfoRef.current = { ...info, trainingDone: info.trainingDone + 1 }
            saveRun(runInfoRef.current, "running")
        }

        let nextFeedback: LplFeedback = null
        if (planned.isPractice) {
            nextFeedback = timeout ? "slow" : correct ? "correct" : "wrong"
        } else if (settings.errorFeedback === 1 && !correct) {
            nextFeedback = timeout ? "slow" : "wrong"
        }
        setFeedback(nextFeedback)
        setPhase("POST")
    }, [settings, isPaused])

    // One listener for the whole run. Keys outside the search (fixation,
    // feedback, transition, questions) are ignored and not recorded.
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.repeat) return
            const key = keyToken(event)
            const response = key === "f" ? "left" : key === "j" ? "right" : null
            if (!response || isPaused()) return
            const index = searchTrialRef.current
            if (index === null || answeredRef.current === index) return
            finalize(response, event)
        }
        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [finalize, isPaused])

    // GET_READY: 2 s, while a rAF loop measures the frame interval (covered:
    // stopped; it starts again in full once uncovered)
    useEffect(() => {
        if (paused || phase !== "GET_READY" || !plan) return
        const deltas: number[] = []
        let lastTimestamp: number | null = null
        let frame = 0
        const tick = (timestamp: number) => {
            if (lastTimestamp !== null) deltas.push(timestamp - lastTimestamp)
            lastTimestamp = timestamp
            frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        const timer = window.setTimeout(() => {
            cancelAnimationFrame(frame)
            frameMsRef.current = deltas.length > 0 ? median(deltas) : null
            setTrialIdx(0)
            setPhase("FIXATION")
        }, LPL_TIMING.GET_READY_MS)
        return () => {
            cancelAnimationFrame(frame)
            clearTimeout(timer)
        }
    }, [phase, plan, paused])

    useEffect(() => {
        if (paused || phase !== "FIXATION") return
        const timer = window.setTimeout(() => setPhase("SEARCH"), LPL_TIMING.FIXATION_MS)
        return () => clearTimeout(timer)
    }, [phase, paused])

    // Onset: the rAF callback runs in the frame that paints the display, so
    // its timestamp is that frame's start. Responses count only from then on.
    useLayoutEffect(() => {
        // covered: no onset and no deadline (the restart leaves SEARCH)
        if (paused || phase !== "SEARCH") return
        let deadline: number | undefined
        const frame = requestAnimationFrame((timestamp) => {
            onsetRef.current = timestamp
            onsetBoxPxRef.current = boxWidthRef.current
            searchTrialRef.current = trialIdx
            deadline = window.setTimeout(() => finalize(null, null), settings.timeoutMs)
        })
        return () => {
            cancelAnimationFrame(frame)
            if (deadline !== undefined) clearTimeout(deadline)
        }
    }, [phase, paused, trialIdx, settings.timeoutMs, finalize])

    // POST: feedback word (or a blank panel), then the next step
    useEffect(() => {
        if (paused || phase !== "POST" || !plan) return
        const timer = window.setTimeout(() => {
            if (trialIdx >= plan.trials.length - 1) {
                const info = runInfoRef.current
                if (info) saveRun(info, "questions", { completedTrials: recordsRef.current, frameMs: frameMsRef.current })
                setPhase("QUESTION")
                return
            }
            const current = plan.trials[trialIdx]
            const next = plan.trials[trialIdx + 1]
            if (current?.isPractice && next && !next.isPractice) {
                setPhase("PRACTICE_TRANSITION")
                return
            }
            setFeedback(null)
            setTrialIdx(trialIdx + 1)
            setPhase("FIXATION")
        }, feedback ? LPL_TIMING.FEEDBACK_MS : LPL_TIMING.BLANK_MS)
        return () => clearTimeout(timer)
    }, [phase, paused, plan, trialIdx, feedback])

    // The transition's click goes straight to the first scored fixation
    const continueAfterPractice = useCallback(() => {
        setFeedback(null)
        setTrialIdx((index) => index + 1)
        setPhase("FIXATION")
    }, [])

    const answerQuestion = useCallback((choice: LplQuadrant | null) => {
        if (isPaused() || questionAnsweredRef.current) return
        const elapsed = performance.now() - questionShownAtRef.current
        // a tap still on its way from the last trial must not answer
        if (choice !== null && elapsed < LPL_TIMING.QUESTION_ARM_MS) return
        questionAnsweredRef.current = true
        awarenessRef.current = choice === null ? { choice: null, rtMs: null } : { choice, rtMs: Math.round(elapsed) }
        setPhase(choice !== null && settings.confidenceQuestion === 1 ? "CONFIDENCE" : "DONE")
    }, [settings, isPaused])

    const answerConfidence = useCallback((value: 1 | 2 | 3 | null) => {
        if (isPaused() || questionAnsweredRef.current) return
        if (value !== null && performance.now() - questionShownAtRef.current < LPL_TIMING.QUESTION_ARM_MS) return
        questionAnsweredRef.current = true
        confidenceRef.current = value
        setPhase("DONE")
    }, [isPaused])

    // Each question screen arms on mount and gives up after 30 s (no answer).
    // Covered: no limit runs; after the cover the screen arms again and the
    // 30 s start again in full
    useEffect(() => {
        if (paused || (phase !== "QUESTION" && phase !== "CONFIDENCE")) return
        questionShownAtRef.current = performance.now()
        questionAnsweredRef.current = false
        const timer = window.setTimeout(() => {
            if (phase === "QUESTION") answerQuestion(null)
            else answerConfidence(null)
        }, LPL_TIMING.QUESTION_LIMIT_MS)
        return () => clearTimeout(timer)
    }, [phase, paused, answerQuestion, answerConfidence])

    const finish = useCallback(() => {
        const info = runInfoRef.current
        if (doneRef.current || !info) return
        doneRef.current = true

        const end: LplEndRecord = {
            kind: "end",
            richQuadrant: info.richQuadrant,
            awarenessChoice: awarenessRef.current.choice,
            awarenessRtMs: awarenessRef.current.rtMs,
            confidence: confidenceRef.current,
            // the summary is recomputed later without the config, so the
            // settings of this run travel with the records
            settings: { ...settings },
            frameMs: frameMsRef.current,
            priorTrainingTrials: info.priorTrainingTrials,
            priorRuns: info.priorRuns,
            questionResumed: info.questionResumed,
            seed: info.seed,
            timestampIso: new Date().toISOString()
        }
        // never deleted: a re-run in this session and tab keeps the rich
        // quadrant and is counted in priorRuns
        saveRun(info, "completed")
        onCompleteRef.current([...recordsRef.current, end])
    }, [settings])

    useEffect(() => {
        if (phase === "DONE") finish()
    }, [phase, finish])

    const box = isDrawable(area) ? lplBoxSize(area.w, area.h, area.reserve) : null
    const planned = plan ? plan.trials[trialIdx] : undefined
    const isPracticeTrial = planned?.isPractice === true
    const showBoard = box !== null && (phase === "FIXATION" || phase === "SEARCH" || phase === "POST")
    const targetPath = planned ? lplItemPath("T", planned.orientation, settings.lOffset) : ""
    const letterPath = lplItemPath("L", "left", settings.lOffset)
    // constant number of paths: per trial only d, transform and visibility
    // change, none of which the German text observer watches
    const slotCount = 4 * settings.itemsPerQuadrant

    return (
        <div
            ref={rootRef}
            className="relative w-full self-stretch select-none touch-manipulation"
            data-lpl-phase={PHASE_ATTRIBUTE[phase]}
            data-lpl-trial={trialIdx}
            data-lpl-practice={isPracticeTrial ? "1" : "0"}
            data-lpl-quadrant={phase === "SEARCH" ? planned?.quadrant : undefined}
            data-lpl-orientation={phase === "SEARCH" ? planned?.orientation : undefined}
        >
            {phase === "GET_READY" && (
                <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold">Get Ready...</div>
            )}

            {showBoard && box && (
                <div
                    className="absolute"
                    style={{ left: Math.floor((area.w - box.width) / 2), top: box.top, width: box.width, height: box.height }}
                >
                    <svg viewBox="0 0 360 240" width="100%" height="100%" aria-hidden="true" className="block">
                        <rect x={0.75} y={0.75} width={358.5} height={238.5} rx={4} fill={PANEL_FILL} stroke={PANEL_BORDER} strokeWidth={1.5} />
                        <g visibility={phase === "FIXATION" ? "visible" : "hidden"} fill="none" stroke={INK} strokeWidth={2}>
                            <path d={FIXATION_PATH} />
                        </g>
                        <g visibility={phase === "SEARCH" ? "visible" : "hidden"} fill="none" stroke={INK} strokeWidth={LPL_GEOMETRY.STROKE} strokeLinecap="butt">
                            {Array.from({ length: slotCount }, (_, index) => {
                                const item = planned?.items[index]
                                return (
                                    <path
                                        key={index}
                                        d={item ? (item.isTarget ? targetPath : letterPath) : ""}
                                        transform={item ? `translate(${item.x} ${item.y}) rotate(${item.rotation})` : undefined}
                                    />
                                )
                            })}
                        </g>
                    </svg>
                    {/* draws nothing: it reports to the page frame, which shows the
                        "Practice" label above the task (practice.tsx), so it
                        can stay mounted through the search as well */}
                    {isPracticeTrial && <PracticeBadge />}
                    {phase === "POST" && feedback !== null && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-lg font-semibold">
                            {feedback === "correct" && <span style={{ color: FEEDBACK_GOOD }}>Correct</span>}
                            {feedback === "wrong" && <span style={{ color: FEEDBACK_BAD }}>Wrong</span>}
                            {feedback === "slow" && <span style={{ color: FEEDBACK_BAD }}>Too slow</span>}
                        </div>
                    )}
                </div>
            )}

            {phase === "PRACTICE_TRANSITION" && (
                <div className="absolute inset-0 flex items-center justify-center">
                    <PracticeTransition onContinue={continueAfterPractice} />
                </div>
            )}

            {phase === "QUESTION" && isDrawable(area) && (
                <QuestionScreen area={area} onAnswer={answerQuestion} />
            )}

            {phase === "CONFIDENCE" && isDrawable(area) && (
                <ConfidenceScreen area={area} onAnswer={answerConfidence} />
            )}
        </div>
    )
}

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------

// Written out per quarter so every name is a literal the German copy covers
const QuadrantName = ({ code }: { code: unknown }) => (
    <>
        {code === "TL" && <span>Top left</span>}
        {code === "TR" && <span>Top right</span>}
        {code === "BL" && <span>Bottom left</span>}
        {code === "BR" && <span>Bottom right</span>}
        {code !== "TL" && code !== "TR" && code !== "BL" && code !== "BR" && <span>{NO_VALUE}</span>}
    </>
)

// Shared result tiles (SummaryGrid/SummaryTile). The summary can arrive
// without its string keys (the dashboard fallback passes medians only), so
// every value falls back to the dash. A run without a test part (testBlocks
// 0) has no Part 2 tile; without a design string the tile stays. The `wide`
// tiles keep the grid without holes at two and four columns, with and
// without the Part 2 tile.
const SummaryComp = ({ summary }: { summary: Partial<LplSummary> }) => {
    const hasTestPart = lplDesignTestTrials(summary.design) !== 0

    return (
        <SummaryGrid>
            <SummaryTile
                label="Your Advantage, Part 1"
                value={formatMetric(summary.effectTrain, "", { signed: true })}
                unit="ms"
                sub="Other quarters minus your frequent quarter"
                emphasis
                wide
            />
            <SummaryTile label="Frequent Quarter" value={formatMetric(summary.rtRichTrain)} unit="ms" sub="Part 1" />
            <SummaryTile label="Other Quarters" value={formatMetric(summary.rtSparseTrain)} unit="ms" sub="Part 1" />
            {hasTestPart && (
                <SummaryTile
                    label="Advantage, Part 2"
                    value={formatMetric(summary.effectTest, "", { signed: true })}
                    unit="ms"
                    sub="All quarters equally often"
                />
            )}
            {/* a quarter name, not a number: a line that may wrap. Takes the
                Part 2 tile's column too when that tile is missing */}
            <SummaryTile
                label="Your Frequent Quarter"
                value={
                    <span className="block whitespace-normal text-lg font-bold">
                        <QuadrantName code={summary.richQuadrant} />
                    </span>
                }
                sub={summary.awarenessChoice === null ? (
                    <span>No answer</span>
                ) : (
                    <span>Your answer: <span className="whitespace-nowrap"><QuadrantName code={summary.awarenessChoice} /></span></span>
                )}
                wide={!hasTestPart}
            />
            {/* two quality numbers, no headline number: small lines in the value
                slot; full width, so it fills the row the tiles above leave open */}
            <SummaryTile
                label="Data Quality"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">Accuracy: <span className="font-mono">{formatMetric(summary.accuracy, "%")}</span></span>
                        <span className="block">Timeout: <span className="font-mono">{formatMetric(summary.timeoutRate, "%")}</span></span>
                    </span>
                }
                sub={summary.qualityExclude === true ? (
                    <span className="text-destructive">Too many errors for a reliable effect</span>
                ) : undefined}
                wide
            />
        </SummaryGrid>
    )
}

export const locationProbabilityTask: TaskNode<LplConfig, LplRecord, LplSummary> = {
    taskName: "location_probability",
    taskVersion: LPL_TASK_VERSION,
    displayName: "Letter Search",
    defaultConfig: { ...LPL_DEFAULT_CONFIG },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records) => computeLplSummary(records),
    validateConfig: validateLplConfig
}
