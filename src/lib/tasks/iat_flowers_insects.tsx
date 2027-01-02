"use client"
// Flower-insect Implicit Association Test, shown to students as "Sorting
// words": words appear one at a time in the middle and are sorted to the
// left (F) or the right (J) side, or with the two side buttons on a phone.
// The categories of the current section stand at the top left and right
// (on a phone also on the side buttons). Seven sections, 190 words; the
// order of the sections, the trial counts and the sides come from
// iatLogic.ts, the words from iatMaterials.ts, the timings from
// taskMetadata.ts (IAT_TIMING).
//
// Every section starts from its own screen with the new categories, after
// a confirmed start the word area stays empty for 500 ms, then the first
// word appears. A word stays until the correct side is chosen: a wrong side
// shows a cross in a fixed slot under the word (the word never moves),
// which only the correct side clears; the time to that correct answer is
// the measure. After 10 s without the correct side a neutral line asks to
// sort the word; there is no deadline. After a correct answer 250 ms of
// empty word area, then the next word.
//
// Only a new press of F or J (or a new touch of a side button) counts, and
// only once the word is on screen: a held key, a key that begins while the
// other response key is still down and other keys never answer (on phones
// the task page ignores a touch that begins while another finger is on a
// rail). Keys and side buttons both used for one word make the trial
// technically invalid; it still runs to its correct answer. A hidden page,
// a window without focus or a phone turned upright (the task page keeps
// this runner mounted under its rotate overlay and reports it,
// taskCover.ts) while a word is on screen ends that trial as technically
// invalid and pauses the run; after Continue the next planned word follows,
// nothing is repeated. During the empty word area it only pauses. "End run"
// (with a confirmation) is offered on every screen and, quietly, under the
// word area during a section: opening it there voids the word on screen
// like a pause, and "Continue the task" goes on with the next planned word.
// A stop sends what was done so far; after the last planned word there is
// nothing left to stop (the run is complete). A later run of the same
// device in the same session run is flagged as a repeat (repeatMarker.ts).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { cn } from "@/lib/utils"
import {
    allIatTrialsRecorded,
    buildIatRunPlan,
    buildIatTrial,
    computeIatSummary,
    drawIatSide,
    drawStartOrder,
    freshIatWordState,
    iatInterruptionEffect,
    isIatEndRecord,
    isIatSide,
    isStartOrder,
    pressIatWord,
    reasonsOf,
    sectionLabels,
    sideForKey,
    type IatEndRecord,
    type IatInterruption,
    type IatRecord,
    type IatReason,
    type IatSummary,
    type IatWordEnd,
    type IatWordState
} from "./iatLogic"
import { IAT_CATEGORIES, IAT_MATERIAL, iatMaterialFor, iatSwapNotice, type IatMaterial } from "./iatMaterials"
import { materialLangTag } from "./material/resolve"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import { IAT_STRUCTURE, IAT_TASK_VERSION, IAT_TIMING, type IatSettings } from "./taskMetadata"
import { isTaskCoveredDetail, TASK_COVERED_EVENT } from "./taskCover"
import { reportTaskProgress } from "./taskProgress"
import { reportRailLabels } from "./taskRails"
import { drawSeed, isSeed } from "./taskSequence"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { numberTag } from "../locale"
import { MaterialLanguageNotice } from "@/components/tasks/MaterialLanguageNotice"

// --- the run's order --------------------------------------------------------

const RUN_STORAGE_PREFIX = "classperiment.iat-run:"

function runStorageKey(): string | null {
    if (typeof window === "undefined") return null
    return `${RUN_STORAGE_PREFIX}${window.location.pathname}${window.location.search}`
}

// the seed stored for this tab and page, else a new one (storage may be
// blocked: then it lives in memory only); a reload rebuilds the same order
function loadOrDrawSeed(): number {
    const key = runStorageKey()
    try {
        const stored = key ? Number(window.sessionStorage.getItem(key)) : NaN
        if (isSeed(stored)) return stored
    } catch {
        // unreadable: draw afresh
    }
    const seed = drawSeed()
    try {
        if (key) window.sessionStorage.setItem(key, String(seed))
    } catch {
        // blocked: keep it in memory
    }
    return seed
}

function clearStoredSeed() {
    const key = runStorageKey()
    try {
        if (key) window.sessionStorage.removeItem(key)
    } catch {
        // nothing stored
    }
}

// --- shared pieces ------------------------------------------------------------

// fixed pixel sizes that never follow the window; every word in one font,
// size and colour, the categories of a side in another
const WORD_CLASS = "text-[36px] font-semibold leading-none text-foreground"
const LABEL_CLASS = "text-[18px] font-semibold leading-tight text-foreground"

// the categories of the current section at the top left and right, marked
// with the language of the run's material
const SideLabels = ({ labels, language, isTouchDevice, large = false }: { labels: [string, string]; language: string; isTouchDevice: boolean; large?: boolean }) => (
    <div className="flex w-full max-w-[640px] items-start justify-between gap-4" data-iat-labels={`${labels[0]}|${labels[1]}`}>
        {(["left", "right"] as const).map((side, index) => (
            <div key={side} className={cn("flex min-w-[96px] max-w-[46%] flex-col gap-1 rounded-2xl border border-border/80 bg-card px-3 py-2", index === 0 ? "items-start text-left" : "items-end text-right")} data-iat-label={side}>
                <span lang={materialLangTag(language)} className={cn(LABEL_CLASS, large && "text-[22px]")}>{labels[index]}</span>
                {!isTouchDevice && <kbd className="font-mono text-xs font-bold text-muted-foreground">{index === 0 ? "F" : "J"}</kbd>}
            </div>
        ))}
    </div>
)

// "Start section x": one literal per section (word order differs in German)
const StartSectionText = ({ section }: { section: number }) => (
    <>
        {section === 1 ? "Start section 1"
            : section === 2 ? "Start section 2"
                : section === 3 ? "Start section 3"
                    : section === 4 ? "Start section 4"
                        : section === 5 ? "Start section 5"
                            : section === 6 ? "Start section 6"
                                : "Start section 7"}
    </>
)

// the specification's line under the categories of every section screen
const ReadySentence = ({ section }: { section: number }) => (
    <p className="text-base font-medium [@media(max-height:480px)]:text-sm">
        {section === 1 ? "When you are ready, start section 1 of 7."
            : section === 2 ? "When you are ready, start section 2 of 7."
                : section === 3 ? "When you are ready, start section 3 of 7."
                    : section === 4 ? "When you are ready, start section 4 of 7."
                        : section === 5 ? "When you are ready, start section 5 of 7."
                            : section === 6 ? "When you are ready, start section 6 of 7."
                                : "When you are ready, start section 7 of 7."}
    </p>
)

// the full overview: four categories, five words each
// (compact on short landscape phones, so the start button stays in view)
const CategoryOverview = ({ material }: { material: IatMaterial }) => (
    <table className="w-full max-w-md border-collapse text-left text-sm [@media(max-height:480px)]:text-xs" data-iat-overview-table="">
        <tbody>
            {IAT_CATEGORIES.map((category) => (
                <tr key={category} className="border-b border-border/60">
                    <th scope="row" lang={materialLangTag(material.language)} className="py-1.5 pr-4 align-top font-semibold [@media(max-height:480px)]:py-0.5">{material.labels[category]}</th>
                    <td lang={materialLangTag(material.language)} className="py-1.5 [@media(max-height:480px)]:py-0.5">{material.words[category].join(" · ")}</td>
                </tr>
            ))}
        </tbody>
    </table>
)

const InstructionsComp = () => {
    const locale = useLocale()
    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Sorting words</h3>
            <p>Sort words using the two response sides. The category labels at the top tell you which side to use. Respond as quickly and accurately as possible. If a cross appears, correct your response to continue. Check the instructions when categories change. There are seven sections. In a classroom session, the explanation and results appear after the instructor releases them.</p>
            {/* the German introduction names the keys in its own text */}
            {locale !== "de" && <p>Use F for the left side and J for the right side, or the two side buttons on a touch screen.</p>}
            {/* the word set of the page's language (en, fr, es, it, pt, el, pl, tr, zh, ja, ar, fa, he, hu), else the German one (de-1) */}
            <MaterialLanguageNotice task="iat_flowers_insects" />
            <p className="mt-4 text-sm italic text-muted-foreground">Total trials: 190 in 7 sections</p>
        </div>
    )
}

// a neutral example: one word under two unlabelled sides, so the picture
// shows no category on either side (half of the class starts with the
// flowers on the right)
const PreviewComp = () => {
    const material = iatMaterialFor(useMaterialLocale("iat_flowers_insects"))
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3" data-iat-preview="">
            <div className="flex w-full items-start justify-between gap-4">
                <span aria-hidden="true" className="h-10 w-24 rounded-xl border border-border/80 bg-card" data-iat-preview-side="left" />
                <span aria-hidden="true" className="h-10 w-24 rounded-xl border border-border/80 bg-card" data-iat-preview-side="right" />
            </div>
            <span lang={materialLangTag(material.language)} className="text-2xl font-semibold">{material.words.flowers[0]}</span>
        </div>
    )
}

// --- runner -------------------------------------------------------------------

// ENDING: the confirmation of "End run" opened during a section, shown under
// the empty word area
type Phase = "OVERVIEW" | "INTRO" | "BLANK" | "WORD" | "ITI" | "PAUSED" | "ENDING" | "THANKS" | "COMPLETE"

// why the run paused: the page in the background or without focus, or the
// phone turned upright (the rotate overlay covers the task)
type PauseCause = "focus" | "covered"

// screens with buttons: a click within IAT_TIMING.ARM_MS of their
// appearance does nothing (the second click of a double-click before)
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["OVERVIEW", "INTRO", "PAUSED", "ENDING"])

// the confirmation of "End run" (on a screen, or under the word area during
// a section); "Continue the task" takes the focus
const EndRunDialog = ({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) => (
    <div role="alertdialog" aria-labelledby="iat-end-question" className="flex max-w-xl flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-center" data-iat-confirm-end="">
        <p id="iat-end-question" className="text-sm font-semibold">End the run now? Your answers so far are saved, but without all seven sections there is no D score.</p>
        <div className="flex flex-wrap justify-center gap-2">
            <Button autoFocus variant="outline" size="sm" onClick={onCancel}>Continue the task</Button>
            <Button variant="destructive" size="sm" onClick={onConfirm}>Yes, end the run</Button>
        </div>
    </div>
)

// the trials recorded so far (the end record is not one)
function trialCount(records: readonly IatRecord[]): number {
    return records.filter((record) => !isIatEndRecord(record)).length
}

const RunnerComp = ({ assignment, runContext, onComplete }: { config: IatSettings; assignment?: Record<string, string>; runContext?: TaskRunContext; onComplete: (records: IatRecord[]) => void }) => {
    const locale = useLocale()
    const isTouchDevice = useTouchDevice()
    // assigned by the server (balanced), drawn on /try; kept for the run
    const [startOrder] = useState(() => (isStartOrder(assignment?.startOrder) ? assignment.startOrder : drawStartOrder()))
    const [pleasantSide] = useState(() => (isIatSide(assignment?.pleasantSide) ? assignment.pleasantSide : drawIatSide()))
    // the word set and labels of the session's material language, else of the
    // page's language (v0.25), frozen for the run (its version is recorded)
    const materialLocale = useMaterialLocale("iat_flowers_insects")
    const [material] = useState(() => iatMaterialFor(materialLocale))
    // the whole order of the run, from one seed kept for the tab
    const [seed] = useState(loadOrDrawSeed)
    const plan = useMemo(() => buildIatRunPlan(seed, startOrder, pleasantSide, material), [seed, startOrder, pleasantSide, material])
    const keyGuard = useKeyPressGuard()
    // section 1 was started on this device in this session run before: this
    // run is a repeat (the first participation counts); none on /try
    const markerKey = repeatMarkerKey("iat_flowers_insects", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))

    const [phase, setPhase] = useState<Phase>("OVERVIEW")
    // the section (0 to 6) and the word within it
    const [sectionIndex, setSectionIndex] = useState(0)
    const [position, setPosition] = useState(0)
    // the overview opened from a section screen (Back returns there)
    const [overviewFromIntro, setOverviewFromIntro] = useState(false)
    const [cross, setCross] = useState(false)
    const [reminder, setReminder] = useState(false)
    const [confirmEnd, setConfirmEnd] = useState(false)
    // the pause ended a word (it is not counted), and what caused it
    const [pauseVoided, setPauseVoided] = useState(false)
    const [pauseCause, setPauseCause] = useState<PauseCause>("focus")
    const [sectionDone, setSectionDone] = useState(0)

    const recordsRef = useRef<IatRecord[]>([])
    // the phase as the event handlers must see it, at once
    const phaseRef = useRef<Phase>("OVERVIEW")
    // the word on screen (or the last one): section and position
    const cursorRef = useRef({ section: 0, position: 0 })
    // the position that follows the empty word area
    const nextRef = useRef(0)
    // every word presentation gets a number; a trial record is made once per number
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    const wordRef = useRef<IatWordState>(freshIatWordState())
    const pausesRef = useRef(0)
    const armedAtRef = useRef(0)
    // the rotate overlay covers the runner (taskCover.ts)
    const coveredRef = useRef(false)
    const firstButtonRef = useRef<HTMLButtonElement>(null)
    // "End run" takes the focus back when its confirmation is cancelled
    const endButtonRef = useRef<HTMLButtonElement>(null)
    const restoreEndFocusRef = useRef(false)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    // the first screen arms like the later ones; its button takes the focus
    useEffect(() => {
        armedAtRef.current = performance.now() + IAT_TIMING.ARM_MS
        firstButtonRef.current?.focus({ preventScroll: true })
        reportTaskProgress(0, IAT_STRUCTURE.TOTAL_TRIALS)
    }, [])

    const current = plan.sections[sectionIndex]
    const labels = useMemo(() => sectionLabels(current.layout, material), [current, material])
    const item = current.items[position]

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + IAT_TIMING.ARM_MS
        setConfirmEnd(false)
        setPhase(next)
    }, [])

    const isArmed = () => performance.now() >= armedAtRef.current

    // the rails show the categories of the section on screen; the overview
    // and the end give them back to the page
    useEffect(() => {
        if (phase === "OVERVIEW" || phase === "THANKS" || phase === "COMPLETE") reportRailLabels(null)
        else reportRailLabels(labels, materialLangTag(material.language))
    }, [labels, material, phase])
    useEffect(() => () => reportRailLabels(null), [])

    // the end of the run; a stop after the last planned word is no stop
    // (every trial is recorded, the run is complete)
    const finish = useCallback((stopRequested: boolean) => {
        const stopped = stopRequested && !allIatTrialsRecorded(recordsRef.current)
        const end: IatEndRecord = {
            kind: "end",
            startOrder,
            pleasantSide,
            orderSeed: seed,
            materialVersion: material.version,
            uiLanguage: locale,
            stopped,
            stoppedSection: stopped ? cursorRef.current.section + 1 : null,
            pauses: pausesRef.current,
            repeat
        }
        recordsRef.current = [...recordsRef.current, end]
        clearStoredSeed()
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [go, locale, material, pleasantSide, repeat, seed, startOrder])

    const presentWord = useCallback((at: number) => {
        cursorRef.current = { section: cursorRef.current.section, position: at }
        presentationRef.current += 1
        wordRef.current = freshIatWordState()
        setPosition(at)
        setCross(false)
        setReminder(false)
        go("WORD")
    }, [go])

    const openSection = useCallback((index: number) => {
        cursorRef.current = { section: index, position: 0 }
        setSectionIndex(index)
        setPosition(0)
        setSectionDone(0)
        setOverviewFromIntro(false)
        go("INTRO")
    }, [go])

    // after the empty word area: the planned word, or the end of the section
    const advanceTo = useCallback((at: number) => {
        const { section } = cursorRef.current
        if (at < plan.sections[section].items.length) {
            presentWord(at)
            return
        }
        if (section + 1 < plan.sections.length) openSection(section + 1)
        else go("THANKS")
    }, [go, openSection, plan, presentWord])

    // One word ends: by its correct answer, or by an interruption (then
    // technically invalid). One record per presentation (iatLogic.ts
    // buildIatTrial); false when this presentation already has its record.
    // The caller moves on to the next phase.
    const finishWord = useCallback((end: IatWordEnd): boolean => {
        if (answeredRef.current === presentationRef.current) return false
        answeredRef.current = presentationRef.current
        const { section, position: at } = cursorRef.current
        const { layout, items } = plan.sections[section]
        const planned = items[at]
        if (!planned) return false
        const trial = buildIatTrial({
            item: planned,
            layout,
            position: at,
            trialIndex: trialCount(recordsRef.current),
            state: wordRef.current,
            end,
            timestampIso: new Date().toISOString()
        })
        recordsRef.current = [...recordsRef.current, trial]
        setSectionDone(at + 1)
        reportTaskProgress(trialCount(recordsRef.current), IAT_STRUCTURE.TOTAL_TRIALS)
        setCross(false)
        setReminder(false)
        nextRef.current = at + 1
        return true
    }, [plan])

    const pause = useCallback((voided: boolean, cause: PauseCause) => {
        pausesRef.current += 1
        setPauseVoided(voided)
        setPauseCause(cause)
        go("PAUSED")
    }, [go])

    // F and J (the shared pad sends the same keys). Only a new press that
    // begins while no other response key is down answers, and only once the
    // word is on screen (pressIatWord ignores a press before its onset);
    // every other key does nothing
    useEffect(() => {
        const keydown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return
            const fresh = keyGuard.keyDown(event)
            const side = sideForKey(event)
            if (!side || phaseRef.current !== "WORD") return
            event.preventDefault()
            if (!fresh || answeredRef.current === presentationRef.current) return
            if (keyGuard.isOtherHeld(event, (token) => sideForKey(token) !== null)) return
            const { section, position: at } = cursorRef.current
            const planned = plan.sections[section].items[at]
            if (!planned) return
            const now = performance.now()
            const outcome = pressIatWord(wordRef.current, planned.correctSide, side, event.isTrusted ? "key" : "rail", now)
            if (outcome === "correct") {
                if (finishWord({ correct: true, at: now })) go("ITI")
            } else if (outcome === "wrong") {
                setCross(true)
            }
        }
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [finishWord, go, keyGuard, plan])

    // a hidden page, a window without focus or the rotate overlay: the word
    // on screen is void and the run pauses; in the empty word area it only
    // pauses; on the screens with buttons nothing runs
    useEffect(() => {
        const interrupt = (reason: Exclude<IatInterruption, "endDialog">, cause: PauseCause) => {
            const effect = iatInterruptionEffect(phaseRef.current)
            if (effect === "voidWord") {
                finishWord({ interrupted: reason })
                pause(true, cause)
            } else if (effect === "pause") {
                pause(false, cause)
            }
        }
        const onVisibility = () => {
            if (document.hidden) interrupt("hidden", "focus")
        }
        const onBlur = (event: FocusEvent) => {
            if (event.target === window) interrupt("blur", "focus")
        }
        // covered counts like a hidden page (the word is not on view)
        const onCovered = (event: Event) => {
            const detail = (event as CustomEvent<unknown>).detail
            if (!isTaskCoveredDetail(detail)) return
            coveredRef.current = detail.covered
            if (detail.covered) interrupt("hidden", "covered")
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        window.addEventListener(TASK_COVERED_EVENT, onCovered)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
            window.removeEventListener(TASK_COVERED_EVENT, onCovered)
        }
    }, [finishWord, pause])

    // the word's onset: when it reaches the DOM, again at the start of the
    // frame that paints it
    useLayoutEffect(() => {
        if (phase !== "WORD") return
        const presentation = presentationRef.current
        wordRef.current.onset = performance.now()
        const frame = requestAnimationFrame((timestamp) => {
            if (presentationRef.current === presentation && wordRef.current.onset !== null) wordRef.current.onset = timestamp
        })
        return () => cancelAnimationFrame(frame)
    }, [phase, position, sectionIndex])

    // the neutral line after 10 s without the correct side; the word stays
    useEffect(() => {
        if (phase !== "WORD") return
        const presentation = presentationRef.current
        const elapsed = wordRef.current.onset !== null ? performance.now() - wordRef.current.onset : 0
        const timer = window.setTimeout(() => {
            if (phaseRef.current !== "WORD" || presentationRef.current !== presentation) return
            wordRef.current.reminderShown = true
            setReminder(true)
        }, Math.max(0, IAT_TIMING.REMINDER_MS - elapsed))
        return () => window.clearTimeout(timer)
    }, [phase, position, sectionIndex])

    // the empty word areas and the closing line
    useEffect(() => {
        if (phase === "BLANK") {
            const timer = window.setTimeout(() => {
                // paused meanwhile (the cleanup comes only after the next render)
                if (phaseRef.current !== "BLANK") return
                advanceTo(nextRef.current)
            }, IAT_TIMING.SECTION_BLANK_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "ITI") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current !== "ITI") return
                advanceTo(nextRef.current)
            }, IAT_TIMING.ITI_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "THANKS") {
            const timer = window.setTimeout(() => finish(false), IAT_TIMING.THANKS_MS)
            return () => window.clearTimeout(timer)
        }
    }, [advanceTo, finish, phase])

    // a cancelled confirmation gives the focus back to "End run"
    useEffect(() => {
        if (confirmEnd || phase === "ENDING" || !restoreEndFocusRef.current) return
        restoreEndFocusRef.current = false
        endButtonRef.current?.focus({ preventScroll: true })
    }, [confirmEnd, phase])

    // the buttons of the screens
    const onFirstSection = () => {
        if (isArmed()) openSection(0)
    }
    const onBackToSection = () => {
        if (!isArmed()) return
        setOverviewFromIntro(false)
        go("INTRO")
    }
    const onShowOverview = () => {
        if (!isArmed()) return
        setOverviewFromIntro(true)
        go("OVERVIEW")
    }
    const onStartSection = () => {
        if (!isArmed()) return
        // the first start of section 1 marks this device for this session run
        if (sectionIndex === 0) setRepeatMarker(markerKey)
        nextRef.current = 0
        go("BLANK")
    }
    const onResume = () => {
        if (!isArmed() || document.hidden || coveredRef.current) return
        go("BLANK")
    }
    // on a screen: the confirmation in place of the button
    const onAskEnd = () => {
        if (!isArmed()) return
        armedAtRef.current = performance.now() + IAT_TIMING.ARM_MS
        setConfirmEnd(true)
    }
    // during a section: the word on screen is void like in a pause, then the
    // confirmation under the empty word area
    const onAskEndInTrial = () => {
        const now = phaseRef.current
        if (now !== "BLANK" && now !== "WORD" && now !== "ITI") return
        if (now === "WORD") finishWord({ interrupted: "endDialog" })
        go("ENDING")
    }
    const onConfirmEnd = () => {
        if (isArmed()) finish(true)
    }
    const onCancelEnd = () => {
        armedAtRef.current = performance.now() + IAT_TIMING.ARM_MS
        restoreEndFocusRef.current = true
        setConfirmEnd(false)
    }
    // "Continue the task" during a section: the next planned word after the
    // empty word area, nothing is repeated
    const onCancelEndInTrial = () => {
        if (!isArmed()) return
        restoreEndFocusRef.current = true
        go("BLANK")
    }

    if (phase === "COMPLETE") return null

    const section = sectionIndex + 1
    const inTrial = phase === "BLANK" || phase === "WORD" || phase === "ITI"
    // every planned word recorded (after the last word of section 7): there
    // is nothing left to stop
    const allRecorded = sectionIndex === plan.sections.length - 1 && sectionDone >= current.items.length
    const showCross = phase === "WORD" && cross

    // End run on the screens, with a confirmation
    const endControls = confirmEnd
        ? <EndRunDialog onCancel={onCancelEnd} onConfirm={onConfirmEnd} />
        : <Button ref={endButtonRef} variant="ghost" size="sm" className="text-muted-foreground" onClick={onAskEnd} data-iat-end-run="">End run</Button>

    return (
        <div
            className="flex w-full max-w-2xl flex-col items-center gap-4 [@media(max-height:480px)]:gap-2"
            data-iat-phase={phase}
            data-iat-section={section}
            data-iat-position={inTrial ? position + 1 : undefined}
            data-iat-start-order={startOrder}
            data-iat-pleasant-side={pleasantSide}
            data-iat-correct={phase === "WORD" ? item?.correctSide : undefined}
            data-iat-section-done={inTrial || phase === "ENDING" ? sectionDone : undefined}
            data-iat-repeat={repeat ? "true" : undefined}
        >
            {phase === "OVERVIEW" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center [@media(max-height:480px)]:gap-2" data-iat-overview="">
                    <p className="[@media(max-height:480px)]:text-sm">For this task, every word belongs to exactly one of these categories. Always sort the words according to this assignment.</p>
                    <CategoryOverview material={material} />
                    <MaterialLanguageNotice task="iat_flowers_insects" className="text-sm text-muted-foreground [@media(max-height:480px)]:text-xs" />
                    {overviewFromIntro
                        ? <Button ref={firstButtonRef} autoFocus size="lg" className="[@media(max-height:480px)]:h-10" onClick={onBackToSection}>Back to the section</Button>
                        : <Button ref={firstButtonRef} size="lg" className="[@media(max-height:480px)]:h-10" onClick={onFirstSection}>Start the first section</Button>}
                    {endControls}
                </div>
            )}

            {phase === "INTRO" && (
                <div className="flex w-full max-w-2xl flex-col items-center gap-4 text-center [@media(max-height:480px)]:gap-2" data-iat-intro={section}>
                    <SideLabels labels={labels} language={material.language} isTouchDevice={isTouchDevice} large />
                    {/* one text node with the run's category labels: the German set keeps the
                        literal sentence every locale's runtime copy translates; another set
                        has its own exact key in the runtime copy of its language */}
                    {section === 5 && (
                        <p className="max-w-xl text-base font-semibold text-foreground" data-iat-swap-notice="">{material === IAT_MATERIAL ? "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides." : iatSwapNotice(material)}</p>
                    )}
                    <ReadySentence section={section} />
                    <div className="flex flex-wrap justify-center gap-2">
                        <Button autoFocus size="lg" onClick={onStartSection} data-iat-start-section={section}><StartSectionText section={section} /></Button>
                        <Button variant="outline" size="lg" onClick={onShowOverview}>Show the category overview</Button>
                    </div>
                    {endControls}
                </div>
            )}

            {(inTrial || phase === "ENDING") && (
                <>
                    <SideLabels labels={labels} language={material.language} isTouchDevice={isTouchDevice} />
                    <div role="status" className="text-sm font-medium text-muted-foreground" data-iat-progress="">
                        <span>Section </span>{section}<span> of 7</span><span> · </span>{sectionDone}<span> of </span>{current.items.length}
                    </div>
                    <div className="relative flex h-[150px] w-full max-w-[520px] shrink-0 flex-col items-center justify-center rounded-3xl border border-border bg-background px-2 text-center [@media(max-height:480px)]:h-[120px]" data-iat-stage="">
                        {phase === "WORD" && item && <span aria-hidden="true" lang={materialLangTag(material.language)} className={WORD_CLASS} data-iat-word="">{item.word}</span>}
                        {/* the cross has a fixed slot under the centred word (out of the
                            flow, always there, shown or not), so the word stays in the
                            middle and never moves when the cross appears */}
                        <span aria-hidden="true" className={cn("absolute left-1/2 top-[calc(50%+22px)] h-[36px] -translate-x-1/2 text-[36px] font-black leading-none text-destructive", !showCross && "invisible")} data-iat-cross-slot="" data-iat-cross={showCross ? "" : undefined}>✕</span>
                    </div>
                    {/* the line keeps its height, so nothing moves when it appears */}
                    <p className="min-h-[1.5rem] text-sm font-medium text-foreground/80" data-iat-reminder={reminder ? "on" : "off"}>
                        {phase === "WORD" && reminder ? "Please sort the word to one of the two sides." : ""}
                    </p>
                    <div role="status" aria-live="polite" className="sr-only">
                        {showCross && <span>Wrong side</span>}
                    </div>
                    {/* a stop stays possible at any time: quiet, under the word area */}
                    {phase === "ENDING"
                        ? <EndRunDialog onCancel={onCancelEndInTrial} onConfirm={onConfirmEnd} />
                        : !allRecorded && <Button ref={endButtonRef} variant="ghost" size="sm" className="text-muted-foreground" onClick={onAskEndInTrial} data-iat-end-run="trial">End run</Button>}
                </>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-iat-paused={pauseVoided ? "voided" : "plain"} data-iat-pause-cause={pauseCause}>
                    <p role="status" className="text-lg font-semibold">
                        {pauseCause === "covered"
                            ? (pauseVoided
                                ? "The task paused because the phone was turned upright. This word is not counted. Continue when you are ready."
                                : "The task paused because the phone was turned upright. Continue when you are ready.")
                            : (pauseVoided
                                ? "The task paused because the page was in the background or not in focus. This word is not counted. Continue when you are ready."
                                : "The task paused because the page was in the background or not in focus. Continue when you are ready.")}
                    </p>
                    <Button autoFocus size="lg" onClick={onResume}>Continue</Button>
                    {/* after the last planned word there is nothing left to stop */}
                    {!allRecorded && endControls}
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold">Done. Thank you.</p>
            )}
        </div>
    )
}

// --- summary ------------------------------------------------------------------

// the reasons in everyday language
const ReasonText = ({ reason }: { reason: IatReason }) => (
    <>
        {reason === "stopped" ? "The run was ended early."
            : reason === "technical" ? "Too few usable answers after an interruption."
                : reason === "over10s" ? "Too few usable answers because some answers took longer than 10 seconds."
                    : reason === "fast" ? "Too many answers were faster than 300 ms."
                        : reason === "tooFew" ? "Too few usable answers in at least one combined section."
                            : "The answer times showed no measurable spread."}
    </>
)

function numberOrNull(value: unknown): number | null {
    return typeof value === "number" && Number.isFinite(value) ? value : null
}

// shared: the result page of a session with sharing on (the run is sent to
// the class); absent on /try and wherever nothing is counted
const SummaryComp = ({ summary, shared = false }: { summary: IatSummary; shared?: boolean }) => {
    const locale = useLocale()
    const d = numberOrNull(summary.dScore)
    const reasons = reasonsOf(summary as unknown as Record<string, unknown>)
    // the D with two decimals in the language of the page
    const formatD = (value: number) => new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
    const kept = [summary.keptA1, summary.keptA2, summary.keptB1, summary.keptB2].reduce((sum, value) => sum + (numberOrNull(value) ?? 0), 0)

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">IAT: flowers and insects</p>
            {summary.repeat === true && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-iat-personal="repeat">This run repeats an earlier start on this device. It is counted apart and is not part of the class results.</p>
            )}
            {d !== null ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-iat-personal="valid">
                    <span>Your observed D score is </span><strong className="tabular-nums" data-iat-personal-d="">{formatD(d)}</strong><span>. In this task, positive values mean faster answers for flowers + pleasant; negative values mean faster answers for insects + pleasant. The result can vary between runs.</span>
                </p>
            ) : (
                <div className="space-y-1 text-sm leading-relaxed text-foreground/85" data-iat-personal="missing">
                    <p>No D score could be computed for your run:</p>
                    <ul className="list-disc pl-5" data-iat-reasons={reasons.join(" ")}>
                        {reasons.map((reason) => <li key={reason}><ReasonText reason={reason} /></li>)}
                    </ul>
                    {/* only where the run reaches the class */}
                    {shared && summary.repeat !== true && <p data-iat-counted="">Your participation is counted.</p>}
                </div>
            )}
            <SummaryGrid>
                <SummaryTile label="D score" value={d === null ? NO_VALUE : formatD(d)} emphasis sub="positive: faster for flowers + pleasant" />
                <SummaryTile label="Time A: flowers + pleasant" value={formatMetric(summary.meanA)} unit="ms" sub="mean, incl. error correction" />
                <SummaryTile label="Time B: insects + pleasant" value={formatMetric(summary.meanB)} unit="ms" sub="mean, incl. error correction" />
                <SummaryTile label="First answer wrong, A" value={formatMetric(summary.errPctA)} unit="%" sub="of the valid trials" />
                <SummaryTile label="First answer wrong, B" value={formatMetric(summary.errPctB)} unit="%" sub="of the valid trials" />
                <SummaryTile label="Usable answers" value={kept} sub="of 120 in sections 3, 4, 6 and 7" />
            </SummaryGrid>
            <p className="text-xs leading-relaxed text-muted-foreground">
                {summary.startOrder === "BA"
                    ? <span>Your start: insects + pleasant together in sections 3 and 4.</span>
                    : <span>Your start: flowers + pleasant together in sections 3 and 4.</span>}{" "}
                <span>Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.</span>
            </p>
        </div>
    )
}

export const iatFlowersInsectsTask: TaskNode<IatSettings, IatRecord, IatSummary> = {
    taskName: "iat_flowers_insects",
    taskVersion: IAT_TASK_VERSION,
    displayName: "Sorting words",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records) => computeIatSummary(records),
    validateConfig: () => ({})
}
