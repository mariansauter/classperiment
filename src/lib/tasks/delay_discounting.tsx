"use client"

// Delay discounting ("money now or later"): five choices between €500 now
// and €1,000 after a waiting time that adapts to every answer (the 5-trial
// adjusting delay task of Koffarnus & Bickel, 2014). No reaction-time
// measure (medianDecisionMs only describes how long the choices took), no
// practice, no settings. Adjustment and scoring: delayDiscountingLogic.ts
// (unit-tested); timing constants: taskMetadata.ts (DD_TIMING).

import { useCallback, useEffect, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { cn } from "@/lib/utils"
import { takesSingular } from "../locale/plural"
import { TaskNode } from "./registry"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import { reportTaskProgress } from "./taskProgress"
import { DD_DECISIONS, DD_TIMING, DELAY_DISCOUNTING_TASK_VERSION, type DelayDiscountingSettings } from "./taskMetadata"
import {
    computeDelayDiscountingSummary,
    DD_START_STAGE,
    describeDelay,
    formatDelayCount,
    getDelayStage,
    getResultBounds,
    interpolateEd50Days,
    nextDelayStage,
    type DelayChoice,
    type DelayDiscountingSummary,
    type DelayDiscountingTrial,
    type DelayUnit
} from "./delayDiscountingLogic"

export type { DelayDiscountingSummary, DelayDiscountingTrial } from "./delayDiscountingLogic"

// The German runtime copy matches whole text nodes, so the number and the
// unit word are separate nodes: "3" + "weeks" reads "3 Wochen". The page
// language's plural rules pick the word (takesSingular): English and German
// take the singular for 1 only, French also for 1½ ("1½ semaine").
const UNIT_WORDS: Record<DelayUnit, [singular: string, plural: string]> = {
    hour: ["hour", "hours"],
    day: ["day", "days"],
    week: ["week", "weeks"],
    month: ["month", "months"],
    year: ["year", "years"]
}

const DelayWords = ({ count, unit }: { count: number; unit: DelayUnit }) => {
    const locale = useLocale()
    return (
        <>
            {formatDelayCount(count)} <span>{takesSingular(count, locale) ? UNIT_WORDS[unit][0] : UNIT_WORDS[unit][1]}</span>
        </>
    )
}

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Delay Discounting</h3>
        <p>Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out.</p>
        <p>Choose the option you would prefer, five times in a row. The waiting time changes with your answers. There are no right or wrong answers.</p>
        <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
            <div className="space-y-2 text-center">
                <div className="border-b border-primary/20 pb-1 font-bold">How to respond</div>
                <div className="mt-2 font-mono text-sm">Choose a card, then confirm</div>
            </div>
        </div>
        <p className="text-sm italic text-muted-foreground">Total decisions: 5</p>
    </div>
)

// The two cards of the first decision. Rendered through the runner copy section.
const PreviewComp = () => {
    const first = getDelayStage(DD_START_STAGE)
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3">
            <div className="grid w-full grid-cols-2 gap-2" aria-hidden="true">
                <div className="rounded-xl border-2 border-border bg-card px-2 py-3 text-center text-sm font-semibold">€500 now</div>
                <div className="rounded-xl border-2 border-border bg-card px-2 py-3 text-center text-sm font-semibold">
                    <span>€1,000 in</span> <DelayWords count={first.count} unit={first.unit} />
                </div>
            </div>
            <div className="text-sm text-muted-foreground">€500 now or €1,000 later?</div>
        </div>
    )
}

type RunnerPhase = "CHECK" | "CHOICE" | "BETWEEN" | "DONE" | "COMPLETE"

// one of two options: a radio in a group, so the choice is announced as a
// choice and the arrow keys move between the two
const ChoiceCard = ({ selected, onSelect, children, cardRef }: { selected: boolean; onSelect: () => void; children: React.ReactNode; cardRef?: React.Ref<HTMLButtonElement> }) => (
    <button
        ref={cardRef}
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        className={cn(
            "flex min-h-28 w-full items-center justify-center rounded-2xl border-2 px-4 py-5 text-center text-xl font-semibold leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:text-2xl",
            selected ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-foreground hover:border-primary/50"
        )}
    >
        {children}
    </button>
)

const RunnerComp = ({ assignment, onComplete }: { config: DelayDiscountingSettings; assignment?: Record<string, string>; onComplete: (trials: DelayDiscountingTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("CHECK")
    const [checkFailed, setCheckFailed] = useState(false)
    const [decisionIndex, setDecisionIndex] = useState(0)
    const [stage, setStage] = useState(DD_START_STAGE)
    const [selected, setSelected] = useState<DelayChoice | null>(null)
    // the side of the immediate amount: assigned by the server (balanced
    // across the class) or drawn once per run, and kept
    const [immediateSide] = useState<"left" | "right">(() => (
        assignment?.immediateSide === "left" || assignment?.immediateSide === "right" ? assignment.immediateSide : (Math.random() < 0.5 ? "left" : "right")
    ))
    const trialsRef = useRef<DelayDiscountingTrial[]>([])
    const shownAtRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    const questionRef = useRef<HTMLHeadingElement>(null)
    const firstCardRef = useRef<HTMLButtonElement>(null)
    const secondCardRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    // the reaction time of a decision counts from the moment its cards appear;
    // the question takes the focus, so the keyboard reaches the cards with
    // one Tab and a screen reader hears the new decision
    useEffect(() => {
        if (phase !== "CHOICE") return
        shownAtRef.current = performance.now()
        questionRef.current?.focus({ preventScroll: true })
    }, [phase, decisionIndex])

    // Left/Right (or Up/Down) on a card select the other one
    const handleGroupKey = useCallback((event: React.KeyboardEvent) => {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return
        event.preventDefault()
        const leftIsImmediate = immediateSide === "left"
        const goRight = event.key === "ArrowRight" || event.key === "ArrowDown"
        const target = (goRight ? !leftIsImmediate : leftIsImmediate) ? "now" : "later"
        setSelected(target)
        ;((target === "now") === leftIsImmediate ? firstCardRef : secondCardRef).current?.focus()
    }, [immediateSide])

    useEffect(() => {
        if (phase === "BETWEEN") {
            const timer = setTimeout(() => setPhase("CHOICE"), DD_TIMING.BETWEEN_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "DONE") {
            const timer = setTimeout(() => {
                setPhase("COMPLETE")
                onCompleteRef.current(trialsRef.current)
            }, DD_TIMING.DONE_MS)
            return () => clearTimeout(timer)
        }
    }, [phase])

    const confirm = useCallback(() => {
        if (phase !== "CHOICE" || selected === null) return
        const delay = getDelayStage(stage)
        trialsRef.current = [...trialsRef.current, {
            trialIndex: decisionIndex,
            delayStage: stage,
            delayDays: Number(delay.days.toPrecision(6)),
            choice: selected,
            immediateSide,
            rtMs: Math.round(performance.now() - shownAtRef.current),
            timestampIso: new Date().toISOString()
        }]
        reportTaskProgress(decisionIndex + 1, DD_DECISIONS)
        setSelected(null)

        if (decisionIndex + 1 >= DD_DECISIONS) {
            setPhase("DONE")
            return
        }
        setStage(nextDelayStage(stage, selected, decisionIndex))
        setDecisionIndex(decisionIndex + 1)
        setPhase("BETWEEN")
    }, [decisionIndex, immediateSide, phase, selected, stage])

    if (phase === "COMPLETE") return null

    if (phase === "CHECK") {
        return (
            <div className="w-full max-w-xl space-y-5 text-center">
                {checkFailed && (
                    <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
                        No. The amounts are hypothetical: nothing will be paid out. Decide as if the payments were real.
                    </p>
                )}
                <p className="text-xl font-semibold">Before you start: will the amounts actually be paid out?</p>
                <div className="flex justify-center gap-3">
                    <Button type="button" variant="outline" size="lg" onClick={() => setCheckFailed(true)}>Yes</Button>
                    <Button type="button" size="lg" onClick={() => setPhase("CHOICE")}>No</Button>
                </div>
            </div>
        )
    }

    if (phase === "DONE") {
        return <div className="text-center text-xl font-semibold">Your five decisions are complete.</div>
    }

    const delay = getDelayStage(stage)
    const immediate = (
        <ChoiceCard cardRef={immediateSide === "left" ? firstCardRef : secondCardRef} selected={selected === "now"} onSelect={() => setSelected("now")}>
            <span>€500 now</span>
        </ChoiceCard>
    )
    const later = (
        <ChoiceCard cardRef={immediateSide === "left" ? secondCardRef : firstCardRef} selected={selected === "later"} onSelect={() => setSelected("later")}>
            <span><span>€1,000 in</span> <DelayWords count={delay.count} unit={delay.unit} /></span>
        </ChoiceCard>
    )

    // the blank between two decisions keeps the height, so nothing jumps
    return (
        <div className={cn("w-full max-w-2xl space-y-5", phase === "BETWEEN" && "invisible")} data-dd-decision={phase === "CHOICE" ? decisionIndex + 1 : undefined} data-dd-stage={stage}>
            <div role="status" className="text-center text-sm font-medium text-muted-foreground">Decision {decisionIndex + 1} of 5</div>
            <h2 ref={questionRef} tabIndex={-1} id="dd-question" className="text-center text-xl font-semibold outline-none">What would you prefer?</h2>
            <div role="radiogroup" aria-labelledby="dd-question" className="grid gap-3 sm:grid-cols-2" onKeyDown={handleGroupKey}>
                {immediateSide === "left" ? immediate : later}
                {immediateSide === "left" ? later : immediate}
            </div>
            <div className="flex justify-center">
                <Button type="button" size="lg" disabled={selected === null} onClick={confirm}>Confirm choice</Button>
            </div>
        </div>
    )
}

// k with three significant digits at most: 24 for an hour, 0.00011 for 25
// years; at the ends of the scale the value is a limit ("≥ 24.0")
function formatRate(value: number | null | undefined, boundary: string | null | undefined): string {
    if (typeof value !== "number" || !Number.isFinite(value)) return NO_VALUE
    const digits = value >= 1 ? value.toFixed(1) : String(Number(value.toPrecision(2)))
    if (boundary === "lower") return `≥ ${digits}`
    if (boundary === "upper") return `≤ ${digits}`
    return digits
}

const SummaryComp = ({ summary }: { summary: DelayDiscountingSummary }) => {
    // class aggregates can lack any field: everything goes through formatMetric
    const values = summary as Partial<DelayDiscountingSummary>
    const stage = typeof values.ed50Stage === "number" && Number.isFinite(values.ed50Stage) ? values.ed50Stage : null

    // A student's outcome is a whole step with two bounding delays (or a limit
    // of the scale); a class mean is a fraction and shows the interpolated
    // delay. The value may wrap between the two delays ("1 Woche – 1½ Wochen"
    // is wider than a phone tile), never inside one.
    const nowrap = (words: React.ReactNode) => <span className="whitespace-nowrap">{words}</span>
    let equivalence: React.ReactNode = NO_VALUE
    if (stage !== null && Number.isInteger(stage)) {
        const { lower, upper } = getResultBounds(stage)
        if (lower && upper) {
            // a little smaller than a single number: "1½ Wochen" fills a 320 px phone tile
            equivalence = <span className="block whitespace-normal text-[0.85em]">{nowrap(<DelayWords count={lower.count} unit={lower.unit} />)} – {nowrap(<DelayWords count={upper.count} unit={upper.unit} />)}</span>
        } else if (upper) {
            equivalence = <span className="block whitespace-normal">{nowrap(<>≤ <DelayWords count={upper.count} unit={upper.unit} /></>)}</span>
        } else if (lower) {
            equivalence = <span className="block whitespace-normal">{nowrap(<>≥ <DelayWords count={lower.count} unit={lower.unit} /></>)}</span>
        }
    } else if (stage !== null) {
        const approx = describeDelay(interpolateEd50Days(stage))
        equivalence = <span className="block whitespace-normal">{nowrap(<>≈ <DelayWords count={approx.count} unit={approx.unit} /></>)}</span>
    }

    return (
        <SummaryGrid>
            <SummaryTile
                label="Equivalence delay"
                value={equivalence}
                sub={values.boundary === "lower"
                    ? "Lower limit of the scale"
                    : values.boundary === "upper"
                        ? "Upper limit of the scale"
                        : "€1,000 later is worth about as much as €500 now"}
                emphasis
                wide
            />
            <SummaryTile label="Later chosen" value={formatMetric(values.laterChoices)} unit="of 5" sub="decisions for €1,000 later" />
            <SummaryTile label="Discount Rate" value={formatRate(values.kPerDay, values.boundary)} unit="/day" sub="k per day, hyperbolic model V = A / (1 + kD)" />
        </SummaryGrid>
    )
}

export const delayDiscountingTask: TaskNode<DelayDiscountingSettings, DelayDiscountingTrial, DelayDiscountingSummary> = {
    taskName: "delay_discounting",
    taskVersion: DELAY_DISCOUNTING_TASK_VERSION,
    displayName: "Delay Discounting",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (trials: DelayDiscountingTrial[]) => computeDelayDiscountingSummary(trials),
    validateConfig: () => ({})
}
