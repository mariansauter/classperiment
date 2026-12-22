"use client"
// Repeated pair choices (v0.17.2): the separate intransitivity variant of
// entry 22 after Tversky (1969), shown to students as "Repeated pair
// choices". It is its own catalogue task, never appended to the Allais task
// "Two choices" (allais_choices), and its results are never pooled with it.
//
// The run: the comprehension question of the Allais task (ComprehensionCheck:
// 20 %, 50 %, 80 % in this order, the correction after a wrong answer and the
// same question once more; a second wrong answer or a skip ends the run with
// a neutral sentence and no decisions), then 40 decisions in four sections of
// ten (repeatedPairChoicesLogic.ts buildRpcSchedule, seeded on the device):
// "Decision n of 40", the question, two equal neutral lottery cards (the
// amount, the cases of 24 that pay it, the complementary cases with 0 € and
// a drawn pie share; the numbers always as text), "Both equally attractive"
// and "Skip this decision", all four one radio group (arrow keys move and
// choose, choiceCardsLogic.ts), confirmed with "Save decision". No time
// limit, no feedback, no way back. A voluntary pause screen between the
// sections. The first decision page sets the session's repeat marker on the
// device (repeatMarker.ts): a later start in the same session run (a reload,
// the back button) is flagged as a repeat and kept apart; /try has no
// marker. The end after a question that was not solved sets it too, so a
// new start cannot replace that run or try the question again. Material: repeatedPairChoicesMaterials.ts (device locale, the
// language and the material version recorded); numbers: taskMetadata.ts
// (RPC_*).
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { cn } from "@/lib/utils"
import { choiceCardsKeyTarget, choiceCardsTabStop } from "./choiceCardsLogic"
import { ComprehensionCheck, type ComprehensionOutcome } from "./ComprehensionCheck"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { NO_VALUE } from "./summaryFormat"
import { REPEATED_PAIR_CHOICES_TASK_VERSION, RPC_STRUCTURE, RPC_TIMING, type RepeatedPairChoicesSettings } from "./taskMetadata"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import {
    buildRpcSchedule,
    computeRepeatedPairChoicesSummary,
    parseRpcDirections,
    parseRpcPairCounts,
    RPC_PAIRS,
    rpcChosenLottery,
    rpcCycles,
    rpcCycleStatement,
    rpcPairLotteries,
    type RpcComprehensionAnswer,
    type RpcRecord,
    type RpcResponse,
    type RpcSummary,
    type RpcTrialRecord
} from "./repeatedPairChoicesLogic"
import { getRpcMaterial, RPC_LOTTERIES, rpcLottery, rpcMaterialVersion, type RpcLottery, type RpcLotteryId } from "./repeatedPairChoicesMaterials"

export type { RpcRecord, RpcSummary } from "./repeatedPairChoicesLogic"

// --- shared pieces ---------------------------------------------------------------------

// a pie share of the 24 cases: the winning cases filled from the top,
// clockwise; fixed CSS pixels, in the text colour of the theme (the numbers
// stand as text beside it, the colour replaces none)
const PIE_PX = 64
function PieShare({ wins, size = PIE_PX }: { wins: number; size?: number }) {
    const radius = size / 2 - 2
    const centre = size / 2
    const angle = (wins / RPC_STRUCTURE.CASES) * 2 * Math.PI
    const endX = centre + radius * Math.sin(angle)
    const endY = centre - radius * Math.cos(angle)
    const largeArc = wins > RPC_STRUCTURE.CASES / 2 ? 1 : 0
    return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="shrink-0 text-foreground" data-rpc-pie={wins}>
            <circle cx={centre} cy={centre} r={radius} fill="currentColor" fillOpacity={0.08} stroke="currentColor" strokeOpacity={0.55} strokeWidth={1.5} />
            <path d={`M ${centre} ${centre} L ${centre} ${centre - radius} A ${radius} ${radius} 0 ${largeArc} 1 ${endX} ${endY} Z`} fill="currentColor" fillOpacity={0.62} />
        </svg>
    )
}

const InstructionsComp = () => {
    const locale = useMaterialLocale("repeated_pair_choices")
    const material = getRpcMaterial(locale)
    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Repeated pair choices</h3>
            {/* the specification's introduction, from the material of the device's language */}
            <p>{material.intro}</p>
            <p>First comes one question about chances. Then choose one of the two offers, “Both equally attractive” or “Skip this decision”, and confirm with “Save decision”. There is no time limit, no feedback and no going back to an earlier decision. You can take a short break between the four sections.</p>
            <p className="mt-4 text-sm italic text-muted-foreground">One question, then 40 decisions in four sections of ten</p>
        </div>
    )
}

// a static example of one comparison without its numbers: two equal neutral cards
const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
        <div className="grid w-full grid-cols-2 gap-2" aria-hidden="true">
            {[9, 9].map((wins, index) => (
                <div key={index} className="flex flex-col items-center gap-2 rounded-xl border-2 border-border bg-card px-2 py-3">
                    <PieShare wins={wins} size={40} />
                </div>
            ))}
        </div>
        <div className="text-sm text-muted-foreground">Two offers per comparison</div>
    </div>
)

// --- the four answers of a decision page --------------------------------------------------

const OPTION_ORDER: readonly RpcResponse[] = ["left", "right", "equal", "skip"]
const OPTION_CLASS = "w-full rounded-2xl border-2 text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
// hover only where a pointer hovers (a tapped phone keeps the hover on the spot)
const OPTION_IDLE_CLASS = "border-border bg-card [@media(hover:hover)]:hover:border-primary/50"
const OPTION_SELECTED_CLASS = "border-primary bg-primary/10"

// the card's lines in fixed CSS pixels; on a narrow phone a line may wrap, so
// both text lines keep the height of two lines there and the pies of the two
// cards stay level
const CARD_LINE_CLASS = "flex min-h-[2.7em] items-center justify-center text-[15px] leading-snug sm:min-h-0"

function LotteryCardContent({ lottery, locale }: { lottery: RpcLottery; locale: string }) {
    const text = getRpcMaterial(locale).card(lottery)
    return (
        <>
            <span className="whitespace-nowrap text-[28px] font-semibold leading-none tabular-nums">{text.amount}</span>
            <span className={CARD_LINE_CLASS}>{text.win}</span>
            <PieShare wins={lottery.wins} />
            <span className={cn(CARD_LINE_CLASS, "text-foreground/80")}>{text.zero}</span>
        </>
    )
}

// one radio group: the left card, the right card, equal and skip; a roving
// tab stop, the arrow keys move and choose (wrapping), Home / End, Enter and
// Space choose the card in focus (choiceCardsLogic.ts, the rules of
// ChoiceCards.tsx in a layout of two offers above two answers)
function DecisionOptions({ left, right, value, onChange, labelledBy, locale }: {
    left: RpcLotteryId
    right: RpcLotteryId
    value: RpcResponse | null
    onChange: (value: RpcResponse) => void
    labelledBy: string
    locale: string
}) {
    const refs = useRef<Array<HTMLButtonElement | null>>([])
    const enabled = OPTION_ORDER.map(() => true)
    const selectedIndex = value === null ? -1 : OPTION_ORDER.indexOf(value)
    const tabStop = choiceCardsTabStop(enabled, selectedIndex)
    const material = getRpcMaterial(locale)
    const choose = (index: number) => {
        const option = OPTION_ORDER[index]
        if (option && option !== value) onChange(option)
    }
    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const focused = refs.current.findIndex((element) => element !== null && element === event.target)
        const target = choiceCardsKeyTarget(event, focused >= 0 ? focused : selectedIndex, enabled)
        if (target === null) return
        event.preventDefault()
        refs.current[target]?.focus()
        choose(target)
    }
    const onKeyUp = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === " " || event.key === "Spacebar") event.preventDefault()
    }
    // the two offers: equal in size and look; the two answers under them
    const offerClass = "flex min-h-[188px] flex-col items-center justify-center gap-1.5 px-1 py-3 text-center sm:gap-2 sm:px-2 sm:py-4"
    const answerClass = "flex min-h-12 items-center justify-center px-2 py-2 text-center text-[15px] font-medium leading-snug sm:px-3 sm:text-base"
    const lotteryOf = (option: RpcResponse) => (option === "left" ? left : option === "right" ? right : null)
    return (
        <div role="radiogroup" aria-labelledby={labelledBy} onKeyDown={onKeyDown} onKeyUp={onKeyUp} className="grid grid-cols-2 gap-2 sm:gap-3" data-rpc-options="">
            {OPTION_ORDER.map((option, index) => {
                const selected = index === selectedIndex
                const lottery = lotteryOf(option)
                return (
                    <button
                        key={option}
                        ref={(element) => {
                            refs.current[index] = element
                        }}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={lottery === null ? undefined : material.card(rpcLottery(lottery)).spoken}
                        tabIndex={index === tabStop ? 0 : -1}
                        onClick={() => {
                            refs.current[index]?.focus()
                            choose(index)
                        }}
                        data-rpc-option={option}
                        data-rpc-lottery={lottery ?? undefined}
                        data-rpc-selected={selected ? "" : undefined}
                        className={cn(OPTION_CLASS, selected ? OPTION_SELECTED_CLASS : OPTION_IDLE_CLASS, lottery === null ? answerClass : offerClass)}
                    >
                        {lottery !== null
                            ? <LotteryCardContent lottery={rpcLottery(lottery)} locale={locale} />
                            : option === "equal" ? "Both equally attractive" : "Skip this decision"}
                    </button>
                )
            })}
        </div>
    )
}

// --- runner -------------------------------------------------------------------------------

type Phase = "CHECK" | "ENDED" | "TRIAL" | "PAUSE" | "DONE" | "COMPLETE"

function ignoreRepeat(event: React.KeyboardEvent) {
    if (event.repeat) event.preventDefault()
}

const RunnerComp = ({ runContext, onComplete }: {
    config: RepeatedPairChoicesSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: RpcRecord[]) => void
}) => {
    const locale = useMaterialLocale("repeated_pair_choices")
    const material = useMemo(() => getRpcMaterial(locale), [locale])
    const [seed] = useState(() => drawSeed())
    const schedule = useMemo(() => buildRpcSchedule(seed), [seed])
    const markerKey = repeatMarkerKey("repeated_pair_choices", runContext)
    // a later start on this device in the same session run (/try has no marker)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))

    const [phase, setPhase] = useState<Phase>("CHECK")
    const [index, setIndex] = useState(0)
    const [selected, setSelected] = useState<RpcResponse | null>(null)

    const recordsRef = useRef<RpcRecord[]>([])
    const phaseRef = useRef<Phase>("CHECK")
    // the decision that was saved last: a second save of the same page does nothing
    const savedRef = useRef(-1)
    const shownAtRef = useRef(0)
    const firstShownRef = useRef<number | null>(null)
    const lastSavedAtRef = useRef<number | null>(null)
    const pauseStartRef = useRef<number | null>(null)
    const pauseMsRef = useRef(0)
    const armedAtRef = useRef(0)
    const markerSetRef = useRef(false)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (next === "PAUSE" || next === "ENDED") armedAtRef.current = performance.now() + RPC_TIMING.ARM_MS
        setPhase(next)
    }, [])

    const finish = useCallback(() => {
        recordsRef.current = [
            ...recordsRef.current,
            {
                kind: "end",
                seed,
                language: material.language,
                materialVersion: rpcMaterialVersion(material.language),
                repeat,
                durationSec: firstShownRef.current !== null && lastSavedAtRef.current !== null ? Math.round((lastSavedAtRef.current - firstShownRef.current) / 1000) : null,
                pauseSec: Math.round(pauseMsRef.current / 1000)
            }
        ]
    }, [material.language, repeat, seed])

    // the closing line, then the result
    useEffect(() => {
        if (phase !== "DONE") return
        const timer = window.setTimeout(() => {
            go("COMPLETE")
            onCompleteRef.current(recordsRef.current)
        }, RPC_TIMING.DONE_MS)
        return () => window.clearTimeout(timer)
    }, [go, phase])

    // a decision page: the time counts from its appearance, the question takes
    // the focus (Tab reaches the four answers, then "Save decision"); the
    // first one sets the session's repeat marker
    useEffect(() => {
        if (phase !== "TRIAL") return
        shownAtRef.current = performance.now()
        if (firstShownRef.current === null) firstShownRef.current = shownAtRef.current
        if (!markerSetRef.current) {
            markerSetRef.current = true
            setRepeatMarker(markerKey)
        }
        headingRef.current?.focus({ preventScroll: true })
    }, [index, markerKey, phase])

    // the screen's button takes the focus
    useEffect(() => {
        if (phase === "PAUSE" || phase === "ENDED") screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase])

    const onComprehensionDone = useCallback((result: ComprehensionOutcome<"20" | "50" | "80">) => {
        recordsRef.current = [
            ...recordsRef.current,
            {
                kind: "comprehension",
                isPractice: true,
                firstAnswer: result.firstAnswer as RpcComprehensionAnswer,
                secondAnswer: result.secondAnswer as RpcComprehensionAnswer | null,
                attempts: result.attempts,
                outcome: result.outcome,
                ms: result.ms
            }
        ]
        if (result.outcome === "passed") {
            reportTaskProgress(0, RPC_STRUCTURE.TRIALS)
            go("TRIAL")
        } else {
            // the question was not solved: a later start in this session run
            // is a repeat (kept apart), so this run stays the device's run
            if (!markerSetRef.current) {
                markerSetRef.current = true
                setRepeatMarker(markerKey)
            }
            go("ENDED")
        }
    }, [go, markerKey])

    const onSave = useCallback(() => {
        if (phaseRef.current !== "TRIAL" || selected === null || savedRef.current === index) return
        const item = schedule[index]
        if (!item) return
        savedRef.current = index
        const now = performance.now()
        lastSavedAtRef.current = now
        const chosen = rpcChosenLottery(item, selected)
        const record: RpcTrialRecord = {
            kind: "trial",
            index: item.index,
            section: item.section,
            position: item.position,
            pair: item.pair,
            left: item.left,
            right: item.right,
            response: selected,
            chosen,
            rtMs: Math.round(now - shownAtRef.current)
        }
        recordsRef.current = [...recordsRef.current, record]
        const done = index + 1
        reportTaskProgress(done, RPC_STRUCTURE.TRIALS)
        setSelected(null)
        if (done >= RPC_STRUCTURE.TRIALS) {
            finish()
            go("DONE")
            return
        }
        setIndex(done)
        if (done % RPC_STRUCTURE.PER_SECTION === 0) {
            pauseStartRef.current = now
            go("PAUSE")
        }
    }, [finish, go, index, schedule, selected])

    const onContinue = useCallback(() => {
        if (performance.now() < armedAtRef.current) return
        if (phaseRef.current === "PAUSE") {
            if (pauseStartRef.current !== null) pauseMsRef.current += performance.now() - pauseStartRef.current
            pauseStartRef.current = null
            go("TRIAL")
            return
        }
        if (phaseRef.current === "ENDED") {
            finish()
            go("COMPLETE")
            onCompleteRef.current(recordsRef.current)
        }
    }, [finish, go])

    if (phase === "COMPLETE") return null

    const item = schedule[index]
    const section = item?.section ?? 1

    return (
        <div className="flex w-full max-w-xl flex-col items-center gap-4" data-rpc-phase={phase} data-rpc-index={phase === "TRIAL" ? index + 1 : undefined} data-rpc-language={material.language}>
            {phase === "CHECK" && (
                <div className="flex w-full flex-col gap-3" data-rpc-check="">
                    <p className="text-sm font-medium text-muted-foreground">Before the decisions: one question</p>
                    <ComprehensionCheck
                        question={<span>{material.comprehension.question}</span>}
                        options={material.comprehension.options.map((option) => ({ value: option.value, label: <span>{option.label}</span> }))}
                        correct={material.comprehension.correct}
                        correction={<span>{material.comprehension.correction}</span>}
                        confirmLabel={<span>Save answer</span>}
                        skipLabel={<span>Skip this question</span>}
                        skipAsOption
                        onDone={onComprehensionDone}
                    />
                </div>
            )}

            {phase === "ENDED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-rpc-ended="">
                    {/* the owner's neutral sentence after a second wrong answer or a skip */}
                    <p role="status" className="text-lg font-semibold leading-relaxed">{material.comprehensionEnd}</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onContinue} data-rpc-continue="">Continue</Button>
                </div>
            )}

            {phase === "TRIAL" && item && (
                <div className="flex w-full flex-col gap-4" data-rpc-trial={item.index} data-rpc-pair={item.pair} data-rpc-left={item.left} data-rpc-right={item.right}>
                    <div role="status" className="text-center text-sm font-medium text-muted-foreground" data-rpc-progress="">
                        <span>Decision </span>{item.index}<span> of 40</span><span> · </span><span>Section </span>{section}<span> of 4</span>
                    </div>
                    <h2 ref={headingRef} id="rpc-question" tabIndex={-1} className="text-center text-lg font-semibold leading-snug outline-none">{material.question}</h2>
                    <DecisionOptions key={item.index} left={item.left} right={item.right} value={selected} onChange={setSelected} labelledBy="rpc-question" locale={locale} />
                    <div className="flex justify-center">
                        <Button type="button" size="lg" disabled={selected === null} onKeyDown={ignoreRepeat} onClick={onSave} className="min-h-[44px] w-full sm:w-auto" data-rpc-save="">Save decision</Button>
                    </div>
                </div>
            )}

            {phase === "PAUSE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-rpc-pause={section - 1}>
                    <p role="status" className="text-lg font-semibold leading-relaxed">
                        <span>Section </span>{section - 1}<span> of 4 is complete. You can take a short break here. Continue when you are ready.</span>
                    </p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onContinue} data-rpc-continue="">Continue</Button>
                </div>
            )}

            {phase === "DONE" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold" data-rpc-done="">Your decisions are saved.</p>
            )}
        </div>
    )
}

// --- summary --------------------------------------------------------------------------------

const PairAnswers = ({ pair, counts }: { pair: string; counts: { lower: number; higher: number; equal: number; skip: number } }) => {
    const [lower, higher] = rpcPairLotteries(pair as (typeof RPC_PAIRS)[number])
    return (
        <span className="tabular-nums">
            {counts.lower}<span> × </span>L{lower}<span>, </span>{counts.higher}<span> × </span>L{higher}
            {counts.equal > 0 && <><span> · equally attractive: </span>{counts.equal}</>}
            {counts.skip > 0 && <><span> · skipped: </span>{counts.skip}</>}
        </span>
    )
}

const SummaryComp = ({ summary }: { summary: RpcSummary; shared?: boolean }) => {
    const locale = useMaterialLocale("repeated_pair_choices")
    const material = getRpcMaterial(locale)
    // class aggregates carry no strings: every string is optional here
    const values = summary as Partial<RpcSummary>
    const counts = parseRpcPairCounts(values.pairCounts)
    const directions = parseRpcDirections(values.pairDirections)
    const cycles = rpcCycles(values.pairDirections, values.triadResults)
    const complete = values.complete === true && counts !== null && directions !== null
    const number = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : NO_VALUE)
    // no checked triad: no statement about cycles (no 0, no "no cycle")
    const statement = rpcCycleStatement(values.checkedTriads, values.cycleCount)

    return (
        <div className="space-y-4">
            {/* the task's scientific name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Intransitivity: repeated pair choices (after Tversky, 1969)</p>

            {values.repeat === true && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-rpc-personal="repeat">This run follows an earlier start on this device. It is counted apart and is not part of the class results.</p>
            )}
            {(values.comprehension === "failed" || values.comprehension === "skipped") && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-rpc-personal="comprehension">The question about chances was not solved in this run, so it ended without decisions.</p>
            )}

            {complete && (
                <>
                    <SummaryGrid>
                        <SummaryTile label="Decisions" value={number(values.trialsAnswered)} sub={<><span>of 40 · equally attractive: </span>{number(values.equalCount)}<span> · skipped: </span>{number(values.skipCount)}</>} />
                        <SummaryTile label="Pair directions" value={number(values.directionsDetermined)} sub={<span>of 10 pairs with at least 3 of 4 answers for the same offer</span>} />
                        <SummaryTile label="Checked triads" value={number(values.checkedTriads)} sub={<span>of 10, all three directions determined</span>} />
                        <SummaryTile
                            label="Observed cycles"
                            value={statement === "notChecked" ? NO_VALUE : number(values.cycleCount)}
                            emphasis
                            sub={statement === "notChecked"
                                ? <span>no triad checked</span>
                                : <><span>in </span>{number(values.checkedTriads)}<span>{values.checkedTriads === 1 ? " checked triad" : " checked triads"}</span></>}
                        />
                    </SummaryGrid>

                    {statement === "notChecked" ? (
                        <p className="text-sm leading-relaxed text-foreground" data-rpc-cycles="unchecked">No triad could be checked in this run: no triad has three determined pair directions. So this run allows no conclusion about cycles.</p>
                    ) : cycles.length > 0 ? (
                        <div className="space-y-1 text-sm leading-relaxed text-foreground" data-rpc-cycles="">
                            <p className="font-medium">Directed cycles in your answers:</p>
                            <ul className="list-disc space-y-0.5 pl-5">
                                {cycles.map(([a, b, c]) => (
                                    <li key={`${a}${b}${c}`} className="tabular-nums">L{a}<span> over </span>L{b}<span>, </span>L{b}<span> over </span>L{c}<span>, </span>L{c}<span> over </span>L{a}</li>
                                ))}
                            </ul>
                        </div>
                    ) : (
                        <p className="text-sm leading-relaxed text-foreground" data-rpc-cycles="none">No directed cycle in the checked triads of this run.</p>
                    )}

                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm" data-rpc-pair-table="">
                            <caption className="sr-only">Your answers per pair</caption>
                            <thead>
                                <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                    <th scope="col" className="py-1 pr-3 font-medium">Pair</th>
                                    <th scope="col" className="py-1 pr-3 font-medium">Your four answers</th>
                                    <th scope="col" className="py-1 font-medium">Direction</th>
                                </tr>
                            </thead>
                            <tbody>
                                {RPC_PAIRS.map((pair, pairIndex) => {
                                    const [lower, higher] = rpcPairLotteries(pair)
                                    const direction = directions?.get(pair) ?? null
                                    return (
                                        <tr key={pair} className="border-b border-border/50" data-rpc-pair-row={pair}>
                                            <th scope="row" className="whitespace-nowrap py-1 pr-3 text-left font-medium tabular-nums">L{lower}<span> – </span>L{higher}</th>
                                            <td className="py-1 pr-3">{counts && <PairAnswers pair={pair} counts={counts[pairIndex]} />}</td>
                                            <td className="py-1">{direction === null ? <span>undetermined</span> : <span className="font-medium">L{direction}</span>}</td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>

                    <ul className="space-y-0.5 text-xs leading-relaxed text-muted-foreground" data-rpc-legend="">
                        {RPC_LOTTERIES.map((lottery) => <li key={lottery.id}>{material.legend(lottery)}</li>)}
                    </ul>

                    {/* the terms of this view: here, after the reveal, and not in
                        the result page's glossary, which is open while the result
                        is held (the cycles are the point) */}
                    <dl className="space-y-2 text-xs leading-relaxed text-muted-foreground" data-rpc-terms="">
                        <div>
                            <dt className="font-medium text-foreground/85">Pair direction</dt>
                            <dd>A pair has a direction when at least three of your four answers to it chose the same offer. Otherwise it stays undetermined; four answers prove no stable preference.</dd>
                        </div>
                        <div>
                            <dt className="font-medium text-foreground/85">Triad</dt>
                            <dd>Three of the five offers with their three pairs. A triad is checked only when all three pairs have a direction.</dd>
                        </div>
                        <div>
                            <dt className="font-medium text-foreground/85">Directed cycle</dt>
                            <dd>The three directions of a triad form a closed loop: A over B, B over C and C over A. Random fluctuations and indifference can produce such a pattern too.</dd>
                        </div>
                    </dl>
                </>
            )}

            <p className="text-sm leading-relaxed text-foreground/85">These patterns describe this one run; they are neither a score nor a diagnosis.</p>
            {/* the specification's teaching sentence of the variant */}
            <p className="text-sm leading-relaxed text-foreground" data-rpc-teaching="">{material.teachingSentence}</p>
        </div>
    )
}

export const repeatedPairChoicesTask: TaskNode<RepeatedPairChoicesSettings, RpcRecord, RpcSummary> = {
    taskName: "repeated_pair_choices",
    taskVersion: REPEATED_PAIR_CHOICES_TASK_VERSION,
    displayName: "Repeated pair choices",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Preview: PreviewComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: (records) => computeRepeatedPairChoicesSummary(records),
    validateConfig: () => ({})
}
