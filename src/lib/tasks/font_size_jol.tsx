"use client"
// Metamemory illusion: font size and judgments of learning, shown to
// students as "Learning and rating words": 24 nouns one at a time (the pool
// of the page's language, fontSizeJolMaterials.ts; German where the language
// has none),
// 12 printed small (24 CSS px) and 12 large (64 CSS px), each shown for
// 1.5 s and followed by a page without the word that asks how likely the
// student will remember it (eleven buttons 0 to 100 %, at most 5 s; no
// answer is a missing judgement, never 0), then 500 ms blank. After the list
// one free recall of 60 s (or 45 s), typed one word at a time
// (FreeRecallPanel). A practice with two words and 10 s of recall comes
// first. Which words are small comes from the form the server assigned
// (fontSizeJolLogic.ts): one of the 48 forms, handed out in shuffled blocks
// of all 48, so every complete block puts every word in every position and
// size equally often.
//
// Before each start button the runner checks its stimulus box: at least
// 280 x 180 CSS px, and every word fits on one line at both sizes in the
// loaded font; otherwise the device hint stands in for the button and no
// word is ever shrunk. The test (from the fixation to the end of the
// recall) is guarded (useStageGuard.ts): a hidden page, a change of the
// window width, of the browser zoom or of the pinch zoom ends it as
// "Run interrupted"; a change of the height alone (a phone's keyboard, its
// browser bars) does not. A marker set on the device when the test begins
// flags a later run in the same session run as a repeat (repeatMarker.ts).
// During the test the runner asks the browser to keep the screen on (Screen
// Wake Lock, where supported): a phone that locks itself while the student
// thinks during the recall would otherwise end the run as interrupted.
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { cn } from "@/lib/utils"
import { FreeRecallPanel, useFreeRecall, type FreeRecallOutcome } from "./FreeRecallPanel"
import {
    buildRecallRecord,
    computeFontSizeJolSummary,
    formForAssignment,
    isRightToLeftPool,
    parseItems,
    sizePx,
    usesInputMethod,
    type FsjEndRecord,
    type FsjInterruptReason,
    type FsjItem,
    type FsjPhaseName,
    type FsjRecallRecord,
    type FsjRecord,
    type FsjSummary
} from "./fontSizeJolLogic"
import { fsjMaterialOfVersion, fsjVariantFor, type FsjMaterial } from "./fontSizeJolMaterials"
import { ARABIC_WORD_SEPARATORS, CJK_WORD_SEPARATORS, withoutMarks } from "./freeRecallLogic"
import { materialLangTag } from "./material/resolve"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { describeViewport } from "./stageGuard"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import {
    FONT_SIZE_JOL_TASK_VERSION,
    FSJ_JOL_VALUES,
    FSJ_SIZES,
    FSJ_STAGE,
    FSJ_STRUCTURE,
    FSJ_TIMING,
    validateFontSizeJolConfig,
    type FontSizeJolSettings
} from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { TimedRatingScale, type RatingInputMode } from "./TimedRatingScale"
import type { PhaseSpec } from "./trialPhases"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useStageFit } from "./useStageFit"
import { useStageGuard } from "./useStageGuard"
import { useTrialPhases } from "./useTrialPhases"
import { ltrNumber, percentSuffix } from "../locale"
import { MaterialLanguageNotice } from "@/components/tasks/MaterialLanguageNotice"

// --- shared pieces -----------------------------------------------------------------

type StudyStep = "word" | "jol"

// the word for 1.5 s, then the judgement page until an answer or the limit
const STUDY_PHASES: readonly PhaseSpec<StudyStep>[] = [
    { id: "word", durationMs: FSJ_TIMING.WORD_MS },
    { id: "jol", durationMs: null }
]

// one font, weight and colour for every word; only the size differs, in
// fixed CSS pixels that never follow the window
const WORD_TEXT_CLASS = "whitespace-nowrap font-sans font-normal leading-none"
// the stimulus box: dark text on a light ground, the same place for every word
const STIMULUS_BOX_WIDTH = "w-full max-w-[560px]"
const STIMULUS_BOX_CLASS = `${STIMULUS_BOX_WIDTH} flex h-[200px] items-center justify-center overflow-hidden rounded-3xl border border-slate-300 bg-white px-2 text-slate-900 [@media(max-height:480px)]:h-[180px]`
// the box's padding and border on each side (px-2 and the 1 px border)
const BOX_INSET_PX = 9
// the words of the run's pool the fit check measures, and its practice items
const fitTextsOf = (material: FsjMaterial) => [...material.words, ...material.practice.map((item) => item.word)]
const FIT_SIZES = [FSJ_SIZES.SMALL_PX, FSJ_SIZES.LARGE_PX]
const MIN_STAGE = { width: FSJ_STAGE.MIN_WIDTH_PX, height: FSJ_STAGE.MIN_HEIGHT_PX }
const practiceItemsOf = (material: FsjMaterial): FsjItem[] => material.practice.map((item, index) => ({ position: index + 1, targetId: 0, word: item.word, size: item.size }))
// the limits of one recall, one object for the whole life of the module
// (useFreeRecall keeps its callbacks stable with it)
const FSJ_RECALL_LIMITS = { maxEntryChars: FSJ_STRUCTURE.MAX_ENTRY_CHARS, maxEntries: FSJ_STRUCTURE.MAX_ENTRIES } as const
// a Chinese or Japanese pool: 、 ， and ・ part two words like a space
const FSJ_RECALL_LIMITS_CJK = { ...FSJ_RECALL_LIMITS, separators: CJK_WORD_SEPARATORS } as const
// a right-to-left pool: so does the Arabic comma
const FSJ_RECALL_LIMITS_RTL = { ...FSJ_RECALL_LIMITS, separators: ARABIC_WORD_SEPARATORS } as const

// the values as the page's language writes a percentage ("40 %" / "40%")
const ValueLabel = ({ value, locale }: { value: number; locale: string }) => (
    <span className="whitespace-nowrap">{value}{percentSuffix(locale, { space: " " })}</span>
)

const InstructionsComp = ({ config }: { config: FontSizeJolSettings }) => {
    const locale = useLocale()
    const short = validateFontSizeJolConfig(config).recallSeconds === 45
    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Learning and rating words</h3>
            <p>
                <span>You will see 24 words one at a time. Try to remember as many as you can. After each word, estimate the chance that you will recall it at the end, from 0% to 100%.</span>{" "}
                <span>{short ? "You will then have 45 seconds to type the words you remember in any order." : "You will then have one minute to type the words you remember in any order."}</span>{" "}
                <span>Please do not take notes.</span>
            </p>
            <p>First you practise with two words and 10 seconds of typing. In a classroom session, the explanation and results appear after the instructor releases them.</p>
            {/* the pool of the page's language; German (font-de-own-v1) where it has none, with the notice */}
            <MaterialLanguageNotice task="font_size_jol" />
            <p className="mt-4 text-sm italic text-muted-foreground">2 practice words, then 24 words and one recall</p>
        </div>
    )
}

// a word outside the pool and the practice, then the judgement page in
// miniature; one example size only, so the preview says nothing about sizes
const PreviewComp = () => {
    const locale = useLocale()
    const variant = fsjVariantFor(useMaterialLocale("font_size_jol"))
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3" aria-hidden="true">
            <div className="flex h-20 w-full items-center justify-center rounded-2xl border border-slate-300 bg-white text-slate-900">
                <span lang={materialLangTag(variant.language)} className="text-4xl font-normal">{variant.material.previewWord}</span>
            </div>
            <div className="text-center text-sm font-semibold">How likely are you to remember this word at the end?</div>
            <div className="grid w-full grid-cols-6 gap-1">
                {FSJ_JOL_VALUES.slice(0, 6).map((value) => (
                    <span key={value} className="flex h-8 items-center justify-center rounded-lg border border-border bg-card text-xs font-semibold tabular-nums"><ValueLabel value={value} locale={locale} /></span>
                ))}
            </div>
        </div>
    )
}

// --- runner ---------------------------------------------------------------------------

type Phase = "START" | "STUDY" | "FIXATION" | "RECALL" | "RECALL_END" | "PRACTICE_DONE" | "INTERRUPTED" | "COMPLETE"
type Stage = "practice" | "test"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_DONE", "INTERRUPTED"])

const RunnerComp = ({ config, assignment, runContext, onComplete }: {
    config: FontSizeJolSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: FsjRecord[]) => void
}) => {
    const locale = useLocale()
    // the pool of the session's material language, else of the page's
    // language (German where it has none; v0.25), frozen for the run
    const materialLocale = useMaterialLocale("font_size_jol")
    const [variant] = useState(() => fsjVariantFor(materialLocale))
    const material = variant.material
    const practiceItems = useMemo(() => practiceItemsOf(material), [material])
    const fitTexts = useMemo(() => fitTextsOf(material), [material])
    const settings = useMemo(() => validateFontSizeJolConfig(config), [config])
    // the form the server assigned (size sequence and shift), or a draw; kept for the run
    const [form] = useState(() => formForAssignment(assignment, Math.random, material))
    // a test of this task already began on this device in this session run
    const markerKey = repeatMarkerKey("font_size_jol", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const { phase: step, start: startSteps, stop: stopSteps, onsets: stepOnsets } = useTrialPhases(STUDY_PHASES)
    const keyGuard = useKeyPressGuard()

    const [phase, setPhase] = useState<Phase>("START")
    const [stage, setStage] = useState<Stage>("practice")
    const [index, setIndex] = useState(0)
    const [blank, setBlank] = useState(false)
    // one number per presentation: the judgement page of each word is new
    const [presentation, setPresentation] = useState(0)

    const recordsRef = useRef<FsjRecord[]>([])
    // the state as the event handlers and timers must see it, at once
    const phaseRef = useRef<Phase>("START")
    const stageRef = useRef<Stage>("practice")
    const indexRef = useRef(0)
    const blankRef = useRef(false)
    const stepRef = useRef<StudyStep | null>(null)
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    const armedAtRef = useRef(0)
    // the view when the test began
    const startViewRef = useRef<{ dpr: number; zoom: number; viewport: string } | null>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    // the button of the screen on show (start, main task, continue)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: FsjInterruptReason) => void>(() => undefined)
    // the screen wake lock of the test, and whether it is still wanted (the
    // request resolves later; a lock that arrives after the end goes at once)
    const wakeLockRef = useRef<WakeLockSentinel | null>(null)
    const wakeLockWantedRef = useRef(false)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    useLayoutEffect(() => {
        stepRef.current = step
    }, [step])

    const stageGuard = useStageGuard(useCallback((reason: FsjInterruptReason) => interruptRef.current(reason), []))
    const fit = useStageFit(probeRef, {
        enabled: phase === "START" || phase === "PRACTICE_DONE",
        texts: fitTexts,
        sizesPx: FIT_SIZES,
        minStage: MIN_STAGE,
        paddingPx: BOX_INSET_PX,
        textClassName: WORD_TEXT_CLASS
    })

    // the screen stays on during the test where the browser allows it
    const requestWakeLock = useCallback(() => {
        wakeLockWantedRef.current = true
        try {
            const wakeLock = typeof navigator !== "undefined" && "wakeLock" in navigator ? navigator.wakeLock : null
            if (!wakeLock) return
            wakeLock.request("screen").then((lock) => {
                if (wakeLockWantedRef.current) wakeLockRef.current = lock
                else lock.release().catch(() => undefined)
            }).catch(() => undefined)
        } catch {
            // not allowed here (a frame, a policy): the run goes on without it
        }
    }, [])
    const releaseWakeLock = useCallback(() => {
        wakeLockWantedRef.current = false
        const lock = wakeLockRef.current
        wakeLockRef.current = null
        if (lock) lock.release().catch(() => undefined)
    }, [])
    // a runner that goes (the student leaves the page) lets the screen sleep
    useEffect(() => releaseWakeLock, [releaseWakeLock])

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + FSJ_TIMING.ARM_MS
        setPhase(next)
    }, [])
    // the first screen arms like the later ones
    useEffect(() => {
        armedAtRef.current = performance.now() + FSJ_TIMING.ARM_MS
    }, [])
    // the screen's button takes the focus once it can be used (the start
    // buttons wait for the fit check), so keyboard users press Enter
    const screenButtonReady = phase === "INTERRUPTED" || ((phase === "START" || phase === "PRACTICE_DONE") && fit.status === "fits")
    useEffect(() => {
        if (screenButtonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, screenButtonReady])
    const isArmed = () => performance.now() >= armedAtRef.current

    const items = stage === "practice" ? practiceItems : form.items
    const current = items[index]

    const endRecord = useCallback((outcome: Pick<FsjEndRecord, "completed" | "interrupted" | "interruptPhase" | "interruptReason" | "wordsShown">): FsjEndRecord => ({
        kind: "end",
        formId: form.formId,
        sizeSequence: form.sizeSequence,
        shift: form.shift,
        materialVersion: material.version,
        smallPx: FSJ_SIZES.SMALL_PX,
        largePx: FSJ_SIZES.LARGE_PX,
        recallSeconds: settings.recallSeconds,
        uiLanguage: locale,
        dprStart: startViewRef.current?.dpr ?? null,
        zoomStart: startViewRef.current?.zoom ?? null,
        viewportStart: startViewRef.current?.viewport ?? null,
        repeat,
        ...outcome
    }), [form, locale, material.version, repeat, settings.recallSeconds])

    const startTrial = useCallback((at: number) => {
        presentationRef.current += 1
        indexRef.current = at
        blankRef.current = false
        setIndex(at)
        setBlank(false)
        setPresentation(presentationRef.current)
        go("STUDY")
        startSteps()
    }, [go, startSteps])

    // the time of the recall runs out (the field's last word taken over)
    const finishRecall = useCallback(({ entries, invalidRemainder }: FreeRecallOutcome) => {
        if (phaseRef.current !== "RECALL") return
        if (stageRef.current === "practice") {
            const practice: FsjRecallRecord = {
                kind: "recall",
                isPractice: true,
                recallMs: FSJ_TIMING.PRACTICE_RECALL_MS,
                entries: [],
                entryCount: entries.length,
                hits: [],
                hitsFuzzy: [],
                intrusions: 0,
                unknown: 0,
                invalidRemainder,
                timestampIso: new Date().toISOString()
            }
            recordsRef.current = [...recordsRef.current, practice]
        } else {
            // the test is complete: nothing is guarded any more, the screen may sleep
            stageGuard.disarm()
            releaseWakeLock()
            recordsRef.current = [
                ...recordsRef.current,
                buildRecallRecord(entries, settings.recallSeconds * 1000, invalidRemainder, material),
                endRecord({ completed: true, interrupted: false, interruptPhase: null, interruptReason: null, wordsShown: FSJ_STRUCTURE.WORDS })
            ]
        }
        go("RECALL_END")
    }, [endRecord, go, material, releaseWakeLock, settings.recallSeconds, stageGuard])
    const inputMethod = usesInputMethod(material.language)
    const rightToLeft = isRightToLeftPool(material.language)
    const recall = useFreeRecall({
        limits: inputMethod ? FSJ_RECALL_LIMITS_CJK : rightToLeft ? FSJ_RECALL_LIMITS_RTL : FSJ_RECALL_LIMITS,
        // direction marks, the half-space and the tatweel are no part of a word
        clean: rightToLeft ? withoutMarks : undefined,
        // Japanese typed but not yet converted is a word in kana; Chinese is still pinyin
        inputMethod: !inputMethod ? undefined : material.language === "zh" ? "spelling" : "words",
        onTimeUp: finishRecall
    })
    const resetRecall = recall.reset
    const beginRecall = recall.begin

    // one judgement page ends: a value, or none within the limit
    const finishJol = useCallback((value: number | null, mode: RatingInputMode | null) => {
        if (phaseRef.current !== "STUDY" || blankRef.current || answeredRef.current === presentationRef.current) return
        answeredRef.current = presentationRef.current
        const onsets = stepOnsets()
        stopSteps()
        const now = performance.now()
        let jol = value
        let rt = value !== null && typeof onsets.jol === "number" ? Math.round(now - onsets.jol) : null
        let inputMode = mode
        // an answer after the limit (a late timer) is no answer
        if (rt !== null && rt > FSJ_TIMING.JOL_LIMIT_MS) {
            jol = null
            rt = null
            inputMode = null
        }
        const trialStage = stageRef.current
        const item = (trialStage === "practice" ? practiceItems : form.items)[indexRef.current]
        if (item) {
            recordsRef.current = [...recordsRef.current, {
                kind: "study",
                isPractice: trialStage === "practice",
                position: item.position,
                targetId: trialStage === "practice" ? null : item.targetId,
                size: item.size,
                jol,
                jolRtMs: rt,
                jolMode: inputMode,
                wordMs: typeof onsets.word === "number" && typeof onsets.jol === "number" ? Math.round(onsets.jol - onsets.word) : null,
                timestampIso: new Date().toISOString()
            }]
        }
        if (trialStage === "test") reportTaskProgress(indexRef.current + 1, FSJ_STRUCTURE.WORDS)
        blankRef.current = true
        setBlank(true)
    }, [form.items, practiceItems, stepOnsets, stopSteps])

    // the test ends early: a hidden page or a changed view (useStageGuard)
    const interrupt = useCallback((reason: FsjInterruptReason) => {
        const now = phaseRef.current
        if (stageRef.current !== "test" || (now !== "FIXATION" && now !== "STUDY" && now !== "RECALL")) return
        const where: FsjPhaseName = now === "FIXATION"
            ? "fixation"
            : now === "RECALL"
                ? "recall"
                : blankRef.current ? "blank" : stepRef.current === "jol" ? "jol" : "word"
        stageGuard.disarm()
        releaseWakeLock()
        stopSteps()
        // the trial on screen is void (no study record), but its word was
        // shown: on the word or its judgement page it counts as presented
        answeredRef.current = presentationRef.current
        const wordsShown = now === "FIXATION" ? 0 : now === "RECALL" ? FSJ_STRUCTURE.WORDS : indexRef.current + 1
        resetRecall()
        recordsRef.current = [...recordsRef.current, endRecord({ completed: false, interrupted: true, interruptPhase: where, interruptReason: reason, wordsShown })]
        go("INTERRUPTED")
    }, [endRecord, go, releaseWakeLock, resetRecall, stageGuard, stopSteps])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    // the judgement page's time limit, from its measured onset
    useEffect(() => {
        if (phase !== "STUDY" || step !== "jol" || blank) return
        let timer = 0
        const arm = () => {
            const onset = stepOnsets().jol
            const elapsed = typeof onset === "number" ? performance.now() - onset : 0
            if (elapsed >= FSJ_TIMING.JOL_LIMIT_MS) {
                finishJol(null, null)
                return
            }
            timer = window.setTimeout(arm, FSJ_TIMING.JOL_LIMIT_MS - elapsed)
        }
        arm()
        return () => window.clearTimeout(timer)
    }, [blank, finishJol, phase, step, stepOnsets])

    // the fixed timers: the fixation, the blank after a judgement, "Time is up"
    useEffect(() => {
        if (phase === "FIXATION") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "FIXATION") startTrial(0)
            }, FSJ_TIMING.FIXATION_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "STUDY" && blank) {
            const timer = window.setTimeout(() => {
                if (phaseRef.current !== "STUDY") return
                const list = stageRef.current === "practice" ? practiceItems : form.items
                const next = indexRef.current + 1
                if (next < list.length) {
                    startTrial(next)
                    return
                }
                blankRef.current = false
                setBlank(false)
                resetRecall()
                beginRecall(stageRef.current === "practice" ? FSJ_TIMING.PRACTICE_RECALL_MS : settings.recallSeconds * 1000)
                go("RECALL")
            }, FSJ_TIMING.BLANK_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "RECALL_END") {
            const timer = window.setTimeout(() => {
                if (stageRef.current === "practice") {
                    // the frame's practice label goes off now
                    reportPracticeEnded()
                    go("PRACTICE_DONE")
                    return
                }
                go("COMPLETE")
                onCompleteRef.current(recordsRef.current)
            }, FSJ_TIMING.RECALL_END_MS)
            return () => window.clearTimeout(timer)
        }
    }, [beginRecall, blank, form.items, go, phase, practiceItems, resetRecall, settings.recallSeconds, startTrial])

    // the buttons of the screens
    const onStartPractice = () => {
        if (!isArmed() || fit.status !== "fits") return
        stageRef.current = "practice"
        setStage("practice")
        startTrial(0)
    }
    const onStartTest = () => {
        if (!isArmed() || fit.status !== "fits") return
        stageRef.current = "test"
        setStage("test")
        // from here on the run counts as started on this device
        setRepeatMarker(repeatMarkerKey("font_size_jol", runContext))
        const view = stageGuard.arm()
        startViewRef.current = { dpr: view.devicePixelRatio, zoom: view.scale, viewport: describeViewport(view) }
        requestWakeLock()
        reportTaskProgress(0, FSJ_STRUCTURE.WORDS)
        go("FIXATION")
        if (document.hidden) interrupt("hidden")
    }
    const onFinishInterrupted = () => {
        if (!isArmed()) return
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }
    // a key held from the typing before never starts the test
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const practice = stage === "practice"
    const studying = phase === "STUDY" || phase === "FIXATION"
    const onJolPage = phase === "STUDY" && step === "jol" && !blank
    const remainingSeconds = Math.max(0, Math.ceil(recall.remainingMs / 1000))

    return (
        // below 640 px the runner takes the padding of the stage and of the
        // task page (12 + 16 px each side), so a 320 px phone still offers a
        // stimulus box of 288 px (taskRoom.ts STAGE_CHROME)
        <div
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-2xl flex-col items-center gap-4 sm:mx-0 sm:w-full [@media(max-height:480px)]:gap-2"
            data-fsj-phase={phase}
            data-fsj-stage={stage}
            data-fsj-step={phase === "STUDY" ? (blank ? "blank" : step ?? undefined) : undefined}
            data-fsj-index={studying ? index + 1 : undefined}
            data-fsj-form={form.formId}
            data-fsj-fit={fit.status}
            data-fsj-repeat={repeat ? "true" : undefined}
        >
            {practice && (studying || phase === "RECALL" || phase === "RECALL_END") && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center [@media(max-height:480px)]:gap-2">
                    {/* the notice decides itself: a page without a pool of its own, or a
                        session whose material language is not the page's (v0.25) */}
                    <MaterialLanguageNotice task="font_size_jol" className="text-sm text-muted-foreground" />
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">First a short practice: two words, each followed by your estimate, then 10 seconds to type them.</p>
                    {fit.status === "tooSmall"
                        ? <StageFitNotice />
                        : <Button ref={screenButtonRef} size="lg" disabled={fit.status !== "fits"} onKeyDown={ignoreRepeat} onClick={onStartPractice}>Start practice</Button>}
                </div>
            )}

            {studying && (
                <div role="status" className="text-sm font-medium text-muted-foreground" data-fsj-progress="">
                    {practice
                        ? <><span>Practice word </span>{index + 1}<span> of 2</span></>
                        : <><span>Word </span>{phase === "FIXATION" ? 1 : index + 1}<span> of 24</span></>}
                </div>
            )}

            {studying && !onJolPage && (
                <div className={STIMULUS_BOX_CLASS} data-fsj-box="">
                    {phase === "FIXATION" && <span aria-hidden="true" className="text-[40px] font-black leading-none">+</span>}
                    {phase === "STUDY" && step === "word" && !blank && current && (
                        <span lang={materialLangTag(variant.language)} className={WORD_TEXT_CLASS} style={{ fontSize: `${sizePx(current.size)}px` }} data-fsj-word={current.word} data-fsj-size={current.size}>{current.word}</span>
                    )}
                </div>
            )}

            {onJolPage && (
                <div className={cn(STIMULUS_BOX_WIDTH, "flex min-h-[200px] items-center [@media(max-height:480px)]:min-h-[180px]")} data-fsj-jol="">
                    <TimedRatingScale
                        key={presentation}
                        values={FSJ_JOL_VALUES}
                        renderValue={(value) => <ValueLabel value={value} locale={locale} />}
                        question={<span>How likely are you to remember this word at the end?</span>}
                        lowLabel={<span>0% – certainly not</span>}
                        highLabel={<span>100% – certainly</span>}
                        // a decision ends the page at once: the word page before
                        // has no buttons, so there is nothing to guard against
                        // (the next judgement page comes 2 s later)
                        armMs={0}
                        limitMs={FSJ_TIMING.JOL_LIMIT_MS}
                        keyGuard={keyGuard}
                        hint={practice ? <p className="text-center text-sm text-muted-foreground">Choose a value within 5 seconds. The bar shows the time left.</p> : undefined}
                        onAnswer={(value, mode) => finishJol(value, mode)}
                    />
                </div>
            )}

            {(phase === "RECALL" || phase === "RECALL_END") && (
                <FreeRecallPanel
                    recall={recall}
                    wordLang={inputMethod || rightToLeft ? materialLangTag(material.language) : undefined}
                    className="max-w-xl"
                    // the time left on its own line, then the instruction: on a phone with
                    // its keyboard open the field stays close to the top
                    heading={<div role="timer" aria-live="off" className="whitespace-nowrap text-base font-semibold tabular-nums text-foreground" data-fsj-remaining={remainingSeconds}><span>Remaining: </span>{remainingSeconds}<span> s</span></div>}
                    timer={null}
                    description={<p className="text-sm leading-relaxed text-foreground/85 sm:text-base">Type all the words you remember – in any order. Press Enter or choose Add after each word. Your entries so far stay visible.</p>}
                    inputLabel="Remembered word"
                    showInputLabel
                    addLabel="Add"
                    removeLabel="Remove"
                    listLabel="Your entries"
                    endText="Time is up. Your entries have been recorded."
                    addedText="Added: "
                    severalWordsText="Please enter one word per entry."
                    tooLongText="At most 40 characters per entry."
                    duplicateText="This word is already in your list."
                    limitText="Input limit reached: 40 entries."
                />
            )}

            {phase === "PRACTICE_DONE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">The practice is over. Next come the 24 words, then the recall.</p>
                    {fit.status === "tooSmall"
                        ? <StageFitNotice />
                        : <Button ref={screenButtonRef} size="lg" disabled={fit.status !== "fits"} onKeyDown={ignoreRepeat} onClick={onStartTest}>Start main task</Button>}
                </div>
            )}

            {phase === "INTERRUPTED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-fsj-interrupted="">
                    <p role="alert" className="text-lg font-semibold">Run interrupted</p>
                    <p className="text-sm leading-relaxed text-foreground/80">The page was hidden, or the window size or the zoom changed during the task. This run is saved as interrupted and is not part of the class results.</p>
                    <Button ref={screenButtonRef} size="lg" onKeyDown={ignoreRepeat} onClick={onFinishInterrupted}>Continue</Button>
                </div>
            )}

            {/* the fit check measures this box: the stimulus box's width, no height */}
            {(phase === "START" || phase === "PRACTICE_DONE") && (
                <div ref={probeRef} aria-hidden="true" className={cn(STIMULUS_BOX_WIDTH, "invisible relative h-0 overflow-hidden")} data-fsj-probe="" />
            )}
        </div>
    )
}

// --- summary ------------------------------------------------------------------------------

function signedPoints(value: number | null): string {
    return value === null ? NO_VALUE : formatMetric(Number(value.toFixed(1)), "", { signed: true })
}

function plainValue(value: number | null): string {
    return value === null ? NO_VALUE : formatMetric(Number(value.toFixed(1)))
}

const SummaryComp = ({ summary }: { summary: FsjSummary }) => {
    const locale = useLocale()
    const items = parseItems(summary.items)
    // the pool the run used (its material version), German for older runs
    const material = fsjMaterialOfVersion(summary.poolVersion)
    const wordOf = (targetId: number) => material.words[targetId - 1] ?? ""
    const emptyRecall = summary.complete && summary.entries === 0

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Metamemory: font size and judgments of learning</p>
            {summary.interrupted && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-fsj-personal="interrupted">Run interrupted: this run is not evaluated and is not part of the class results.</p>
            )}
            {!summary.interrupted && summary.repeat && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-fsj-personal="repeat">This run repeats an earlier start on this device. It is counted separately and is not part of the class results.</p>
            )}
            {summary.complete && !summary.jolQualifies && (
                <p className="text-sm leading-relaxed text-foreground/85" data-fsj-personal="fewJols">There are too few ratings in one or both font sizes to compare expectations.</p>
            )}
            {emptyRecall && (
                <p className="text-sm leading-relaxed text-foreground/85" data-fsj-personal="emptyRecall">You did not enter any words. The recall rate is 0 %.</p>
            )}
            <SummaryGrid>
                <SummaryTile label="Expectation: large − small" value={signedPoints(summary.jolDiff)} unit="pts" emphasis sub="mean rating, large minus small print" />
                <SummaryTile label="Recall: large − small" value={signedPoints(summary.recallDiff)} unit="pts" emphasis sub="recalled share, large minus small print" />
                {/* the mean ratings per size need at least 10 valid ratings in each
                    size (the rule of the expectation measures); the summary keeps
                    the raw means for the CSV */}
                <SummaryTile label="Small print" value={summary.jolQualifies ? plainValue(summary.jolSmall) : NO_VALUE} unit="%" sub={<><span>mean rating; recalled</span> {summary.hitsSmall ?? NO_VALUE} <span>of 12</span></>} />
                <SummaryTile label="Large print" value={summary.jolQualifies ? plainValue(summary.jolLarge) : NO_VALUE} unit="%" sub={<><span>mean rating; recalled</span> {summary.hitsLarge ?? NO_VALUE} <span>of 12</span></>} />
            </SummaryGrid>
            {summary.jolQualifies && (
                <p className="text-sm leading-relaxed text-foreground/85" data-fsj-calibration="">
                    <span>Rating minus recall on the words you rated (over- or underestimation): small print</span> {ltrNumber(signedPoints(summary.calibSmall), locale)} <span>pts</span><span>, large print</span> {ltrNumber(signedPoints(summary.calibLarge), locale)} <span>pts</span>
                </p>
            )}
            {summary.complete && <p className="text-sm leading-relaxed text-foreground/85">This describes your run. A short run of 24 words varies a lot; the class comparison says more.</p>}
            {/* the word key of a complete run (an interrupted one had no recall) */}
            {summary.complete && items.length > 0 && (
                <details className="rounded-xl border border-border/80 bg-muted/30 px-4 py-3">
                    <summary className="cursor-pointer text-sm font-medium">Show the words</summary>
                    <div className="mt-3 overflow-x-auto">
                        <table className="w-full border-collapse text-sm" data-fsj-words="">
                            <thead>
                                <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                    <th scope="col" className="py-1 pr-3 font-medium">#</th>
                                    <th scope="col" className="py-1 pr-3 font-medium">Word</th>
                                    <th scope="col" className="py-1 pr-3 font-medium">Print</th>
                                    <th scope="col" className="py-1 pr-3 font-medium">Your rating</th>
                                    <th scope="col" className="py-1 font-medium">Recalled</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item, position) => (
                                    <tr key={`${position}-${item.targetId}`} className="border-b border-border/50">
                                        <td className="py-1 pr-3 font-mono text-xs text-muted-foreground">{position + 1}</td>
                                        <td className="py-1 pr-3 font-medium" lang={materialLangTag(material.language)}>{wordOf(item.targetId)}</td>
                                        <td className="py-1 pr-3">{item.size === "large" ? <span>large</span> : <span>small</span>}</td>
                                        <td className="py-1 pr-3 tabular-nums">{item.jol === null ? <span>none</span> : <ValueLabel value={item.jol} locale={locale} />}</td>
                                        <td className="py-1">{item.hit === "exact" ? <span>yes</span> : item.hit === "fuzzy" ? <span>with a typo</span> : <span>no</span>}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">Other entries are counted but not kept.</p>
                </details>
            )}
        </div>
    )
}

export const fontSizeJolTask: TaskNode<FontSizeJolSettings, FsjRecord, FsjSummary> = {
    taskName: "font_size_jol",
    taskVersion: FONT_SIZE_JOL_TASK_VERSION,
    displayName: "Learning and rating words",
    defaultConfig: { recallSeconds: 60 },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records) => computeFontSizeJolSummary(records),
    validateConfig: validateFontSizeJolConfig
}
