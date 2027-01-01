"use client"
// Operant learning: fixed-ratio and fixed-interval schedules, shown to
// students as "Points for Actions" (v0.18.6). Two machines, marked by a
// circle and a square (operantFixedSchedulesMaterials.ts), give game points
// for presses: one for every 8th accepted press (fixed ratio, FR 8), the
// other for the first press at or after 6 s since the start of the round or
// the last point (fixed interval, FI 6 s). The server assigns the order of
// the rules (FR-FI-FI-FR or FI-FR-FR-FI) and the rule of the circle, each in
// random blocks of two; /try draws them on the device.
//
// The run: the student chooses "Keyboard" (the space bar) or "Mouse/touch"
// (the on-screen button "Press", 160 × 96 CSS px, it never moves), practises
// 20 s on a separate diamond machine where every press gives a point (not
// scored), then plays four rounds of exactly 75 active seconds, each after a
// 3-s countdown that lies outside the active time, with an untimed pause
// after the first three. A round shows the machine, "Round n of 4" and the
// points of this round: no numeric countdown, no rule. Every accepted press
// gets a short neutral flash; a point adds "+1 point" for 150 ms, the input
// stays active meanwhile. The engine (operantFixedSchedulesLogic.ts)
// decides on the event's own time stamp; the end timer only switches the
// screen at 75 s, and a press stamped before the end that the browser
// hands over a little later still counts. Only a fresh press counts: a held
// space bar, its auto-repeats and a second finger are discarded and
// counted; in keyboard mode pointers do nothing, in mouse/touch mode keys do
// nothing (both counted); the synthetic click after a press is never a
// second press, a click without a pointer (assistive technology) is one.
//
// A hidden page, another window in front, a page that is frozen or left,
// no timer tick for 1.5 s while visible (the device paused), or a change of
// the window width, zoom, pinch zoom or orientation during a round ends that
// round at once as technically interrupted; the clock is never continued in
// the background, and the run goes on with the next round. The same during
// a countdown returns to the screen before it; in the practice it offers the
// practice again. "End early" (the platform's EndTaskControl) stands on
// every screen until the last round is over; during a round it is the
// inline variant, whose confirmation opens at once while the round keeps
// running, and a new screen closes it. The first active
// millisecond of round 1 sets the session's repeat marker on the device.
import React, { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { cn } from "@/lib/utils"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { ChoiceCards, type ChoiceCardOption } from "./ChoiceCards"
import { EndTaskControl, isEndTaskTarget, useEndTask } from "./EndTaskControl"
import {
    applyOpPress,
    computeOperantFixedSchedulesSummary,
    createOpScheduleState,
    emptyOpDiscards,
    opAssignmentFrom,
    opCauseAfterHidden,
    opEndClosesOnScreenChange,
    opEndContinueFocusesStage,
    opEndOutcome,
    opEndVariant,
    opIsRepeat,
    opParsePipe,
    opParsePrpCounts,
    opParseStatuses,
    opPlanOf,
    opPointIndicesOf,
    opReadStarted,
    opRoundOnScreen,
    opRoundPlan,
    opRoundTimes,
    opRunStorageKey,
    opSegmentsByRound,
    opWriteStarted,
    type OpDiscards,
    type OpInputMode,
    type OpInterruptStatus,
    type OpMachine,
    type OpRecord,
    type OpRoundStatus,
    type OpRule,
    type OpRunPhase,
    type OpSchedule,
    type OpScheduleState,
    type OpSummary,
    type OpTabStore
} from "./operantFixedSchedulesLogic"
import { OP_SYMBOL_FILL, OP_SYMBOL_VIEWBOX, opSymbolShape, type OpSymbol } from "./operantFixedSchedulesMaterials"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import type { StageGeometryInterruption } from "./stageGuard"
import { NO_VALUE } from "./summaryFormat"
import { OPERANT_FIXED_SCHEDULES_TASK_VERSION, OP_BUTTON_PX, OP_MATERIAL_VERSION, OP_STRUCTURE, OP_SYMBOL_PX, OP_TIMING, type OperantFixedSchedulesSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useStageGuard } from "./useStageGuard"
import { numberTag } from "../locale"
import { matchesKey } from "@/lib/keys"

// --- the material on screen -------------------------------------------------------------

// a machine's mark: a flat shape in dark grey on white, never scaled with the window
function MachineMark({ symbol, size = OP_SYMBOL_PX }: { symbol: OpSymbol; size?: number }) {
    const shape = opSymbolShape(symbol)
    return (
        <svg viewBox={`0 0 ${OP_SYMBOL_VIEWBOX} ${OP_SYMBOL_VIEWBOX}`} width={size} height={size} aria-hidden="true" focusable="false" className="[forced-color-adjust:none]" data-op-symbol={symbol}>
            {shape.kind === "circle" && <circle cx={shape.cx} cy={shape.cy} r={shape.r} fill={OP_SYMBOL_FILL} />}
            {shape.kind === "rect" && <rect x={shape.x} y={shape.y} width={shape.width} height={shape.height} fill={OP_SYMBOL_FILL} />}
            {shape.kind === "polygon" && <polygon points={shape.points} fill={OP_SYMBOL_FILL} />}
        </svg>
    )
}

// the machine's name above its mark (the shape is never the only cue)
function MachineName({ symbol }: { symbol: OpSymbol }) {
    if (symbol === "circle") return <span>Circle machine</span>
    if (symbol === "square") return <span>Square machine</span>
    return <span>Practice machine</span>
}

// the mark in its fixed white box
function MachineBox({ symbol }: { symbol: OpSymbol }) {
    const box = OP_SYMBOL_PX + 16
    return (
        <div className="flex shrink-0 items-center justify-center rounded-2xl border-2 border-slate-300 bg-white shadow-sm [forced-color-adjust:none]" style={{ width: `${box}px`, height: `${box}px` }} data-op-machine-box={symbol}>
            <MachineMark symbol={symbol} />
        </div>
    )
}

const PRESS_AREA_STYLE: React.CSSProperties = { width: `${OP_BUTTON_PX.width}px`, height: `${OP_BUTTON_PX.height}px` }
const PRESS_AREA_CLASS = "relative flex shrink-0 select-none items-center justify-center overflow-hidden rounded-2xl border-2 bg-white text-lg font-semibold text-slate-900 shadow-sm [-webkit-touch-callout:none] [-webkit-user-select:none] [forced-color-adjust:none] touch-none"

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Points for Actions</h3>
        {/* the specification's introduction (German: verbatim) */}
        <p>You try out two machines. Press the key or the button and try to collect points. The machines follow different rules. Each main round lasts 75 seconds. A machine keeps its rule when it appears again later. The points are game points and are not paid out. Watch how the machine responds to your actions.</p>
        <p>Before the start you choose the space bar or an on-screen button. Keep this page in front during the rounds: switching to another window or app ends the round.</p>
        <p>In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">20 seconds of practice, then 4 rounds of 75 seconds with a pause after each of the first three</p>
    </div>
)

// a static example: the practice machine with its points and the button
const PreviewComp = () => (
    <div className="flex w-full max-w-xs flex-col items-center gap-2" aria-hidden="true">
        <p className="text-sm font-semibold text-foreground"><MachineName symbol="diamond" /></p>
        <MachineBox symbol="diamond" />
        <p className="text-sm text-foreground/85"><span>Practice points</span><span className="ml-2 font-bold tabular-nums rtl:ml-0 rtl:mr-2">0</span></p>
        <div className={cn(PRESS_AREA_CLASS, "border-slate-500")} style={PRESS_AREA_STYLE}>
            <span>Press</span>
        </div>
    </div>
)

// a key held from before never presses a button of a screen
const ignoreRepeat = (event: React.KeyboardEvent) => {
    if (event.repeat) event.preventDefault()
}

// --- runner ---------------------------------------------------------------------------------

type Phase = "CHOOSE" | "PRACTICE_INTRO" | "COUNTDOWN" | "ACTIVE" | "CLOSING" | "MAIN_INTRO" | "ROUND_END" | "INTERRUPTED" | "COMPLETE"
type StageInfo = { kind: "practice" } | { kind: "main"; round: number }
type Notice = "practiceInterrupted" | "startInterrupted" | null

// the round on screen (practice or main): its engine and what it logged
interface LiveRound {
    stage: "practice" | "main"
    // 1-4; 0 for the practice
    round: number
    rule: OpRule
    machine: OpMachine | null
    engine: OpScheduleState
    state: "countdown" | "active" | "closing" | "done"
    // performance.now() at the first active millisecond
    startTs: number | null
    presses: number[]
    pointPresses: number[]
    discards: OpDiscards
}

interface RoundOutcome {
    round: number
    points: number
    status: OpRoundStatus
}

// screens whose main button takes the focus
const FOCUS_PHASES: ReadonlySet<Phase> = new Set<Phase>(["PRACTICE_INTRO", "MAIN_INTRO", "ROUND_END", "INTERRUPTED"])

// the space bar or the physical Space key (keys.ts mode physicalAlso)
function isSpaceKey(event: KeyboardEvent): boolean {
    return matchesKey(event, ["space"], { mode: "physicalAlso" })
}

// the tab's sessionStorage (blocked: none)
function tabStore(): OpTabStore | null {
    try {
        return typeof window !== "undefined" ? window.sessionStorage : null
    } catch {
        return null
    }
}

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: OperantFixedSchedulesSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: OpRecord[]) => void
}) => {
    const locale = useLocale()
    const keyboardLikely = useKeyboardLikely()
    const keyGuard = useKeyPressGuard()
    // the order of the rules and the rule of the circle (the server's, else drawn here)
    const [design] = useState(() => opAssignmentFrom(assignment))
    const [plan] = useState(() => opRoundPlan(design))
    const [markerKey] = useState(() => repeatMarkerKey("operant_fixed_schedules", runContext))
    const [tabKey] = useState(() => opRunStorageKey(runContext))
    // a start after a reload of a run whose round 1 had begun in this tab
    const [reloadRestart] = useState(() => opReadStarted(tabStore(), tabKey))
    const [repeat] = useState(() => opIsRepeat(runContext, hasRepeatMarker(markerKey), reloadRestart))
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))

    const [phase, setPhase] = useState<Phase>("CHOOSE")
    const [choice, setChoice] = useState<OpInputMode | null>(null)
    const [inputMode, setInputMode] = useState<OpInputMode | null>(null)
    const [stage, setStage] = useState<StageInfo>({ kind: "practice" })
    const [countdown, setCountdown] = useState(3)
    const [points, setPoints] = useState(0)
    const [pointVisible, setPointVisible] = useState(false)
    const [notice, setNotice] = useState<Notice>(null)
    const [lastRound, setLastRound] = useState<RoundOutcome | null>(null)
    // "End early" (Lane C2): the open confirmation, its phase, the confirm
    const endTask = useEndTask()
    const { cancel: cancelEndTask, confirm: confirmEndTask, request: requestEndTask, stateRef: endTaskStateRef } = endTask

    const phaseRef = useRef<Phase>("CHOOSE")
    const inputModeRef = useRef<OpInputMode | null>(null)
    const roundRef = useRef<LiveRound | null>(null)
    const recordsRef = useRef<OpRecord[]>([])
    const mainStartRef = useRef<number | null>(null)
    const inputChangesRef = useRef(0)
    // the screen a countdown came from (an interrupted countdown returns to it)
    const returnPhaseRef = useRef<Phase>("PRACTICE_INTRO")
    const timersRef = useRef<Set<number>>(new Set())
    const watchdogRef = useRef<number | null>(null)
    const lastTickRef = useRef(0)
    const pointTimerRef = useRef<number | null>(null)
    const armedAtRef = useRef(0)
    // the pointers that are down anywhere on the page
    const activePointersRef = useRef<Set<number>>(new Set())
    // a round voided by "blur": its record and the moment (a hidden page right after makes it "h")
    const blurInterruptRef = useRef<{ index: number; at: number } | null>(null)
    const rootRef = useRef<HTMLDivElement>(null)
    const stageBoxRef = useRef<HTMLDivElement>(null)
    const flashRef = useRef<HTMLSpanElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptHandlerRef = useRef<(status: OpInterruptStatus) => void>(() => undefined)
    const hiddenAfterBlurRef = useRef<() => void>(() => undefined)
    const pressHandlerRef = useRef<(timeStamp: number) => void>(() => undefined)
    const discardHandlerRef = useRef<(kind: keyof OpDiscards) => void>(() => undefined)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    // the window must keep its width, zoom, pinch zoom and orientation during a main round
    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => {
        interruptHandlerRef.current(reason === "hidden" ? "h" : "v")
    }, []))

    const go = useCallback((next: Phase, armMs: number = OP_TIMING.ARM_MS) => {
        const previous = phaseRef.current
        phaseRef.current = next
        armedAtRef.current = performance.now() + armMs
        setPhase(next)
        // a new screen closes an open "End early" confirmation (as "Continue"):
        // its question belonged to the screen it was opened on. Only the
        // countdown turning into its round keeps it open
        if (endTaskStateRef.current.open && opEndClosesOnScreenChange(previous, next)) cancelEndTask()
    }, [cancelEndTask, endTaskStateRef])
    // the first screen arms like the later ones
    useEffect(() => {
        armedAtRef.current = performance.now() + OP_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    // the screen's main button takes the focus, so keyboard users press Enter
    useEffect(() => {
        if (FOCUS_PHASES.has(phase)) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase])

    // --- timers ---------------------------------------------------------------------------

    const later = useCallback((callback: () => void, ms: number) => {
        const id = window.setTimeout(() => {
            timersRef.current.delete(id)
            callback()
        }, Math.max(0, ms))
        timersRef.current.add(id)
    }, [])
    const cancelTimers = useCallback(() => {
        for (const id of timersRef.current) window.clearTimeout(id)
        timersRef.current.clear()
    }, [])
    const stopWatchdog = useCallback(() => {
        if (watchdogRef.current !== null) window.clearInterval(watchdogRef.current)
        watchdogRef.current = null
    }, [])
    // a tick every 250 ms; a gap of 1.5 s while the page is visible: the device paused
    const startWatchdog = useCallback(() => {
        stopWatchdog()
        lastTickRef.current = performance.now()
        watchdogRef.current = window.setInterval(() => {
            const now = performance.now()
            const gap = now - lastTickRef.current
            lastTickRef.current = now
            if (gap >= OP_TIMING.STALL_GAP_MS && !document.hidden) interruptHandlerRef.current("s")
        }, OP_TIMING.HEARTBEAT_MS)
    }, [stopWatchdog])
    const hidePoint = useCallback(() => {
        if (pointTimerRef.current !== null) window.clearTimeout(pointTimerRef.current)
        pointTimerRef.current = null
        setPointVisible(false)
    }, [])
    // nothing runs after the runner is gone
    useEffect(() => () => {
        for (const id of timersRef.current) window.clearTimeout(id)
        timersRef.current.clear()
        if (watchdogRef.current !== null) window.clearInterval(watchdogRef.current)
        if (pointTimerRef.current !== null) window.clearTimeout(pointTimerRef.current)
        wakeLock.release()
    }, [wakeLock])

    // --- the records ----------------------------------------------------------------------

    const pushRound = useCallback((live: LiveRound, status: OpRoundStatus, activeMs: number) => {
        if (live.stage !== "main" || !live.machine || live.rule === "P") return
        const startMs = live.startTs !== null && mainStartRef.current !== null ? Math.round(live.startTs - mainStartRef.current) : null
        recordsRef.current = [...recordsRef.current, {
            kind: "round",
            round: live.round,
            rule: live.rule,
            machine: live.machine,
            status,
            startMs,
            endMs: startMs !== null ? startMs + Math.round(activeMs) : null,
            presses: [...live.presses],
            pointPresses: [...live.pointPresses],
            discards: { ...live.discards }
        }]
    }, [])

    const pushPractice = useCallback((live: LiveRound, complete: boolean) => {
        recordsRef.current = [...recordsRef.current, {
            kind: "practice",
            isPractice: true,
            presses: live.presses.length,
            points: live.engine.points,
            complete,
            inputMode: inputModeRef.current ?? "keyboard"
        }]
    }, [])

    // the end of the run (the summary records the rounds never played as
    // not run, so the result page counts only the rounds that ran)
    const finish = useCallback((aborted: boolean, abortPhase: OpRunPhase | null) => {
        cancelTimers()
        stopWatchdog()
        disarmGuard()
        hidePoint()
        wakeLock.release()
        roundRef.current = null
        recordsRef.current = [...recordsRef.current, {
            kind: "end",
            materialVersion: OP_MATERIAL_VERSION,
            uiLanguage: locale,
            scheduleOrder: design.scheduleOrder,
            circleSchedule: design.circleSchedule,
            inputMode: inputModeRef.current,
            inputChanges: inputChangesRef.current,
            aborted,
            abortPhase: aborted ? abortPhase : null,
            repeat,
            reloadRestart,
            durationSec: mainStartRef.current !== null ? Math.round((performance.now() - mainStartRef.current) / 1000) : null
        }]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [cancelTimers, design, disarmGuard, go, hidePoint, locale, reloadRestart, repeat, stopWatchdog, wakeLock])

    // --- a round ------------------------------------------------------------------------------

    // the grace after the end: the round is recorded, the next screen follows
    const finalizeRound = useCallback((live: LiveRound) => {
        if (roundRef.current !== live || live.state !== "closing") return
        live.state = "done"
        roundRef.current = null
        hidePoint()
        wakeLock.release()
        if (live.stage === "practice") {
            pushPractice(live, true)
            // the frame's practice label goes off now
            reportPracticeEnded()
            // the start button waits like the one after a round, so a space
            // bar pressed on through the practice never skips "Now other rules may apply."
            go("MAIN_INTRO", OP_TIMING.ROUND_END_ARM_MS)
            return
        }
        pushRound(live, "c", live.engine.limitMs)
        setLastRound({ round: live.round, points: live.engine.points, status: "c" })
        go("ROUND_END", OP_TIMING.ROUND_END_ARM_MS)
    }, [go, hidePoint, pushPractice, pushRound, wakeLock])

    // the end of the active time: the screen says so at once; presses
    // stamped before it that arrive within the grace still count
    const closeRound = useCallback((live: LiveRound) => {
        if (roundRef.current !== live || live.state !== "active") return
        // the timer itself came too late: the device paused just before the end
        if (performance.now() - lastTickRef.current >= OP_TIMING.STALL_GAP_MS && !document.hidden) {
            interruptHandlerRef.current("s")
            return
        }
        live.state = "closing"
        disarmGuard()
        stopWatchdog()
        go("CLOSING")
        later(() => finalizeRound(live), OP_TIMING.CLOSE_GRACE_MS)
    }, [disarmGuard, finalizeRound, go, later, stopWatchdog])

    const startActive = useCallback((live: LiveRound) => {
        if (roundRef.current !== live || live.state !== "countdown" || phaseRef.current !== "COUNTDOWN") return
        const now = performance.now()
        live.state = "active"
        live.startTs = now
        // the first active millisecond of round 1: from here a new start is a repeat
        if (live.stage === "main" && live.round === 1) {
            setRepeatMarker(markerKey)
            opWriteStarted(tabStore(), tabKey)
        }
        rootRef.current?.setAttribute("data-op-active-start", String(now))
        go("ACTIVE")
        // in keyboard mode the stage holds the focus, so the space bar never
        // lands on a button; an open "End early" confirmation keeps it ("Continue" returns it here)
        if (inputModeRef.current === "keyboard" && !endTaskStateRef.current.open) stageBoxRef.current?.focus({ preventScroll: true })
        const check = () => {
            if (roundRef.current !== live || live.state !== "active" || live.startTs === null) return
            const remaining = live.startTs + live.engine.limitMs - performance.now()
            if (remaining > 1) {
                later(check, remaining)
                return
            }
            closeRound(live)
        }
        later(check, live.engine.limitMs)
    }, [closeRound, endTaskStateRef, go, later, markerKey, tabKey])

    const beginCountdown = useCallback((next: StageInfo) => {
        cancelTimers()
        hidePoint()
        const item = next.kind === "main" ? plan[next.round - 1] : null
        const rule: OpRule = item ? item.rule : "P"
        const live: LiveRound = {
            stage: next.kind,
            round: next.kind === "main" ? next.round : 0,
            rule,
            machine: item ? item.machine : null,
            engine: createOpScheduleState(rule),
            state: "countdown",
            startTs: null,
            presses: [],
            pointPresses: [],
            discards: emptyOpDiscards()
        }
        returnPhaseRef.current = phaseRef.current
        roundRef.current = live
        setStage(next)
        setPoints(0)
        setNotice(null)
        setCountdown(3)
        rootRef.current?.setAttribute("data-op-presses", "0")
        rootRef.current?.removeAttribute("data-op-active-start")
        if (next.kind === "main") armGuard({ orientation: true })
        wakeLock.request()
        startWatchdog()
        go("COUNTDOWN")
        later(() => setCountdown(2), 1000)
        later(() => setCountdown(1), 2000)
        later(() => startActive(live), OP_TIMING.COUNTDOWN_MS)
        if (document.hidden) interruptHandlerRef.current("h")
    }, [armGuard, cancelTimers, go, hidePoint, later, plan, startActive, startWatchdog, wakeLock])

    // --- interruptions ------------------------------------------------------------------------

    const interrupt = useCallback((status: OpInterruptStatus) => {
        const live = roundRef.current
        if (!live || (live.state !== "countdown" && live.state !== "active")) return
        if (phaseRef.current !== "COUNTDOWN" && phaseRef.current !== "ACTIVE") return
        cancelTimers()
        stopWatchdog()
        disarmGuard()
        hidePoint()
        wakeLock.release()
        activePointersRef.current.clear()
        // a countdown: nothing ran yet; the screen before it starts it again
        // (the practice's own notice on the practice screen)
        if (live.state === "countdown") {
            live.state = "done"
            roundRef.current = null
            setNotice(live.stage === "practice" ? "practiceInterrupted" : "startInterrupted")
            go(returnPhaseRef.current)
            return
        }
        const activeMs = live.startTs !== null ? Math.max(0, Math.min(live.engine.limitMs, performance.now() - live.startTs)) : 0
        live.state = "done"
        roundRef.current = null
        if (live.stage === "practice") {
            pushPractice(live, false)
            setNotice("practiceInterrupted")
            go("PRACTICE_INTRO")
            return
        }
        pushRound(live, status, activeMs)
        blurInterruptRef.current = status === "b" ? { index: recordsRef.current.length - 1, at: performance.now() } : null
        setLastRound({ round: live.round, points: live.engine.points, status })
        go("INTERRUPTED", OP_TIMING.ROUND_END_ARM_MS)
    }, [cancelTimers, disarmGuard, go, hidePoint, pushPractice, pushRound, stopWatchdog, wakeLock])
    useEffect(() => {
        interruptHandlerRef.current = interrupt
    }, [interrupt])

    // a tab or app switch blurs the window first: a hidden page right after
    // a round voided by "blur" records the cause "hidden"
    const hiddenAfterBlur = useCallback(() => {
        const blurred = blurInterruptRef.current
        blurInterruptRef.current = null
        if (!blurred || opCauseAfterHidden("b", performance.now() - blurred.at) !== "h") return
        const record = recordsRef.current[blurred.index]
        if (!record || record.kind !== "round" || record.status !== "b") return
        recordsRef.current = recordsRef.current.map((item, index) => (index === blurred.index && item.kind === "round" ? { ...item, status: "h" } : item))
        setLastRound((current) => (current && current.round === record.round ? { ...current, status: "h" } : current))
    }, [])
    useEffect(() => {
        hiddenAfterBlurRef.current = hiddenAfterBlur
    }, [hiddenAfterBlur])

    useEffect(() => {
        const onVisibility = () => {
            if (document.hidden) {
                activePointersRef.current.clear()
                interruptHandlerRef.current("h")
                hiddenAfterBlurRef.current()
            } else {
                wakeLock.renew()
            }
        }
        const onBlur = (event: FocusEvent) => {
            if (event.target !== window) return
            activePointersRef.current.clear()
            interruptHandlerRef.current("b")
        }
        const onPageHide = () => interruptHandlerRef.current("h")
        const onFreeze = () => interruptHandlerRef.current("s")
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        window.addEventListener("pagehide", onPageHide)
        document.addEventListener("freeze", onFreeze)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
            window.removeEventListener("pagehide", onPageHide)
            document.removeEventListener("freeze", onFreeze)
        }
    }, [wakeLock])

    // --- presses ------------------------------------------------------------------------------

    const flashPress = useCallback((count: number) => {
        flashRef.current?.animate?.([{ opacity: 0.45 }, { opacity: 0 }], { duration: OP_TIMING.PRESS_FLASH_MS, easing: "ease-out" })
        rootRef.current?.setAttribute("data-op-presses", String(count))
    }, [])

    const showPoint = useCallback((total: number) => {
        setPoints(total)
        setPointVisible(true)
        if (pointTimerRef.current !== null) window.clearTimeout(pointTimerRef.current)
        pointTimerRef.current = window.setTimeout(() => {
            pointTimerRef.current = null
            setPointVisible(false)
        }, OP_TIMING.POINT_FLASH_MS)
    }, [])

    // a discarded press of a main round (the practice counts nothing)
    const discard = useCallback((kind: keyof OpDiscards) => {
        const live = roundRef.current
        if (live && live.stage === "main" && live.state !== "done") live.discards[kind] += 1
    }, [])

    // a fresh press at the event's time stamp (performance.now() clock)
    const press = useCallback((timeStamp: number) => {
        const live = roundRef.current
        if (!live || live.state === "done") return
        if (live.state === "countdown" || live.startTs === null) {
            discard("outside")
            return
        }
        const outcome = applyOpPress(live.engine, timeStamp - live.startTs)
        if (!outcome.accepted) {
            discard("outside")
            return
        }
        live.presses.push(timeStamp - live.startTs)
        if (outcome.point) {
            live.pointPresses.push(live.presses.length - 1)
            showPoint(live.engine.points)
        }
        flashPress(live.presses.length)
    }, [discard, flashPress, showPoint])
    useEffect(() => {
        pressHandlerRef.current = press
        discardHandlerRef.current = discard
    }, [discard, press])

    // the space bar: only a fresh press, only in keyboard mode, only during a round
    useEffect(() => {
        const inRound = () => phaseRef.current === "COUNTDOWN" || phaseRef.current === "ACTIVE" || phaseRef.current === "CLOSING"
        const onKeyDown = (event: KeyboardEvent) => {
            const fresh = keyGuard.keyDown(event)
            if (!inRound() || !isSpaceKey(event) || isEndTaskTarget(event.target)) return
            event.preventDefault()
            if (event.ctrlKey || event.metaKey || event.altKey) return
            if (inputModeRef.current !== "keyboard") {
                discardHandlerRef.current("otherMode")
                return
            }
            if (!fresh) {
                discardHandlerRef.current("keyRepeat")
                return
            }
            pressHandlerRef.current(event.timeStamp)
        }
        // no button takes a space bar meant for the machine
        const onKeyUp = (event: KeyboardEvent) => {
            if (inRound() && isSpaceKey(event) && !isEndTaskTarget(event.target)) event.preventDefault()
        }
        window.addEventListener("keydown", onKeyDown)
        window.addEventListener("keyup", onKeyUp)
        return () => {
            window.removeEventListener("keydown", onKeyDown)
            window.removeEventListener("keyup", onKeyUp)
        }
    }, [keyGuard])

    // every pointer that is down on the page (a press counts only while no other one is)
    useEffect(() => {
        const pointers = activePointersRef.current
        const onDown = (event: PointerEvent) => {
            pointers.add(event.pointerId)
        }
        const onUp = (event: PointerEvent) => {
            pointers.delete(event.pointerId)
        }
        window.addEventListener("pointerdown", onDown, true)
        window.addEventListener("pointerup", onUp, true)
        window.addEventListener("pointercancel", onUp, true)
        return () => {
            window.removeEventListener("pointerdown", onDown, true)
            window.removeEventListener("pointerup", onUp, true)
            window.removeEventListener("pointercancel", onUp, true)
        }
    }, [])

    // the button "Press": the press itself counts, a second finger does not
    const onPressPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
        if (event.pointerType === "mouse" && event.button !== 0) return
        event.preventDefault()
        const pointers = activePointersRef.current
        const others = pointers.size - (pointers.has(event.pointerId) ? 1 : 0)
        if (others > 0) {
            discard("extraPointer")
            return
        }
        press(event.nativeEvent.timeStamp)
    }
    // the click after a pointer press is the same press; a click without a
    // pointer (assistive technology) is a press of its own
    const onPressClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        if (event.detail !== 0 || activePointersRef.current.size > 0) return
        press(event.nativeEvent.timeStamp)
    }
    // in mouse/touch mode the keyboard never presses the button
    const blockKeyActivation = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === " " || event.key === "Spacebar" || event.key === "Enter") event.preventDefault()
    }
    const blockSpaceUp = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === " " || event.key === "Spacebar") event.preventDefault()
    }
    // the key picture in keyboard mode: a pointer does nothing (counted)
    const onKeyAreaPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        event.preventDefault()
        discard("otherMode")
    }
    const preventMenu = (event: React.MouseEvent) => event.preventDefault()

    // --- the buttons of the screens -----------------------------------------------------------

    const onChooseInput = () => {
        if (!isArmed() || choice === null) return
        if (inputModeRef.current !== null && inputModeRef.current !== choice) inputChangesRef.current += 1
        inputModeRef.current = choice
        setInputMode(choice)
        setNotice(null)
        go("PRACTICE_INTRO")
    }
    // before the main rounds: back to the choice (the practice follows again)
    const onChangeInput = () => {
        if (!isArmed()) return
        setNotice(null)
        go("CHOOSE")
    }
    const onStartPractice = () => {
        if (!isArmed() || document.hidden) return
        beginCountdown({ kind: "practice" })
    }
    const onStartMain = () => {
        if (!isArmed() || document.hidden) return
        if (mainStartRef.current === null) mainStartRef.current = performance.now()
        beginCountdown({ kind: "main", round: 1 })
    }
    const onNextRound = () => {
        if (!isArmed() || document.hidden) return
        const done = lastRound?.round ?? 0
        if (done >= OP_STRUCTURE.ROUNDS) {
            finish(false, null)
            return
        }
        beginCountdown({ kind: "main", round: done + 1 })
    }
    // "End early": at once on every screen; during a round (its countdown,
    // its active time, its closing grace) inline, and the round keeps running
    const onRequestEnd = () => {
        const screen = phaseRef.current
        if (screen === "COMPLETE") return
        const roundOn = opRoundOnScreen(screen)
        requestEndTask(roundOn, screen, roundOn)
    }
    // "Continue": in keyboard mode during a round the focus goes back to the
    // stage, so the next Space presses the machine (the control itself leaves
    // it on the page in a round and returns it to "End early" on a screen)
    const onCancelEnd = () => {
        if (opEndContinueFocusesStage(inputModeRef.current, phaseRef.current)) stageBoxRef.current?.focus({ preventScroll: true })
        cancelEndTask()
    }
    // "End now": what it means follows the moment of the confirm
    // (opEndOutcome), not the screen the confirmation was opened on
    const onConfirmEnd = () => {
        const current = endTaskStateRef.current
        if (!current.open || current.confirmed) return
        confirmEndTask()
        const live = roundRef.current
        // a round in its active time ends early ("a"), one in its closing
        // grace is complete; after the last round the run is simply finished
        const roundsDone = recordsRef.current.reduce((highest, record) => (record.kind === "round" ? Math.max(highest, record.round) : highest), 0)
        const outcome = opEndOutcome({ live, screen: phaseRef.current, roundsDone })
        if (live) {
            if (outcome.liveRecord === "ended") {
                const activeMs = live.startTs !== null ? Math.max(0, Math.min(live.engine.limitMs, performance.now() - live.startTs)) : 0
                if (live.stage === "practice") pushPractice(live, false)
                else pushRound(live, "a", activeMs)
            } else if (outcome.liveRecord === "complete") {
                if (live.stage === "practice") pushPractice(live, true)
                else pushRound(live, "c", live.engine.limitMs)
            }
            live.state = "done"
        }
        finish(outcome.aborted, outcome.abortPhase)
    }

    if (phase === "COMPLETE") return null

    const inRound = phase === "COUNTDOWN" || phase === "ACTIVE" || phase === "CLOSING"
    const practiceStage = inRound && stage.kind === "practice"
    const roundNumber = stage.kind === "main" ? stage.round : 0
    const machineSymbol: OpSymbol = stage.kind === "main" ? plan[roundNumber - 1].machine : "diamond"
    const active = phase === "ACTIVE"
    const lastOfRun = (lastRound?.round ?? 0) >= OP_STRUCTURE.ROUNDS
    // the last round is over (its closing grace, the screen after it): only
    // "End task" remains; "End early" would discard four complete rounds
    const runOver = (phase === "CLOSING" && stage.kind === "main" && stage.round >= OP_STRUCTURE.ROUNDS)
        || ((phase === "ROUND_END" || phase === "INTERRUPTED") && lastOfRun)

    const choiceOptions: Array<ChoiceCardOption<OpInputMode>> = [
        {
            value: "keyboard",
            label: (
                <span className="flex flex-col gap-0.5">
                    <span className="font-semibold">Keyboard</span>
                    <span className="text-sm font-normal text-muted-foreground">Press the space bar</span>
                </span>
            )
        },
        {
            value: "pointer",
            label: (
                <span className="flex flex-col gap-0.5">
                    <span className="font-semibold">Mouse/touch</span>
                    <span className="text-sm font-normal text-muted-foreground">Press the on-screen button</span>
                </span>
            )
        }
    ]

    const startInterruptedNotice = notice === "startInterrupted" && (
        <p role="status" className="text-sm font-medium leading-relaxed text-foreground" data-op-notice="startInterrupted">The start was interrupted because the page was in the background, another window was in front, the device paused or the window changed. Start the round again.</p>
    )

    return (
        <div
            ref={rootRef}
            className="flex w-full max-w-2xl flex-col items-center gap-4"
            data-op-phase={phase}
            data-op-stage={inRound ? stage.kind : undefined}
            data-op-round={inRound && stage.kind === "main" ? stage.round : (phase === "ROUND_END" || phase === "INTERRUPTED") ? lastRound?.round : undefined}
            data-op-machine={inRound ? machineSymbol : undefined}
            data-op-input={inputMode ?? undefined}
            data-op-repeat={repeat ? "true" : undefined}
            data-op-last-status={(phase === "ROUND_END" || phase === "INTERRUPTED") ? lastRound?.status : undefined}
        >
            {practiceStage && <PracticeBadge />}

            {phase === "CHOOSE" && (
                <div className="flex w-full max-w-xl flex-col items-stretch gap-4" data-op-choose="">
                    <p id="op-input-question" className="text-center text-lg font-semibold">How do you want to press?</p>
                    <ChoiceCards<OpInputMode> options={choiceOptions} value={choice} onChange={setChoice} labelledBy="op-input-question" layout="responsive" />
                    {/* a phone or a tablet without a keyboard */}
                    {!keyboardLikely && <p className="text-sm leading-relaxed text-foreground/85" data-op-touch-hint="">No keyboard was found on this device, so Mouse/touch is probably easier.</p>}
                    <p className="text-sm leading-relaxed text-foreground/85">Keep this page in front during the rounds: switching to another window or app ends the round.</p>
                    <div className="flex justify-center">
                        <Button type="button" size="lg" className="min-h-[44px]" disabled={choice === null} onKeyDown={ignoreRepeat} onClick={onChooseInput} data-op-choose-input="">Choose input</Button>
                    </div>
                </div>
            )}

            {phase === "PRACTICE_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-op-practice-intro="">
                    {notice === "practiceInterrupted" && (
                        <p role="status" className="text-sm font-medium leading-relaxed text-foreground" data-op-notice="practiceInterrupted">The practice was interrupted because the page was in the background, another window was in front, the device paused or the window changed. Start it again.</p>
                    )}
                    {/* the specification's practice line */}
                    <p className="text-lg font-semibold">Here every press gives a point. Try out the controls.</p>
                    <p className="text-base text-foreground/85">{inputMode === "keyboard" ? <span>Press the space bar.</span> : <span>Press the button “Press”.</span>}</p>
                    <Button ref={screenButtonRef} type="button" size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartPractice} data-op-start-practice="">Practise for 20 seconds</Button>
                    <Button type="button" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onChangeInput} data-op-change-input="">Change input</Button>
                </div>
            )}

            {phase === "MAIN_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-op-main-intro="">
                    {startInterruptedNotice}
                    {/* the specification's line before the main part */}
                    <p className="text-lg font-semibold">Now other rules may apply.</p>
                    <p className="text-base leading-relaxed text-foreground/85">Four rounds of 75 seconds follow, with a pause after each of the first three. You decide when the next round starts.</p>
                    <Button ref={screenButtonRef} type="button" size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartMain} data-op-start-main="">Start the main rounds</Button>
                    <Button type="button" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onChangeInput} data-op-change-input="">Change input</Button>
                </div>
            )}

            {/* one stage for the countdown and the round: the machine, the
                points and the press area keep their places */}
            {inRound && (
                <div
                    ref={stageBoxRef}
                    tabIndex={-1}
                    role="group"
                    aria-labelledby="op-machine-name"
                    className="flex w-[min(320px,calc(100vw-32px))] flex-col items-center gap-3 outline-none"
                    data-op-stage-box=""
                >
                    <p className="text-center text-base font-semibold leading-snug text-foreground" data-op-progress="">
                        <span id="op-machine-name"><MachineName symbol={machineSymbol} /></span>
                        {stage.kind === "main" && <span className="block text-sm font-medium text-muted-foreground"><span>Round </span>{stage.round}<span> of 4</span></span>}
                    </p>
                    <MachineBox symbol={machineSymbol} />
                    {/* fixed height: the countdown, the points and "+1 point" never move the press area */}
                    <div className="flex h-[4.75rem] flex-col items-center justify-center text-center">
                        {phase === "COUNTDOWN" && (
                            <p role="status" className="flex items-baseline gap-2 text-base text-foreground" data-op-countdown={countdown}>
                                {stage.kind === "practice" ? <span>The practice starts in</span> : <span>The round starts in</span>}
                                <span className="text-3xl font-bold tabular-nums">{countdown}</span>
                            </p>
                        )}
                        {phase === "ACTIVE" && (
                            <p className="flex items-baseline gap-2 text-base text-foreground">
                                {stage.kind === "practice" ? <span>Practice points</span> : <span>Points this round</span>}
                                <span role="status" aria-live="polite" className="text-2xl font-bold tabular-nums" data-op-points={points}>{points}</span>
                            </p>
                        )}
                        {phase === "CLOSING" && (
                            <p role="status" className="text-lg font-semibold text-foreground" data-op-closing="">{stage.kind === "practice" ? <span>Practice over</span> : <span>Round over</span>}</p>
                        )}
                        <p aria-hidden="true" className={cn("text-base font-bold text-foreground", pointVisible && phase !== "CLOSING" ? "visible" : "invisible")} data-op-point-visible={pointVisible ? "true" : "false"}>+1 point</p>
                    </div>
                    {inputMode === "pointer" ? (
                        <button
                            type="button"
                            aria-disabled={active ? undefined : true}
                            className={cn(PRESS_AREA_CLASS, "border-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", !active && "opacity-60")}
                            style={PRESS_AREA_STYLE}
                            onPointerDown={onPressPointerDown}
                            onClick={onPressClick}
                            onKeyDown={blockKeyActivation}
                            onKeyUp={blockSpaceUp}
                            onContextMenu={preventMenu}
                            data-op-press-area="button"
                        >
                            <span ref={flashRef} className="pointer-events-none absolute inset-0 bg-slate-900 opacity-0" aria-hidden="true" data-op-flash="" />
                            <span className="relative">Press</span>
                        </button>
                    ) : (
                        <div
                            className={cn(PRESS_AREA_CLASS, "border-dashed border-slate-500", !active && "opacity-60")}
                            style={PRESS_AREA_STYLE}
                            onPointerDown={onKeyAreaPointerDown}
                            onContextMenu={preventMenu}
                            data-op-press-area="key"
                        >
                            <span ref={flashRef} className="pointer-events-none absolute inset-0 bg-slate-900 opacity-0" aria-hidden="true" data-op-flash="" />
                            <span className="relative flex flex-col items-center gap-1">
                                <kbd className="rounded-md border-2 border-slate-500 px-6 py-1 font-sans text-base font-semibold">Space bar</kbd>
                                <span className="text-xs font-medium text-slate-700">Press the space bar</span>
                            </span>
                        </div>
                    )}
                </div>
            )}

            {phase === "ROUND_END" && lastRound && (
                <div className="flex max-w-xl flex-col items-center gap-3 text-center" data-op-round-end={lastRound.round}>
                    <p className="text-sm font-medium text-muted-foreground"><span>Round </span>{lastRound.round}<span> of 4</span></p>
                    <p role="status" className="text-lg font-semibold">Round over</p>
                    <p className="flex items-baseline gap-2 text-base text-foreground"><span>Points this round</span><span className="text-xl font-bold tabular-nums" data-op-final-points={lastRound.points}>{lastRound.points}</span></p>
                    {startInterruptedNotice}
                    {!lastOfRun && <p className="text-base leading-relaxed text-foreground/85">Take a short break if you like. The next round starts with a countdown.</p>}
                    <Button ref={screenButtonRef} type="button" size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onNextRound} data-op-next={lastOfRun ? "finish" : "round"}>
                        {lastOfRun ? <span>End task</span> : <span>Next round</span>}
                    </Button>
                </div>
            )}

            {phase === "INTERRUPTED" && lastRound && (
                <div className="flex max-w-xl flex-col items-center gap-3 text-center" data-op-interrupted={lastRound.status}>
                    <p className="text-sm font-medium text-muted-foreground"><span>Round </span>{lastRound.round}<span> of 4</span></p>
                    {/* the specification's sentence */}
                    <p role="alert" className="text-lg font-semibold">This round was technically interrupted.</p>
                    <p className="text-base leading-relaxed text-foreground/85">
                        {lastOfRun
                            ? <span>The page was in the background, another window was in front, the device paused, or the window size, zoom or orientation changed. This round does not count.</span>
                            : <span>The page was in the background, another window was in front, the device paused, or the window size, zoom or orientation changed. This round does not count; the task goes on with the next round.</span>}
                    </p>
                    {startInterruptedNotice}
                    <Button ref={screenButtonRef} type="button" size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onNextRound} data-op-next={lastOfRun ? "finish" : "round"}>
                        {lastOfRun ? <span>End task</span> : <span>Next round</span>}
                    </Button>
                </div>
            )}

            {/* "End early" on every screen until the last round is over, below the stage; in a round its confirmation opens inline while the round runs on */}
            <EndTaskControl
                variant={opEndVariant(phase)}
                hidden={runOver}
                label={<span>End early</span>}
                question={opRoundOnScreen(endTask.state.phase)
                    ? <span>End the task now? The round keeps running until you decide. A run ended early gives no comparison of the two machines.</span>
                    : <span>End the task now? A run ended early gives no comparison of the two machines.</span>}
                continueLabel={<span>Continue</span>}
                confirmLabel={<span>End now</span>}
                state={endTask.state}
                onRequest={onRequestEnd}
                onCancel={onCancelEnd}
                onConfirm={onConfirmEnd}
                armMs={OP_TIMING.ARM_MS}
                keyGuard={keyGuard}
            />
        </div>
    )
}

// --- summary --------------------------------------------------------------------------------

// a fixed number of decimals (a rate of 4 reads "4.0" beside "62.4")
function formatNumber(value: number | null | undefined, locale: string, digits = 1): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return NO_VALUE
    return new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)
}

// a sign only on a value that does not round to zero
function formatSigned(value: number | null | undefined, locale: string): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return NO_VALUE
    const text = formatNumber(Math.abs(value), locale)
    if (Number(Math.abs(value).toFixed(1)) === 0) return text
    return value > 0 ? `+${text}` : `−${text}`
}

// the top of the curves' scale: an even step, so the middle tick is a whole number
function niceMax(value: number): number {
    if (value <= 10) return 10
    const step = value <= 50 ? 10 : value <= 200 ? 20 : value <= 500 ? 50 : 100
    return Math.ceil(value / step) * step
}

// the rule's name in the person's result (the rules are named only here and after the reveal)
function RuleName({ rule }: { rule: OpSchedule }) {
    return rule === "FR" ? <span>Fixed ratio (FR&nbsp;8)</span> : <span>Fixed interval (FI 6&nbsp;s)</span>
}

const CURVE = { width: 300, height: 176, left: 36, right: 10, top: 10, bottom: 34 } as const

// the actual cumulative sum of the accepted presses over 0-75 s; the points
// as dots on the curve. No smoothing and no expected curve
function CumulativeCurve({ times, pointIndices, maxY, titleId, locale }: { times: number[]; pointIndices: number[]; maxY: number; titleId: string; locale: string }) {
    const plotWidth = CURVE.width - CURVE.left - CURVE.right
    const plotHeight = CURVE.height - CURVE.top - CURVE.bottom
    const x = (ms: number) => CURVE.left + (plotWidth * Math.min(Math.max(ms, 0), OP_TIMING.BLOCK_MS)) / OP_TIMING.BLOCK_MS
    const y = (count: number) => CURVE.top + plotHeight * (1 - count / maxY)
    let path = `M${x(0).toFixed(1)},${y(0).toFixed(1)}`
    times.forEach((time, index) => {
        path += `H${x(time).toFixed(1)}V${y(index + 1).toFixed(1)}`
    })
    path += `H${x(OP_TIMING.BLOCK_MS).toFixed(1)}`
    const yTicks = [0, maxY / 2, maxY]
    return (
        <svg viewBox={`0 0 ${CURVE.width} ${CURVE.height}`} className="h-auto w-full max-w-[320px] text-foreground" role="img" aria-labelledby={titleId} data-op-curve="">
            {yTicks.map((tick) => (
                <g key={tick}>
                    <line x1={CURVE.left} x2={CURVE.width - CURVE.right} y1={y(tick)} y2={y(tick)} stroke="currentColor" strokeOpacity={0.15} />
                    <text x={CURVE.left - 5} y={y(tick) + 4} textAnchor="end" fontSize="10" fill="currentColor" fillOpacity="0.7">{formatNumber(tick, locale, 0)}</text>
                </g>
            ))}
            {[0, 15, 30, 45, 60, 75].map((second) => (
                <text key={second} x={x(second * 1000)} y={CURVE.height - 20} textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity="0.7">{second}</text>
            ))}
            <text x={CURVE.left + plotWidth / 2} y={CURVE.height - 4} textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity="0.75">Seconds in the round</text>
            <line x1={CURVE.left} x2={CURVE.left} y1={CURVE.top} y2={CURVE.top + plotHeight} stroke="currentColor" strokeOpacity={0.4} />
            <path d={path} fill="none" stroke="currentColor" strokeWidth="1.8" />
            {pointIndices.filter((index) => index < times.length).map((index) => (
                <circle key={index} cx={x(times[index])} cy={y(index + 1)} r="3.4" fill="currentColor" stroke="var(--background, #fff)" strokeWidth="1" data-op-curve-point="" />
            ))}
        </svg>
    )
}

interface RoundView {
    // 0-based index of the round
    index: number
    rule: OpSchedule
    machine: OpMachine
    status: OpRoundStatus | null
    capped: boolean
    presses: number | null
    points: number | null
    times: number[]
    pointIndices: number[]
}

function roundViews(summary: OpSummary): RoundView[] {
    const plan = opPlanOf(summary as unknown as Record<string, unknown>)
    if (!plan) return []
    const statuses = opParseStatuses(summary.blockStatus)
    const presses = opParsePipe(summary.pressesByBlock)
    const points = opParsePipe(summary.pointsByBlock)
    return plan.map((item, index) => {
        const times = opRoundTimes(summary as unknown as Record<string, unknown>, item.round)
        return {
            index,
            rule: item.rule,
            machine: item.machine,
            status: statuses[index].status,
            capped: statuses[index].capped,
            presses: presses[index],
            points: points[index],
            times,
            pointIndices: opPointIndicesOf(summary as unknown as Record<string, unknown>, item.round, item.rule, times.length)
        }
    })
}

// one round of the chosen experience: its curve or the specification's sentence
function RoundPanel({ view, maxY, locale }: { view: RoundView; maxY: number; locale: string }) {
    const titleId = `op-curve-title-${view.index + 1}`
    const status = view.status
    return (
        <div className="space-y-1.5 rounded-xl border border-border/80 bg-muted/20 p-3" data-op-round-panel={view.index + 1} data-op-round-status={status ?? ""}>
            <p id={titleId} className="text-sm font-semibold text-foreground">
                <RuleName rule={view.rule} />
                <span className="block text-xs font-normal text-muted-foreground">
                    <span>Round </span>{view.index + 1}<span> · </span>{view.machine === "circle" ? <span>Circle machine</span> : <span>Square machine</span>}
                </span>
            </p>
            {status === "c" && (view.presses ?? 0) === 0 && (
                // the specification's sentence: a valid result, kept in the class mean
                <p className="text-sm leading-relaxed text-foreground/85" data-op-empty="noPresses">No presses were recorded in this complete round.</p>
            )}
            {status === "c" && (view.presses ?? 0) > 0 && (
                <>
                    <CumulativeCurve times={view.times} pointIndices={view.pointIndices} maxY={maxY} titleId={titleId} locale={locale} />
                    <p className="text-xs text-foreground/85"><span>Presses: </span>{view.presses}<span> · Game points: </span>{view.points}</p>
                    {view.capped && <p className="text-xs leading-relaxed text-muted-foreground" data-op-capped="">Not every press of this round could be stored: the curve shows the first ones, the counts include all of them.</p>}
                </>
            )}
            {(status === "h" || status === "b" || status === "s" || status === "v") && (
                // the specification's sentence
                <p className="text-sm leading-relaxed text-foreground/85" data-op-empty="interrupted">This round was technically interrupted.</p>
            )}
            {status === "a" && <p className="text-sm leading-relaxed text-foreground/85" data-op-empty="ended">This round was ended early.</p>}
            {(status === "n" || status === null) && <p className="text-sm leading-relaxed text-foreground/85" data-op-empty="notRun">This round was not played.</p>}
        </div>
    )
}

// the round of a rule in the chosen experience (the first or the second time the rule came)
function experienceViews(views: RoundView[], experience: 0 | 1): RoundView[] {
    return (["FR", "FI"] as const).flatMap((rule) => {
        const own = views.filter((view) => view.rule === rule)
        return own[experience] ? [own[experience]] : []
    })
}

// "First / second experience with each schedule": a radio group of two
function ExperienceToggle({ value, onChange }: { value: 0 | 1; onChange: (value: 0 | 1) => void }) {
    const refs = [useRef<HTMLButtonElement>(null), useRef<HTMLButtonElement>(null)]
    const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "ArrowDown" && event.key !== "ArrowUp") return
        event.preventDefault()
        const next: 0 | 1 = value === 0 ? 1 : 0
        onChange(next)
        refs[next].current?.focus()
    }
    const option = (index: 0 | 1, label: ReactNode) => (
        <button
            ref={refs[index]}
            type="button"
            role="radio"
            aria-checked={value === index}
            tabIndex={value === index ? 0 : -1}
            className={cn("min-h-[44px] rounded-lg border-2 px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", value === index ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-foreground/80")}
            onClick={() => onChange(index)}
            onKeyDown={onKeyDown}
            data-op-experience-option={index + 1}
        >
            {label}
        </button>
    )
    return (
        <div className="space-y-1.5">
            <p id="op-experience-label" className="text-sm font-medium text-foreground">First / second experience with each schedule</p>
            <div role="radiogroup" aria-labelledby="op-experience-label" className="flex flex-wrap gap-2" data-op-experience={value + 1}>
                {option(0, <span>First experience</span>)}
                {option(1, <span>Second experience</span>)}
            </div>
        </div>
    )
}

const SEGMENT_HEADERS = ["0–15\u00a0s", "15–30\u00a0s", "30–45\u00a0s", "45–60\u00a0s", "60–75\u00a0s"]

const SummaryComp = ({ summary }: { summary: OpSummary; shared?: boolean }) => {
    const locale = useLocale()
    const [experience, setExperience] = useState<0 | 1>(0)
    const views = roundViews(summary)
    const segments = opSegmentsByRound(summary as unknown as Record<string, unknown>)
    const prp = opParsePrpCounts(summary.prpCounts)
    const maxY = niceMax(Math.max(0, ...views.map((view) => view.times.length)))
    const shown = experienceViews(views, experience)
    const pressesOf = (rule: OpSchedule) => views.filter((view) => view.rule === rule && view.status === "c").reduce((total, view) => total + (view.presses ?? 0), 0)
    // the rule's two rounds complete: a value, or at 0 presses the specification's sentence
    const ruleComplete = (rule: OpSchedule) => views.filter((view) => view.rule === rule).length === OP_STRUCTURE.ROUNDS_PER_RULE && views.filter((view) => view.rule === rule).every((view) => view.status === "c")
    // three decimals, as on the class card: 1/8 reads 0.125, never above the rule's maximum
    const ratioOf = (value: number | null, rule: OpSchedule): ReactNode => {
        if (value !== null) return formatNumber(value, locale, 3)
        return ruleComplete(rule) && pressesOf(rule) === 0 ? <span data-op-empty="ratio">No presses – ratio cannot be computed</span> : NO_VALUE
    }

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Operant learning: fixed-ratio and fixed-interval schedules</p>

            {summary.aborted && <p className="text-sm font-medium leading-relaxed text-foreground" data-op-personal="aborted">You ended the task early. A shortened round is not counted as a full round, and rounds that were not played stay empty.</p>}
            {summary.studyInterrupted && <p className="text-sm font-medium leading-relaxed text-foreground" data-op-personal="interrupted">At least one round was technically interrupted, so this run is not part of the class comparison; your other rounds are shown as they were.</p>}
            {summary.repeat && <p className="text-sm font-medium leading-relaxed text-foreground" data-op-personal="repeat">This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.</p>}

            {/* the specification's sentence when the comparison is missing */}
            {!summary.complete && <p className="text-sm font-medium leading-relaxed text-foreground" data-op-empty="comparison">Four complete rounds are missing for the comparison of the schedules.</p>}

            <SummaryGrid>
                <SummaryTile label="FR minus FI" value={formatSigned(summary.rateDiff, locale)} unit="presses/min" emphasis sub={<span>press rate, four complete rounds</span>} />
                {/* the rule's short name in the sub-line: the tile's label is set in capitals, which would read "FI 6 S" */}
                <SummaryTile label="Fixed ratio" value={formatNumber(summary.rateFR, locale)} unit="presses/min" sub={<><span>FR&nbsp;8</span><span> · </span>{summary.rateFR !== null ? <>{pressesOf("FR")}<span> presses in 150&nbsp;s</span></> : <span>both rounds needed</span>}</>} />
                <SummaryTile label="Fixed interval" value={formatNumber(summary.rateFI, locale)} unit="presses/min" sub={<><span>FI 6&nbsp;s</span><span> · </span>{summary.rateFI !== null ? <>{pressesOf("FI")}<span> presses in 150&nbsp;s</span></> : <span>both rounds needed</span>}</>} />
                <SummaryTile
                    label="Game points per minute"
                    value={<span className="block whitespace-normal text-sm"><span className="block"><span>FR: </span>{formatNumber(summary.pointsPerMinFR, locale)}</span><span className="block"><span>FI: </span>{formatNumber(summary.pointsPerMinFI, locale)}</span></span>}
                />
            </SummaryGrid>

            <div className="space-y-1 text-sm leading-relaxed text-foreground/85" data-op-points-per-press="">
                <p className="font-medium text-foreground">Game points per accepted press</p>
                <p><RuleName rule="FR" /><span>: </span>{ratioOf(summary.pointsPerPressFR, "FR")}</p>
                <p><RuleName rule="FI" /><span>: </span>{ratioOf(summary.pointsPerPressFI, "FI")}</p>
                <p className="text-xs text-muted-foreground">The two machines were not set to give the same number of points.</p>
            </div>

            <div className="space-y-3" data-op-curves="">
                <p className="text-base font-semibold text-foreground">Your presses over each round</p>
                <ExperienceToggle value={experience} onChange={setExperience} />
                <div className="grid gap-3 sm:grid-cols-2">
                    {shown.map((view) => <RoundPanel key={view.index} view={view} maxY={maxY} locale={locale} />)}
                </div>
                {shown.some((view) => view.status === "c" && (view.presses ?? 0) > 0) && (
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                        <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true" focusable="false" className="shrink-0 text-foreground"><circle cx="5" cy="5" r="4" fill="currentColor" /></svg>
                        <span>A marker on the line shows a press that earned a game point. The line counts every accepted press as it came.</span>
                    </p>
                )}
            </div>

            <details className="rounded-xl border border-border/80 bg-muted/30 px-4 py-3" data-op-segments="">
                <summary className="cursor-pointer text-sm font-medium">Presses per 15-second segment</summary>
                <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[320px] border-collapse text-sm tabular-nums">
                        <thead>
                            <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                <th scope="col" className="py-1 pr-2 font-medium">Round</th>
                                {SEGMENT_HEADERS.map((header) => <th key={header} scope="col" className="px-1.5 py-1 font-medium">{header}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {views.map((view) => (
                                <tr key={view.index} className="border-b border-border/40" data-op-segment-row={view.index + 1}>
                                    <th scope="row" className="py-1 pr-2 text-left font-medium"><span>Round </span>{view.index + 1}<span> · </span>{view.rule === "FR" ? <span>FR&nbsp;8</span> : <span>FI 6&nbsp;s</span>}</th>
                                    {view.status === "c" && segments[view.index]
                                        ? segments[view.index]!.map((count, segment) => <td key={segment} className="px-1.5 py-1">{count}</td>)
                                        : <td colSpan={5} className="px-1.5 py-1 text-xs text-muted-foreground">{view.status === "n" || view.status === null ? <span>not played</span> : view.status === "a" ? <span>ended early</span> : <span>technically interrupted</span>}</td>}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </details>

            <div className="space-y-1 text-sm leading-relaxed text-foreground/85" data-op-prp="">
                <p className="font-medium text-foreground">Time from a point to the next press</p>
                <p>
                    <RuleName rule="FR" /><span>: </span>
                    {summary.prpMedianFR !== null ? <>{formatNumber(summary.prpMedianFR, locale, 0)}<span>&nbsp;ms (median)</span></> : <span>no median (at least 3 complete intervals needed)</span>}
                    <span> · complete </span>{prp.frComplete}<span>, open </span>{prp.frCensored}
                </p>
                <p>
                    <RuleName rule="FI" /><span>: </span>
                    {summary.prpMedianFI !== null ? <>{formatNumber(summary.prpMedianFI, locale, 0)}<span>&nbsp;ms (median)</span></> : <span>no median (at least 3 complete intervals needed)</span>}
                    <span> · complete </span>{prp.fiComplete}<span>, open </span>{prp.fiCensored}
                </p>
                <p className="text-xs text-muted-foreground">An interval stays open when the round ended before the next press; it is counted, never filled with the remaining time.</p>
            </div>

            <div className="space-y-1 rounded-xl border border-border/80 bg-muted/20 p-3 text-sm leading-relaxed text-foreground/85" data-op-rules="">
                <p className="font-medium text-foreground">The two rules</p>
                {summary.circleSchedule === "FI"
                    ? <p>Your circle machine followed the fixed interval and your square machine the fixed ratio.</p>
                    : <p>Your circle machine followed the fixed ratio and your square machine the fixed interval.</p>}
                <p>Fixed ratio (FR&nbsp;8): a point for every eighth accepted press; the count started at zero in every round.</p>
                <p>Fixed interval (FI 6&nbsp;s): a point for the first press once at least six seconds had passed since the start of the round or since the last point; earlier presses gave nothing.</p>
            </div>

            <p className="text-sm leading-relaxed text-foreground/85">These values describe this one run. Many or few presses are neither better nor worse, and the values are not a diagnosis or a grade.</p>
        </div>
    )
}

// --- the projector's panel after the reveal ----------------------------------------------------

const ProjectorRulesComp = () => (
    <div className="space-y-[2vmin] text-slate-900" data-op-projector-rules="">
        <p className="text-[clamp(0.95rem,2.6vmin,2rem)] leading-snug">Two machines, two rules. Which rule belonged to the circle and which to the square was balanced across the class, as was the order of the four rounds of 75 seconds.</p>
        <div className="grid gap-[1.6vmin] sm:grid-cols-2">
            <div className="space-y-[0.8vmin] rounded-xl border-2 border-slate-300 bg-white p-[1.8vmin]">
                <p className="text-[clamp(1.05rem,3.2vmin,2.4rem)] font-bold">Fixed ratio (FR&nbsp;8)</p>
                <p className="text-[clamp(0.95rem,2.6vmin,2rem)] leading-snug">A point for every eighth accepted press. The count started at zero in every round; an unfinished count lapsed at the end of the round.</p>
            </div>
            <div className="space-y-[0.8vmin] rounded-xl border-2 border-slate-300 bg-white p-[1.8vmin]">
                <p className="text-[clamp(1.05rem,3.2vmin,2.4rem)] font-bold">Fixed interval (FI 6&nbsp;s)</p>
                <p className="text-[clamp(0.95rem,2.6vmin,2rem)] leading-snug">A point for the first press once at least six seconds had passed since the start of the round or the last point. Earlier presses gave nothing and did not reset the clock; there was no point without a press.</p>
            </div>
        </div>
        <p className="text-[clamp(0.9rem,2.3vmin,1.75rem)] leading-snug text-slate-700">Under the fixed ratio, a point followed every eighth press. Under the fixed interval, the point came for the first press once at least six seconds had passed. Many presses during the waiting time did not bring this moment any closer. Compare your actions with the points you actually received. Your own rules and the value of the game points can influence the response patterns.</p>
    </div>
)

export const operantFixedSchedulesTask: TaskNode<OperantFixedSchedulesSettings, OpRecord, OpSummary> = {
    taskName: "operant_fixed_schedules",
    taskVersion: OPERANT_FIXED_SCHEDULES_TASK_VERSION,
    displayName: "Points for Actions",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Preview: PreviewComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    ProjectorPanel: { label: "Show the rules", labelKey: "pages.instructorSession.projector.taskPanel.operant_fixed_schedules", Component: ProjectorRulesComp },
    computeSummary: (records) => computeOperantFixedSchedulesSummary(records),
    validateConfig: () => ({})
}
