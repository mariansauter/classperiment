"use client"

// Representativeness, shown to students as "Four short judgement questions":
// two conjunction cases (which of two statements is more probable, or
// both equally) and then two base-rate cases (a probability in percent for
// a profession, with the share in the file as the condition the server
// assigns: 30 or 70 of 100). The order of the cases within the two parts
// and the order of the two statements are balanced within each group. No
// time limit, no feedback, every case can be skipped. In a session the
// resolution waits for the instructor's reveal (holdResultUntilReveal).
// Material: representativenessMaterials.ts; records and scoring:
// representativenessLogic.ts; timing: taskMetadata.ts (REPRESENTATIVENESS_TIMING).

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { TaskNode } from "./registry"
import { NO_VALUE } from "./summaryFormat"
import { REPRESENTATIVENESS_TASK_VERSION, REPRESENTATIVENESS_TIMING, type RepresentativenessSettings } from "./taskMetadata"
import { computeRepresentativenessSummary, type RepresentativenessRecord, type RepresentativenessSummary } from "./representativenessLogic"
import {
    BASE_RATES,
    REPRESENTATIVENESS_ITEM_ORDERS,
    REPRESENTATIVENESS_MATERIAL_VERSION,
    baseRateResolution,
    baseRateText,
    casesInOrder,
    getRepresentativenessMaterial,
    isBaseRateGroup,
    isRepresentativenessItemOrder,
    isStatementOrder,
    parsePercent,
    representativenessLanguage,
    type BaseRateCaseId,
    type BaseRateGroup,
    type ConjunctionAnswer,
    type ConjunctionCaseId,
    type RepresentativenessItemOrder,
    type StatementOrder
} from "./representativenessMaterials"

export type { RepresentativenessRecord, RepresentativenessSummary } from "./representativenessLogic"

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Four short judgement questions</h3>
        <p>You read four invented short cases. In two cases you compare statements; in two cases you give a probability in percent. Please use only the information of the respective text and answer on your own.</p>
        <p>Statements are meant literally: additional attributes remain open when a statement does not mention them. There is no time limit. You may skip any case. The explanation follows after the shared reveal.</p>
        <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
            <div className="space-y-2 text-center">
                <div className="border-b border-primary/20 pb-1 font-bold">How to respond</div>
                <div className="mt-2 font-mono text-sm">Choose a statement or type a percentage</div>
            </div>
        </div>
        <p className="text-sm italic text-muted-foreground">Total cases: 4</p>
    </div>
)

// the shape of a case page, without any content
const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
        <div className="w-full space-y-2 rounded-xl border-2 border-border bg-card px-3 py-3" aria-hidden="true">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Case 1 of 2</div>
            <div className="text-sm font-semibold">Which statement is more probable?</div>
            <div className="space-y-1 text-xs">
                <div className="rounded-lg border border-border px-2 py-1">Statement 1</div>
                <div className="rounded-lg border border-border px-2 py-1">Statement 2</div>
                <div className="rounded-lg border border-border px-2 py-1">Both equally probable</div>
            </div>
        </div>
        <div className="text-sm text-muted-foreground">Then two probability questions</div>
    </div>
)

type Page = "CASE" | "TRANSITION" | "DONE" | "COMPLETE"

const AnswerCard = ({ selected, onSelect, children, cardRef }: { selected: boolean; onSelect: () => void; children: React.ReactNode; cardRef?: React.Ref<HTMLButtonElement> }) => (
    <button
        ref={cardRef}
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        className={cn(
            "flex min-h-12 w-full items-center rounded-2xl border-2 px-4 py-3 text-left text-base leading-relaxed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            selected ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-foreground hover:border-primary/50"
        )}
    >
        {children}
    </button>
)

function drawOrder(): RepresentativenessItemOrder {
    return REPRESENTATIVENESS_ITEM_ORDERS[Math.min(REPRESENTATIVENESS_ITEM_ORDERS.length - 1, Math.floor(Math.random() * REPRESENTATIVENESS_ITEM_ORDERS.length))]
}

const RunnerComp = ({ assignment, onComplete }: { config: RepresentativenessSettings; assignment?: Record<string, string>; onComplete: (records: RepresentativenessRecord[]) => void }) => {
    const locale = useMaterialLocale("representativeness")
    const material = useMemo(() => getRepresentativenessMaterial(locale), [locale])
    // the base-rate group, the order of the cases and the order of the two
    // statements: assigned by the server (balanced across the class), drawn
    // only when no assignment came
    const [group] = useState<BaseRateGroup>(() => (isBaseRateGroup(assignment?.baseRateGroup) ? assignment.baseRateGroup : (Math.random() < 0.5 ? "low" : "high")))
    const [order] = useState<RepresentativenessItemOrder>(() => (isRepresentativenessItemOrder(assignment?.itemOrder) ? assignment.itemOrder : drawOrder()))
    const [statementOrders] = useState<Record<ConjunctionCaseId, StatementOrder>>(() => ({
        K1: isStatementOrder(assignment?.k1Order) ? assignment.k1Order : (Math.random() < 0.5 ? "EK" : "KE"),
        K2: isStatementOrder(assignment?.k2Order) ? assignment.k2Order : (Math.random() < 0.5 ? "EK" : "KE")
    }))
    const cases = useMemo(() => casesInOrder(order), [order])
    const [index, setIndex] = useState(0)
    const [page, setPage] = useState<Page>("CASE")
    const [choice, setChoice] = useState<ConjunctionAnswer | null>(null)
    const [input, setInput] = useState("")
    const [invalid, setInvalid] = useState(false)
    const recordsRef = useRef<RepresentativenessRecord[]>([])
    const shownAtRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const cardsRef = useRef<Array<HTMLButtonElement | null>>([null, null, null])

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    useEffect(() => {
        if (page !== "CASE" && page !== "TRANSITION") return
        shownAtRef.current = performance.now()
        headingRef.current?.focus({ preventScroll: true })
    }, [page, index])

    useEffect(() => {
        if (page !== "DONE") return
        const timer = setTimeout(() => {
            setPage("COMPLETE")
            onCompleteRef.current(recordsRef.current)
        }, REPRESENTATIVENESS_TIMING.DONE_MS)
        return () => clearTimeout(timer)
    }, [page])

    const caseId = cases[index]
    const isConjunction = caseId === "K1" || caseId === "K2"
    const conjunction = isConjunction ? material.conjunction[caseId as ConjunctionCaseId] : null
    const baseRate = !isConjunction ? material.baseRate[caseId as BaseRateCaseId] : null
    // the three answers in the page's order: the two statements, then "equally probable"
    const answers = useMemo<Array<{ answer: ConjunctionAnswer; text: string }>>(() => {
        if (!conjunction) return []
        const statements: Array<{ answer: ConjunctionAnswer; text: string }> = [{ answer: "E", text: conjunction.single }, { answer: "K", text: conjunction.conjunction }]
        if (statementOrders[conjunction.id] === "KE") statements.reverse()
        return [...statements, { answer: "equal", text: conjunction.equal }]
    }, [conjunction, statementOrders])

    const handleGroupKey = useCallback((event: React.KeyboardEvent) => {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return
        event.preventDefault()
        const current = choice === null ? -1 : answers.findIndex((item) => item.answer === choice)
        const forward = event.key === "ArrowRight" || event.key === "ArrowDown"
        const next = current === -1 ? (forward ? 0 : answers.length - 1) : (current + (forward ? 1 : answers.length - 1)) % answers.length
        setChoice(answers[next].answer)
        cardsRef.current[next]?.focus()
    }, [answers, choice])

    const advance = useCallback(() => {
        setChoice(null)
        setInput("")
        setInvalid(false)
        if (index + 1 >= cases.length) {
            setPage("DONE")
            return
        }
        const next = cases[index + 1]
        const current = cases[index]
        setIndex(index + 1)
        // the one sentence between the two parts
        setPage((current === "K1" || current === "K2") && (next === "B1" || next === "B2") ? "TRANSITION" : "CASE")
    }, [cases, index])

    const finishConjunction = useCallback((answer: ConjunctionAnswer | null) => {
        if (page !== "CASE" || !conjunction) return
        recordsRef.current = [...recordsRef.current, {
            kind: "conjunction",
            item: conjunction.id,
            position: index + 1,
            statementOrder: statementOrders[conjunction.id],
            answer,
            rtMs: Math.round(performance.now() - shownAtRef.current),
            language: representativenessLanguage(locale),
            materialVersion: REPRESENTATIVENESS_MATERIAL_VERSION,
            timestampIso: new Date().toISOString()
        }]
        advance()
    }, [advance, conjunction, index, locale, page, statementOrders])

    const finishBaseRate = useCallback((percent: number | null) => {
        if (page !== "CASE" || !baseRate) return
        recordsRef.current = [...recordsRef.current, {
            kind: "baseRate",
            item: baseRate.id,
            position: index + 1,
            baseRateGroup: group,
            baseRate: BASE_RATES[group],
            percent,
            rtMs: Math.round(performance.now() - shownAtRef.current),
            language: representativenessLanguage(locale),
            materialVersion: REPRESENTATIVENESS_MATERIAL_VERSION,
            timestampIso: new Date().toISOString()
        }]
        advance()
    }, [advance, baseRate, group, index, locale, page])

    const confirmPercent = useCallback(() => {
        const value = parsePercent(input)
        if (value === null) {
            setInvalid(true)
            inputRef.current?.focus()
            return
        }
        finishBaseRate(value)
    }, [finishBaseRate, input])

    if (page === "COMPLETE") return null

    if (page === "DONE") {
        return <div className="text-center text-xl font-semibold">Your answers are saved.</div>
    }

    if (page === "TRANSITION") {
        return (
            <div className="w-full max-w-xl space-y-5 text-center" data-representativeness-page="transition">
                <h2 ref={headingRef} tabIndex={-1} className="text-xl font-semibold outline-none">{material.transition}</h2>
                <Button type="button" size="lg" onClick={() => setPage("CASE")}>Continue</Button>
            </div>
        )
    }

    // the case's number within its part
    const partIndex = isConjunction ? cases.slice(0, index).filter((id) => id === "K1" || id === "K2").length + 1 : cases.slice(0, index).filter((id) => id === "B1" || id === "B2").length + 1

    if (conjunction) {
        return (
            <div className="w-full max-w-2xl space-y-5" data-representativeness-case={conjunction.id} data-representativeness-page="conjunction" data-representativeness-group={group}>
                <div role="status" className="text-center text-sm font-medium text-muted-foreground">Part 1 · Compare statements · Case {partIndex} of 2</div>
                <h2 ref={headingRef} tabIndex={-1} id="representativeness-case" className="text-lg font-semibold leading-relaxed outline-none">{conjunction.text}</h2>
                <div role="radiogroup" aria-labelledby="representativeness-case" className="grid gap-3" onKeyDown={handleGroupKey}>
                    {answers.map((item, position) => (
                        <AnswerCard key={item.answer} cardRef={(element) => { cardsRef.current[position] = element }} selected={choice === item.answer} onSelect={() => setChoice(item.answer)}>
                            {item.text}
                        </AnswerCard>
                    ))}
                </div>
                <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Button type="button" size="lg" disabled={choice === null} onClick={() => finishConjunction(choice)} className="w-full sm:w-auto">Confirm answer</Button>
                    <Button type="button" variant="outline" size="lg" onClick={() => finishConjunction(null)} className="w-full sm:w-auto">Skip this case</Button>
                </div>
            </div>
        )
    }

    return (
        <div className="w-full max-w-2xl space-y-5" data-representativeness-case={baseRate!.id} data-representativeness-page="baseRate" data-representativeness-group={group}>
            <div role="status" className="text-center text-sm font-medium text-muted-foreground">Part 2 · Estimate probabilities · Case {partIndex} of 2</div>
            <h2 ref={headingRef} tabIndex={-1} id="representativeness-question" className="text-base font-medium leading-relaxed outline-none sm:text-lg">{baseRateText(baseRate!, group)}</h2>
            <form
                className="space-y-3"
                onSubmit={(event) => {
                    event.preventDefault()
                    confirmPercent()
                }}
            >
                <div className="mx-auto flex max-w-xs items-center gap-2">
                    <Input
                        ref={inputRef}
                        value={input}
                        onChange={(event) => {
                            setInput(event.target.value)
                            if (invalid) setInvalid(false)
                        }}
                        inputMode="numeric"
                        autoComplete="off"
                        aria-labelledby="representativeness-question"
                        aria-invalid={invalid || undefined}
                        aria-describedby={invalid ? "representativeness-invalid" : undefined}
                        className="h-12 text-lg tabular-nums"
                    />
                    <span className="shrink-0 text-base font-medium text-foreground/80">%</span>
                </div>
                {invalid && (
                    <p id="representativeness-invalid" role="alert" className="mx-auto max-w-md rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-center text-sm font-medium text-amber-900">{material.invalidPercent}</p>
                )}
                <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Button type="submit" size="lg" className="w-full sm:w-auto">Confirm probability</Button>
                    <Button type="button" variant="outline" size="lg" onClick={() => finishBaseRate(null)} className="w-full sm:w-auto">Skip this case</Button>
                </div>
            </form>
        </div>
    )
}

// the resolution: the own answers of both parts, with the nested sets and
// the given shares
const SummaryComp = ({ summary }: { summary: RepresentativenessSummary }) => {
    const locale = useMaterialLocale("representativeness")
    const material = getRepresentativenessMaterial(locale)
    const values = summary as Partial<RepresentativenessSummary>
    const group = isBaseRateGroup(values.baseRateGroup) ? values.baseRateGroup : null
    const answerText = (answer: unknown, item: ConjunctionCaseId) => {
        const text = material.conjunction[item]
        if (answer === "E") return text.single
        if (answer === "K") return text.conjunction
        if (answer === "equal") return text.equal
        return null
    }

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Representativeness: conjunction and base rates</p>
            <p className="text-sm font-medium text-foreground">Part 1: comparing statements</p>
            <div className="grid gap-3 sm:grid-cols-2">
                {(["K1", "K2"] as const).map((item) => {
                    const answer = values[`${item.toLowerCase()}Answer` as "k1Answer"]
                    const text = answerText(answer, item)
                    return (
                        <div key={item} className="rounded-2xl border border-border/80 bg-card p-4" data-representativeness-result={item}>
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{material.conjunction[item].name}</p>
                            <p className="mt-2 text-sm"><span className="text-foreground/70">Your answer: </span>{text ?? <span className="text-muted-foreground">skipped / not answered</span>}</p>
                            <p className="mt-2 text-sm text-foreground/80">{material.conjunction[item].nested}</p>
                        </div>
                    )
                })}
            </div>
            <p className="text-sm font-medium text-foreground">Part 2: estimating probabilities</p>
            <div className="grid gap-3 sm:grid-cols-2">
                {(["B1", "B2"] as const).map((item) => {
                    const percent = values[`${item.toLowerCase()}Percent` as "b1Percent"]
                    const shownRate = values[`${item.toLowerCase()}BaseRate` as "b1BaseRate"]
                    const rate = typeof shownRate === "number" ? shownRate : group ? BASE_RATES[group] : null
                    const deviation = typeof percent === "number" && rate !== null ? Math.abs(percent - rate) : null
                    const text = material.baseRate[item]
                    return (
                        <div key={item} className="rounded-2xl border border-border/80 bg-card p-4" data-representativeness-result={item}>
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{text.name}</p>
                            <dl className="mt-2 space-y-1.5 text-sm">
                                <div className="flex items-baseline justify-between gap-3">
                                    <dt className="text-foreground/70">Your probability</dt>
                                    <dd className="text-right font-semibold tabular-nums">{typeof percent === "number" ? `${percent} %` : <span className="font-normal text-muted-foreground">skipped / not answered</span>}</dd>
                                </div>
                                <div className="flex items-baseline justify-between gap-3">
                                    <dt className="text-foreground/70">Share given</dt>
                                    <dd className="text-right tabular-nums">{rate !== null ? `${rate} %` : NO_VALUE}</dd>
                                </div>
                                <div className="flex items-baseline justify-between gap-3">
                                    <dt className="text-foreground/70">Deviation</dt>
                                    <dd className="text-right tabular-nums">
                                        {deviation === null ? NO_VALUE : deviation === 0 ? "matches the share given" : <>{deviation} <span>pts</span></>}
                                    </dd>
                                </div>
                            </dl>
                            {group && <p className="mt-2 text-xs text-foreground/70">{baseRateResolution(material, text, group)}</p>}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export const representativenessTask: TaskNode<RepresentativenessSettings, RepresentativenessRecord, RepresentativenessSummary> = {
    taskName: "representativeness",
    taskVersion: REPRESENTATIVENESS_TASK_VERSION,
    displayName: "Four short judgement questions",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records: RepresentativenessRecord[]) => computeRepresentativenessSummary(records),
    validateConfig: () => ({})
}
