"use client"
// Schema-guided scene memory, shown to students as "A Room and Its Objects"
// (v0.17.9). Before the start a size check: the runner picks the largest
// picture size of a fixed ladder (800 x 500 down to 320 x 200 CSS pixels)
// that fits its width and the height below the page's header, and shows two
// neutral objects (an apple, a key) at that scale; the run starts only after
// the student confirms both are clearly recognisable ("Not clearly", or no
// size that fits, shows the specification's "Please use a larger view or
// turn your device."; a pinch zoom must be undone first). The size is then
// frozen and recorded. One office picture of the assigned form (our own
// drawing, schemaSceneArt.ts) for 30 s on one frame schedule from its first
// frame, without buttons; then ten digits (3 8 5 2 9 4 7 6 1 8), 3 s each on
// one fixed schedule, each to judge as even (left / F) or odd (right / J),
// without feedback; then the test instruction and 16 object names in a random
// order (300 ms fixation, the name with "Was this object in the picture?" and
// "Seen" / "Not seen" on the assigned sides, at most 6 s, an answer ends the
// item; no correctness, no categories). The names are those of the page's
// language (German, English, French, Spanish, Italian, Brazilian Portuguese, Greek, Polish, Turkish, Chinese, Japanese, Arabic, Persian, Hebrew, Hungarian;
// German on a page in any other language, with the notice).
//
// Interruptions: during the picture a hidden page, a window without focus, a
// changed window width, browser or pinch zoom, a turned device, a changed
// picture box or the picture leaving the visible area ends the run for good
// (the picture is never shown again; counted, not evaluated). During an
// item (from its fixation to its answer or timeout) a hidden page or a lost
// focus voids that item, which is never shown again; a neutral page with
// Continue follows. During the digits a hidden page is recorded only. The
// first frame of the picture marks the device for the session run: a later
// run there is a repeat (repeatMarker.ts). From "Show the room" to the end of
// the digits the screen stays on where the browser allows it. Material:
// schemaSceneMaterials.ts; forms, records and scoring: schemaSceneLogic.ts;
// numbers: taskMetadata.ts (SCM_*).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { ShareBars } from "@/components/tasks/ShareBars"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { cn } from "@/lib/utils"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { SCM_EXAMPLE_ART } from "./schemaSceneArt"
import { SchemaObject, SchemaScene } from "./SchemaSceneIllustration"
import {
    buildScmResolution,
    buildScmTestForm,
    chooseSceneWidth,
    computeSchemaSceneSummary,
    parityOfSide,
    responseOfSide,
    sceneHeightOf,
    schemaSceneAssignmentFrom,
    sideForKey,
    slotSizeOf,
    type ScmEndRecord,
    type ScmInputMethod,
    type ScmItemInterrupt,
    type ScmItemRecord,
    type ScmParity,
    type ScmParityRecord,
    type ScmRecord,
    type ScmResponse,
    type ScmSeenSide,
    type ScmSide,
    type ScmStudyInterrupt,
    type ScmSummary,
    type ScmTestItem
} from "./schemaSceneLogic"
import { SCM_EXAMPLES, SCM_MATERIAL_SPEC, objectsOfForm, scmMaterialLanguageOfVersion, scmMaterialOfLanguage, scmNameOf, scmNameSeparator } from "./schemaSceneMaterials"
import { materialLangTag, resolveMaterial } from "./material/resolve"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { describeViewport, type StageGeometryInterruption } from "./stageGuard"
import { NO_VALUE } from "./summaryFormat"
import { SCM_NAME_PX, SCM_STRUCTURE, SCM_TASK_VERSION, SCM_TIMING, type SchemaSceneSettings, type ScmForm } from "./taskMetadata"
import { reportTaskProgress } from "./taskProgress"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useStageGuard } from "./useStageGuard"
import { localeInfo, numberTag, percentSuffix } from "../locale"
import { MaterialLanguageNotice } from "@/components/tasks/MaterialLanguageNotice"

// every object name in one font, weight and colour, in fixed CSS pixels
const NAME_CLASS = "whitespace-nowrap font-sans font-semibold leading-none text-slate-900"
const NAME_STYLE: React.CSSProperties = { fontSize: `${SCM_NAME_PX}px` }
// the stimulus box of the digits and the names: the same place throughout
const BOX_CLASS = "flex h-[112px] w-full max-w-[420px] items-center justify-center overflow-hidden rounded-3xl border border-slate-300 bg-white px-3 text-center text-slate-900 [forced-color-adjust:none]"
// keys that would scroll the page: never while the picture, the digits or an item is on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
// the margin kept free above and below the picture
const PICTURE_MARGIN_PX = 8
// progress units: the picture, the digits, the 16 items
const PROGRESS_TOTAL = 2 + SCM_STRUCTURE.ITEMS

// the bottom of the page's sticky header (0 without one): the part of the
// window above it hides what scrolls under it
function stickyHeaderBottom(): number {
    const header = typeof document !== "undefined" ? document.querySelector<HTMLElement>(".app-header") : null
    if (!header) return 0
    const position = getComputedStyle(header).position
    return position === "sticky" || position === "fixed" ? Math.max(0, header.getBoundingClientRect().bottom) : 0
}

// the height a picture can take: the window below the sticky header, with a margin above and below
function availablePictureHeight(): number {
    return window.innerHeight - stickyHeaderBottom() - 2 * PICTURE_MARGIN_PX
}

function pinchZoomed(): boolean {
    const scale = typeof window !== "undefined" ? window.visualViewport?.scale : undefined
    return typeof scale === "number" && Math.abs(scale - 1) > 0.01
}

function pageHasFocus(): boolean {
    return typeof document.hasFocus === "function" ? document.hasFocus() : true
}

function inputMethodOf(pointerType: string): ScmInputMethod {
    if (pointerType === "touch") return "touch"
    if (pointerType === "pen") return "pen"
    return "mouse"
}

// "Seen" on the assigned side, the keys only where a keyboard is likely
const MappingLine = ({ seenSide, touch, className }: { seenSide: ScmSeenSide; touch: boolean; className?: string }) => (
    <p className={cn("text-base font-semibold", className)} data-scm-mapping={seenSide}>
        {touch
            ? seenSide === "left" ? "Seen: left button. Not seen: right button." : "Not seen: left button. Seen: right button."
            : seenSide === "left" ? "Seen: left button or F. Not seen: right button or J." : "Not seen: left button or F. Seen: right button or J."}
    </p>
)

const InstructionsComp = () => {
    const locale = useLocale()
    const keyboardLikely = useKeyboardLikely()
    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">A Room and Its Objects</h3>
            {/* the specification's neutral intro (no word about memory or a test) */}
            <p>Look at the room carefully. A few short tasks follow.</p>
            {/* the size check takes its buttons only; F and J answer the digits and the objects */}
            <p>
                <span>First a short size check shows how large the room will appear; answer it with the buttons on the screen.</span>{" "}
                <span>{keyboardLikely ? "Later you answer with two buttons on the screen or with the keys F and J." : "Later you answer with two buttons on the screen."}</span>
            </p>
            <p>Keep this page in front while the room is shown: if the page is hidden, another window comes to the front or the view changes, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.</p>
            {/* a page without names of its own gets the German object names (scm-de-own-v1) and this notice */}
            <MaterialLanguageNotice task="schema_scene_memory" />
            <p className="mt-4 text-sm italic text-muted-foreground">A size check, a room for 30 seconds, then a few short tasks</p>
        </div>
    )
}

// --- runner ---------------------------------------------------------------------------

type Phase = "SIZE_CHECK" | "READY" | "PICTURE" | "DISTRACTOR" | "TEST_INTRO" | "ITEM" | "PAUSED" | "INTERRUPTED" | "THANKS" | "COMPLETE"
type ItemStep = "fixation" | "name"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["SIZE_CHECK", "READY", "TEST_INTRO", "PAUSED", "INTERRUPTED"])

interface ItemState {
    index: number
    step: ItemStep
}

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: SchemaSceneSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: ScmRecord[]) => void
}) => {
    const locale = useLocale()
    const keyboardLikely = useKeyboardLikely()
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))
    // the form and the side of "Seen" the server assigned (a draw on /try); kept for the run
    const [design] = useState(() => schemaSceneAssignmentFrom(assignment))
    // the object names of the session's material language, else of the page's
    // language (the German names where it has none; v0.25), frozen for the
    // run: its names, language and version
    // the page tag as it is (review F3): a tag outside the registry (nl, zz, empty) gets the German fallback, as the notice and the recorded material language say
    const materialLocale = useMaterialLocale("schema_scene_memory")
    const [resolved] = useState(() => resolveMaterial(SCM_MATERIAL_SPEC, materialLocale))
    const materialLang = resolved.materialLanguage
    // the 16 items, frozen for the run
    const [form] = useState<ScmTestItem[]>(() => buildScmTestForm(design.sceneForm, Math.random, resolved.material))
    const markerKey = repeatMarkerKey("schema_scene_memory", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const keyGuard = useKeyPressGuard()

    const [phase, setPhase] = useState<Phase>("SIZE_CHECK")
    // the size check: the fitting picture width (null: none fits), the pinch zoom, a "Not clearly"
    const [fitWidth, setFitWidth] = useState<number | null>(null)
    const [measured, setMeasured] = useState(false)
    const [zoomed, setZoomed] = useState(false)
    const [declined, setDeclined] = useState(false)
    const lastViewRef = useRef<{ width: number | null; zoomed: boolean } | null>(null)
    // the frozen picture width
    const [sceneWidth, setSceneWidth] = useState<number | null>(null)
    const [digitIndex, setDigitIndex] = useState(0)
    const [interruptReason, setInterruptReason] = useState<ScmStudyInterrupt | null>(null)
    const [parityChoice, setParityChoice] = useState<ScmParity | null>(null)
    const [item, setItem] = useState<ItemState>({ index: 0, step: "fixation" })

    const rootRef = useRef<HTMLDivElement>(null)
    const pictureRef = useRef<HTMLDivElement>(null)
    const phaseRef = useRef<Phase>("SIZE_CHECK")
    const recordsRef = useRef<ScmRecord[]>([])
    const armedAtRef = useRef(0)
    const declinesRef = useRef(0)
    const pausesRef = useRef(0)
    const endRef = useRef<Pick<ScmEndRecord, "studyInterrupted" | "interruptReason" | "studyMs" | "viewport" | "distractorHidden">>({
        studyInterrupted: false, interruptReason: null, studyMs: null, viewport: null, distractorHidden: false
    })
    // the picture: its first frame, the rAF loop, the off-screen grace timer, its observer
    const pictureOnsetRef = useRef<number | null>(null)
    const pictureFrameRef = useRef(0)
    const offscreenTimerRef = useRef(0)
    const observerRef = useRef<IntersectionObserver | null>(null)
    // the digits: the schedule's start, the timer, the answers
    const digitsStartRef = useRef(0)
    const digitTimerRef = useRef(0)
    const digitIndexRef = useRef(0)
    const parityRef = useRef<Array<{ response: ScmParity | null; rtMs: number | null }>>([])
    // the items: one answer per presentation, the name's onset
    const itemRef = useRef<ItemState>({ index: 0, step: "fixation" })
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    const onsetRef = useRef<number | null>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptStudyRef = useRef<(reason: ScmStudyInterrupt) => void>(() => undefined)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + SCM_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + SCM_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    // the screen's button takes the focus, so keyboard users press Enter
    useEffect(() => {
        if (ARMED_PHASES.has(phase)) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, fitWidth, zoomed])

    const setItemState = useCallback((next: ItemState) => {
        itemRef.current = next
        setItem(next)
    }, [])

    // the stage guard of the picture: hidden page, width, zoom, pinch, orientation, the picture's box
    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>((reason) => interruptStudyRef.current(reason))

    // --- the end of the run --------------------------------------------------------------

    const finish = useCallback(() => {
        wakeLock.release()
        const items = recordsRef.current.filter((record): record is ScmItemRecord => record.kind === "item")
        const end: ScmEndRecord = {
            kind: "end",
            materialVersion: resolved.version,
            sceneForm: design.sceneForm,
            seenSide: design.seenSide,
            uiLanguage: locale,
            sceneWidthPx: sceneWidth,
            sizeCheckDeclines: declinesRef.current,
            completed: items.length === SCM_STRUCTURE.ITEMS,
            pauses: pausesRef.current,
            repeat,
            ...endRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [design, go, locale, repeat, resolved, sceneWidth, wakeLock])

    // --- the size check -------------------------------------------------------------------

    const measure = useCallback(() => {
        const root = rootRef.current
        if (!root) return null
        const zoom = pinchZoomed()
        setZoomed(zoom)
        const width = chooseSceneWidth(root.getBoundingClientRect().width, availablePictureHeight())
        setFitWidth(width)
        setMeasured(true)
        // "Not clearly" answered the view it was given for: a new size or zoom state clears its message
        const last = lastViewRef.current
        if (last && (last.width !== width || last.zoomed !== zoom)) setDeclined(false)
        lastViewRef.current = { width, zoomed: zoom }
        return width
    }, [])

    useEffect(() => {
        if (phase !== "SIZE_CHECK" && phase !== "READY") return
        const check = () => {
            const width = measure()
            // the frozen size no longer fits (a smaller window, a turned phone): check again
            if (phaseRef.current === "READY" && (width === null || (sceneWidth !== null && width < sceneWidth) || pinchZoomed())) {
                setSceneWidth(null)
                go("SIZE_CHECK")
            }
        }
        check()
        const viewport = window.visualViewport ?? null
        window.addEventListener("resize", check)
        window.addEventListener("orientationchange", check)
        viewport?.addEventListener("resize", check)
        return () => {
            window.removeEventListener("resize", check)
            window.removeEventListener("orientationchange", check)
            viewport?.removeEventListener("resize", check)
        }
    }, [go, measure, phase, sceneWidth])

    const onConfirmSize = () => {
        if (!isArmed() || document.hidden) return
        const width = measure()
        if (width === null || pinchZoomed()) return
        setSceneWidth(width)
        setDeclined(false)
        go("READY")
    }
    const onDeclineSize = () => {
        if (!isArmed()) return
        declinesRef.current += 1
        setDeclined(true)
        // the student is to enlarge the view or turn the device; the check repeats on its own
        armedAtRef.current = performance.now() + SCM_TIMING.ARM_MS
    }

    // --- the picture: 30 s on one frame schedule ---------------------------------------------

    const stopPicture = useCallback(() => {
        cancelAnimationFrame(pictureFrameRef.current)
        window.clearTimeout(offscreenTimerRef.current)
        observerRef.current?.disconnect()
        observerRef.current = null
        disarmGuard()
    }, [disarmGuard])

    const startDigits = useCallback((start: number) => {
        digitsStartRef.current = start
        parityRef.current = SCM_STRUCTURE.PARITY_DIGITS.map(() => ({ response: null, rtMs: null }))
        digitIndexRef.current = 0
        setDigitIndex(0)
        setParityChoice(null)
        reportTaskProgress(1, PROGRESS_TOTAL)
        go("DISTRACTOR")
    }, [go])

    const interruptStudy = useCallback((reason: ScmStudyInterrupt) => {
        if (phaseRef.current !== "PICTURE") return
        stopPicture()
        const onset = pictureOnsetRef.current
        if (pictureRef.current) pictureRef.current.style.visibility = "hidden"
        endRef.current = { ...endRef.current, studyInterrupted: true, interruptReason: reason, studyMs: onset === null ? 0 : Number((performance.now() - onset).toFixed(1)) }
        setInterruptReason(reason)
        wakeLock.release()
        go("INTERRUPTED")
    }, [go, stopPicture, wakeLock])
    useEffect(() => {
        interruptStudyRef.current = interruptStudy
    }, [interruptStudy])

    // the picture enters hidden; its first frame shows it, marks the run and
    // arms the guards; the first frame at 30 s (less half a frame) hides it
    useLayoutEffect(() => {
        if (phase !== "PICTURE") return
        const element = pictureRef.current
        if (!element) return
        element.style.visibility = "hidden"
        // the picture at the top of the free window, below the sticky header
        const top = element.getBoundingClientRect().top - stickyHeaderBottom() - PICTURE_MARGIN_PX
        if (Math.abs(top) > 0.5) window.scrollBy(0, top)
        let lastFrame: number | null = null
        let frameMs = 1000 / 60
        const tick = (timestamp: number) => {
            if (phaseRef.current !== "PICTURE") return
            const onset = pictureOnsetRef.current
            if (onset === null) {
                // the first frame: guards on, picture visible
                const snapshot = armGuard({ element, orientation: true })
                endRef.current = { ...endRef.current, viewport: describeViewport(snapshot) }
                if (document.hidden) {
                    interruptStudyRef.current("hidden")
                    return
                }
                if (!pageHasFocus()) {
                    interruptStudyRef.current("blur")
                    return
                }
                element.style.visibility = "visible"
                pictureOnsetRef.current = timestamp
                setRepeatMarker(markerKey)
                if (typeof IntersectionObserver !== "undefined") {
                    const observer = new IntersectionObserver((entries) => {
                        const entry = entries[entries.length - 1]
                        if (!entry) return
                        if (entry.intersectionRatio >= 0.99) {
                            window.clearTimeout(offscreenTimerRef.current)
                            offscreenTimerRef.current = 0
                        } else if (!offscreenTimerRef.current) {
                            offscreenTimerRef.current = window.setTimeout(() => {
                                offscreenTimerRef.current = 0
                                interruptStudyRef.current("offscreen")
                            }, SCM_TIMING.OFFSCREEN_GRACE_MS)
                        }
                    }, { threshold: [0, 0.5, 0.99, 1], rootMargin: `-${Math.round(stickyHeaderBottom())}px 0px 0px 0px` })
                    observer.observe(element)
                    observerRef.current = observer
                }
            } else {
                if (lastFrame !== null) {
                    const delta = timestamp - lastFrame
                    if (delta > 0 && delta < 100) frameMs = frameMs * 0.8 + delta * 0.2
                }
                if (timestamp - onset >= SCM_TIMING.STUDY_MS - frameMs / 2) {
                    element.style.visibility = "hidden"
                    stopPicture()
                    endRef.current = { ...endRef.current, studyMs: Number((timestamp - onset).toFixed(1)) }
                    startDigits(timestamp)
                    return
                }
            }
            lastFrame = timestamp
            pictureFrameRef.current = requestAnimationFrame(tick)
        }
        pictureFrameRef.current = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(pictureFrameRef.current)
    }, [armGuard, markerKey, phase, startDigits, stopPicture])

    useEffect(() => stopPicture, [stopPicture])

    // no scrolling and no pinch gesture on the page while the picture is shown
    useEffect(() => {
        if (phase !== "PICTURE") return
        const block = (event: Event) => event.preventDefault()
        document.addEventListener("touchmove", block, { passive: false })
        document.addEventListener("wheel", block, { passive: false })
        return () => {
            document.removeEventListener("touchmove", block)
            document.removeEventListener("wheel", block)
        }
    }, [phase])

    const onShowRoom = () => {
        if (!isArmed() || document.hidden || sceneWidth === null) return
        if (pinchZoomed()) {
            go("SIZE_CHECK")
            return
        }
        wakeLock.request()
        reportTaskProgress(0, PROGRESS_TOTAL)
        pictureOnsetRef.current = null
        go("PICTURE")
    }

    // --- the digits: 10 x 3 s on one schedule from the picture's end ----------------------------

    useEffect(() => {
        if (phase !== "DISTRACTOR") return
        const step = () => {
            const elapsed = performance.now() - digitsStartRef.current
            const index = Math.floor(elapsed / SCM_TIMING.DIGIT_MS)
            if (index >= SCM_STRUCTURE.PARITY_DIGITS.length) {
                const parity: ScmParityRecord[] = SCM_STRUCTURE.PARITY_DIGITS.map((digit, position) => ({ kind: "parity", index: position + 1, digit, response: parityRef.current[position]?.response ?? null, rtMs: parityRef.current[position]?.rtMs ?? null }))
                recordsRef.current = [...recordsRef.current, ...parity]
                // the screen may sleep again: the test needs touches or keys
                wakeLock.release()
                reportTaskProgress(2, PROGRESS_TOTAL)
                go("TEST_INTRO")
                return
            }
            if (index !== digitIndexRef.current) {
                digitIndexRef.current = index
                setDigitIndex(index)
                setParityChoice(null)
            }
            digitTimerRef.current = window.setTimeout(step, Math.max(0, (index + 1) * SCM_TIMING.DIGIT_MS - elapsed))
        }
        step()
        return () => window.clearTimeout(digitTimerRef.current)
    }, [go, phase, wakeLock])

    const answerDigit = useCallback((side: ScmSide, timeStamp: number) => {
        if (phaseRef.current !== "DISTRACTOR") return
        const elapsed = timeStamp - digitsStartRef.current
        const index = Math.floor(elapsed / SCM_TIMING.DIGIT_MS)
        if (index < 0 || index >= SCM_STRUCTURE.PARITY_DIGITS.length) return
        const slot = parityRef.current[index]
        // only the first answer of a digit counts; it does not shorten the 3 s
        if (!slot || slot.response !== null) return
        const response = parityOfSide(side)
        parityRef.current[index] = { response, rtMs: Math.max(0, Math.round(elapsed - index * SCM_TIMING.DIGIT_MS)) }
        setParityChoice(response)
    }, [])

    // --- the items ------------------------------------------------------------------------------

    const record = useCallback((state: ItemState, outcome: ScmItemRecord["outcome"], response: ScmResponse | null, rtMs: number | null, inputMethod: ScmInputMethod | null, invalidReason: ScmItemInterrupt | null) => {
        const entry = form[state.index]
        if (!entry) return
        recordsRef.current = [...recordsRef.current, {
            kind: "item",
            order: state.index + 1,
            objectId: entry.objectId,
            category: entry.category,
            present: entry.present,
            outcome,
            response,
            rtMs,
            inputMethod,
            invalidReason,
            timestampIso: new Date().toISOString()
        }]
        reportTaskProgress(2 + state.index + 1, PROGRESS_TOTAL)
    }, [form])

    const startItem = useCallback((index: number) => {
        presentationRef.current += 1
        onsetRef.current = null
        setItemState({ index, step: "fixation" })
        go("ITEM")
        // an item that begins on a hidden page or without the focus is void
        if (document.hidden || !pageHasFocus()) {
            answeredRef.current = presentationRef.current
            record({ index, step: "fixation" }, "invalid", null, null, null, document.hidden ? "hidden" : "blur")
            go("PAUSED")
        }
    }, [go, record, setItemState])

    const nextItem = useCallback(() => {
        const next = itemRef.current.index + 1
        if (next < SCM_STRUCTURE.ITEMS) {
            startItem(next)
            return
        }
        go("THANKS")
    }, [go, startItem])

    const finishItem = useCallback((outcome: "answer" | "timeout", response: ScmResponse | null, atMs: number | null, inputMethod: ScmInputMethod | null) => {
        const state = itemRef.current
        if (answeredRef.current === presentationRef.current || state.step !== "name") return
        if (outcome === "answer" && onsetRef.current === null) return
        answeredRef.current = presentationRef.current
        const onset = onsetRef.current
        let rt = outcome === "answer" && onset !== null && atMs !== null ? Math.max(0, Math.round(atMs - onset)) : null
        let finalOutcome = outcome
        // an answer after the limit (a late event) is no answer
        if (rt !== null && rt > SCM_TIMING.RESPONSE_MS) {
            finalOutcome = "timeout"
            rt = null
        }
        record(state, finalOutcome, finalOutcome === "answer" ? response : null, rt, finalOutcome === "answer" ? inputMethod : null, null)
        nextItem()
    }, [nextItem, record])

    // the fixation, then the name and its time limit from the name's onset
    useEffect(() => {
        if (phase !== "ITEM") return
        if (item.step === "fixation") {
            const timer = window.setTimeout(() => {
                const state = itemRef.current
                if (phaseRef.current !== "ITEM" || state.step !== "fixation") return
                setItemState({ ...state, step: "name" })
            }, SCM_TIMING.FIXATION_MS)
            return () => window.clearTimeout(timer)
        }
        let timer = 0
        const arm = () => {
            const onset = onsetRef.current ?? performance.now()
            const elapsed = performance.now() - onset
            if (elapsed >= SCM_TIMING.RESPONSE_MS) {
                finishItem("timeout", null, null, null)
                return
            }
            timer = window.setTimeout(arm, SCM_TIMING.RESPONSE_MS - elapsed)
        }
        arm()
        return () => window.clearTimeout(timer)
    }, [finishItem, item, phase, setItemState])

    // the name's onset: the commit, then its first frame
    useLayoutEffect(() => {
        if (phase !== "ITEM" || item.step !== "name") return
        onsetRef.current = performance.now()
        const presentation = presentationRef.current
        const frame = requestAnimationFrame((timestamp) => {
            if (presentationRef.current === presentation && answeredRef.current !== presentation) onsetRef.current = timestamp
        })
        return () => cancelAnimationFrame(frame)
    }, [item, phase])

    // the thanks, then the end
    useEffect(() => {
        if (phase !== "THANKS") return
        const timer = window.setTimeout(finish, SCM_TIMING.THANKS_MS)
        return () => window.clearTimeout(timer)
    }, [finish, phase])

    // --- interruptions outside the picture ------------------------------------------------------

    const interruptOutside = useCallback((reason: ScmItemInterrupt) => {
        const now = phaseRef.current
        if (now === "PICTURE") {
            interruptStudyRef.current(reason)
            return
        }
        if (now === "DISTRACTOR") {
            // recorded only: the digits run on their fixed schedule
            if (reason === "hidden") endRef.current = { ...endRef.current, distractorHidden: true }
            return
        }
        // a pause that voids nothing: the page hidden before the first object or
        // on the Continue page between two objects (not before that page is armed,
        // ARM_MS: a blur that voided the item and the hiding of the same tab switch)
        if (now === "TEST_INTRO" || now === "PAUSED") {
            if (reason === "hidden" && (now === "TEST_INTRO" || performance.now() >= armedAtRef.current)) pausesRef.current += 1
            return
        }
        if (now !== "ITEM") return
        if (answeredRef.current === presentationRef.current) return
        // the item on screen (or its fixation) is void and never shown again
        answeredRef.current = presentationRef.current
        record(itemRef.current, "invalid", null, null, null, reason)
        go("PAUSED")
    }, [go, record])

    useEffect(() => {
        const onVisibility = () => {
            if (document.hidden) interruptOutside("hidden")
            // back in front during the digits: the browser dropped the lock of the hidden page
            else wakeLock.renew()
        }
        const onBlur = (event: FocusEvent) => {
            if (event.target === window) interruptOutside("blur")
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
        }
    }, [interruptOutside, wakeLock])
    // a runner that goes (the student leaves the page) lets the screen sleep
    useEffect(() => () => wakeLock.release(), [wakeLock])

    // --- answers -------------------------------------------------------------------------------

    const respond = useCallback((side: ScmSide, method: ScmInputMethod, timeStamp: number) => {
        const now = phaseRef.current
        if (now === "DISTRACTOR") {
            answerDigit(side, timeStamp)
            return
        }
        if (now !== "ITEM" || itemRef.current.step !== "name" || answeredRef.current === presentationRef.current) return
        // nothing before the name's commit, nothing older than its onset
        const onset = onsetRef.current
        if (onset === null || timeStamp < onset - 1) return
        finishItem("answer", responseOfSide(side, design.seenSide), timeStamp, method)
    }, [answerDigit, design.seenSide, finishItem])

    // F and J: only a new press (a key held from before must be released first)
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return
            const fresh = keyGuard.keyDown(event)
            const now = phaseRef.current
            const onStage = now === "PICTURE" || now === "DISTRACTOR" || now === "ITEM"
            if (!onStage) return
            if (SCROLL_KEYS.has(event.key)) event.preventDefault()
            const side = sideForKey(event)
            if (!side) return
            event.preventDefault()
            if (!fresh) return
            respond(side, "key", event.timeStamp)
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [keyGuard, respond])

    // touch, pen and mouse answer on the press itself
    const onButtonPointerDown = (side: ScmSide) => (event: React.PointerEvent<HTMLButtonElement>) => {
        if (event.pointerType === "mouse" && event.button !== 0) return
        event.preventDefault()
        respond(side, inputMethodOf(event.pointerType), event.timeStamp)
    }
    // a click without a pointer press before it (assistive technology)
    const onButtonClick = (side: ScmSide) => (event: React.MouseEvent<HTMLButtonElement>) => {
        if (event.detail !== 0) return
        respond(side, "key", event.timeStamp)
    }

    // --- the buttons of the screens ------------------------------------------------------------

    const onStartTest = () => {
        if (!isArmed() || document.hidden) return
        startItem(0)
    }
    const onContinue = () => {
        if (!isArmed() || document.hidden) return
        nextItem()
    }
    const onFinishInterrupted = () => {
        if (isArmed()) finish()
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    const examples = useMemo(() => SCM_EXAMPLES.map((example) => ({ id: example.id, shapes: SCM_EXAMPLE_ART[example.id] })), [])

    if (phase === "COMPLETE") return null

    const onItem = phase === "ITEM"
    const currentItem = onItem ? form[item.index] : null
    const showItemButtons = onItem && item.step === "name"
    const sizeCheck = phase === "SIZE_CHECK"
    const canConfirm = measured && fitWidth !== null && !zoomed
    const digit = phase === "DISTRACTOR" ? SCM_STRUCTURE.PARITY_DIGITS[Math.min(digitIndex, SCM_STRUCTURE.PARITY_DIGITS.length - 1)] : null
    const leftResponse: ScmResponse = design.seenSide === "left" ? "seen" : "notSeen"
    const rightResponse: ScmResponse = design.seenSide === "left" ? "notSeen" : "seen"

    const answerButton = (side: ScmSide, content: React.ReactNode, visible: boolean, data: Record<string, string>, chosen = false) => (
        <div key={side} className="flex flex-col items-center gap-1">
            <button
                type="button"
                tabIndex={-1}
                disabled={!visible}
                aria-hidden={visible ? undefined : true}
                className={cn(
                    "flex min-h-[56px] w-full touch-manipulation select-none items-center justify-center rounded-xl border-2 border-foreground/25 bg-card px-2 text-base font-semibold text-foreground shadow-sm",
                    chosen && "border-primary bg-primary/10 ring-2 ring-primary",
                    !visible && "invisible"
                )}
                onPointerDown={onButtonPointerDown(side)}
                onClick={onButtonClick(side)}
                {...data}
            >
                {content}
            </button>
            {keyboardLikely && <kbd className={cn("font-mono text-xs font-bold text-muted-foreground", !visible && "invisible")} data-scm-key={side}>{side === "left" ? "F" : "J"}</kbd>}
        </div>
    )

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip, so the size check measures exactly the
        // width a student sees and never offers a picture wider than that
        // (v0.21.0; before also 8 px of the main column's, so on 336-351, 416-431
        // and 496-511 px screens the picture was up to 8 px wider than the visible
        // box and its edges were cut). A phone below 352 px gets the size check's
        // message; texts keep their padding
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-[800px] flex-col items-center gap-4 sm:mx-0 sm:w-full"
            data-scm-phase={phase}
            data-scm-form={design.sceneForm}
            data-scm-side={design.seenSide}
            data-scm-fit={sizeCheck || phase === "READY" ? (fitWidth ?? "none") : undefined}
            data-scm-width={sceneWidth ?? undefined}
            data-scm-step={onItem ? item.step : undefined}
            data-scm-index={onItem ? item.index + 1 : phase === "DISTRACTOR" ? digitIndex + 1 : undefined}
            data-scm-item={onItem ? currentItem?.objectId : undefined}
            data-scm-present={onItem && currentItem ? String(currentItem.present) : undefined}
            data-scm-repeat={repeat ? "true" : undefined}
        >
            {sizeCheck && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-scm-size-check={declined ? "declined" : "open"}>
                    <MaterialLanguageNotice task="schema_scene_memory" className="text-sm text-muted-foreground" />
                    <p className="text-lg font-semibold">Before the start: a short size check.</p>
                    {fitWidth !== null && !zoomed && (
                        <>
                            <p>The room will be shown at this size. Can you clearly make out both objects?</p>
                            <div className="flex items-end justify-center gap-8 rounded-2xl border border-slate-300 px-6 py-4 [forced-color-adjust:none]" style={{ backgroundColor: "#ece5d8" }} data-scm-examples={slotSizeOf(fitWidth)}>
                                {examples.map((example) => <SchemaObject key={example.id} shapes={example.shapes} size={slotSizeOf(fitWidth)} id={example.id} />)}
                            </div>
                        </>
                    )}
                    {measured && (fitWidth === null || declined) && !zoomed && (
                        // the specification's message (lower-case du)
                        <p role="alert" className="font-semibold" data-scm-size-message="">Please use a larger view or turn your device.</p>
                    )}
                    {measured && zoomed && (
                        <p role="alert" className="font-semibold" data-scm-zoom-message="">Please zoom the page back to its normal size before you start.</p>
                    )}
                    {canConfirm && (
                        <div className="flex flex-wrap justify-center gap-3">
                            <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onConfirmSize} data-scm-confirm="">I can clearly make out both</Button>
                            <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onDeclineSize} data-scm-decline="">Not clearly</Button>
                        </div>
                    )}
                </div>
            )}

            {phase === "READY" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-scm-ready="">
                    <p className="text-lg font-semibold">The room will now be shown for 30 seconds. Look at it carefully.</p>
                    <p>Then ten digits follow, one every 3 seconds. Decide for each digit whether it is even or odd.</p>
                    <p className="text-base font-semibold" data-scm-parity-mapping="">
                        {keyboardLikely ? "Even: left button or F. Odd: right button or J." : "Even: left button. Odd: right button."}
                    </p>
                    <p className="text-sm leading-relaxed text-foreground/80">Keep this page in front while the room is shown; otherwise the run ends.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onShowRoom} data-scm-show-room="">Show the room</Button>
                </div>
            )}

            {phase === "PICTURE" && sceneWidth !== null && (
                // the picture alone, at its frozen size; shown and hidden on frames, without React
                <div ref={pictureRef} className="touch-none select-none [forced-color-adjust:none]" style={{ width: sceneWidth, height: sceneHeightOf(sceneWidth), visibility: "hidden" }} data-scm-picture={design.sceneForm}>
                    <SchemaScene form={design.sceneForm} width={sceneWidth} label="Picture of a room" />
                </div>
            )}

            {(phase === "DISTRACTOR" || onItem) && (
                // one stage for the digits and the items: the progress line,
                // the box and the two buttons keep their places
                <div className="flex w-full max-w-[420px] flex-col items-center gap-3 px-2" data-scm-stage="">
                    <div role="status" className="h-5 text-sm font-medium text-muted-foreground" data-scm-progress="">
                        {onItem && <span><span>Object </span>{item.index + 1}<span> of 16</span></span>}
                    </div>
                    <div className="h-7 text-center text-base font-semibold" data-scm-question="">
                        {phase === "DISTRACTOR" && <span>Even or odd?</span>}
                        {showItemButtons && <span>Was this object visible in the picture?</span>}
                    </div>
                    <div className={BOX_CLASS} data-scm-box="">
                        {digit !== null && <span className={NAME_CLASS} style={{ fontSize: "48px" }} data-scm-digit={digit}>{digit}</span>}
                        {onItem && item.step === "fixation" && <span aria-hidden="true" className={NAME_CLASS} style={NAME_STYLE}>+</span>}
                        {showItemButtons && currentItem && <span lang={materialLangTag(materialLang)} className={NAME_CLASS} style={NAME_STYLE} data-scm-name={currentItem.name}>{currentItem.name}</span>}
                    </div>
                    <div className="grid w-[300px] max-w-full grid-cols-2 gap-3" data-scm-buttons={phase === "DISTRACTOR" ? "parity" : "answer"}>
                        {phase === "DISTRACTOR"
                            ? <>
                                {answerButton("left", <span>even</span>, true, { "data-scm-button": "left", "data-scm-parity": "even" }, parityChoice === "even")}
                                {answerButton("right", <span>odd</span>, true, { "data-scm-button": "right", "data-scm-parity": "odd" }, parityChoice === "odd")}
                            </>
                            : <>
                                {answerButton("left", leftResponse === "seen" ? <span>Seen</span> : <span>Not seen</span>, showItemButtons, { "data-scm-button": "left", "data-scm-response": leftResponse })}
                                {answerButton("right", rightResponse === "seen" ? <span>Seen</span> : <span>Not seen</span>, showItemButtons, { "data-scm-button": "right", "data-scm-response": rightResponse })}
                            </>}
                    </div>
                </div>
            )}

            {phase === "TEST_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-scm-test-intro="">
                    {/* the specification's instruction before the test (lower-case du) */}
                    <p className="text-lg font-semibold">Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now.</p>
                    <MappingLine seenSide={design.seenSide} touch={!keyboardLikely} />
                    <p className="text-sm leading-relaxed text-foreground/80">You have up to 6 seconds for each object.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartTest} data-scm-start-test="">Start</Button>
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-scm-paused="">
                    <p role="status" className="text-lg font-semibold">The page was in the background or another window was in front. This object is not counted and will not be shown again. Continue when you are ready.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onContinue} data-scm-continue="">Continue</Button>
                </div>
            )}

            {phase === "INTERRUPTED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-scm-interrupted={interruptReason ?? ""}>
                    <p role="alert" className="text-lg font-semibold">Run interrupted</p>
                    <p className="text-sm leading-relaxed text-foreground/80">While the room was shown, the page was hidden, another window came to the front or the view changed. This run is saved as interrupted and is not part of the class results; the room will not be shown again.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onFinishInterrupted} data-scm-finish="">OK</Button>
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold" data-scm-thanks="">Done. Thank you.</p>
            )}
        </div>
    )
}

// --- summary ---------------------------------------------------------------------------------

function formatNumber(value: number, locale: string, digits = 0): string {
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: digits }).format(value)
}

function shareOf(yes: number, answered: number): number | null {
    return answered > 0 ? (yes / answered) * 100 : null
}

const Counts = ({ yes, answered }: { yes: number; answered: number }) => (
    answered > 0
        ? <span><span>{yes}</span><span> of </span><span>{answered}</span></span>
        : <span>no valid answer</span>
)

const KindLabel = ({ typical }: { typical: boolean }) => (typical ? <span>office-typical</span> : <span>unusual</span>)

// both pictures with the objects each contained (the resolution, the projector),
// named in one material language (v0.23: the run's, or the instructor page's)
const BothPictures = ({ ownForm, large, language }: { ownForm: ScmForm | null; large?: boolean; language: string }) => (
    <div className={cn("grid gap-4", large ? "grid-cols-2" : "sm:grid-cols-2")} data-scm-both-pictures="">
        {(["A", "B"] as const).map((pictureForm) => {
            const objects = objectsOfForm(pictureForm, scmMaterialOfLanguage(language))
            return (
                <figure key={pictureForm} className="m-0 space-y-2" data-scm-resolution-picture={pictureForm}>
                    {/* on the projector at most 88vh wide (55vh high): a wide screen keeps the captions in view */}
                    <div className={cn("overflow-hidden rounded-xl border border-slate-300 [forced-color-adjust:none]", large && "mx-auto max-w-[88vh]")}>
                        <SchemaScene form={pictureForm} label={pictureForm === "A" ? "Picture A" : "Picture B"} />
                    </div>
                    <figcaption className={cn("space-y-1", large ? "text-[clamp(0.9rem,1.6vmin,1.25rem)]" : "text-sm")}>
                        <span className="font-semibold">{pictureForm === "A" ? <span>Picture A</span> : <span>Picture B</span>}</span>
                        {ownForm === pictureForm && <span className="ml-2 rounded-full border border-border/80 px-2 py-0.5 text-xs font-semibold rtl:ml-0 rtl:mr-2" data-scm-own-picture="">your picture</span>}
                        <div className="text-foreground/85">
                            <span>Office-typical: </span><span lang={materialLangTag(language)}>{objects.filter((object) => object.category === "typical").map(scmNameOf).join(scmNameSeparator(language))}</span>
                        </div>
                        <div className="text-foreground/85">
                            <span>Unusual: </span><span lang={materialLangTag(language)}>{objects.filter((object) => object.category === "unusual").map(scmNameOf).join(scmNameSeparator(language))}</span>
                        </div>
                    </figcaption>
                </figure>
            )
        })}
    </div>
)

const ANSWER_LABELS = {
    seen: () => <span>Seen</span>,
    notSeen: () => <span>Not seen</span>,
    timeout: () => <span>No answer in time</span>,
    invalid: () => <span>Not counted (interruption)</span>,
    none: () => <span>not asked</span>
} as const

// the solution table by form for a student: every object, its kind, the
// picture it was in and the own answer per object, in one compact column
// (fits a 320 px phone); the projector's panel lists the objects under the
// pictures instead
const SolutionTable = ({ summary, answers = true }: { summary: Pick<ScmSummary, "sceneForm" | "testLog" | "materialVersion">; answers?: boolean }) => {
    const resolution = buildScmResolution(summary)
    const materialLang = scmMaterialLanguageOfVersion(summary.materialVersion)
    const showAnswers = answers
    return (
        <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm" data-scm-solution="">
                <thead>
                    <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                        <th scope="col" className="py-1 pr-3 font-medium">Object</th>
                        <th scope="col" className="py-1 pr-3 text-center font-medium">In picture</th>
                        {showAnswers && <th scope="col" className="py-1 font-medium">Your answer</th>}
                    </tr>
                </thead>
                <tbody>
                    {resolution.rows.map((row) => {
                        const entry = row.entry
                        const Answer = !entry ? ANSWER_LABELS.none : entry.outcome === "answer" && entry.response ? ANSWER_LABELS[entry.response] : entry.outcome === "timeout" ? ANSWER_LABELS.timeout : ANSWER_LABELS.invalid
                        const missingSeen = entry?.response === "seen" && row.present === false
                        return (
                            <tr key={row.objectId} className={cn("border-b border-border/50 align-top", row.present === true && "bg-emerald-50/70")} data-scm-solution-row={row.objectId} data-scm-solution-present={row.present === null ? undefined : String(row.present)}>
                                <td className="py-1 pr-3">
                                    <span className="font-semibold" lang={materialLangTag(materialLang)}>{row.name}</span>
                                    <span className="block text-xs text-muted-foreground"><KindLabel typical={row.category === "typical"} /></span>
                                </td>
                                <td className="py-1 pr-3 text-center font-semibold">{row.inForm}</td>
                                {showAnswers && <td className={cn("py-1", missingSeen && "font-semibold")}><Answer /></td>}
                            </tr>
                        )
                    })}
                </tbody>
            </table>
            {showAnswers && (
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground" data-scm-solution-legend="">Shaded rows: objects in your picture. Bold answers: judged as seen although the object was missing from your picture.</p>
            )}
        </div>
    )
}

const SummaryComp = ({ summary }: { summary: ScmSummary; shared?: boolean }) => {
    const locale = useLocale()
    const percentText = (value: number | null) => (value === null ? NO_VALUE : `${formatNumber(value, locale)}${percentSuffix(locale)}`)
    const signedPoints = (value: number) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${formatNumber(Math.abs(value), locale, 1)}`
    const ownForm = summary.sceneForm === "A" || summary.sceneForm === "B" ? summary.sceneForm : null
    const scale = [percentText(0), percentText(50), percentText(100)] as const

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Schema-guided scene memory: what was in the office?</p>
            {summary.studyInterrupted && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-scm-personal="interrupted">Run interrupted: while the room was shown, the page was hidden, another window came to the front or the view changed. This run is not evaluated and is not part of the class results.</p>
            )}
            {!summary.studyInterrupted && summary.repeat && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-scm-personal="repeat">This run repeats an earlier start on this device. It is counted apart and is not part of the class results.</p>
            )}
            {summary.complete && (
                <>
                    {summary.mainComparison && summary.faDiff !== null ? (
                        <p className="text-sm leading-relaxed text-foreground/85" data-scm-personal="difference">
                            <span>Your difference in false recognitions (missing office-typical minus missing unusual objects): </span>
                            <strong className="tabular-nums" data-scm-personal-effect={summary.faDiff}>{signedPoints(summary.faDiff)}</strong>
                            <span> points.</span>{" "}
                            <span>With four objects per kind, this value moves in coarse steps and is very uncertain.</span>
                        </p>
                    ) : (
                        // the specification's sentence
                        <p className="text-sm font-medium leading-relaxed text-foreground" data-scm-personal="incomplete">Answers to several objects are missing for the comparison.</p>
                    )}
                    <ShareBars
                        scaleLabels={scale}
                        items={[
                            { id: "present", heading: <span>In the picture: judged as seen</span> },
                            { id: "hitTypical", indent: true, label: <span>Office-typical objects</span>, percent: shareOf(summary.hitTypicalYes, summary.hitTypicalN), valueText: percentText(shareOf(summary.hitTypicalYes, summary.hitTypicalN)), detail: <Counts yes={summary.hitTypicalYes} answered={summary.hitTypicalN} /> },
                            { id: "hitUnusual", indent: true, label: <span>Unusual objects</span>, percent: shareOf(summary.hitUnusualYes, summary.hitUnusualN), valueText: percentText(shareOf(summary.hitUnusualYes, summary.hitUnusualN)), detail: <Counts yes={summary.hitUnusualYes} answered={summary.hitUnusualN} /> },
                            { id: "absent", heading: <span>Not in the picture: judged as seen</span> },
                            { id: "faTypical", indent: true, label: <span>Office-typical objects</span>, percent: shareOf(summary.faTypicalYes, summary.faTypicalN), valueText: percentText(shareOf(summary.faTypicalYes, summary.faTypicalN)), detail: <Counts yes={summary.faTypicalYes} answered={summary.faTypicalN} /> },
                            { id: "faUnusual", indent: true, label: <span>Unusual objects</span>, percent: shareOf(summary.faUnusualYes, summary.faUnusualN), valueText: percentText(shareOf(summary.faUnusualYes, summary.faUnusualN)), detail: <Counts yes={summary.faUnusualYes} answered={summary.faUnusualN} /> }
                        ]}
                    />
                    <p className="text-xs leading-relaxed text-muted-foreground" data-scm-missing="">
                        <span>No answer in time:</span> {summary.timeoutCount}<span> of 16</span><span>.</span>{" "}
                        <span>Not counted after an interruption:</span> {summary.invalidCount}<span>.</span>
                    </p>
                </>
            )}
            {/* the specification's resolution, both pictures and the solution by form */}
            <p className="text-sm leading-relaxed text-foreground/85" data-scm-resolution-note="">The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent.</p>
            <BothPictures ownForm={ownForm} language={scmMaterialLanguageOfVersion(summary.materialVersion)} />
            <SolutionTable summary={summary} answers={summary.complete} />
        </div>
    )
}

// the projector's panel after the reveal: both pictures, each with its objects
// by kind (the solution by form; no table, so the panel fits a 1366 x 768
// projector without scrolling), no answers. v0.23: the names in the material
// language of the instructor's page (German on a German page, English on an
// English one since Batch 11; the panel takes no class data, as in v0.17.11)
const ProjectorPicturesComp = () => {
    // v0.25: the session's material language where the session fixes one
    const language = resolveMaterial(SCM_MATERIAL_SPEC, localeInfo(useMaterialLocale("schema_scene_memory")).code).materialLanguage
    return (
        <div data-scm-projector-pictures="">
            <BothPictures ownForm={null} large language={language} />
        </div>
    )
}

export const schemaSceneMemoryTask: TaskNode<SchemaSceneSettings, ScmRecord, ScmSummary> = {
    taskName: "schema_scene_memory",
    taskVersion: SCM_TASK_VERSION,
    displayName: "A Room and Its Objects",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    ProjectorPanel: { label: "Show both pictures", labelKey: "pages.instructorSession.projector.taskPanel.schema_scene_memory", Component: ProjectorPicturesComp },
    computeSummary: (records) => computeSchemaSceneSummary(records),
    validateConfig: () => ({})
}

