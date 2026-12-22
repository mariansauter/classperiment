"use client"

// Anchoring, shown to students as "Four estimation questions": four
// knowledge questions, each in two pages. First a comparison of a given
// number (the anchor) with the student's guess, then the student's own
// estimate as a whole number. All four anchors are low or all four high:
// the condition the server assigns (TaskAssignmentDesign); the order of
// the items is balanced within each anchor group. No time limit, no
// feedback, every answer can be skipped. In a session the resolution
// waits for the instructor's reveal (holdResultUntilReveal). 1.1: the
// comparison has two answers (smaller, larger), as in the original; the
// middle option "about the same" of 1.0 was a Classperiment addition
// without a basis in the paradigm. Material and
// facts: anchoringMaterials.ts; records and scoring: anchoringLogic.ts;
// timing: taskMetadata.ts (ANCHORING_TIMING).

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { materialLangTagFor } from "./material/resolve"
import { TaskNode } from "./registry"
import { NO_VALUE } from "./summaryFormat"
import { ANCHORING_TASK_VERSION, ANCHORING_TIMING, type AnchoringSettings } from "./taskMetadata"
import { computeAnchoringSummary, type AnchoringRecord, type AnchoringSummary } from "./anchoringLogic"
import {
    ANCHORING_FACTS,
    ANCHORING_ITEM_IDS,
    ANCHORING_ITEM_ORDERS,
    ANCHORING_MATERIAL_VERSION,
    anchoringMaterialLanguage,
    comparisonSentence,
    formatAnchoringNumber,
    getAnchoringMaterial,
    isAnchorGroup,
    isAnchoringItemOrder,
    itemsInOrder,
    parseEstimate,
    type AnchorGroup,
    type AnchoringComparison,
    type AnchoringItemId,
    type AnchoringItemOrder
} from "./anchoringMaterials"

export type { AnchoringRecord, AnchoringSummary } from "./anchoringLogic"

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Four estimation questions</h3>
        <p>You answer four knowledge questions. For each question you first compare a given number with the value you suspect. Then you enter your own estimate. Round to whole numbers.</p>
        <p>Please estimate without looking anything up, without a calculator and without talking to others. There is no time limit. You may skip any question. The given numbers and the purpose of the task are explained after the shared reveal.</p>
        <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
            <div className="space-y-2 text-center">
                <div className="border-b border-primary/20 pb-1 font-bold">How to respond</div>
                <div className="mt-2 font-mono text-sm">Compare, then type your estimate</div>
            </div>
        </div>
        <p className="text-sm italic text-muted-foreground">Total questions: 4</p>
    </div>
)

// the shape of a question page, without any number
const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
        <div className="w-full space-y-2 rounded-xl border-2 border-border bg-card px-3 py-3" aria-hidden="true">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Question 1 of 4</div>
            <div className="text-sm font-semibold">Smaller or larger than a given number?</div>
            <div className="flex flex-wrap gap-1.5 text-xs">
                <span className="rounded-full border border-border px-2 py-0.5">Smaller</span>
                <span className="rounded-full border border-border px-2 py-0.5">Larger</span>
            </div>
        </div>
        <div className="text-sm text-muted-foreground">Then your own estimate as a whole number</div>
    </div>
)

type Page = "COMPARE" | "ESTIMATE" | "DONE" | "COMPLETE"

const AnswerCard = ({ selected, onSelect, children, cardRef, lang }: { selected: boolean; onSelect: () => void; children: React.ReactNode; cardRef?: React.Ref<HTMLButtonElement>; lang?: string }) => (
    <button
        ref={cardRef}
        lang={lang}
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        className={cn(
            "flex min-h-12 w-full items-center justify-center rounded-2xl border-2 px-4 py-3 text-center text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:text-lg",
            selected ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-foreground hover:border-primary/50"
        )}
    >
        {children}
    </button>
)

const COMPARISONS: readonly AnchoringComparison[] = ["less", "more"]

function drawOrder(): AnchoringItemOrder {
    return ANCHORING_ITEM_ORDERS[Math.min(ANCHORING_ITEM_ORDERS.length - 1, Math.floor(Math.random() * ANCHORING_ITEM_ORDERS.length))]
}

const RunnerComp = ({ assignment, onComplete }: { config: AnchoringSettings; assignment?: Record<string, string>; onComplete: (records: AnchoringRecord[]) => void }) => {
    // v0.25: the session's material language, else the page's (the sentences' numbers follow the material)
    const locale = useMaterialLocale("anchoring")
    const material = useMemo(() => getAnchoringMaterial(locale), [locale])
    // LANG-8: the material's language, so the English questions on a French page are read as English;
    // the answers drop it on a German page, whose runtime copy shows the English answers "Smaller" and
    // "Larger" in German (MATERIAL_ONLY_KEYS in tests/runtimeCopyStimulusProtection.test.ts)
    const lang = materialLangTagFor("anchoring", locale)
    const answerLang = useLocale() === "de" && lang !== "de" ? undefined : lang
    // the anchor group and the order of the items: assigned by the server
    // (balanced across the class), drawn only when no assignment came
    const [anchorGroup] = useState<AnchorGroup>(() => (isAnchorGroup(assignment?.anchorGroup) ? assignment.anchorGroup : (Math.random() < 0.5 ? "low" : "high")))
    const [order] = useState<AnchoringItemOrder>(() => (isAnchoringItemOrder(assignment?.itemOrder) ? assignment.itemOrder : drawOrder()))
    const items = useMemo(() => itemsInOrder(order), [order])
    const [index, setIndex] = useState(0)
    const [page, setPage] = useState<Page>("COMPARE")
    const [comparison, setComparison] = useState<AnchoringComparison | null>(null)
    const [input, setInput] = useState("")
    const [invalid, setInvalid] = useState(false)
    const recordsRef = useRef<AnchoringRecord[]>([])
    const shownAtRef = useRef(0)
    const compareMsRef = useRef(0)
    const comparisonRef = useRef<AnchoringComparison | null>(null)
    const onCompleteRef = useRef(onComplete)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    // the two answer cards, for the arrow keys
    const cardsRef = useRef<Array<HTMLButtonElement | null>>([null, null])

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    // every page takes the focus to its heading and starts its clock
    useEffect(() => {
        if (page !== "COMPARE" && page !== "ESTIMATE") return
        shownAtRef.current = performance.now()
        headingRef.current?.focus({ preventScroll: true })
    }, [page, index])

    useEffect(() => {
        if (page !== "DONE") return
        const timer = setTimeout(() => {
            setPage("COMPLETE")
            onCompleteRef.current(recordsRef.current)
        }, ANCHORING_TIMING.DONE_MS)
        return () => clearTimeout(timer)
    }, [page])

    const item = items[index]
    const text = material.items[item]
    const facts = ANCHORING_FACTS[item]
    const anchor = facts.anchors[anchorGroup]

    const handleGroupKey = useCallback((event: React.KeyboardEvent) => {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return
        event.preventDefault()
        const current = comparison === null ? -1 : COMPARISONS.indexOf(comparison)
        const forward = event.key === "ArrowRight" || event.key === "ArrowDown"
        const next = current === -1 ? (forward ? 0 : COMPARISONS.length - 1) : (current + (forward ? 1 : COMPARISONS.length - 1)) % COMPARISONS.length
        setComparison(COMPARISONS[next])
        cardsRef.current[next]?.focus()
    }, [comparison])

    // the comparison page ends with an answer or a skip; the estimate page follows
    const toEstimate = useCallback((answer: AnchoringComparison | null) => {
        if (page !== "COMPARE") return
        compareMsRef.current = Math.round(performance.now() - shownAtRef.current)
        comparisonRef.current = answer
        setComparison(null)
        setInput("")
        setInvalid(false)
        setPage("ESTIMATE")
    }, [page])

    const finishItem = useCallback((estimate: number | null) => {
        if (page !== "ESTIMATE") return
        recordsRef.current = [...recordsRef.current, {
            kind: "item",
            item,
            position: index + 1,
            anchorGroup,
            anchor,
            comparison: comparisonRef.current,
            estimate,
            compareMs: compareMsRef.current,
            estimateMs: Math.round(performance.now() - shownAtRef.current),
            language: anchoringMaterialLanguage(locale),
            materialVersion: ANCHORING_MATERIAL_VERSION,
            timestampIso: new Date().toISOString()
        }]
        if (index + 1 >= items.length) {
            setPage("DONE")
            return
        }
        setIndex(index + 1)
        setPage("COMPARE")
    }, [anchor, anchorGroup, index, item, items.length, locale, page])

    const confirmEstimate = useCallback(() => {
        const value = parseEstimate(input)
        if (value === null) {
            setInvalid(true)
            inputRef.current?.focus()
            return
        }
        finishItem(value)
    }, [finishItem, input])

    if (page === "COMPLETE") return null

    if (page === "DONE") {
        return <div className="text-center text-xl font-semibold">Your answers are saved.</div>
    }

    if (page === "COMPARE") {
        return (
            <div className="w-full max-w-2xl space-y-5" data-anchoring-item={item} data-anchoring-page="compare" data-anchoring-group={anchorGroup}>
                <div role="status" className="text-center text-sm font-medium text-muted-foreground">Question {index + 1} of 4 · Comparison</div>
                <h2 ref={headingRef} tabIndex={-1} id="anchoring-comparison" lang={lang} className="text-center text-xl font-semibold leading-snug outline-none">{comparisonSentence(text, anchor, locale)}</h2>
                <div role="radiogroup" aria-labelledby="anchoring-comparison" className="grid gap-3 sm:grid-cols-2" onKeyDown={handleGroupKey}>
                    {COMPARISONS.map((answer, position) => (
                        <AnswerCard key={answer} cardRef={(element) => { cardsRef.current[position] = element }} selected={comparison === answer} onSelect={() => setComparison(answer)} lang={answerLang}>
                            {text.answers[position]}
                        </AnswerCard>
                    ))}
                </div>
                <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Button type="button" size="lg" disabled={comparison === null} onClick={() => toEstimate(comparison)} className="w-full sm:w-auto">Continue to the estimate</Button>
                    <Button type="button" variant="outline" size="lg" onClick={() => toEstimate(null)} className="w-full sm:w-auto">Skip the comparison</Button>
                </div>
            </div>
        )
    }

    return (
        <div className="w-full max-w-2xl space-y-5" data-anchoring-item={item} data-anchoring-page="estimate" data-anchoring-group={anchorGroup}>
            <div role="status" className="text-center text-sm font-medium text-muted-foreground">Question {index + 1} of 4 · Estimate</div>
            <h2 ref={headingRef} tabIndex={-1} id="anchoring-question" lang={lang} className="text-center text-xl font-semibold leading-snug outline-none">{text.question}</h2>
            <form
                className="space-y-3"
                onSubmit={(event) => {
                    event.preventDefault()
                    confirmEstimate()
                }}
            >
                <div className="mx-auto flex max-w-sm items-center gap-2">
                    <Input
                        ref={inputRef}
                        value={input}
                        onChange={(event) => {
                            setInput(event.target.value)
                            if (invalid) setInvalid(false)
                        }}
                        inputMode="numeric"
                        autoComplete="off"
                        aria-labelledby="anchoring-question"
                        aria-invalid={invalid || undefined}
                        aria-describedby={invalid ? "anchoring-invalid" : undefined}
                        className="h-12 text-lg tabular-nums"
                    />
                    <span lang={lang} className="shrink-0 text-base font-medium text-foreground/80">{text.unit}</span>
                </div>
                <p className="text-center text-xs text-muted-foreground">{material.estimateHint}</p>
                {invalid && (
                    <p id="anchoring-invalid" role="alert" className="mx-auto max-w-md rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-center text-sm font-medium text-amber-900">{material.invalidEstimate}</p>
                )}
                <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Button type="submit" size="lg" className="w-full sm:w-auto">Confirm estimate</Button>
                    <Button type="button" variant="outline" size="lg" onClick={() => finishItem(null)} className="w-full sm:w-auto">Skip this estimate</Button>
                </div>
            </form>
        </div>
    )
}

// the resolution: the four estimates with the anchor seen and the reference value
const SummaryComp = ({ summary }: { summary: AnchoringSummary }) => {
    const locale = useLocale()
    const materialLocale = useMaterialLocale("anchoring")
    const material = getAnchoringMaterial(materialLocale)
    // LANG-8: the names, units and sources are material, in the material's language
    const lang = materialLangTagFor("anchoring", materialLocale)
    // class aggregates can lack any field
    const values = summary as Partial<AnchoringSummary>
    const anchorGroup = isAnchorGroup(values.anchorGroup) ? values.anchorGroup : null

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Anchoring</p>
            <p className="text-sm font-medium text-foreground">Your four estimates</p>
            <div className="grid gap-3 sm:grid-cols-2">
                {ANCHORING_ITEM_IDS.map((id) => {
                    const text = material.items[id]
                    const facts = ANCHORING_FACTS[id]
                    const estimate = values[`estimate${id}` as "estimateA"]
                    const shownAnchor = values[`anchor${id}` as "anchorA"]
                    const anchor = typeof shownAnchor === "number" ? shownAnchor : anchorGroup ? facts.anchors[anchorGroup] : null
                    return (
                        <div key={id} className="rounded-2xl border border-border/80 bg-card p-4" data-anchoring-result={id}>
                            <p lang={lang} className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{text.name}</p>
                            <dl className="mt-2 space-y-1.5 text-sm">
                                <div className="flex items-baseline justify-between gap-3">
                                    <dt className="text-foreground/70">Your estimate</dt>
                                    <dd className="text-right font-semibold tabular-nums">
                                        {typeof estimate === "number" && Number.isFinite(estimate) ? <span lang={lang}>{`${formatAnchoringNumber(estimate, locale)} ${text.unit}`}</span> : <span className="font-normal text-muted-foreground">skipped / not answered</span>}
                                    </dd>
                                </div>
                                <div className="flex items-baseline justify-between gap-3">
                                    <dt className="text-foreground/70">Number you compared with</dt>
                                    <dd lang={lang} className="text-right tabular-nums">{typeof anchor === "number" ? `${formatAnchoringNumber(anchor, locale)} ${text.unit}` : NO_VALUE}</dd>
                                </div>
                                <div className="flex items-baseline justify-between gap-3">
                                    <dt className="text-foreground/70">Reference value</dt>
                                    <dd className="text-right tabular-nums">
                                        <a href={facts.reference.url} target="_blank" rel="noreferrer" lang={lang} className="underline underline-offset-2">{text.referenceNote}</a>
                                        <span lang={lang} className="block text-xs font-normal text-muted-foreground">{text.referenceSource}</span>
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    )
                })}
            </div>
            <p className="text-sm text-foreground/80">The reference values are for orientation only. Accuracy and the anchoring effect are two different questions.</p>
        </div>
    )
}

export const anchoringTask: TaskNode<AnchoringSettings, AnchoringRecord, AnchoringSummary> = {
    taskName: "anchoring",
    taskVersion: ANCHORING_TASK_VERSION,
    displayName: "Four estimation questions",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records: AnchoringRecord[]) => computeAnchoringSummary(records),
    validateConfig: () => ({})
}
