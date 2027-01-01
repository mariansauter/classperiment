"use client"
// Serial position, free recall, shown to students as "Remembering Words":
// two lists of 15 words, one word at a time, each followed by 60 seconds of
// free recall typed one word at a time (chips). A practice list of three
// words comes first. Pools, forms and scoring: serialPositionLogic.ts;
// timings and limits: taskMetadata.ts (SP_TIMING, SP_STRUCTURE).
//
// A list counts only if the page was visible from its fixation to its last
// word: a list that begins hidden, a word onset while hidden and any change
// of visibility during the presentation mark it as interrupted. The typed
// words stay in memory during the recall only; what is kept is the order,
// time and kind of every entry.
//
// v0.20.9 (a lecturer's wish): with the filler task (every student, or the half of the
// class the server assigned) the last word of each list is followed by 30 s
// of counting backwards in threes from a new three-digit number, one number
// per entry (Enter or Add), without feedback; the recall follows at once.
// The practice list has a 10-s filler, so the input is known beforehand.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { cleanedFieldHandlers } from "@/lib/composition"
import { typedDigits } from "@/lib/locale/halfWidth"
import { cn } from "@/lib/utils"
import {
    computeSerialPositionSummary,
    drawForm,
    fillerApplies,
    fillerGroupOf,
    fillerStarts,
    getForm,
    getListWords,
    getWordPool,
    parseFillerEntry,
    parseHits,
    scoreFiller,
    scoreList,
    SP_FILLER_MAX_DIGITS,
    SP_FILLER_MAX_ENTRIES,
    type SpFillerResult,
    type SpListId,
    type SpListResult,
    type SpRecord,
    type SpSummary
} from "./serialPositionLogic"
import { FreeRecallPanel, useFreeRecall, type FreeRecallOutcome } from "./FreeRecallPanel"
import { PracticeBadge } from "./practice"
import { reportPracticeEnded } from "./taskPractice"
import { materialLangTagFor } from "./material/resolve"
import { TaskNode } from "./registry"
import { NO_VALUE } from "./summaryFormat"
import { SERIAL_POSITION_TASK_VERSION, SP_FILLER, SP_STRUCTURE, SP_TIMING, validateSerialPositionConfig, type SerialPositionSettings } from "./taskMetadata"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"

const InstructionsComp = ({ config }: { config: SerialPositionSettings }) => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Remembering Words</h3>
        <p>You will see words one at a time. Remember as many as you can. You then have {config.recallSeconds} seconds to enter the words you remember, in any order. Type one word and press Enter or tap Add. Your entries remain visible and can be removed and entered again until time runs out. Recall only words from the most recent list. Please do not take notes. First, practise the input with three words.</p>
        {/* v0.20.9: said before the start only when everyone has the filler
            (for half of the class the runner tells the students who have it) */}
        {validateSerialPositionConfig(config).fillerTask === SP_FILLER.ALL && (
            <p>After the last word of each list, you first count backwards in threes for 30 seconds. Then you enter the words.</p>
        )}
        <p className="mt-4 text-sm italic text-muted-foreground">{config.lists === 1 ? "One list of 15 words" : "Two lists of 15 words"}</p>
    </div>
)

const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
        {/* a word outside both pools and the practice list */}
        <div className="flex h-20 w-full items-center justify-center rounded-2xl border border-border bg-background text-4xl font-bold">Violin</div>
        <div className="flex w-full items-center gap-2">
            <div className="flex-1 rounded-md border border-input bg-background px-3 py-1.5 text-sm text-muted-foreground">Enter one word</div>
            <span className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground">Add</span>
        </div>
    </div>
)

type Phase =
    | "START"
    | "FIXATION"
    | "PRESENT"
    | "FILLER"
    | "RECALL"
    | "RECALL_END"
    | "PRACTICE_DONE"
    | "SWITCH"
    | "COMPLETE"

// the limits of one recall, one object for the whole life of the module
// (useFreeRecall keeps its callbacks stable with it)
const SP_RECALL_LIMITS = { maxEntryChars: SP_STRUCTURE.MAX_ENTRY_CHARS, maxEntries: SP_STRUCTURE.MAX_ENTRIES } as const

function formatClock(ms: number): string {
    const seconds = Math.max(0, Math.ceil(ms / 1000))
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}

const RunnerComp = ({ config, assignment, onComplete }: { config: SerialPositionSettings; assignment?: Record<string, string>; onComplete: (records: SpRecord[]) => void }) => {
    // v0.25: the words of the session's material language, else of the page's
    const locale = useMaterialLocale("serial_position")
    const pool = useMemo(() => getWordPool(locale), [locale])
    // LANG-8: the words' language (English on a French page)
    const lang = materialLangTagFor("serial_position", locale)
    // the form the server assigned (list order and shift, balanced across
    // the class), or a draw
    const assignedOrder = assignment?.listOrder
    const assignedShift = assignment?.shift
    const form = useMemo(() => {
        const shift = Number(assignedShift)
        if ((assignedOrder === "AB" || assignedOrder === "BA") && Number.isInteger(shift) && shift >= 0 && shift < SP_STRUCTURE.LIST_LENGTH) {
            return getForm(shift + (assignedOrder === "BA" ? SP_STRUCTURE.LIST_LENGTH : 0))
        }
        return drawForm()
    }, [assignedOrder, assignedShift])
    const listIds = useMemo<SpListId[]>(() => form.order.slice(0, config.lists), [config.lists, form])
    // v0.20.9: the filler task of this student, its group in the "half of
    // the class" setting and the start numbers (practice, list 1, list 2)
    const fillerTask = validateSerialPositionConfig(config).fillerTask
    const withFiller = fillerApplies(fillerTask, assignment)
    const fillerGroup = fillerGroupOf(fillerTask, assignment)
    const [fillerSeed] = useState(drawSeed)
    const starts = useMemo(() => fillerStarts(fillerSeed), [fillerSeed])

    const [phase, setPhase] = useState<Phase>("START")
    // -1 = practice, 0.. = the test lists
    const [listNumber, setListNumber] = useState(-1)
    const [wordIndex, setWordIndex] = useState(0)
    const [wordVisible, setWordVisible] = useState(false)

    const recordsRef = useRef<SpRecord[]>([])
    // the presentation schedule: word i comes at presentStart + i * (word + blank)
    const presentStartRef = useRef(0)
    const interruptedRef = useRef(false)
    // the filler: when it began, the numbers typed so far, and its result for the list's record
    const fillerStartRef = useRef(0)
    const fillerEntriesRef = useRef<number[]>([])
    const fillerResultRef = useRef<SpFillerResult | null>(null)
    // the page was hidden during the filler of a test list: rehearsing the
    // words then is possible, so the list counts as interrupted
    const fillerHiddenRef = useRef(false)
    const fillerInputRef = useRef<HTMLInputElement>(null)
    const [fillerText, setFillerText] = useState("")
    const [fillerCount, setFillerCount] = useState(0)
    const [fillerRemainingMs, setFillerRemainingMs] = useState(0)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const isPractice = listNumber < 0
    const words = useMemo(() => (isPractice ? [...pool.practice] : getListWords(pool, listIds[listNumber], form)), [form, isPractice, listIds, listNumber, pool])
    const recallMs = isPractice ? SP_TIMING.PRACTICE_RECALL_MS : config.recallSeconds * 1000
    const fillerMs = isPractice ? SP_TIMING.PRACTICE_FILLER_MS : SP_TIMING.FILLER_MS
    const fillerStart = starts[Math.min(starts.length - 1, listNumber + 1)]
    const totalWords = SP_STRUCTURE.PRACTICE_WORDS + listIds.length * SP_STRUCTURE.LIST_LENGTH

    // the time runs out (FreeRecallPanel): the field's text has become the
    // last entry when it was one valid new word; a remainder of several
    // words is only counted
    const finishRecall = useCallback(({ entries: typed, invalidRemainder }: FreeRecallOutcome) => {
        if (isPractice) {
            recordsRef.current = [...recordsRef.current, { kind: "practice", isPractice: true, entries: typed.length, filler: fillerResultRef.current, timestampIso: new Date().toISOString() }]
        } else {
            const listId = listIds[listNumber]
            const otherWords = listId === "A" ? pool.B : pool.A
            const { kinds, ...scores } = scoreList(typed.map((entry) => entry.normalized), words, otherWords)
            const result: SpListResult = {
                kind: "list",
                listIndex: listNumber + 1,
                listId,
                form: form.form,
                words,
                // order, time and kind of every entry; the typed text is not kept
                entries: typed.map((entry, index) => ({ atMs: entry.atMs, kind: kinds[index].kind, position: kinds[index].position })),
                ...scores,
                invalidRemainder,
                interrupted: interruptedRef.current,
                filler: fillerResultRef.current,
                fillerGroup,
                timestampIso: new Date().toISOString()
            }
            recordsRef.current = [...recordsRef.current, result]
        }
        setPhase("RECALL_END")
    }, [fillerGroup, form.form, isPractice, listIds, listNumber, pool, words])
    const recall = useFreeRecall({ limits: SP_RECALL_LIMITS, onTimeUp: finishRecall })
    const resetRecall = recall.reset
    const beginRecall = recall.begin

    const startList = useCallback((number: number) => {
        setListNumber(number)
        setWordIndex(0)
        resetRecall()
        fillerResultRef.current = null
        fillerEntriesRef.current = []
        fillerHiddenRef.current = false
        // a test list that begins while the page is hidden is not seen from its start
        interruptedRef.current = number >= 0 && document.hidden
        if (number < 0) {
            // the practice has no fixation cross: its first word comes at once
            presentStartRef.current = performance.now()
            setWordVisible(true)
            setPhase("PRESENT")
        } else {
            setWordVisible(false)
            setPhase("FIXATION")
        }
    }, [resetRecall])

    // any change of visibility while a test list is shown (hidden, or back
    // from hidden): the list leaves the primary curve; v0.20.9 likewise
    // during the filler of a test list (marked in the filler's record)
    useEffect(() => {
        const onVisibility = () => {
            if ((phase === "FIXATION" || phase === "PRESENT") && !isPractice) interruptedRef.current = true
            if (phase === "FILLER" && !isPractice) {
                fillerHiddenRef.current = true
                interruptedRef.current = true
            }
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [isPractice, phase])

    // the presentation: fixation, then every word for WORD_MS with a blank
    // after it. The onsets follow a fixed schedule from the first word, so
    // render delays do not add up over the list.
    useEffect(() => {
        const step = SP_TIMING.WORD_MS + SP_TIMING.BLANK_MS
        if (phase === "FIXATION") {
            const timer = setTimeout(() => {
                if (document.hidden) interruptedRef.current = true
                presentStartRef.current = performance.now()
                setWordVisible(true)
                setPhase("PRESENT")
            }, SP_TIMING.FIXATION_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "PRESENT") {
            const onset = presentStartRef.current + wordIndex * step
            if (wordVisible) {
                const timer = setTimeout(() => setWordVisible(false), Math.max(0, onset + SP_TIMING.WORD_MS - performance.now()))
                return () => clearTimeout(timer)
            }
            // the blank ends at the next word's onset (after the last word: the recall)
            const timer = setTimeout(() => {
                reportTaskProgress(Math.min(totalWords, (isPractice ? 0 : SP_STRUCTURE.PRACTICE_WORDS + listNumber * SP_STRUCTURE.LIST_LENGTH) + wordIndex + 1), totalWords)
                if (wordIndex + 1 < words.length) {
                    // a word that comes to a hidden page is not seen
                    if (!isPractice && document.hidden) interruptedRef.current = true
                    setWordIndex(wordIndex + 1)
                    setWordVisible(true)
                } else if (withFiller) {
                    // v0.20.9: the filler before the recall, from this moment
                    fillerStartRef.current = performance.now()
                    fillerEntriesRef.current = []
                    if (!isPractice && document.hidden) {
                        fillerHiddenRef.current = true
                        interruptedRef.current = true
                    }
                    setFillerText("")
                    setFillerCount(0)
                    setFillerRemainingMs(fillerMs)
                    setPhase("FILLER")
                } else {
                    beginRecall(recallMs)
                    setPhase("RECALL")
                }
            }, Math.max(0, onset + step - performance.now()))
            return () => clearTimeout(timer)
        }
        if (phase === "FILLER") {
            // the remaining seconds, and the recall at once when the time is up
            const tick = () => {
                const left = fillerMs - (performance.now() - fillerStartRef.current)
                if (left <= 0) {
                    if (!isPractice && document.hidden) {
                        fillerHiddenRef.current = true
                        interruptedRef.current = true
                    }
                    fillerResultRef.current = scoreFiller(fillerStart, fillerEntriesRef.current, fillerMs / 1000, fillerHiddenRef.current)
                    beginRecall(recallMs)
                    setPhase("RECALL")
                    return
                }
                setFillerRemainingMs(left)
                timer = setTimeout(tick, Math.min(250, left))
            }
            let timer = setTimeout(tick, 0)
            return () => clearTimeout(timer)
        }
        if (phase === "RECALL_END") {
            const timer = setTimeout(() => {
                if (isPractice) {
                    // the frame's practice label goes off now
                    reportPracticeEnded()
                    setPhase("PRACTICE_DONE")
                } else if (listNumber + 1 < listIds.length) setPhase("SWITCH")
                else {
                    setPhase("COMPLETE")
                    onCompleteRef.current(recordsRef.current)
                }
            }, SP_TIMING.RECALL_END_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "SWITCH") {
            // SWITCH_MS from the end of the recall: "Time is up" took its part
            const timer = setTimeout(() => startList(listNumber + 1), SP_TIMING.SWITCH_MS - SP_TIMING.RECALL_END_MS)
            return () => clearTimeout(timer)
        }
    }, [beginRecall, fillerMs, fillerStart, isPractice, listIds.length, listNumber, phase, recallMs, startList, totalWords, wordIndex, wordVisible, withFiller, words.length])

    // one number per entry (Enter or Add); the field keeps the focus and
    // nothing says whether a number was right
    const addFillerEntry = useCallback(() => {
        const value = parseFillerEntry(fillerText)
        if (value !== null && fillerEntriesRef.current.length < SP_FILLER_MAX_ENTRIES) {
            fillerEntriesRef.current = [...fillerEntriesRef.current, value]
            setFillerCount(fillerEntriesRef.current.length)
        }
        setFillerText("")
        fillerInputRef.current?.focus({ preventScroll: true })
    }, [fillerText])

    if (phase === "COMPLETE") return null

    const listLabel = isPractice ? null : listNumber + 1

    return (
        <div
            className="flex w-full max-w-2xl flex-col items-center gap-4"
            data-sp-phase={phase}
            data-sp-list={isPractice ? "practice" : listLabel ?? undefined}
            data-sp-word={phase === "PRESENT" && wordVisible ? words[wordIndex] : undefined}
            data-sp-remaining={phase === "RECALL" ? Math.ceil(recall.remainingMs / 1000) : phase === "FILLER" ? Math.ceil(fillerRemainingMs / 1000) : undefined}
            data-sp-filler-start={phase === "FILLER" ? fillerStart : undefined}
            data-sp-filler-entries={phase === "FILLER" ? fillerCount : undefined}
        >
            {isPractice && (phase === "PRESENT" || phase === "FILLER" || phase === "RECALL" || phase === "RECALL_END") && <PracticeBadge />}
            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p className="text-lg font-semibold">First, practise the input with three words.</p>
                    {withFiller && <p className="text-base text-foreground/85" data-sp-filler-note="">After the words you count backwards in threes for a moment, one number per entry. Then you enter the words.</p>}
                    <Button autoFocus size="lg" onClick={() => startList(-1)}>Practise input</Button>
                </div>
            )}

            {(phase === "FIXATION" || phase === "PRESENT") && (
                <>
                    <div className="text-sm font-medium text-muted-foreground">
                        {isPractice ? <span>Practice</span> : <><span>List </span>{listLabel}<span> of </span>{listIds.length}</>}
                    </div>
                    <div className="flex min-h-[200px] w-full items-center justify-center rounded-3xl border border-border bg-background [@media(max-height:480px)]:min-h-[140px]">
                        {phase === "FIXATION" && <span aria-hidden="true" className="text-5xl font-black">+</span>}
                        {phase === "PRESENT" && wordVisible && <span lang={lang} className="text-5xl font-bold tracking-wide sm:text-6xl">{words[wordIndex]}</span>}
                    </div>
                </>
            )}

            {phase === "FILLER" && (
                <div className="flex w-full max-w-md flex-col items-center gap-3 text-center" data-sp-filler="">
                    <h2 className="text-lg font-semibold">Count backwards in threes from this number.</h2>
                    <div className="text-5xl font-bold tabular-nums tracking-wide" data-sp-filler-number="">{fillerStart}</div>
                    <p className="text-sm text-muted-foreground">Type one number and press Enter or tap Add.</p>
                    <div role="timer" aria-live="off" className="font-mono text-xl font-bold tabular-nums">{formatClock(fillerRemainingMs)}</div>
                    <form
                        className="flex w-full items-center gap-2"
                        onSubmit={(event) => {
                            event.preventDefault()
                            addFillerEntry()
                        }}
                    >
                        <label className="sr-only" htmlFor="sp-filler-input">Your next number</label>
                        <input
                            id="sp-filler-input"
                            ref={fillerInputRef}
                            autoFocus
                            type="text"
                            inputMode="numeric"
                            enterKeyHint="next"
                            autoComplete="off"
                            autoCorrect="off"
                            spellCheck={false}
                            maxLength={SP_FILLER_MAX_DIGITS}
                            value={fillerText}
                            {...cleanedFieldHandlers((text) => typedDigits(text, SP_FILLER_MAX_DIGITS), setFillerText)}
                            placeholder="Number"
                            className="h-11 min-w-0 flex-[2] rounded-md border border-input bg-background px-3 text-lg tabular-nums"
                            data-sp-filler-input=""
                        />
                        {/* a press on Add keeps the focus in the field */}
                        <Button type="submit" size="lg" className="min-h-[44px]" onMouseDown={(event) => event.preventDefault()}>Add</Button>
                    </form>
                </div>
            )}

            {(phase === "RECALL" || phase === "RECALL_END") && (
                <FreeRecallPanel
                    recall={recall}
                    heading={<h2 className="text-lg font-semibold">{isPractice ? "Which words do you remember?" : "Which words do you remember from this list?"}</h2>}
                    timer={<div role="timer" aria-live="off" className={cn("font-mono text-xl font-bold tabular-nums", recall.remainingMs <= 10000 && "text-destructive")}>{formatClock(recall.remainingMs)}</div>}
                    inputLabel="Enter one word"
                    placeholder="Enter one word"
                    addLabel="Add"
                    removeLabel="Remove entry"
                    listLabel="Your entries"
                    endText="Time is up. Your entries have been recorded."
                    addedText="Added: "
                    severalWordsText="Please enter one word per entry."
                    tooLongText="At most 40 characters per entry."
                    duplicateText="You have already added this entry."
                    limitText="Input limit reached: 40 entries."
                />
            )}

            {phase === "PRACTICE_DONE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p className="text-lg font-semibold">The practice is over. Now the words to remember follow.</p>
                    {withFiller && <p className="text-base text-foreground/85">After each list you count backwards in threes for 30 seconds, then you enter the words.</p>}
                    <Button autoFocus size="lg" onClick={() => startList(0)}>{listIds.length === 1 ? "Start the list" : "Start the two lists"}</Button>
                </div>
            )}

            {phase === "SWITCH" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold">The next list will begin shortly. Remember the new words.</p>
            )}
        </div>
    )
}

// --- summary ---------------------------------------------------------------

function signedPoints(value: number | null): string {
    if (value === null) return NO_VALUE
    const rounded = Math.round(value)
    return rounded > 0 ? `+${rounded}` : String(rounded)
}

const ListResolution = ({ label, words, hits, lang }: { label: string; words: string | null; hits: string | null; lang?: string }) => {
    if (!words) return null
    const items = words.split("|")
    const recalled = parseHits(hits)
    return (
        <div>
            <div className="text-sm font-medium text-muted-foreground">{label}</div>
            <ol className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                {items.map((word, index) => {
                    const hit = recalled[index] === true
                    return (
                        <li key={`${index}-${word}`} className={cn("flex items-center gap-1", hit ? "font-semibold text-foreground" : "text-muted-foreground")}>
                            <span className="font-mono text-xs">{index + 1}</span>
                            <span lang={lang}>{word}</span>
                            {hit && <><span aria-hidden="true">✓</span><span className="sr-only">recalled</span></>}
                        </li>
                    )
                })}
            </ol>
        </div>
    )
}

const SummaryComp = ({ summary }: { summary: SpSummary }) => {
    // LANG-8: the lists in the language of the run's words
    const lang = materialLangTagFor("serial_position", useMaterialLocale("serial_position"))
    // the total counts the lists that were scored (an interrupted one is not)
    const scoredLists = summary.listsScored > 0 ? summary.listsScored : summary.listsPresented > 0 ? summary.listsPresented : SP_STRUCTURE.LISTS
    const total = scoredLists * SP_STRUCTURE.LIST_LENGTH
    const oneList = summary.listsPresented === 1
    // v0.20.9: whether this run had the filler, only where the session used the setting
    const fillerSetting = typeof summary.fillerTask === "number" && summary.fillerTask !== SP_FILLER.NONE

    return (
        <>
            {fillerSetting && (
                <p className="mb-3 text-sm leading-relaxed text-foreground/85" data-sp-filler-own={summary.hadFiller ? "yes" : "no"}>
                    {summary.hadFiller
                        ? "Before each recall you counted backwards in threes for 30 seconds."
                        : "In this run you entered the words right after each list, without counting backwards."}
                </p>
            )}
            <SummaryGrid>
                <SummaryTile label="Words recalled" value={summary.recallTotal === null ? NO_VALUE : summary.recallTotal} unit={total === 15 ? "of 15" : "of 30"} emphasis sub={summary.incomplete ? "run incomplete" : undefined} />
                <SummaryTile label="List 1" value={summary.recallList1 === null ? NO_VALUE : summary.recallList1} unit="of 15" />
                {!oneList && <SummaryTile label="List 2" value={summary.recallList2 === null ? NO_VALUE : summary.recallList2} unit="of 15" />}
                <SummaryTile
                    label="Position effects"
                    value={
                        <span className="block whitespace-normal text-sm font-semibold">
                            <span className="block"><span>Primacy:</span> {signedPoints(summary.primacyEffect)} <span>pts</span></span>
                            <span className="block"><span>Recency:</span> {signedPoints(summary.recencyEffect)} <span>pts</span></span>
                        </span>
                    }
                />
                <SummaryTile
                    label="Other entries"
                    value={
                        <span className="block whitespace-normal text-sm font-semibold">
                            <span className="block"><span>From the other list: </span>{typeof summary.intrusions === "number" ? summary.intrusions : NO_VALUE}</span>
                            <span className="block"><span>On neither list: </span>{typeof summary.unknownEntries === "number" ? summary.unknownEntries : NO_VALUE}</span>
                        </span>
                    }
                />
            </SummaryGrid>
            {summary.list1Words && (
                <details className="mt-4 rounded-xl border border-border/80 bg-muted/30 px-4 py-3">
                    <summary className="cursor-pointer text-sm font-medium">Show the lists</summary>
                    <div className="mt-3 space-y-3">
                        <ListResolution label="List 1" words={summary.list1Words} hits={summary.list1Hits} lang={lang} />
                        {!oneList && <ListResolution label="List 2" words={summary.list2Words} hits={summary.list2Hits} lang={lang} />}
                        <p className="text-xs text-muted-foreground">Recalled words are marked; other entries are counted but not kept.</p>
                    </div>
                </details>
            )}
        </>
    )
}

export const serialPositionTask: TaskNode<SerialPositionSettings, SpRecord, SpSummary> = {
    taskName: "serial_position",
    taskVersion: SERIAL_POSITION_TASK_VERSION,
    displayName: "Remembering Words",
    defaultConfig: { lists: 2, recallSeconds: 60, fillerTask: SP_FILLER.NONE },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records, meta) => computeSerialPositionSummary(records, meta),
    validateConfig: validateSerialPositionConfig
}
