"use client"

// False consensus, shown to students as "Choosing and estimating": four
// fixed preference questions (P1 to P4). Each question has two pages: the
// own choice between option A and option B (two choice cards with the
// fixed letters; nothing preselected), committed with "Continue to the
// estimate", and then the same question with the chosen answer, read-only,
// and the estimate of the share of the people doing the task in the course
// today who will choose option A (always named with its full text; a whole
// number from 0 to 100, the field starts empty). Either page can be
// skipped; a skip leaves the pair missing (never a 0). The order of the
// questions (four cyclic orders) and, per question, which option comes first
// (top on a phone, left on a wide screen) are assigned by the server; /try
// draws them. No time limit, no feedback, no class values during the run.
//
// Every committed answer is kept in the tab (falseConsensusLogic.ts,
// sessionStorage with a memory fallback): a reload or a return to the page
// continues at the next open question with the same order, the same sides
// and the committed choices, which can no longer change. The repeat marker
// (repeatMarker.ts) is set at the first committed answer; a run that starts
// afresh after it (a completed run, another tab) is flagged as a repeat and
// kept apart by the server. A press of a page's buttons within ARM_MS of its
// appearance does nothing, so the second click of a double click never
// commits or skips the next question. In a session the own result and the
// explanation wait for the instructor's reveal (holdResultUntilReveal); on
// /try they follow at once. Material: falseConsensusMaterials.ts.

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { TaskNode } from "./registry"
import { ChoiceCards } from "./ChoiceCards"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { NO_VALUE } from "./summaryFormat"
import { FALSE_CONSENSUS_TASK_VERSION, FALSE_CONSENSUS_TIMING, type FalseConsensusSettings } from "./taskMetadata"
import {
    clearFcProgress,
    computeFalseConsensusSummary,
    fcProgressKey,
    loadFcProgress,
    saveFcProgress,
    type FalseConsensusItemRecord,
    type FalseConsensusRecord,
    type FalseConsensusSummary,
    type FcProgress
} from "./falseConsensusLogic"
import {
    FC_ITEM_IDS,
    FC_ITEM_ORDERS,
    FC_MATERIAL_VERSIONS,
    estimateQuestion,
    falseConsensusLanguage,
    getFalseConsensusMaterial,
    isFalseConsensusLanguage,
    isFcItemOrder,
    isFcOption,
    isFcSide,
    itemsInOrder,
    optionsInSide,
    parsePercent,
    type FcItemId,
    type FcOption,
    type FcSide
} from "./falseConsensusMaterials"

export type { FalseConsensusRecord, FalseConsensusSummary } from "./falseConsensusLogic"

// /try (no class): the explanation follows the last question at once
function useSoloRun(): boolean {
    const pathname = usePathname() ?? ""
    return /(^|\/)try(\/|$)/.test(pathname)
}

const InstructionsComp = () => {
    const solo = useSoloRun()
    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Choosing and estimating</h3>
            <p>You answer four short questions about your preferences. Each time, choose the alternative that suits you better at the moment. Then you estimate how many of the people doing this task in your course today will choose option A. Include yourself.</p>
            <p>Please do not discuss your answers with others yet. You can skip a question. {solo ? "The explanation appears right after the last question." : "The explanation and the results are shown after the shared reveal."}</p>
            <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
                <div className="space-y-2 text-center">
                    <div className="border-b border-primary/20 pb-1 font-bold">How to respond</div>
                    <div className="mt-2 font-mono text-sm">Choose A or B, then type a percentage</div>
                </div>
            </div>
            <p className="text-sm italic text-muted-foreground">Total questions: 4</p>
        </div>
    )
}

const LetterBadge = ({ letter, active = false }: { letter: string; active?: boolean }) => (
    <span className={cn("flex h-8 min-w-[2rem] shrink-0 items-center justify-center rounded-full border-2 px-1.5 text-sm font-bold leading-none", active ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground/80")}>{letter}</span>
)

// the shape of a question page, without its content
const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
        <div className="w-full space-y-2 rounded-xl border-2 border-border bg-card px-3 py-3" aria-hidden="true">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Question 1 of 4</div>
            <div className="text-sm font-semibold">A short question about your preferences</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2 rounded-lg border border-border px-2 py-1"><LetterBadge letter="A" /><span>Option A</span></div>
                <div className="flex items-center gap-2 rounded-lg border border-border px-2 py-1"><LetterBadge letter="B" /><span>Option B</span></div>
            </div>
        </div>
        <div className="text-sm text-muted-foreground">Then your estimate in percent</div>
    </div>
)

function drawOrder() {
    return FC_ITEM_ORDERS[Math.min(FC_ITEM_ORDERS.length - 1, Math.floor(Math.random() * FC_ITEM_ORDERS.length))]
}

// the run as it starts: the stored progress of this tab (a reload or a
// return to the page), or the assigned order and sides
function startRun(key: string | null, assignment: Record<string, string> | undefined, locale: string, repeat: boolean): { progress: FcProgress; resumed: boolean } {
    const stored = loadFcProgress(key)
    if (stored) return { progress: { ...stored, resumeCount: stored.resumeCount + 1 }, resumed: true }
    const sides = {} as Record<FcItemId, FcSide>
    for (const item of FC_ITEM_IDS) {
        const level = assignment?.[`side${item}`]
        sides[item] = isFcSide(level) ? level : (Math.random() < 0.5 ? "AB" : "BA")
    }
    return {
        progress: {
            v: 1,
            itemOrder: isFcItemOrder(assignment?.itemOrder) ? assignment.itemOrder : drawOrder(),
            sides,
            language: falseConsensusLanguage(locale),
            records: [],
            pending: null,
            repeat,
            resumeCount: 0
        },
        resumed: false
    }
}

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: FalseConsensusSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: FalseConsensusRecord[]) => void
}) => {
    const locale = useMaterialLocale("false_consensus")
    const pathname = usePathname() ?? ""
    const markerKey = repeatMarkerKey("false_consensus", runContext)
    const [progressKey] = useState(() => fcProgressKey(runContext, pathname))
    const [start] = useState(() => startRun(progressKey, assignment, locale, hasRepeatMarker(markerKey)))
    const [progress, setProgress] = useState<FcProgress>(start.progress)
    // the note after a reload, until the next page
    const [resumeNote, setResumeNote] = useState(start.resumed)
    const [choice, setChoice] = useState<FcOption | null>(null)
    const [input, setInput] = useState("")
    const [finished, setFinished] = useState(false)
    const progressRef = useRef(progress)
    const onCompleteRef = useRef(onComplete)
    const shownAtRef = useRef(0)
    // the page's buttons count from this time on (FALSE_CONSENSUS_TIMING.ARM_MS
    // after the page appeared or after the last commit)
    const armedAtRef = useRef(0)
    // hidden-page events while the current page is open (descriptive only)
    const hiddenRef = useRef(0)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const material = useMemo(() => getFalseConsensusMaterial(progress.language), [progress.language])
    const order = useMemo(() => itemsInOrder(progress.itemOrder), [progress.itemOrder])

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    // a resumed run keeps its count of continuations at once
    useEffect(() => {
        if (start.resumed) saveFcProgress(progressKey, start.progress)
    }, [progressKey, start])

    useEffect(() => {
        const onVisibility = () => {
            if (document.hidden) hiddenRef.current += 1
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [])

    const index = progress.records.length
    const done = index >= order.length
    const page: "CHOICE" | "ESTIMATE" | "DONE" = done ? "DONE" : progress.pending ? "ESTIMATE" : "CHOICE"
    const item = done ? null : order[index]
    const side = item ? progress.sides[item] : null
    const text = item ? material.items[item] : null

    // every page takes the focus to its heading and starts its clock
    useEffect(() => {
        if (page === "DONE") return
        shownAtRef.current = performance.now()
        armedAtRef.current = shownAtRef.current + FALSE_CONSENSUS_TIMING.ARM_MS
        hiddenRef.current = 0
        headingRef.current?.focus({ preventScroll: true })
    }, [page, index])

    useEffect(() => {
        if (page !== "DONE" || finished) return
        const timer = setTimeout(() => {
            const current = progressRef.current
            const records: FalseConsensusRecord[] = [...current.records, {
                kind: "end",
                itemOrder: current.itemOrder,
                sides: current.sides,
                repeat: current.repeat,
                resumeCount: current.resumeCount,
                language: current.language,
                materialVersion: FC_MATERIAL_VERSIONS[current.language],
                timestampIso: new Date().toISOString()
            }]
            clearFcProgress(progressKey)
            setFinished(true)
            onCompleteRef.current(records)
        }, FALSE_CONSENSUS_TIMING.DONE_MS)
        return () => clearTimeout(timer)
    }, [finished, page, progressKey])

    const commit = useCallback((next: FcProgress) => {
        // the next page is disarmed at once, before it is rendered: the second
        // click of a double click lands on it and does nothing
        armedAtRef.current = performance.now() + FALSE_CONSENSUS_TIMING.ARM_MS
        // the first committed answer marks the device for this session run
        setRepeatMarker(markerKey)
        progressRef.current = next
        saveFcProgress(progressKey, next)
        setProgress(next)
        setResumeNote(false)
    }, [markerKey, progressKey])

    const elapsed = useCallback(() => Math.round(performance.now() - shownAtRef.current), [])
    const isArmed = useCallback(() => performance.now() >= armedAtRef.current, [])

    const record = useCallback((current: FcProgress, values: Pick<FalseConsensusItemRecord, "choice" | "estimate" | "choiceMs" | "estimateMs" | "hiddenEvents">): FalseConsensusItemRecord => {
        const id = order[current.records.length]
        return {
            kind: "item",
            item: id,
            position: current.records.length + 1,
            side: current.sides[id],
            ...values,
            language: current.language,
            materialVersion: FC_MATERIAL_VERSIONS[current.language],
            timestampIso: new Date().toISOString()
        }
    }, [order])

    // "Continue to the estimate": the choice is committed and locked
    const commitChoice = useCallback(() => {
        const current = progressRef.current
        if (!isArmed() || page !== "CHOICE" || !item || !side || !isFcOption(choice) || current.pending) return
        commit({ ...current, pending: { item, position: current.records.length + 1, side, choice, choiceMs: elapsed(), hiddenEvents: hiddenRef.current } })
        setChoice(null)
        setInput("")
    }, [choice, commit, elapsed, isArmed, item, page, side])

    // "Skip question" on the choice page: the pair is missing, the next question follows
    const skipChoice = useCallback(() => {
        const current = progressRef.current
        if (!isArmed() || page !== "CHOICE" || !item || current.pending) return
        commit({ ...current, records: [...current.records, record(current, { choice: null, estimate: null, choiceMs: elapsed(), estimateMs: null, hiddenEvents: hiddenRef.current })] })
        setChoice(null)
        setInput("")
    }, [commit, elapsed, isArmed, item, page, record])

    // "Save estimate" (a valid whole number) or "Skip question" (null) on the estimate page
    const finishEstimate = useCallback((estimate: number | null) => {
        const current = progressRef.current
        const pending = current.pending
        if (!isArmed() || page !== "ESTIMATE" || !pending) return
        commit({
            ...current,
            pending: null,
            records: [...current.records, record(current, { choice: pending.choice, estimate, choiceMs: pending.choiceMs, estimateMs: elapsed(), hiddenEvents: pending.hiddenEvents + hiddenRef.current })]
        })
        setInput("")
    }, [commit, elapsed, isArmed, page, record])

    const parsed = parsePercent(input)
    const invalid = input.trim() !== "" && parsed === null

    if (finished) return null

    if (page === "DONE" || !item || !side || !text) {
        return <div className="text-center text-xl font-semibold" data-fc-page="done">Your answers are saved.</div>
    }

    const position = index + 1
    const status = (
        <div role="status" className="text-center text-sm font-medium text-muted-foreground">Question {position} of 4</div>
    )
    const note = resumeNote && (
        <p className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-center text-sm text-foreground/80" data-fc-resumed="">Your answers so far are saved. The task continues with the next open question.</p>
    )

    if (page === "CHOICE") {
        return (
            <div className="w-full max-w-2xl space-y-5" data-fc-item={item} data-fc-page="choice" data-fc-side={side}>
                {status}
                {note}
                <h2 ref={headingRef} tabIndex={-1} id="fc-question" className="text-lg font-semibold leading-relaxed outline-none sm:text-xl">{text.question}</h2>
                <ChoiceCards
                    options={optionsInSide(side).map((letter) => ({ value: letter, badge: letter, label: text[letter] }))}
                    value={choice}
                    onChange={setChoice}
                    labelledBy="fc-question"
                    layout="responsive"
                />
                <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Button type="button" size="lg" disabled={choice === null} onClick={commitChoice} className="w-full sm:w-auto" data-fc-continue="">Continue to the estimate</Button>
                    <Button type="button" variant="outline" size="lg" onClick={skipChoice} className="w-full sm:w-auto" data-fc-skip="choice">Skip question</Button>
                </div>
            </div>
        )
    }

    const chosen = progress.pending!.choice
    return (
        <div className="w-full max-w-2xl space-y-5" data-fc-item={item} data-fc-page="estimate" data-fc-side={side} data-fc-choice={chosen}>
            {status}
            {note}
            <h2 ref={headingRef} tabIndex={-1} id="fc-question" className="text-lg font-semibold leading-relaxed outline-none sm:text-xl">{text.question}</h2>
            {/* the committed choice, read-only */}
            <div className="rounded-2xl border border-border/80 bg-muted/30 px-4 py-3" data-fc-own-choice={chosen}>
                <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Your choice</div>
                <div className="mt-2 flex items-center gap-3 text-base font-medium leading-relaxed text-foreground">
                    <LetterBadge letter={chosen} active />
                    <span className="min-w-0">{text[chosen]}</span>
                </div>
            </div>
            <form
                className="space-y-3"
                onSubmit={(event) => {
                    event.preventDefault()
                    if (parsed !== null) finishEstimate(parsed)
                }}
            >
                <label htmlFor="fc-estimate" className="block text-base font-medium leading-relaxed text-foreground">{estimateQuestion(material, item)}</label>
                <div className="mx-auto flex max-w-xs items-center gap-2">
                    <Input
                        id="fc-estimate"
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                        inputMode="numeric"
                        autoComplete="off"
                        enterKeyHint="done"
                        aria-invalid={invalid || undefined}
                        aria-describedby={invalid ? "fc-estimate-help fc-estimate-invalid" : "fc-estimate-help"}
                        className="h-12 text-lg tabular-nums"
                    />
                    <span className="shrink-0 text-base font-medium text-foreground/80" aria-hidden="true">%</span>
                </div>
                <p id="fc-estimate-help" className="text-center text-sm text-muted-foreground">0&nbsp;% = nobody; 100&nbsp;% = everybody</p>
                {invalid && (
                    <p id="fc-estimate-invalid" role="alert" className="mx-auto max-w-md rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-center text-sm font-medium text-amber-900">Please enter a whole number from 0 to 100.</p>
                )}
                <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Button type="submit" size="lg" disabled={parsed === null} aria-describedby="fc-estimate-help" className="w-full sm:w-auto" data-fc-save="">Save estimate</Button>
                    <Button type="button" variant="outline" size="lg" onClick={() => finishEstimate(null)} className="w-full sm:w-auto" data-fc-skip="estimate">Skip question</Button>
                </div>
            </form>
        </div>
    )
}

// after the reveal (on /try at once): per question the own choice and the
// own estimate of the share of A; the class values per question are on the
// class card of the result page. On /try: the explanation, and no invented
// groups or shares
const SummaryComp = ({ summary, shared }: { summary: FalseConsensusSummary; shared?: boolean }) => {
    const locale = useMaterialLocale("false_consensus")
    const tLibrary = useTranslations("tasks.library.false_consensus")
    const values = summary as Partial<FalseConsensusSummary>
    // the item texts in the language the questions were answered in
    const material = getFalseConsensusMaterial(isFalseConsensusLanguage(values.language) ? values.language : falseConsensusLanguage(locale))
    // no class: /try (and any view outside a session's result page)
    const solo = shared === undefined

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">False consensus: assumed similarity</p>
            <p className="text-sm font-medium text-foreground">Your four answers</p>
            <div className="grid gap-3 sm:grid-cols-2">
                {FC_ITEM_IDS.map((item) => {
                    const text = material.items[item]
                    const choice = values[`choice${item}`]
                    const estimate = values[`estimate${item}`]
                    const chose = isFcOption(choice) ? choice : null
                    const hasEstimate = chose !== null && typeof estimate === "number" && Number.isFinite(estimate)
                    return (
                        <div key={item} className="rounded-2xl border border-border/80 bg-card p-4" data-fc-result={item}>
                            <p className="text-sm font-medium leading-relaxed text-foreground">{text.question}</p>
                            <div className="mt-2 grid gap-1.5 text-sm text-foreground/80">
                                {(["A", "B"] as const).map((letter) => (
                                    <div key={letter} className="flex items-center gap-2"><LetterBadge letter={letter} active={chose === letter} /><span className="min-w-0">{text[letter]}</span></div>
                                ))}
                            </div>
                            <dl className="mt-3 space-y-1.5 text-sm">
                                <div className="flex items-baseline justify-between gap-3">
                                    <dt className="text-foreground/70">Your choice</dt>
                                    <dd className="text-right font-semibold">{chose ?? <span className="font-normal text-muted-foreground">{choice === "skipped" ? "skipped" : "not answered"}</span>}</dd>
                                </div>
                                <div className="flex items-baseline justify-between gap-3">
                                    <dt className="text-foreground/70">Your estimate for option A</dt>
                                    <dd className="text-right font-semibold tabular-nums" data-fc-estimate={hasEstimate ? estimate : "none"}>
                                        {hasEstimate ? <>{estimate}&nbsp;%</> : chose !== null ? <span className="font-normal text-muted-foreground">skipped</span> : NO_VALUE}
                                    </dd>
                                </div>
                            </dl>
                            {!hasEstimate && (choice === "skipped" || chose !== null) && (
                                <p className="mt-2 text-xs text-muted-foreground">No complete pair: this question is not in the comparison.</p>
                            )}
                        </div>
                    )
                })}
            </div>
            {solo && (
                <>
                    <p className="text-sm font-medium text-foreground/80" data-fc-solo="">More people are needed to compare the choice groups.</p>
                    <div className="rounded-2xl border border-border/80 bg-muted/20 p-4">
                        <p className="text-sm font-medium text-foreground">Explanation</p>
                        <p className="mt-1 text-sm leading-relaxed text-foreground/75">{tLibrary("resultHint")}</p>
                    </div>
                </>
            )}
        </div>
    )
}

export const falseConsensusTask: TaskNode<FalseConsensusSettings, FalseConsensusRecord, FalseConsensusSummary> = {
    taskName: "false_consensus",
    taskVersion: FALSE_CONSENSUS_TASK_VERSION,
    displayName: "Choosing and estimating",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records: FalseConsensusRecord[]) => computeFalseConsensusSummary(records),
    validateConfig: () => ({})
}
