"use client"

// Decisions about money (risky_lotteries, v0.20.1): the reflection effect
// after Kahneman and Tversky (1979) with imagined euro amounts, within
// persons. One question on probabilities first (ComprehensionCheck: 20 %,
// 50 %, 80 % in this order, worded with a loss; the correction after a wrong
// answer and the same question once more; a second wrong answer or a skip
// ends the run with a neutral sentence and "Continue", without decisions),
// then 14 decision pages in one seeded order (riskyLotteriesLogic.ts): the
// progress line, the question, the domain line, two offer cards side by side
// (a sure amount and a lottery with the same expected value; the verb, the
// amount, the cases, a 10 x 10 field and the other cases) and "Skip this
// decision" under them, all three one radio group (arrow keys move and
// choose, choiceCardsLogic.ts), "Save decision", the note, "End task". The
// server assigns the side of the sure card (sureSide); the cards never
// scale with the window. Cards and buttons answer 300 ms after a page's
// first painted frame; after "Save decision" the page stays empty for 400 ms
// (only the progress line). No time limit, no feedback, no way back. After
// the 14th decision one descriptive question on prior knowledge, then the
// closing line and the records.
//
// The first decision page's first painted frame sets the session run's
// repeat marker (repeatMarker.ts), and so does the end after a question that
// was not solved (the Allais rule): a later start in the same session run is
// a repeat, kept apart; /try has no marker. In a session the own result waits
// for the reveal; then the tiles, the pattern sentence, the six pairs, the
// expected-value sentence and the controls. The projector offers the
// "Resolution" panel after the reveal: the six pairs with their expected
// values, then a schematic value function. Material and every text:
// riskyLotteriesMaterials.ts; the instructions and the preview are English
// here with their German entries in runtimeCopy/de/risky_lotteries.ts.

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { cn } from "@/lib/utils"
import { ChoiceCards, type ChoiceCardOption } from "./ChoiceCards"
import { choiceCardsKeyTarget, choiceCardsTabStop } from "./choiceCardsLogic"
import { ComprehensionCheck, type ComprehensionOutcome } from "./ComprehensionCheck"
import { EndTaskControl, useEndTask } from "./EndTaskControl"
import { materialLangTagFor } from "./material/resolve"
import type { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { RISKY_LOTTERIES_TASK_VERSION, RL_PRIOR_ANSWERS, RL_STRUCTURE, RL_TIMING, type RiskyLotteriesSettings } from "./taskMetadata"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import {
    computeRiskyLotteriesSummary,
    rlAnswerOf,
    rlOffersInCardOrder,
    rlOrderFromSeed,
    rlSureSideFrom,
    type RlChoice,
    type RlRecord,
    type RlSummary,
    type RlSureSide
} from "./riskyLotteriesLogic"
import {
    RL_CELL_COLOURS,
    RL_COMPREHENSION_CORRECT,
    RL_COMPREHENSION_VALUES,
    RL_MATERIALS,
    getRlMaterial,
    rlArrayCells,
    rlItem,
    rlLanguage,
    type RlCellTone,
    type RlComprehensionValue,
    type RlItem,
    type RlMaterial,
    type RlOffer,
    type RlPriorAnswer,
    type RlTableCell
} from "./riskyLotteriesMaterials"

export type { RlRecord, RlSummary } from "./riskyLotteriesLogic"

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Decisions about money</h3>
        {/* the specification's introduction (German: verbatim, lower-case du) */}
        <p>You will make 14 decisions, each between two imagined offers involving money. In some decisions you receive money, in others you lose money; for a loss, imagine the amount would be taken from your own money. One offer always names a sure amount. In the other, the amount depends on chance, drawn once. Read both offers and each time choose the one you would rather have. There is no time limit and no going back. No money is paid out or taken away. First comes a short question about probabilities, and one more short question at the end.</p>
        <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
            <div className="space-y-2 text-center">
                <div className="border-b border-primary/20 pb-1 font-bold">How to answer</div>
                <div className="mt-2 text-sm">Tap or click an offer, then Save decision. You can also skip a decision.</div>
            </div>
        </div>
        <p className="text-sm italic text-muted-foreground">One question, 14 decisions, one final question</p>
    </div>
)

// --- the 10 x 10 field -----------------------------------------------------------

// 100 cells of 8 CSS px with 1-px gaps (89 x 89 px) on a white panel with a
// 4-px margin (97 x 97 px), filled row by row from the top left; below a
// 320-px window 7-px cells (87 x 87 px). The same in both themes and under
// forced colours; it only repeats what the text says, so screen readers skip it
const IconArray = ({ cells, offer }: { cells: readonly RlCellTone[]; offer?: RlOffer }) => (
    <span
        className="inline-grid shrink-0 grid-cols-[repeat(10,7px)] gap-px rounded-[3px] bg-white p-1 [forced-color-adjust:none] min-[320px]:grid-cols-[repeat(10,8px)]"
        aria-hidden="true"
        data-rl-array={offer ?? ""}
        data-rl-dark={cells.filter((tone) => tone === "dark").length}
        data-rl-white={cells.filter((tone) => tone === "white").length}
        data-rl-grey={cells.filter((tone) => tone === "grey").length}
    >
        {cells.map((tone, index) => (
            <span
                key={index}
                className="block h-[7px] w-[7px] border min-[320px]:h-[8px] min-[320px]:w-[8px]"
                style={{ backgroundColor: RL_CELL_COLOURS[tone].fill, borderColor: RL_CELL_COLOURS[tone].stroke }}
                data-rl-cell={tone}
            />
        ))}
    </span>
)

// two neutral cards without any amount, one field full and one half filled
const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
        <div className="grid w-full grid-cols-2 gap-2" aria-hidden="true" data-rl-preview="">
            {[100, 50].map((dark) => (
                <div key={dark} className="flex flex-col items-center gap-2 rounded-2xl border-2 border-border bg-card px-2 py-3">
                    <div className="h-1.5 w-3/5 rounded-full bg-muted" />
                    <IconArray cells={Array.from({ length: 100 }, (_, index) => (index < dark ? "dark" : "white"))} />
                    <div className="h-1.5 w-4/5 rounded-full bg-muted" />
                </div>
            ))}
        </div>
        <div className="text-sm text-muted-foreground">Two offers per decision</div>
    </div>
)

// --- a decision page ---------------------------------------------------------------

// the selection mark of every answer: an empty circle, or a circle with a dot
// (never colour alone); in the text colour, so forced colours keep it
const RadioMark = ({ checked }: { checked: boolean }) => (
    <svg width={18} height={18} viewBox="0 0 18 18" aria-hidden="true" className="shrink-0 text-foreground" data-rl-mark={checked ? "checked" : "empty"}>
        <circle cx={9} cy={9} r={7.5} fill="none" stroke="currentColor" strokeWidth={1.5} />
        {checked && <circle cx={9} cy={9} r={4} fill="currentColor" />}
    </svg>
)

// a line of a card that keeps the height of the same line on the other card
// (an invisible copy of it in the same grid cell), so both fields stand level
const PairedLine = ({ text, other, className, data }: { text: string; other: string; className: string; data: string }) => (
    <span className={cn("grid w-full", className)} data-rl-line={data}>
        <span className="col-start-1 row-start-1">{text}</span>
        <span className="invisible col-start-1 row-start-1" aria-hidden="true" data-rl-ghost="">{other}</span>
    </span>
)

const OfferContent = ({ item, offer, otherOffer, material, checked }: { item: RlItem; offer: RlOffer; otherOffer: RlOffer; material: RlMaterial; checked: boolean }) => {
    const text = material.card(item, offer)
    const other = material.card(item, otherOffer)
    return (
        <span className="flex w-full flex-col items-center gap-0.5 text-center" data-rl-offer={offer}>
            <span className="flex h-[18px] w-full justify-start">
                <RadioMark checked={checked} />
            </span>
            <span className="text-[14px] leading-snug text-foreground/80" data-rl-line="verb">{text.verb}</span>
            <span className="whitespace-nowrap text-[28px] font-semibold leading-none tabular-nums" data-rl-line="amount">{text.amount}</span>
            <PairedLine text={text.cases} other={other.cases} className="text-[15px] leading-[1.35]" data="cases" />
            <span className="py-0.5">
                <IconArray cells={rlArrayCells(item, offer)} offer={offer} />
            </span>
            <PairedLine text={text.rest} other={other.rest} className="text-[15px] leading-[1.35] text-foreground/80" data="rest" />
        </span>
    )
}

const ANSWERS: readonly RlChoice[] = ["first", "second", "skip"]
const OPTION_CLASS = "relative w-full rounded-2xl border-2 text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed"
// hover only where a pointer hovers (a tapped phone keeps the hover on the spot)
const OPTION_IDLE_CLASS = "border-border bg-card [@media(hover:hover)]:hover:border-primary/50"
// the selected answer: the primary border and background and a 3-px ring
const OPTION_SELECTED_CLASS = "border-primary bg-primary/10 shadow-[0_0_0_3px_hsl(var(--primary))]"

// one radio group: the first (left) card, the second (right) card and "Skip
// this decision"; a roving tab stop, the arrow keys move and choose
// (wrapping), Home / End, Enter and Space choose the answer in focus
// (choiceCardsLogic.ts); a key held down (auto-repeat) does nothing
const OfferOptions = ({ item, sureSide, value, onChoose, labelledBy, describedBy, material }: {
    item: RlItem
    sureSide: RlSureSide
    value: RlChoice | null
    onChoose: (choice: RlChoice) => void
    labelledBy: string
    describedBy: string
    material: RlMaterial
}) => {
    const refs = useRef<Array<HTMLButtonElement | null>>([])
    const enabled = ANSWERS.map(() => true)
    const selectedIndex = value === null ? -1 : ANSWERS.indexOf(value)
    const tabStop = choiceCardsTabStop(enabled, selectedIndex)
    const offers = rlOffersInCardOrder(sureSide)
    // LANG-8: the two cards are material (English on a French page); the skip answer is interface text
    const lang = materialLangTagFor("risky_lotteries", material.language)
    const choose = (index: number) => {
        const answer = ANSWERS[index]
        if (answer && answer !== value) onChoose(answer)
    }
    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const focused = refs.current.findIndex((element) => element !== null && element === event.target)
        const target = choiceCardsKeyTarget(event, focused >= 0 ? focused : selectedIndex, enabled)
        if (target === null) return
        event.preventDefault()
        if (event.repeat) return
        refs.current[target]?.focus()
        choose(target)
    }
    const onKeyUp = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === " " || event.key === "Spacebar") event.preventDefault()
    }
    return (
        <div role="radiogroup" aria-labelledby={labelledBy} aria-describedby={describedBy} onKeyDown={onKeyDown} onKeyUp={onKeyUp} className="grid grid-cols-2 gap-2 sm:gap-3" data-rl-options="">
            {ANSWERS.map((answer, index) => {
                const selected = index === selectedIndex
                const offer = answer === "skip" ? null : offers[answer === "first" ? 0 : 1]
                const otherOffer = offer === null ? null : offers[answer === "first" ? 1 : 0]
                return (
                    <button
                        key={answer}
                        ref={(element) => {
                            refs.current[index] = element
                        }}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={offer === null ? undefined : material.card(item, offer).spoken}
                        lang={offer === null ? undefined : lang}
                        tabIndex={index === tabStop ? 0 : -1}
                        onClick={() => {
                            refs.current[index]?.focus()
                            choose(index)
                        }}
                        className={cn(
                            OPTION_CLASS,
                            selected ? OPTION_SELECTED_CLASS : OPTION_IDLE_CLASS,
                            offer === null
                                ? "col-span-2 flex min-h-12 items-center justify-center gap-2 px-3 py-2 text-center text-[15px] font-medium leading-snug sm:text-base"
                                : "flex items-start justify-center p-2.5"
                        )}
                        data-rl-answer={answer}
                        data-rl-answer-offer={offer ?? "skip"}
                        data-rl-selected={selected ? "" : undefined}
                    >
                        {offer === null || otherOffer === null ? (
                            <>
                                <RadioMark checked={selected} />
                                <span>{material.skip}</span>
                            </>
                        ) : (
                            <OfferContent item={item} offer={offer} otherOffer={otherOffer} material={material} checked={selected} />
                        )}
                    </button>
                )
            })}
        </div>
    )
}

function ignoreRepeat(event: React.KeyboardEvent) {
    if (event.repeat) event.preventDefault()
}

const DecisionPage = ({ position, item, sureSide, material, blank, locked, headingRef, onFirstFrame, onSave }: {
    position: number
    item: RlItem
    sureSide: RlSureSide
    material: RlMaterial
    // the 400 ms after the save: the page is empty (the runner's progress
    // line above it stays)
    blank: boolean
    // the end dialog is open: no answer, no save
    locked: boolean
    headingRef: React.RefObject<HTMLHeadingElement | null>
    onFirstFrame: (shownAt: number) => void
    onSave: (choice: RlChoice, shownAt: number, savedAt: number) => void
}) => {
    const idBase = useId()
    const questionId = `${idBase}-question`
    const domainId = `${idBase}-domain`
    const [selected, setSelected] = useState<RlChoice | null>(null)
    const [armed, setArmed] = useState(false)
    const shownAtRef = useRef<number | null>(null)
    const savedRef = useRef(false)
    const onFirstFrameRef = useRef(onFirstFrame)

    useEffect(() => {
        onFirstFrameRef.current = onFirstFrame
    }, [onFirstFrame])

    // the page appears: it opens at its top (a phone keeps the scroll position
    // of the page before, whose Save button sits at its foot; scrollIntoView
    // would put the progress line under the sticky header) and the question
    // takes the focus; the time counts from the cards' first painted frame,
    // and cards and buttons answer 300 ms after it
    useEffect(() => {
        if (window.scrollY > 0) window.scrollTo(0, 0)
        headingRef.current?.focus({ preventScroll: true })
        let armTimer: ReturnType<typeof setTimeout> | null = null
        const frame = requestAnimationFrame(() => {
            const now = performance.now()
            shownAtRef.current = now
            onFirstFrameRef.current(now)
            armTimer = setTimeout(() => setArmed(true), RL_TIMING.ARM_MS)
        })
        return () => {
            cancelAnimationFrame(frame)
            if (armTimer !== null) clearTimeout(armTimer)
        }
    }, [headingRef])

    const isArmed = () => shownAtRef.current !== null && performance.now() - shownAtRef.current >= RL_TIMING.ARM_MS
    const open = !blank && !locked

    const choose = (choice: RlChoice) => {
        if (!open || savedRef.current || !isArmed()) return
        setSelected(choice)
    }

    const save = () => {
        if (!open || savedRef.current || selected === null || !isArmed() || shownAtRef.current === null) return
        savedRef.current = true
        onSave(selected, shownAtRef.current, performance.now())
    }

    return (
        <div className="flex w-full flex-col gap-2" data-rl-page={position} data-rl-item={item.id} data-rl-domain={item.domain} data-rl-armed={armed ? "true" : "false"} data-rl-blank={blank ? "true" : "false"}>
            <div className={cn("flex w-full flex-col gap-2", blank && "invisible")} inert={blank || undefined} aria-hidden={blank || undefined} data-rl-page-body="">
                <h2 ref={headingRef} id={questionId} tabIndex={-1} className="text-center text-lg font-semibold leading-snug outline-none" data-rl-question="">{material.question}</h2>
                <p id={domainId} className="text-center text-[15px] font-bold leading-snug" data-rl-domain-line="">{material.domainLine[item.domain]}</p>
                <OfferOptions item={item} sureSide={sureSide} value={selected} onChoose={choose} labelledBy={questionId} describedBy={domainId} material={material} />
                <div className="flex justify-center">
                    <Button type="button" size="lg" disabled={selected === null || locked} onKeyDown={ignoreRepeat} onClick={save} className="min-h-[44px] w-full sm:w-auto" data-rl-save="">{material.save}</Button>
                </div>
                <p className="text-center text-xs leading-relaxed text-muted-foreground" data-rl-note="">{material.note}</p>
            </div>
        </div>
    )
}

// --- the final question -------------------------------------------------------------

const PriorPage = ({ material, onDone }: { material: RlMaterial; onDone: (answer: RlPriorAnswer, ms: number) => void }) => {
    const idBase = useId()
    const questionId = `${idBase}-prior`
    const [answer, setAnswer] = useState<RlPriorAnswer | null>(null)
    const [armed, setArmed] = useState(false)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const shownAtRef = useRef<number | null>(null)
    const doneRef = useRef(false)

    useEffect(() => {
        if (window.scrollY > 0) window.scrollTo(0, 0)
        headingRef.current?.focus({ preventScroll: true })
        let armTimer: ReturnType<typeof setTimeout> | null = null
        const frame = requestAnimationFrame(() => {
            shownAtRef.current = performance.now()
            armTimer = setTimeout(() => setArmed(true), RL_TIMING.ARM_MS)
        })
        return () => {
            cancelAnimationFrame(frame)
            if (armTimer !== null) clearTimeout(armTimer)
        }
    }, [])

    const isArmed = () => shownAtRef.current !== null && performance.now() - shownAtRef.current >= RL_TIMING.ARM_MS

    const save = () => {
        if (answer === null || doneRef.current || !isArmed() || shownAtRef.current === null) return
        doneRef.current = true
        onDone(answer, Math.max(0, Math.round(performance.now() - shownAtRef.current)))
    }

    const options: Array<ChoiceCardOption<RlPriorAnswer>> = RL_PRIOR_ANSWERS.map((value) => ({ value, label: material.prior.options[value] }))

    return (
        <div className="flex w-full flex-col gap-4" data-rl-prior="" data-rl-armed={armed ? "true" : "false"}>
            <h2 ref={headingRef} id={questionId} tabIndex={-1} className="text-lg font-semibold leading-snug outline-none" data-rl-question="">{material.prior.question}</h2>
            <ChoiceCards<RlPriorAnswer>
                options={options}
                value={answer}
                onChange={(value) => {
                    if (!isArmed() || doneRef.current) return
                    setAnswer(value)
                }}
                labelledBy={questionId}
                layout="stack"
            />
            <div className="flex justify-center">
                <Button type="button" size="lg" disabled={answer === null} onKeyDown={ignoreRepeat} onClick={save} className="min-h-[44px] w-full sm:w-auto" data-rl-prior-save="">{material.prior.save}</Button>
            </div>
        </div>
    )
}

// --- the runner -------------------------------------------------------------------

type Phase = "CHECK" | "ENDED" | "DECIDE" | "PRIOR" | "DONE" | "COMPLETE"

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: RiskyLotteriesSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: RlRecord[]) => void
}) => {
    const locale = useMaterialLocale("risky_lotteries")
    // the session's material language, else the interface language, at the
    // start decides the material for the whole run (v0.25)
    const [language] = useState(() => rlLanguage(locale))
    const material = RL_MATERIALS[language]
    // the order of the 14 decisions from one seed per run
    const [seed] = useState(() => drawSeed())
    const order = useMemo(() => rlOrderFromSeed(seed), [seed])
    // the side of the sure card: the server's level, kept for the run (/try draws)
    const [sureSide] = useState(() => rlSureSideFrom(assignment))
    const markerKey = repeatMarkerKey("risky_lotteries", runContext)
    // a later start on this device in the same session run (/try has no marker)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const endTask = useEndTask()

    const [phase, setPhase] = useState<Phase>("CHECK")
    const [index, setIndex] = useState(0)
    const [blank, setBlank] = useState(false)
    const [endedArmed, setEndedArmed] = useState(false)

    const recordsRef = useRef<RlRecord[]>([])
    const phaseRef = useRef<Phase>("CHECK")
    const firstShownRef = useRef<number | null>(null)
    const lastSavedRef = useRef<number | null>(null)
    const savedCountRef = useRef(0)
    const finishedRef = useRef(false)
    const blankTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const headingRef = useRef<HTMLHeadingElement | null>(null)
    const messageRef = useRef<HTMLParagraphElement>(null)
    const continueRef = useRef<HTMLButtonElement>(null)
    const endedArmedAtRef = useRef(Number.POSITIVE_INFINITY)
    const onCompleteRef = useRef(onComplete)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    useEffect(() => () => {
        if (blankTimerRef.current !== null) clearTimeout(blankTimerRef.current)
    }, [])

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        setPhase(next)
    }, [])

    // the end record, then the run's records (once)
    const finish = useCallback((aborted: boolean) => {
        if (finishedRef.current) return
        finishedRef.current = true
        const until = aborted ? performance.now() : lastSavedRef.current
        recordsRef.current = [...recordsRef.current, {
            kind: "end",
            seed,
            order: order.join(","),
            language,
            materialVersion: material.materialVersion,
            sureSide,
            repeat,
            aborted,
            abortPhase: aborted ? "decisions" : null,
            durationSec: firstShownRef.current !== null && until !== null ? Math.max(0, Math.round((until - firstShownRef.current) / 1000)) : null,
            timestampIso: new Date().toISOString()
        }]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [go, language, material.materialVersion, order, repeat, seed, sureSide])

    const onComprehension = useCallback((result: ComprehensionOutcome<RlComprehensionValue>) => {
        recordsRef.current = [...recordsRef.current, { kind: "comprehension", isPractice: true, ...result, timestampIso: new Date().toISOString() }]
        if (result.outcome === "passed") {
            reportTaskProgress(0, RL_STRUCTURE.DECISIONS)
            go("DECIDE")
            return
        }
        // the question was not solved: a later start in this session run is
        // a repeat (kept apart), so this run stays the device's run
        setRepeatMarker(markerKey)
        go("ENDED")
    }, [go, markerKey])

    // the neutral end after the question: its button takes the focus and
    // answers 300 ms after the screen's first painted frame
    useEffect(() => {
        if (phase !== "ENDED") return
        continueRef.current?.focus({ preventScroll: true })
        let armTimer: ReturnType<typeof setTimeout> | null = null
        const frame = requestAnimationFrame(() => {
            endedArmedAtRef.current = performance.now() + RL_TIMING.ARM_MS
            armTimer = setTimeout(() => setEndedArmed(true), RL_TIMING.ARM_MS)
        })
        return () => {
            cancelAnimationFrame(frame)
            if (armTimer !== null) clearTimeout(armTimer)
        }
    }, [phase])

    const onEndedContinue = () => {
        if (phaseRef.current !== "ENDED" || performance.now() < endedArmedAtRef.current) return
        finish(false)
    }

    // a decision page's first painted frame: the first one marks the device
    // for the session run (the offers have been seen)
    const onFirstFrame = useCallback((shownAt: number) => {
        if (firstShownRef.current === null) {
            firstShownRef.current = shownAt
            setRepeatMarker(markerKey)
        }
    }, [markerKey])

    const onSave = useCallback((choice: RlChoice, shownAt: number, savedAt: number) => {
        if (phaseRef.current !== "DECIDE" || endTask.stateRef.current.open || endTask.stateRef.current.confirmed) return
        const item = rlItem(order[index])
        recordsRef.current = [...recordsRef.current, {
            kind: "decision",
            index: index + 1,
            item: item.id,
            domain: item.domain,
            check: item.check,
            sureSide,
            answer: rlAnswerOf(choice, sureSide),
            rtMs: Math.max(0, Math.round(savedAt - shownAt)),
            timestampIso: new Date().toISOString()
        }]
        lastSavedRef.current = savedAt
        savedCountRef.current += 1
        reportTaskProgress(savedCountRef.current, RL_STRUCTURE.DECISIONS)
        // 400 ms of empty page, then the next decision or the final question
        setBlank(true)
        blankTimerRef.current = setTimeout(() => {
            blankTimerRef.current = null
            setBlank(false)
            if (index + 1 < RL_STRUCTURE.DECISIONS) setIndex(index + 1)
            else go("PRIOR")
        }, RL_TIMING.BETWEEN_MS)
    }, [endTask.stateRef, go, index, order, sureSide])

    const onPriorDone = useCallback((answer: RlPriorAnswer, ms: number) => {
        recordsRef.current = [...recordsRef.current, { kind: "prior", isPractice: true, answer, ms, timestampIso: new Date().toISOString() }]
        go("DONE")
    }, [go])

    // the closing line takes the focus (a screen reader announces it), then the records
    useEffect(() => {
        if (phase !== "DONE") return
        messageRef.current?.focus({ preventScroll: true })
        const timer = setTimeout(() => finish(false), RL_TIMING.DONE_MS)
        return () => clearTimeout(timer)
    }, [finish, phase])

    // "End task": no timed trials, so the dialog opens at once
    const onRequestEnd = () => {
        if (phaseRef.current !== "DECIDE" || blank) return
        endTask.request(false, "decisions")
    }
    const onConfirmEnd = () => {
        endTask.confirm()
        if (blankTimerRef.current !== null) clearTimeout(blankTimerRef.current)
        finish(true)
    }

    if (phase === "COMPLETE") return null

    const rootData = { "data-rl-phase": phase, "data-rl-language": language, "data-rl-sure-side": sureSide, "data-rl-order": order.join(","), "data-rl-repeat": repeat ? "true" : "false" }

    return (
        <div className="flex w-full max-w-xl flex-col gap-4" {...rootData}>
            {phase === "CHECK" && (
                <div className="flex w-full flex-col gap-3" data-rl-check="">
                    <p className="text-center text-sm font-medium text-muted-foreground" data-rl-check-status="">{material.comprehension.status}</p>
                    <ComprehensionCheck<RlComprehensionValue>
                        question={material.comprehension.question}
                        options={RL_COMPREHENSION_VALUES.map((value) => ({ value, label: material.comprehension.options[value] }))}
                        correct={RL_COMPREHENSION_CORRECT}
                        correction={material.comprehension.correction}
                        confirmLabel={material.comprehension.confirm}
                        skipLabel={material.comprehension.skip}
                        skipAsOption
                        onDone={onComprehension}
                    />
                </div>
            )}

            {phase === "ENDED" && (
                <div className="flex flex-col items-center gap-4 text-center" data-rl-ended="" data-rl-armed={endedArmed ? "true" : "false"}>
                    <p role="status" className="text-lg font-semibold leading-relaxed">{material.ended}</p>
                    <Button ref={continueRef} type="button" size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onEndedContinue} data-rl-continue="">{material.continueLabel}</Button>
                </div>
            )}

            {/* the progress line is one status element from the first decision
                to the final question, and only its text changes ("Decision 2
                of 14" ... "One last question"), so a screen reader announces
                every new page: a live region mounted together with its text is
                not announced reliably, and the question reads the same on all
                14 pages. It stays visible during the 400 ms blank */}
            {(phase === "DECIDE" || phase === "PRIOR") && (
                <div className={cn("flex w-full flex-col", phase === "DECIDE" ? "gap-2" : "gap-4")} data-rl-steps="">
                    <p role="status" className="text-center text-sm font-medium text-muted-foreground" data-rl-progress="">{phase === "DECIDE" ? material.progress(index + 1) : material.prior.status}</p>
                    {phase === "DECIDE" ? (
                        <DecisionPage
                            key={index}
                            position={index + 1}
                            item={rlItem(order[index])}
                            sureSide={sureSide}
                            material={material}
                            blank={blank}
                            locked={endTask.state.open || endTask.state.confirmed}
                            headingRef={headingRef}
                            onFirstFrame={onFirstFrame}
                            onSave={onSave}
                        />
                    ) : (
                        <PriorPage material={material} onDone={onPriorDone} />
                    )}
                </div>
            )}

            {phase === "DONE" && (
                <p ref={messageRef} tabIndex={-1} role="status" className="text-center text-xl font-semibold outline-none" data-rl-done="">{material.saved}</p>
            )}

            {/* "End task" under every decision page (not on the question before
                them, not on the final question: every decision is saved by then);
                "Continue deciding" gives the focus back to the question (Lane C6) */}
            <EndTaskControl
                hidden={phase !== "DECIDE" || blank}
                label={material.end.label}
                question={material.end.question}
                continueLabel={material.end.continueLabel}
                confirmLabel={material.end.confirm}
                state={endTask.state}
                onRequest={onRequestEnd}
                onCancel={endTask.cancel}
                onConfirm={onConfirmEnd}
                armMs={RL_TIMING.ARM_MS}
                returnFocusRef={headingRef}
            />
        </div>
    )
}

// --- the result -------------------------------------------------------------------

const cellOf = (code: string | undefined): RlTableCell => (code === "R" ? "lottery" : code === "S" ? "sure" : code === "-" ? "skipped" : "notReached")

// a count and its German "-mal" never break apart ("2-mal"); the text stays as it is
const KeepCounts = ({ text }: { text: string }) => (
    <>
        {text.split(/(\d+-mal)/).map((part, index) => (index % 2 === 1 ? <span key={index} className="whitespace-nowrap">{part}</span> : <React.Fragment key={index}>{part}</React.Fragment>))}
    </>
)

// the student's own result: the real name, the tiles, the pattern sentence,
// the six pairs as a gain and as a loss, the expected values and the
// controls, then the notes; no score, no label (the result hint follows from
// the library). Class aggregates carry no strings: everything is optional
const SummaryComp = ({ summary }: { summary: RlSummary; shared?: boolean }) => {
    const locale = useMaterialLocale("risky_lotteries")
    const material = getRlMaterial(locale)
    const values = summary as Partial<RlSummary>
    const passed = values.comprehension === "passed"
    const notSolved = values.comprehension === "failed" || values.comprehension === "skipped"
    const number = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : null)
    const gainValid = number(values.gainValid) ?? 0
    const lossValid = number(values.lossValid) ?? 0
    const difference = number(values.reflectionDiff)
    const controlSkips = [values.checkGain, values.checkLoss].filter((code) => code === "-").length
    const gainChoices = typeof values.gainChoices === "string" ? values.gainChoices : ""
    const lossChoices = typeof values.lossChoices === "string" ? values.lossChoices : ""
    const tooFew = passed && (gainValid < RL_STRUCTURE.MIN_VALID_PER_DOMAIN || lossValid < RL_STRUCTURE.MIN_VALID_PER_DOMAIN)
    return (
        <div className="space-y-4" data-rl-summary="">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground" data-rl-result-title="">{material.result.title}</p>
            {values.repeat === true && <p className="text-sm font-medium leading-relaxed text-foreground" data-rl-personal="repeat">{material.result.repeat}</p>}
            {notSolved && <p className="text-sm font-medium leading-relaxed text-foreground" data-rl-personal="notSolved">{material.result.notSolved}</p>}
            {passed && (
                <SummaryGrid>
                    <SummaryTile label={material.result.gainsTile} value={gainValid > 0 ? material.result.ofCount(number(values.gainRisky) ?? 0, gainValid) : null} />
                    <SummaryTile label={material.result.lossesTile} value={lossValid > 0 ? material.result.ofCount(number(values.lossRisky) ?? 0, lossValid) : null} />
                    <SummaryTile label={material.result.differenceTile} value={difference === null ? null : material.result.points(difference)} unit={material.result.pointsUnit} emphasis />
                </SummaryGrid>
            )}
            {passed && values.gainTendency && values.lossTendency && (
                <p className="text-sm leading-relaxed text-foreground" data-rl-pattern="">{material.result.pattern(values.gainTendency, values.lossTendency)}</p>
            )}
            {/* one wrapping label column and two narrow answer columns: no
                horizontal scrolling down to a 300-px phone */}
            <table className="w-full border-collapse text-[13px] min-[360px]:text-sm" data-rl-pairs="">
                <caption className="sr-only">{material.result.tableCaption}</caption>
                <thead>
                    <tr className="border-b border-border/80 text-left align-bottom text-xs text-muted-foreground">
                        <th scope="col" className="py-1 pr-2 font-medium">{material.result.tableHeader.pair}</th>
                        <th scope="col" className="py-1 pr-2 font-medium">{material.result.tableHeader.gain}</th>
                        <th scope="col" className="py-1 font-medium">{material.result.tableHeader.loss}</th>
                    </tr>
                </thead>
                <tbody>
                    {Array.from({ length: RL_STRUCTURE.PAIRS }, (_, pairIndex) => (
                        <tr key={pairIndex} className="border-b border-border/50 align-top" data-rl-pair-row={pairIndex + 1}>
                            <th scope="row" className="py-1.5 pr-2 text-left font-normal leading-snug">{material.result.pairLabel(pairIndex + 1)}</th>
                            <td className="whitespace-nowrap py-1.5 pr-2 font-medium" data-rl-cell-gain={gainChoices[pairIndex] ?? ""}>{material.result.cell[cellOf(gainChoices[pairIndex])]}</td>
                            <td className="whitespace-nowrap py-1.5 font-medium" data-rl-cell-loss={lossChoices[pairIndex] ?? ""}>{material.result.cell[cellOf(lossChoices[pairIndex])]}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <p className="text-sm leading-relaxed text-foreground" data-rl-expected="">{material.result.expectedValue}</p>
            {passed && values.skipped !== true && (
                <p className="text-sm leading-relaxed text-foreground/85" data-rl-controls=""><KeepCounts text={material.result.controls(number(values.checksPassed) ?? 0, number(values.checksFailed) ?? 0, controlSkips)} /></p>
            )}
            {values.checksFailed === 2 && <p className="rounded-xl bg-muted/40 px-3 py-2 text-sm" data-rl-note="checksOut">{material.result.checksOut}</p>}
            {/* an early end after at least one saved decision, an end before
                the first one (nothing stands above), or too few decisions */}
            {values.endedEarly === true
                ? <p className="rounded-xl bg-muted/40 px-3 py-2 text-sm" data-rl-note="endedEarly">{material.result.endedEarly}</p>
                : values.aborted === true && values.skipped === true
                    ? <p className="rounded-xl bg-muted/40 px-3 py-2 text-sm" data-rl-note="endedBefore">{material.result.endedBefore}</p>
                    : tooFew && <p className="rounded-xl bg-muted/40 px-3 py-2 text-sm" data-rl-note="tooFew">{material.result.tooFew}</p>}
        </div>
    )
}

// --- the projector's resolution -------------------------------------------------------

// the schematic value function v(x) = sign(x) * |x|^0.6, symmetric (no loss
// aversion drawn), with marks at -80, -40, 40 and 80 euros; in the text
// colour (forced colours keep it)
const VF = { width: 320, height: 220, originX: 160, originY: 110, perEuro: 1.4, top: 90 }
const vfX = (euros: number) => VF.originX + (euros * VF.perEuro)
const vfValue = (euros: number) => Math.sign(euros) * (Math.abs(euros) ** 0.6)
const vfY = (euros: number) => VF.originY - ((vfValue(euros) / (100 ** 0.6)) * VF.top)

const ValueFunction = ({ material, id }: { material: RlMaterial; id?: string }) => {
    const points = Array.from({ length: 101 }, (_, step) => -100 + (step * 2)).map((euros) => `${vfX(euros).toFixed(1)},${vfY(euros).toFixed(1)}`).join(" ")
    const marks = [-80, -40, 40, 80]
    return (
        <svg id={id} viewBox={`0 0 ${VF.width} ${VF.height}`} className="block h-auto max-h-[30vh] w-full max-w-[480px] text-slate-900 [forced-color-adjust:auto]" role="img" aria-label={`${material.panel.axis.value} · ${material.panel.axis.outcome}`} data-rl-value-function="">
            <defs>
                <marker id="rl-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0,0 L8,4 L0,8 z" fill="currentColor" />
                </marker>
            </defs>
            {/* the axes */}
            <line x1={12} y1={VF.originY} x2={310} y2={VF.originY} stroke="currentColor" strokeWidth={1.5} markerEnd="url(#rl-arrow)" />
            <line x1={VF.originX} y1={208} x2={VF.originX} y2={10} stroke="currentColor" strokeWidth={1.5} markerEnd="url(#rl-arrow)" />
            {/* the marks: a dotted line from the axis to the curve (for a loss
                from below its amount, so the line never crosses the label), a
                dot, the amount under the axis */}
            {marks.map((euros) => (
                <g key={euros}>
                    <line x1={vfX(euros)} y1={euros < 0 ? VF.originY + 24 : VF.originY} x2={vfX(euros)} y2={vfY(euros)} stroke="currentColor" strokeWidth={1} strokeDasharray="2 3" opacity={0.6} />
                    <line x1={vfX(euros)} y1={VF.originY - 4} x2={vfX(euros)} y2={VF.originY + 4} stroke="currentColor" strokeWidth={1.5} />
                    <circle cx={vfX(euros)} cy={vfY(euros)} r={3} fill="currentColor" />
                    <text x={vfX(euros)} y={VF.originY + 18} textAnchor="middle" fontSize={12} fill="currentColor">{material.euros(euros)}</text>
                </g>
            ))}
            <polyline points={points} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinejoin="round" data-rl-curve="" />
            <text x={14} y={VF.originY - 8} textAnchor="start" fontSize={13} fontWeight={600} fill="currentColor">{material.panel.axis.loss}</text>
            <text x={306} y={VF.originY - 8} textAnchor="end" fontSize={13} fontWeight={600} fill="currentColor">{material.panel.axis.gain}</text>
            <text x={306} y={VF.originY + 38} textAnchor="end" fontSize={12} fill="currentColor">{material.panel.axis.outcome}</text>
            <text x={VF.originX + 8} y={18} textAnchor="start" fontSize={12} fill="currentColor">{material.panel.axis.value}</text>
        </svg>
    )
}

// the projector's panel after the reveal, in two steps beside the table of
// the six pairs: first the sentences on the expected values and the
// controls, then (the button) the value function with its text in their
// place; both fit a 1280 x 720 projector in two columns without scrolling
const ProjectorResolutionComp = () => {
    const locale = useMaterialLocale("risky_lotteries")
    const material = getRlMaterial(locale)
    const [open, setOpen] = useState(false)
    const panelId = useId()
    return (
        <div className="grid gap-[3vmin] text-[clamp(0.85rem,1.8vmin,1.3rem)] leading-snug text-slate-800 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]" data-rl-panel="" data-rl-panel-step={open ? "2" : "1"}>
            <section className="min-w-0 space-y-[1.5vmin]" data-rl-panel-table="">
                <h3 className="text-[clamp(1.1rem,2.8vmin,2rem)] font-semibold text-slate-900">{material.panel.title}</h3>
                <table className="w-full border-collapse tabular-nums text-slate-900">
                    <thead>
                        <tr className="border-b border-slate-300 text-left align-bottom text-slate-600">
                            <th scope="col" className="py-[0.6vmin] pr-[1.5vmin] font-medium">{material.panel.columns.lottery}</th>
                            <th scope="col" className="py-[0.6vmin] pr-[1.5vmin] font-medium">{material.panel.columns.sure}</th>
                            <th scope="col" className="py-[0.6vmin] font-medium">{material.panel.columns.expected}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {Array.from({ length: RL_STRUCTURE.PAIRS }, (_, pairIndex) => (
                            <tr key={pairIndex} className="border-b border-slate-200" data-rl-panel-row={pairIndex + 1}>
                                <td className="py-[0.8vmin] pr-[1.5vmin]">{material.panel.lotteryText(pairIndex + 1)}</td>
                                <td className="whitespace-nowrap py-[0.8vmin] pr-[1.5vmin]">{material.euros(rlItem(`g${pairIndex + 1}` as RlItem["id"]).sure)}</td>
                                <td className="whitespace-nowrap py-[0.8vmin]">{material.panel.formula(pairIndex + 1)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
            <section className="min-w-0 space-y-[2vmin]" data-rl-panel-steps="">
                <div id={panelId} className="space-y-[1.5vmin]">
                    {open ? (
                        <>
                            <ValueFunction material={material} />
                            <p className="text-slate-800" data-rl-panel-text="">{material.panel.text}</p>
                        </>
                    ) : (
                        material.panel.stepOne.map((sentence) => <p key={sentence} className="text-slate-800" data-rl-panel-sentence="">{sentence}</p>)
                    )}
                </div>
                <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpen((value) => !value)}
                    className="text-[clamp(0.9rem,2vmin,1.4rem)]"
                    data-rl-panel-toggle=""
                >
                    {open ? material.panel.hide : material.panel.show}
                </Button>
            </section>
        </div>
    )
}

export const riskyLotteriesTask: TaskNode<RiskyLotteriesSettings, RlRecord, RlSummary> = {
    taskName: "risky_lotteries",
    taskVersion: RISKY_LOTTERIES_TASK_VERSION,
    displayName: "Decisions about money",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    ProjectorPanel: { label: "Resolution", labelKey: "pages.instructorSession.projector.taskPanel.risky_lotteries", Component: ProjectorResolutionComp },
    computeSummary: (records: RlRecord[]) => computeRiskyLotteriesSummary(records),
    validateConfig: () => ({})
}
