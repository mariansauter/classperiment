"use client"
// Ease of retrieval, shown to students as "Remembering and judging"
// (v0.17.4). One page with the recall instruction of the assigned version
// (three or eight situations in which the student clearly stood up for what
// they wanted; the condition the server assigns, retrievalGroup) and the
// specification's privacy sentence; "Start the recall phase" starts a
// 120-s deadline (wall clock: it keeps running while the page is hidden,
// the window has no focus or the device sleeps, and is checked again when
// the page returns; recallElapsedMs) and
// shows exactly three or eight identical numbered fields. "Continue to
// judging" becomes active once every field holds 3 to 120 characters after
// trimming; "I can't think of anything else right now – continue" is
// available until the deadline; at 0 the fields are closed and "Continue to
// judging" is offered even with empty fields. Then the self-rating (1-7,
// labels at 1, 4 and 7) and, on its own page, the ease of recall (1-7,
// labels at 1 and 7), each with "Save answer" / "Skip question" and no time
// limit; nothing is preselected and there is no feedback. A step line shows
// Remember → Judge → Finish.
//
// Privacy: the keywords live only in this component's state while the
// recall phase is open and are dropped when it is left (no way back). The
// inputs have no name, sit in no form, have autocomplete and spell checking
// off; the records carry counts only (easeOfRetrievalLogic.ts). A hidden
// page or a window blur during the recall (before the deadline) is marked
// and counted, never excluded; nothing pauses. "Start the recall phase" marks the device for
// the session run: a later run there is a repeat (repeatMarker.ts), kept
// apart by the server. In a session the result waits for the reveal.
// Material: easeOfRetrievalMaterials.ts; numbers: taskMetadata.ts (EOR_*).
import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { Timer } from "lucide-react"
import { useTranslations } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { cn } from "@/lib/utils"
import { ConfirmedRatingScale } from "./ConfirmedRatingScale"
import {
    allNotesFilled,
    classifyContinue,
    computeEaseOfRetrievalSummary,
    countFilledNotes,
    EOR_SCALE_VALUES,
    retrievalDurationMs,
    recallElapsedMs,
    secondsLeft,
    type EaseOfRetrievalRecord,
    type EaseOfRetrievalSummary,
    type EorClockReading,
    type EorRetrievalRecord
} from "./easeOfRetrievalLogic"
import { EOR_MATERIAL_VERSIONS, EOR_REQUESTED, eorMaterialLanguage, getEorMaterial, isEorGroup, type EorGroup } from "./easeOfRetrievalMaterials"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { NO_VALUE } from "./summaryFormat"
import { EOR_STRUCTURE, EOR_TASK_VERSION, EOR_TIMING, type EaseOfRetrievalSettings } from "./taskMetadata"
import { useKeyPressGuard } from "./useKeyPressGuard"

export type { EaseOfRetrievalRecord, EaseOfRetrievalSummary } from "./easeOfRetrievalLogic"

const TASK_NAME = "ease_of_retrieval"

// the polite announcements of the countdown (seconds left), never every second
const ANNOUNCED_SECONDS: readonly number[] = [0, 10, 30, 60]

// /try (no class): the explanation and the own result follow the task at once (v0.17.11)
function useSoloRun(): boolean {
    const pathname = usePathname() ?? ""
    return /(^|\/)try(\/|$)/.test(pathname)
}

const InstructionsComp = () => {
    const solo = useSoloRun()
    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Remembering and judging</h3>
            {/* the specification's common introduction (German: verbatim, lower-case du) */}
            <p>First you recall a few everyday situations, then you answer two short questions. Write only brief keywords, and no names or confidential details. Your notes are not shown to the class.</p>
            <p>Afterwards, answer according to your impression at this moment. {solo ? "The explanation and your result appear right after the task." : "The explanation and the results appear once they are released to the whole class."}</p>
        </div>
    )
}

type Phase = "START" | "RECALL" | "SELF" | "EASE" | "DONE" | "COMPLETE"

// one step of the line Remember → Judge → Finish
const Step = ({ index, current, children }: { index: number; current: number; children: React.ReactNode }) => (
    <li
        aria-current={index === current ? "step" : undefined}
        className={cn(
            "rounded-full px-2 py-0.5 sm:px-3 sm:py-1",
            index === current ? "bg-primary/10 font-semibold text-foreground" : index < current ? "text-foreground/70" : "text-muted-foreground"
        )}
        data-eor-step={index}
        data-eor-step-current={index === current ? "true" : undefined}
    >
        {children}
    </li>
)

const Steps = ({ current }: { current: number }) => (
    <ol aria-label="Progress" className="flex flex-wrap items-center justify-center gap-0.5 text-xs sm:gap-1 sm:text-sm" data-eor-steps="">
        <Step index={0} current={current}>Remember</Step>
        <li aria-hidden="true" className="text-muted-foreground">→</li>
        <Step index={1} current={current}>Judge</Step>
        <li aria-hidden="true" className="text-muted-foreground">→</li>
        <Step index={2} current={current}>Finish</Step>
    </ol>
)

// both clocks at once: the deadline counts the larger difference (a
// sleeping phone stops performance.now(), never Date.now())
function readClock(): EorClockReading {
    return { monotonicMs: performance.now(), wallMs: Date.now() }
}

function drawGroup(): EorGroup {
    return Math.random() < 0.5 ? "three" : "eight"
}

// the bottom of the page's sticky header (0 without one, e.g. hidden on a
// short landscape phone): what scrolls under it cannot be seen
function stickyHeaderBottom(): number {
    const header = typeof document !== "undefined" ? document.querySelector<HTMLElement>(".app-header") : null
    if (!header) return 0
    const position = getComputedStyle(header).position
    return position === "sticky" || position === "fixed" ? Math.max(0, Math.round(header.getBoundingClientRect().bottom)) : 0
}

const RunnerComp = ({ assignment, runContext, onComplete }: { config: EaseOfRetrievalSettings; assignment?: Record<string, string>; runContext?: TaskRunContext; onComplete: (records: EaseOfRetrievalRecord[]) => void }) => {
    const locale = useMaterialLocale("ease_of_retrieval")
    const material = useMemo(() => getEorMaterial(locale), [locale])
    const language = eorMaterialLanguage(locale)
    // the version: assigned by the server (balanced across the class), drawn
    // only when no assignment came (a solo run draws before the runner mounts)
    const [group] = useState<EorGroup>(() => (isEorGroup(assignment?.retrievalGroup) ? assignment.retrievalGroup : drawGroup()))
    const requested = EOR_REQUESTED[group]
    // the recall phase already began on this device in this session run
    const markerKey = repeatMarkerKey(TASK_NAME, runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const keyGuard = useKeyPressGuard()
    const idPrefix = useId()
    const instructionId = `${idPrefix}-instruction`
    const hintId = `${idPrefix}-continue-hint`

    const [phase, setPhase] = useState<Phase>("START")
    // the keywords: only here, only while the recall phase is open
    const [notes, setNotes] = useState<string[]>([])
    // both clocks at the start press and at the last redraw (recallElapsedMs)
    const [startedAt, setStartedAt] = useState<EorClockReading | null>(null)
    const [now, setNow] = useState<EorClockReading | null>(null)
    // the start press for the listeners (an absence after the deadline is no interruption)
    const startRef = useRef<EorClockReading | null>(null)

    const recordsRef = useRef<EaseOfRetrievalRecord[]>([])
    // the interruptions of the recall: marked and counted, one count per absence
    const awayRef = useRef(false)
    const interruptionsRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    const instructionRef = useRef<HTMLParagraphElement>(null)
    const fieldRefs = useRef<Array<HTMLInputElement | null>>([])
    const continueRef = useRef<HTMLButtonElement>(null)
    // the alternative button holds the keyboard focus (it leaves the page at the deadline)
    const nothingMoreFocusedRef = useRef(false)
    const countdownRef = useRef<HTMLDivElement>(null)
    // the countdown box scrolled out of view or under the sticky header (a
    // phone with eight fields): a small copy floats just below the header,
    // at this distance from the top of the window (null: not shown)
    const [countdownFloatTop, setCountdownFloatTop] = useState<number | null>(null)
    const doneRef = useRef<HTMLParagraphElement>(null)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const elapsed = startedAt === null || now === null ? 0 : recallElapsedMs(startedAt, now)
    const timeUp = startedAt !== null && elapsed >= EOR_TIMING.RECALL_MS
    const left = secondsLeft(elapsed)
    const canContinue = timeUp || allNotesFilled(notes, requested)
    // the last announced threshold that was reached (60, 30, 10, 0 s)
    const announced = startedAt === null ? null : ANNOUNCED_SECONDS.find((seconds) => left <= seconds) ?? null

    // every page takes the focus to where it begins: the instruction, the
    // first field, the closing line (the rating group takes it by itself).
    // The pages after the recall start at the top of the window: leaving the
    // recall (eight fields on a phone) leaves it scrolled down, and the
    // question would sit under the sticky header
    useEffect(() => {
        if ((phase === "SELF" || phase === "EASE" || phase === "DONE") && window.scrollY > 0) window.scrollTo(0, 0)
        if (phase === "START") instructionRef.current?.focus({ preventScroll: true })
        if (phase === "RECALL") fieldRefs.current[0]?.focus({ preventScroll: true })
        if (phase === "DONE") doneRef.current?.focus({ preventScroll: true })
    }, [phase])

    // the countdown during the recall: redrawn every 250 ms and at once when
    // the page returns; a hidden page or a lost focus before the deadline is
    // marked (after it the recall is over, only "Continue" is left)
    useEffect(() => {
        if (phase !== "RECALL") return
        const tick = () => setNow(readClock())
        const timer = window.setInterval(tick, EOR_TIMING.TICK_MS)
        const markAway = () => {
            if (awayRef.current) return
            const start = startRef.current
            if (start && recallElapsedMs(start, readClock()) >= EOR_TIMING.RECALL_MS) return
            awayRef.current = true
            interruptionsRef.current += 1
        }
        const onVisibility = () => {
            if (document.hidden) markAway()
            else if (document.hasFocus()) awayRef.current = false
            tick()
        }
        const onBlur = () => markAway()
        const onFocus = () => {
            if (!document.hidden) awayRef.current = false
            tick()
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        window.addEventListener("focus", onFocus)
        return () => {
            window.clearInterval(timer)
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
            window.removeEventListener("focus", onFocus)
        }
    }, [phase])

    // at the deadline the alternative button leaves the page: the keyboard
    // focus on it (or lost with it) moves to "Continue to judging", now available
    useEffect(() => {
        if (phase !== "RECALL" || !timeUp) return
        const active = document.activeElement
        if (nothingMoreFocusedRef.current || active === null || active === document.body) continueRef.current?.focus({ preventScroll: true })
        nothingMoreFocusedRef.current = false
    }, [phase, timeUp])

    useEffect(() => {
        if (phase !== "DONE") return
        const timer = setTimeout(() => {
            setPhase("COMPLETE")
            onCompleteRef.current(recordsRef.current)
        }, EOR_TIMING.DONE_MS)
        return () => clearTimeout(timer)
    }, [phase])

    useEffect(() => {
        if (phase !== "RECALL") return
        const element = countdownRef.current
        if (!element || typeof IntersectionObserver === "undefined") return
        // out of view: less than half of the box visible below the sticky
        // header (the part of the window it covers does not count)
        const headerBottom = stickyHeaderBottom()
        const observer = new IntersectionObserver(
            ([entry]) => setCountdownFloatTop(entry.intersectionRatio < 0.5 ? stickyHeaderBottom() + 8 : null),
            { threshold: [0, 0.5, 1], rootMargin: `-${headerBottom}px 0px 0px 0px` }
        )
        observer.observe(element)
        return () => observer.disconnect()
    }, [phase])

    const startRecall = useCallback(() => {
        if (phase !== "START") return
        const at = readClock()
        // from here on a later run of this device in the session run is a repeat
        setRepeatMarker(markerKey)
        startRef.current = at
        awayRef.current = false
        interruptionsRef.current = 0
        setNotes(Array.from({ length: requested }, () => ""))
        setStartedAt(at)
        setNow(at)
        setPhase("RECALL")
    }, [markerKey, phase, requested])

    // leaving the recall phase is final: the counts are kept, the texts go
    const leaveRecall = useCallback((button: "continue" | "nothingMore") => {
        if (phase !== "RECALL" || startedAt === null) return
        const elapsedMs = recallElapsedMs(startedAt, readClock())
        const filled = allNotesFilled(notes, requested)
        const reason = classifyContinue(elapsedMs, button, filled)
        if (reason === "allFilled" && !filled) return
        const record: EorRetrievalRecord = {
            kind: "retrieval",
            retrievalGroup: group,
            requestedCount: requested,
            filledCount: countFilledNotes(notes.slice(0, requested)),
            retrievalMs: retrievalDurationMs(elapsedMs),
            continueReason: reason,
            interrupted: interruptionsRef.current > 0,
            interruptionCount: interruptionsRef.current,
            language,
            materialVersion: EOR_MATERIAL_VERSIONS[language],
            repeat,
            timestampIso: new Date().toISOString()
        }
        recordsRef.current = [record]
        setNotes([])
        startRef.current = null
        setStartedAt(null)
        setPhase("SELF")
    }, [group, language, notes, phase, repeat, requested, startedAt])

    // a keystroke after the deadline (before the next redraw closed the
    // fields) changes nothing; it redraws at once
    const setNote = useCallback((index: number, value: string) => {
        const at = readClock()
        if (startedAt !== null && recallElapsedMs(startedAt, at) >= EOR_TIMING.RECALL_MS) {
            setNow(at)
            return
        }
        setNotes((current) => current.map((note, position) => (position === index ? value : note)))
    }, [startedAt])

    // a held Enter (from the last field, or from the page before) never
    // presses a button by its key repeat
    const ignoreKeyRepeat = useCallback((event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault()
    }, [])

    // Enter moves to the next field; in the last one to "Continue" once it is available
    const onFieldKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>, index: number) => {
        if (event.key !== "Enter" || event.nativeEvent.isComposing) return
        event.preventDefault()
        const next = fieldRefs.current[index + 1]
        if (next) next.focus()
        else if (canContinue) continueRef.current?.focus()
    }, [canContinue])

    const finishRating = useCallback((kind: "self" | "ease", rating: number | null) => {
        recordsRef.current = [...recordsRef.current, { kind, rating, skipped: rating === null }]
        setPhase(kind === "self" ? "EASE" : "DONE")
    }, [])

    if (phase === "COMPLETE") return null

    if (phase === "DONE") {
        return (
            <div className="w-full max-w-2xl space-y-6" data-eor-phase="done">
                <Steps current={2} />
                <p ref={doneRef} tabIndex={-1} className="text-center text-xl font-semibold outline-none">Your answers are saved.</p>
            </div>
        )
    }

    if (phase === "SELF" || phase === "EASE") {
        const self = phase === "SELF"
        return (
            <div className="w-full max-w-2xl space-y-6" data-eor-phase={self ? "self" : "ease"}>
                <Steps current={1} />
                <ConfirmedRatingScale
                    key={phase}
                    values={EOR_SCALE_VALUES}
                    question={self
                        ? (
                            <span className="block space-y-3">
                                <span className="block">{material.self.question}</span>
                                <span className="block rounded-2xl border border-border/80 bg-muted/30 px-4 py-3 text-xl font-bold" data-eor-statement="">{material.self.statement}</span>
                            </span>
                        )
                        : <span className="block">{material.ease.question}</span>}
                    anchors={self
                        ? [{ value: 1, label: material.self.anchors.low }, { value: 4, label: material.self.anchors.middle }, { value: 7, label: material.self.anchors.high }]
                        : [{ value: 1, label: material.ease.anchors.low }, { value: 7, label: material.ease.anchors.high }]}
                    armMs={EOR_TIMING.ARM_MS}
                    keyGuard={keyGuard}
                    saveLabel={<span>Save answer</span>}
                    skipLabel={<span>Skip question</span>}
                    saveHint={<span>Choose a value first, then save it.</span>}
                    onSave={(value) => finishRating(self ? "self" : "ease", value)}
                    onSkip={() => finishRating(self ? "self" : "ease", null)}
                />
            </div>
        )
    }

    if (phase === "START") {
        return (
            <div className="w-full max-w-2xl space-y-5" data-eor-phase="start" data-eor-requested={requested} data-eor-repeat={repeat ? "true" : undefined}>
                <Steps current={0} />
                <p ref={instructionRef} tabIndex={-1} id={instructionId} className="text-lg font-medium leading-relaxed text-foreground outline-none sm:text-xl" data-eor-instruction="">{material.recallInstruction(group)}</p>
                <p className="rounded-2xl border border-border/80 bg-muted/30 px-4 py-3 text-sm leading-relaxed text-foreground/85" data-eor-privacy="">{material.privacy}</p>
                <div className="flex justify-center">
                    <Button type="button" size="lg" onClick={startRecall} onKeyDown={ignoreKeyRepeat} className="w-full sm:w-auto" data-eor-start="">Start the recall phase</Button>
                </div>
            </div>
        )
    }

    // RECALL
    return (
        <div className="w-full max-w-2xl space-y-4" data-eor-phase="recall" data-eor-requested={requested} data-eor-time-up={timeUp ? "true" : undefined}>
            <Steps current={0} />
            <p id={instructionId} className="text-base leading-relaxed text-foreground" data-eor-instruction="">{material.recallInstruction(group)}</p>
            <div ref={countdownRef} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl border border-border/80 bg-card px-4 py-2 shadow-sm">
                <div role="timer" className="flex items-baseline gap-2" data-eor-countdown={left}>
                    <span className="text-sm font-medium text-muted-foreground">Seconds left</span>
                    {/* the digits in their own element: the German copy never reprocesses a changing sentence */}
                    <span className="text-2xl font-bold tabular-nums text-foreground">{left}</span>
                </div>
                {timeUp && <p className="text-sm font-semibold text-foreground" data-eor-time-up-line="">Time is up.</p>}
            </div>
            {/* the box out of view (the fields scrolled on a phone): a compact
                copy just below the page's sticky header, on phones at the right
                edge where it covers least of a short keyword, hidden from screen
                readers (the timer above and the announcements speak) */}
            {countdownFloatTop !== null && (
                <div aria-hidden="true" style={{ top: countdownFloatTop }} className="fixed right-3 z-40 flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border/80 bg-card px-3 py-1.5 shadow-md sm:left-1/2 sm:right-auto sm:-translate-x-1/2" data-eor-countdown-float="">
                    {timeUp
                        ? <span className="text-sm font-semibold text-foreground">Time is up.</span>
                        : <><Timer className="h-4 w-4 text-muted-foreground" aria-hidden="true" /><span className="text-lg font-bold tabular-nums text-foreground">{left}</span><span className="text-xs font-medium text-muted-foreground">s</span></>}
                </div>
            )}
            <div aria-live="polite" aria-atomic="true" className="sr-only" data-eor-announcement={announced ?? undefined}>
                {announced === 0
                    ? <span>Time is up.</span>
                    : announced !== null && <><span>{announced}</span> <span>seconds left</span></>}
            </div>
            <ol className="space-y-2" data-eor-fields={requested}>
                {notes.slice(0, requested).map((note, index) => (
                    <li key={index} className="flex items-center gap-3">
                        <label htmlFor={`${idPrefix}-field-${index}`} className="w-7 shrink-0 text-right text-base font-semibold tabular-nums text-foreground/80">
                            <span className="sr-only">Situation</span> <span>{index + 1}</span>
                        </label>
                        <Input
                            ref={(element) => { fieldRefs.current[index] = element }}
                            id={`${idPrefix}-field-${index}`}
                            type="text"
                            value={note}
                            onChange={(event) => setNote(index, event.target.value)}
                            onKeyDown={(event) => onFieldKeyDown(event, index)}
                            readOnly={timeUp}
                            maxLength={EOR_STRUCTURE.FIELD_MAX_CHARS}
                            autoComplete="off"
                            autoCorrect="off"
                            spellCheck={false}
                            enterKeyHint={index + 1 < requested ? "next" : "done"}
                            aria-describedby={instructionId}
                            className={cn("h-11", timeUp && "bg-muted/40 text-foreground/70")}
                            data-eor-field={index + 1}
                        />
                    </li>
                ))}
            </ol>
            <div className="flex flex-col items-stretch justify-center gap-3 pt-1 sm:flex-row sm:items-center">
                <Button
                    ref={continueRef}
                    type="button"
                    size="lg"
                    disabled={!canContinue}
                    aria-describedby={canContinue ? undefined : hintId}
                    onClick={() => leaveRecall("continue")}
                    onKeyDown={ignoreKeyRepeat}
                    className="w-full sm:w-auto"
                    data-eor-continue=""
                >
                    Continue to judging
                </Button>
                {!timeUp && (
                    <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        onClick={() => leaveRecall("nothingMore")}
                        onKeyDown={ignoreKeyRepeat}
                        onFocus={() => { nothingMoreFocusedRef.current = true }}
                        onBlur={() => { nothingMoreFocusedRef.current = false }}
                        className="h-auto min-h-12 w-full whitespace-normal py-2 text-center leading-snug sm:w-auto"
                        data-eor-nothing-more=""
                    >
                        I can&apos;t think of anything else right now – continue
                    </Button>
                )}
            </div>
            <p id={hintId} className="sr-only">Available once every field holds at least three characters, or when the time is up.</p>
        </div>
    )
}

// the personal result after the reveal (on /try at once): the requested
// and the entered number and the two answers; never the keywords. On /try
// (no "shared" flag: no session) the specification's explanation follows
// at once ("Im Einzelmodus persönliche Erklärung nach Abschluss"); in a
// session the result page shows it as the result hint after the reveal
const SummaryComp = ({ summary, shared }: { summary: EaseOfRetrievalSummary; shared?: boolean }) => {
    const locale = useMaterialLocale("ease_of_retrieval")
    const t = useTranslations()
    const material = getEorMaterial(locale)
    const solo = shared === undefined
    // class aggregates can lack any field
    const values = summary as Partial<EaseOfRetrievalSummary>
    const count = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? String(value) : NO_VALUE)
    // a skipped answer as a word in smaller type: it wraps inside the tile
    const rating = (value: unknown, skipped: unknown) => (typeof value === "number" && Number.isFinite(value)
        ? String(value)
        : skipped === true ? <span className="block whitespace-normal text-[0.55em] leading-snug">Skipped</span> : NO_VALUE)

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Availability heuristic: ease of retrieval</p>
            <SummaryGrid>
                <SummaryTile label="Situations requested" value={count(values.requestedCount)} />
                <SummaryTile label="Keywords entered" value={count(values.filledCount)} sub="fields with at least 3 characters" />
                <SummaryTile label="Your self-rating" value={rating(values.selfRating, values.selfSkipped)} sub={<span>{`1 = ${material.self.anchors.low} · 7 = ${material.self.anchors.high}`}</span>} />
                <SummaryTile label="Ease of recall" value={rating(values.easeRating, values.easeSkipped)} sub={<span>{`1 = ${material.ease.anchors.low} · 7 = ${material.ease.anchors.high}`}</span>} />
            </SummaryGrid>
            <p className="text-sm leading-relaxed text-foreground" data-eor-personal-note="">This is your judgement in this run. The task is not a personality test.</p>
            {values.repeat === true && (
                <p className="text-sm leading-relaxed text-foreground/85" data-eor-personal-note="repeat">This device had already started the recall in this session. Such a run is counted apart and is not part of the class results.</p>
            )}
            {solo && (
                // the catalogue's text in the page's language (the runtime copy leaves it alone)
                <div className="rounded-2xl border border-border/80 bg-muted/20 px-4 py-3" data-eor-solo-explanation="">
                    <p className="text-sm font-medium text-foreground">{t("pages.result.resultCard.explainTitle")}</p>
                    <p className="mt-1 text-sm leading-relaxed text-foreground/75">{t("tasks.library.ease_of_retrieval.resultHint")}</p>
                </div>
            )}
        </div>
    )
}

export const easeOfRetrievalTask: TaskNode<EaseOfRetrievalSettings, EaseOfRetrievalRecord, EaseOfRetrievalSummary> = {
    taskName: "ease_of_retrieval",
    taskVersion: EOR_TASK_VERSION,
    displayName: "Remembering and judging",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: (records: EaseOfRetrievalRecord[]) => computeEaseOfRetrievalSummary(records),
    validateConfig: () => ({})
}
