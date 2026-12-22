"use client"

// Allais choices, shown to students as "Two choices" (v0.17.2): the default
// mode of entry 22. One comprehension question first (20 %, 50 %, 80 % in
// this order; one retry after the correction; a second wrong answer or a
// skip ends the run with a neutral sentence and no decisions), then two
// hypothetical decisions without a time limit, A or B and C or D, in the
// order the server assigned (in random blocks of two) and with the card
// shown first per pair balanced within each order. Every decision: the two
// offer cards (full text with "x of 100 cases" and the percentage, a strip
// of 100 fields, "All figures refer to one single draw." under each), "Both
// equally attractive" and "Skip this decision" as two more cards of the
// same radio group, confirmed with "Save decision"; no going back, no
// feedback, no expected value, no hint at the link between the pairs. The
// first decision page marks the device for the session run (repeatMarker.ts),
// and so does the end after a comprehension question not solved: a later run
// there is a repeat, kept apart. In a session the student's own
// result waits for the reveal; then the two choices and their combination,
// the resolution on the same 100 cases and, a step later, the expected money
// values. The projector offers the same resolution after the reveal
// ("Resolution", ProjectorPanel). The separate variant "Repeated pair
// choices" (repeated_pair_choices) is its own task. Material:
// allaisChoicesMaterials.ts; records and scoring: allaisChoicesLogic.ts.

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ChoiceCards, type ChoiceCardOption } from "./ChoiceCards"
import { ComprehensionCheck, type ComprehensionOutcome } from "./ComprehensionCheck"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { NO_VALUE } from "./summaryFormat"
import { ALLAIS_TASK_VERSION, ALLAIS_TIMING, type AllaisChoicesSettings } from "./taskMetadata"
import {
    allaisAssignmentFrom,
    allaisMarksDevice,
    allaisOffersShown,
    allaisPairsInOrder,
    computeAllaisSummary,
    type AllaisAnswer,
    type AllaisPhase,
    type AllaisRecord,
    type AllaisSummary
} from "./allaisChoicesLogic"
import {
    ALLAIS_CASE_BLOCKS,
    ALLAIS_COMPREHENSION_CORRECT,
    ALLAIS_COMPREHENSION_VALUES,
    ALLAIS_OFFERS,
    ALLAIS_STRIP,
    ALLAIS_STRIP_TONES,
    allaisExpectedValue,
    allaisLanguage,
    allaisStripCells,
    getAllaisMaterial,
    type AllaisComprehensionValue,
    type AllaisMaterial,
    type AllaisOffer
} from "./allaisChoicesMaterials"

export type { AllaisRecord, AllaisSummary } from "./allaisChoicesLogic"

const OFFERS: readonly AllaisOffer[] = ["A", "B", "C", "D"]

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Two choices</h3>
        {/* the specification's introduction (German: verbatim, lower-case du) */}
        <p>You compare two imagined prize offers, twice. Imagine that exactly one of the offers would be played out once for you. There is no participation fee and there are no losses; in fact, no money is paid out in this task. Each time, choose the offer you would rather have. You can also say that both are equally attractive. The explanation and the class results appear once they are released to the whole class.</p>
        <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
            <div className="space-y-2 text-center">
                <div className="border-b border-primary/20 pb-1 font-bold">How to respond</div>
                <div className="mt-2 text-sm">First one short question on chances, then two decisions. Choose an offer or one of the two other answers, then save.</div>
            </div>
        </div>
        <p className="text-sm italic text-muted-foreground">Total decisions: 2</p>
    </div>
)

// two neutral offer cards without any amount: the offers appear only in the task
const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
        <div className="grid w-full grid-cols-2 gap-2" aria-hidden="true">
            {[0, 1].map((index) => (
                <div key={index} className="space-y-1.5 rounded-xl border-2 border-border bg-card px-2 py-3">
                    <div className="text-center text-sm font-semibold">Offer</div>
                    <div className="mx-auto h-1.5 w-4/5 rounded-full bg-muted" />
                    <div className="mx-auto h-1.5 w-3/5 rounded-full bg-muted" />
                </div>
            ))}
        </div>
        <div className="text-sm text-muted-foreground">One question, then two decisions</div>
    </div>
)

// --- the offers -----------------------------------------------------------------

// The strip of 100 fields (allaisStripCells): one field per equally likely
// case, three neutral tones by amount, a legend with the amounts. It only
// adds to the text, which names every number, so it is hidden from screen
// readers; fixed CSS pixels, never scaled with the window.
const OfferStrip = ({ offer, material }: { offer: AllaisOffer; material: AllaisMaterial }) => {
    const { COLUMNS, ROWS, CELL_PX, GAP_PX } = ALLAIS_STRIP
    const step = CELL_PX + GAP_PX
    const width = (COLUMNS * step) - GAP_PX
    const height = (ROWS * step) - GAP_PX
    const cells = allaisStripCells(offer)
    return (
        <span className="block w-fit rounded-xl border border-slate-200 bg-white p-1.5 text-slate-700 [forced-color-adjust:none]" aria-hidden="true" data-allais-strip={offer}>
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block" focusable="false">
                {cells.map((amount, index) => {
                    const tone = ALLAIS_STRIP_TONES[amount]
                    return (
                        <rect
                            key={index}
                            x={((index % COLUMNS) * step) + 0.5}
                            y={(Math.floor(index / COLUMNS) * step) + 0.5}
                            width={CELL_PX - 1}
                            height={CELL_PX - 1}
                            rx={1}
                            fill={tone.fill}
                            stroke={tone.stroke}
                            strokeWidth={1}
                            data-amount={amount}
                        />
                    )
                })}
            </svg>
            <span className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium leading-tight">
                {ALLAIS_OFFERS[offer].map((outcome) => {
                    const tone = ALLAIS_STRIP_TONES[outcome.amount]
                    return (
                        <span key={outcome.amount} className="inline-flex items-center gap-1 whitespace-nowrap">
                            <svg width={10} height={10} viewBox="0 0 10 10" className="shrink-0" focusable="false">
                                <rect x={0.5} y={0.5} width={9} height={9} rx={1.5} fill={tone.fill} stroke={tone.stroke} strokeWidth={1} />
                            </svg>
                            {material.euros(outcome.amount)}
                        </span>
                    )
                })}
            </span>
        </span>
    )
}

// an offer card's content: the fixed letter, the full text (one sentence per
// outcome, every amount in the same type), the strip, the single-draw line
// at the foot of the card (the cards of a row are equally high)
const OfferContent = ({ offer, material }: { offer: AllaisOffer; material: AllaisMaterial }) => (
    <span className="flex h-full w-full flex-col gap-3" data-allais-offer={offer}>
        <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{material.offerLabel(offer)}</span>
        <span className="block space-y-1 font-normal">
            {material.offers[offer].map((line) => <span key={line} className="block">{line}</span>)}
        </span>
        <OfferStrip offer={offer} material={material} />
        <span className="mt-auto block border-t border-border/70 pt-2 text-sm font-normal text-muted-foreground" data-allais-single-draw="">{material.singleDraw}</span>
    </span>
)

// --- the resolution (result view and projector) ---------------------------------

type Variant = "result" | "projector"

// the resolution's sentences: what the 100 cases show, ending with the
// common change and why a reversed ranking under it conflicts with the
// independence axiom (before the expected money values, as the teaching
// order asks)
const ResolutionSentences = ({ material, variant }: { material: AllaisMaterial; variant: Variant }) => (
    <ul className={cn("list-disc space-y-1 pl-5", variant === "projector" ? "text-[clamp(0.85rem,1.9vmin,1.35rem)] text-slate-800" : "text-sm text-foreground/80")} data-allais-resolution-sentences="">
        {material.resolution.sentences.map((sentence) => <li key={sentence}>{sentence}</li>)}
    </ul>
)

// both pairs on the same 100 cases: one row per offer, one column per block
// of cases (1-89 is the common consequence that changes between the pairs);
// the projector shows the sentences beside the table (ProjectorResolutionComp)
const AllaisResolution = ({ material, variant, sentences = true }: { material: AllaisMaterial; variant: Variant; sentences?: boolean }) => {
    const projector = variant === "projector"
    return (
        <section className="space-y-3" data-allais-resolution="">
            <h3 className={cn("font-semibold text-foreground", projector ? "text-[clamp(1.1rem,2.8vmin,2rem)] text-slate-900" : "text-base")}>{material.resolution.title}</h3>
            <p className={cn(projector ? "text-[clamp(0.85rem,1.9vmin,1.35rem)] text-slate-700" : "text-sm text-foreground/80")}>{material.resolution.intro}</p>
            {/* a 320 px phone: the offers by their letter, small type, the case
                headers wrap; the box scrolls only if the type is enlarged */}
            <div className="overflow-x-auto">
                <table className={cn("w-full border-collapse tabular-nums", projector ? "text-[clamp(0.9rem,2.2vmin,1.6rem)] text-slate-900" : "text-[11px] min-[360px]:text-xs sm:text-sm")}>
                    <caption className="sr-only">{material.resolution.title}</caption>
                    <thead>
                        <tr className={cn("border-b text-left align-bottom", projector ? "border-slate-300 text-slate-600" : "border-border/80 text-muted-foreground")}>
                            <td className="py-1 pr-1.5" />
                            {ALLAIS_CASE_BLOCKS.map((block) => (
                                <th key={block.id} scope="col" className={cn("px-1 py-1 text-right font-medium sm:px-1.5", block.id === "common" && (projector ? "bg-amber-50" : "bg-amber-500/10"))}>{material.resolution.caseLabel(block)}</th>
                            ))}
                        </tr>
                    </thead>
                    {([1, 2] as const).map((pair) => (
                        <tbody key={pair} className={cn(pair === 2 && "border-t-2", projector ? "border-slate-300" : "border-border")}>
                            <tr>
                                <th scope="rowgroup" colSpan={ALLAIS_CASE_BLOCKS.length + 1} className={cn("pb-0.5 pt-2 text-left font-semibold", projector ? "text-slate-600" : "text-foreground/70")}>{material.resolution.pairHeader(pair)}</th>
                            </tr>
                            {(pair === 1 ? (["A", "B"] as const) : (["C", "D"] as const)).map((offer) => (
                                <tr key={offer} className={cn("border-b", projector ? "border-slate-200" : "border-border/50")} data-allais-resolution-row={offer}>
                                    <th scope="row" className="whitespace-nowrap py-1 pr-1.5 text-left font-semibold">{projector ? material.offerLabel(offer) : offer}</th>
                                    {ALLAIS_CASE_BLOCKS.map((block) => (
                                        <td key={block.id} className={cn("whitespace-nowrap px-1 py-1 text-right sm:px-1.5", block.id === "common" && (projector ? "bg-amber-50" : "bg-amber-500/10"))}>{material.euros(block.payoff[offer])}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    ))}
                </table>
            </div>
            {sentences && <ResolutionSentences material={material} variant={variant} />}
        </section>
    )
}

// the four expected money values with how they are computed and what they
// do not say
const ExpectedContent = ({ material, variant, id }: { material: AllaisMaterial; variant: Variant; id: string }) => {
    const projector = variant === "projector"
    return (
        <div id={id} className="space-y-2" data-allais-expected-content="">
            <h3 className={cn("font-semibold", projector ? "text-[clamp(1.1rem,2.8vmin,2rem)] text-slate-900" : "text-base text-foreground")}>{material.expected.title}</h3>
            <p className={cn(projector ? "text-[clamp(0.85rem,1.9vmin,1.35rem)] text-slate-700" : "text-sm text-foreground/80")}>{material.expected.intro}</p>
            <dl className={cn("grid w-fit grid-cols-[auto_auto] gap-x-6 gap-y-1 tabular-nums", projector ? "text-[clamp(0.9rem,2.2vmin,1.6rem)] text-slate-900" : "text-sm")}>
                {OFFERS.map((offer) => (
                    <React.Fragment key={offer}>
                        <dt className="font-semibold">{material.offerLabel(offer)}</dt>
                        <dd className="text-right" data-allais-expected-value={offer}>{material.euros(allaisExpectedValue(offer))}</dd>
                    </React.Fragment>
                ))}
            </dl>
            <p className={cn(projector ? "text-[clamp(0.8rem,1.7vmin,1.2rem)] text-slate-700" : "text-sm text-foreground/80")}>{material.expected.formula}</p>
            <ul className={cn("list-disc space-y-1 pl-5", projector ? "text-[clamp(0.85rem,1.9vmin,1.35rem)] text-slate-800" : "text-sm text-foreground/80")}>
                {material.expected.sentences.map((sentence) => <li key={sentence}>{sentence}</li>)}
            </ul>
        </div>
    )
}

// the result view's second step: the expected money values behind a button,
// only after the resolution
const AllaisExpected = ({ material }: { material: AllaisMaterial }) => {
    const [open, setOpen] = useState(false)
    const panelId = "allais-expected-result"
    return (
        <section className="space-y-3" data-allais-expected={open ? "open" : "closed"}>
            <Button type="button" variant="outline" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((value) => !value)} data-allais-expected-toggle="">
                {open ? material.expected.hide : material.expected.show}
            </Button>
            {open && <ExpectedContent material={material} variant="result" id={panelId} />}
        </section>
    )
}

// --- the runner -----------------------------------------------------------------

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: AllaisChoicesSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: AllaisRecord[]) => void
}) => {
    const locale = useMaterialLocale("allais_choices")
    const material = useMemo(() => getAllaisMaterial(locale), [locale])
    // the order of the pairs and the card shown first per pair: assigned by
    // the server (balanced across the class), kept for the run
    const [design] = useState(() => allaisAssignmentFrom(assignment))
    const pairs = allaisPairsInOrder(design.order)
    const markerKey = repeatMarkerKey("allais_choices", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const [phase, setPhase] = useState<AllaisPhase>("CHECK")
    const [index, setIndex] = useState<0 | 1>(0)
    const [selected, setSelected] = useState<AllaisAnswer | null>(null)
    const recordsRef = useRef<AllaisRecord[]>([])
    const shownAtRef = useRef(0)
    // one save per decision page
    const savedRef = useRef(false)
    const headingRef = useRef<HTMLHeadingElement>(null)
    // the closing line or the neutral end: it takes the focus, so a screen
    // reader announces it
    const messageRef = useRef<HTMLDivElement>(null)
    const onCompleteRef = useRef(onComplete)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    // the first decision page and the end after a comprehension question not
    // solved mark the device for the session run (allaisMarksDevice): a later
    // run there is a repeat, kept apart, and never replaces this one
    useEffect(() => {
        if (allaisMarksDevice(phase, index)) setRepeatMarker(markerKey)
    }, [index, markerKey, phase])

    // a decision page appears: its time starts, the page opens at its top (a
    // phone keeps the scroll position of the page before, whose Save button
    // sits at its foot, so "Decision 2 of 2" and the question would be out of
    // view) and the question takes the focus
    useEffect(() => {
        if (phase !== "DECIDE") return
        shownAtRef.current = performance.now()
        savedRef.current = false
        if (window.scrollY > 0) window.scrollTo(0, 0)
        headingRef.current?.focus({ preventScroll: true })
    }, [index, phase])

    // the closing line (or the neutral end after the comprehension question),
    // then the run's records
    useEffect(() => {
        if (phase !== "DONE" && phase !== "ENDED") return
        messageRef.current?.focus({ preventScroll: true })
        const timer = setTimeout(() => {
            recordsRef.current = [...recordsRef.current, {
                kind: "end",
                ...design,
                language: allaisLanguage(locale),
                materialVersion: material.materialVersion,
                repeat,
                timestampIso: new Date().toISOString()
            }]
            setPhase("COMPLETE")
            onCompleteRef.current(recordsRef.current)
        }, phase === "DONE" ? ALLAIS_TIMING.DONE_MS : ALLAIS_TIMING.END_MS)
        return () => clearTimeout(timer)
    }, [design, locale, material.materialVersion, phase, repeat])

    const onComprehension = useCallback((result: ComprehensionOutcome<AllaisComprehensionValue>) => {
        recordsRef.current = [...recordsRef.current, { kind: "comprehension", isPractice: true, ...result, timestampIso: new Date().toISOString() }]
        // a second wrong answer or a skip ends the run without decisions
        setPhase(result.outcome === "passed" ? "DECIDE" : "ENDED")
    }, [])

    const save = useCallback(() => {
        if (phase !== "DECIDE" || selected === null || savedRef.current) return
        savedRef.current = true
        const pair = pairs[index]
        recordsRef.current = [...recordsRef.current, {
            kind: "decision",
            pair,
            position: index === 0 ? 1 : 2,
            shown: allaisOffersShown(pair, design),
            answer: selected,
            rtMs: Math.round(performance.now() - shownAtRef.current),
            timestampIso: new Date().toISOString()
        }]
        setSelected(null)
        if (index === 0) setIndex(1)
        else setPhase("DONE")
    }, [design, index, pairs, phase, selected])

    const rootData = { "data-allais-phase": phase, "data-allais-order": design.order, "data-allais-pair1-side": design.pair1Side, "data-allais-pair2-side": design.pair2Side }

    if (phase === "COMPLETE") return null

    if (phase === "DONE") {
        return <div ref={messageRef} tabIndex={-1} className="text-center text-xl font-semibold outline-none" role="status" {...rootData}>{material.saved}</div>
    }

    if (phase === "ENDED") {
        return <div ref={messageRef} tabIndex={-1} className="mx-auto max-w-xl text-center text-lg font-medium leading-relaxed outline-none" role="status" {...rootData}>{material.ended}</div>
    }

    if (phase === "CHECK") {
        return (
            <div className="w-full max-w-2xl space-y-4" {...rootData}>
                <p className="text-center text-sm font-medium text-muted-foreground">{material.comprehension.status}</p>
                <ComprehensionCheck<AllaisComprehensionValue>
                    question={material.comprehension.question}
                    options={ALLAIS_COMPREHENSION_VALUES.map((value) => ({ value, label: material.comprehension.options[value] }))}
                    correct={ALLAIS_COMPREHENSION_CORRECT}
                    correction={material.comprehension.correction}
                    confirmLabel={material.comprehension.confirm}
                    skipLabel={material.comprehension.skip}
                    skipAsOption
                    onDone={onComprehension}
                />
            </div>
        )
    }

    const pair = pairs[index]
    const shown = allaisOffersShown(pair, design)
    const options: Array<ChoiceCardOption<AllaisAnswer>> = [
        { value: "first", label: <OfferContent offer={shown[0]} material={material} /> },
        { value: "second", label: <OfferContent offer={shown[1]} material={material} /> },
        { value: "equal", label: material.equal },
        { value: "skipped", label: material.skip }
    ]

    return (
        <div key={pair} className="w-full max-w-3xl space-y-5" {...rootData} data-allais-pair={pair} data-allais-position={index + 1} data-allais-shown={shown.join("")}>
            <p className="text-center text-sm font-medium text-muted-foreground" data-allais-progress="">{material.progress(index === 0 ? 1 : 2)}</p>
            <h2 ref={headingRef} tabIndex={-1} id="allais-question" className="text-lg font-semibold leading-snug outline-none sm:text-xl">{material.question}</h2>
            <ChoiceCards<AllaisAnswer>
                options={options}
                value={selected}
                onChange={setSelected}
                labelledBy="allais-question"
                layout="stack"
                className="sm:grid-cols-2"
                cardClassName="items-stretch px-3 sm:px-4"
            />
            <div className="flex justify-center">
                <Button type="button" size="lg" disabled={selected === null} onClick={save} className="w-full sm:w-auto" data-allais-save="">{material.save}</Button>
            </div>
        </div>
    )
}

// --- the result -------------------------------------------------------------------

// a decision as the student made it: the chosen offer's full text, or the
// answer's own words ("Both equally attractive", skipped)
const ChoiceText = ({ choice, material }: { choice: string | null | undefined; material: AllaisMaterial }) => {
    if (choice === "A" || choice === "B" || choice === "C" || choice === "D") {
        return (
            <span className="block space-y-0.5">
                <span className="block font-semibold">{material.offerLabel(choice)}</span>
                {material.offers[choice].map((line) => <span key={line} className="block text-foreground/80">{line}</span>)}
            </span>
        )
    }
    if (choice === "equal") return <span className="block font-semibold">{material.result.equalAnswer}</span>
    if (choice === "skipped") return <span className="block font-semibold">{material.result.skippedAnswer}</span>
    return <span className="block">{NO_VALUE}</span>
}

// the two choices and their combination, the resolution on the same 100
// cases, then (a step later) the expected money values; no score, no
// praise, no label
const SummaryComp = ({ summary }: { summary: AllaisSummary }) => {
    const locale = useMaterialLocale("allais_choices")
    const material = getAllaisMaterial(locale)
    // class aggregates carry no strings: everything is optional here
    const values = summary as Partial<AllaisSummary>
    const passed = values.comprehension === "passed"
    const pair1 = values.pair1Choice ?? null
    const pair2 = values.pair2Choice ?? null
    return (
        <div className="space-y-5" data-allais-summary="">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{material.result.title}</p>
            {passed ? (
                <section className="space-y-3" data-allais-choices="">
                    <h3 className="text-base font-semibold text-foreground">{material.result.choicesTitle}</h3>
                    <dl className="grid gap-3 sm:grid-cols-2">
                        {([1, 2] as const).map((pair) => (
                            <div key={pair} className="rounded-2xl border border-border/80 p-3 text-sm" data-allais-choice={pair === 1 ? pair1 ?? "" : pair2 ?? ""}>
                                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{material.result.pairLabel(pair)}</dt>
                                <dd className="mt-1"><ChoiceText choice={pair === 1 ? pair1 : pair2} material={material} /></dd>
                            </div>
                        ))}
                    </dl>
                    {pair1 !== null && pair2 !== null && (
                        <p className="text-sm" data-allais-combination="">
                            <span className="font-semibold">{material.result.combinationLabel}: </span>
                            <span>{material.result.combination(pair1, pair2)}</span>
                        </p>
                    )}
                </section>
            ) : (
                <p className="text-sm text-foreground/80" data-allais-ended-note="">{material.result.endedNote}</p>
            )}
            <p className="text-sm text-foreground/80">{material.result.noScore}</p>
            <AllaisResolution material={material} variant="result" />
            <AllaisExpected material={material} />
        </div>
    )
}

// the projector's panel after the reveal, in two steps beside the table of the
// 100 cases: first the resolution's sentences, then (second step) the expected
// money values in their place; both fit a 1280 x 720 projector without
// scrolling
const ProjectorResolutionComp = () => {
    const locale = useMaterialLocale("allais_choices")
    const material = getAllaisMaterial(locale)
    const [open, setOpen] = useState(false)
    const panelId = "allais-expected-projector"
    return (
        <div className="grid gap-[3vmin] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]" data-allais-projector-panel="">
            <AllaisResolution material={material} variant="projector" sentences={false} />
            <section className="space-y-[2vmin]" data-allais-expected={open ? "open" : "closed"}>
                {open ? <ExpectedContent material={material} variant="projector" id={panelId} /> : <ResolutionSentences material={material} variant="projector" />}
                <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpen((value) => !value)}
                    className="text-[clamp(0.9rem,2vmin,1.4rem)]"
                    data-allais-expected-toggle=""
                >
                    {open ? material.expected.hide : material.expected.show}
                </Button>
            </section>
        </div>
    )
}

export const allaisChoicesTask: TaskNode<AllaisChoicesSettings, AllaisRecord, AllaisSummary> = {
    taskName: "allais_choices",
    taskVersion: ALLAIS_TASK_VERSION,
    displayName: "Two choices",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    ProjectorPanel: { label: "Resolution", labelKey: "pages.instructorSession.projector.taskPanel.allais_choices", Component: ProjectorResolutionComp },
    computeSummary: (records: AllaisRecord[]) => computeAllaisSummary(records),
    validateConfig: () => ({})
}
