"use client"

// Card sorting, taskVersion 2.1: a classic Wisconsin/Berg-type card sort
// after Grant & Berg (1948). Picture cards (1-4 identical shapes in one
// colour) go on one of four key cards; the rule (colour, shape or number) is
// found from right/wrong feedback alone and changes without announcement
// after criterionRun correct sorts in a row. Version 1.0 showed colour, shape
// and count as three separate words and switched the rule after fixed blocks
// (QA round 3, 7.1). Deck, rule progression and scoring:
// cardSortingLogic.ts (unit-tested).
//
// Nothing in the DOM changes when a category is completed: no counter, no
// progress bar, no timing or attribute change. The data-cardsort-* hooks
// expose phase, block, card features and feedback for scripted QA, never the
// rule or the category.

import { useCallback, useEffect, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { displayTag } from "@/lib/locale"
import { Check, Clock, X } from "lucide-react"
import { TaskNode } from "./registry"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { formatMetric } from "./summaryFormat"
import { PracticeBadge, PracticeNotice, PracticeTransition } from "./practice"
import {
    CARD_SORTING_CATEGORIES,
    CARD_SORTING_DEFAULT_CONFIG,
    validateCardSortingConfig,
    type CardSortingSettings
} from "./taskMetadata"
import {
    buildMainDeck,
    buildMainTrial,
    buildPracticeDeck,
    buildPracticeTrial,
    computeCardSortingSummary,
    describeCardToSort,
    describeExample,
    describeKeyCard,
    INITIAL_SORTING_STATE,
    isCardSortingV2Summary,
    isHeldActivationKey,
    isRunFinished,
    KEY_CARDS,
    RULE_SEQUENCE,
    type CardColor,
    type CardCount,
    type CardShape,
    type CardSortingAnySummary,
    type CardSortingAnyTrial,
    type CardSortingSummary,
    type CardSortingTrial,
    type LegacyCardSortingSummary,
    type SortingCard,
    type SortingRule,
    type SortingState
} from "./cardSortingLogic"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { cn } from "@/lib/utils"
import { keyToken } from "@/lib/keys"

export type {
    CardSortingSummary,
    CardSortingTrial,
    LegacyCardSortingSummary,
    LegacyCardSortingTrial
} from "./cardSortingLogic"

// What reaches Instructions and Runner: the session's RAW config, with v2
// keys or, for sessions created before v0.12.5, the v1 keys (trialsCount,
// ruleRunLength). Both components run it through validateCardSortingConfig.
export type CardSortingConfig = Partial<CardSortingSettings> & {
    trialsCount?: number
    ruleRunLength?: number
}

const GET_READY_MS = 1000
// long enough to read one word and the icon before the next card (a design
// choice, not from the literature); also after practice cards
const FEEDBACK_MS = 800

// --- Card pictures ------------------------------------------------------------
// One SVG per card, no text inside, so the German DOM rewrite never touches a
// stimulus. Hues: the Okabe & Ito (2008) colour-universal-design palette,
// adjusted so that every pair also differs in lightness (CIELAB L*), for
// achromatic vision, dim phone screens and night-shift filters:
//   red     #D55E00  Okabe-Ito vermillion, unchanged      L* 54
//   green   #33C3A0  Okabe-Ito bluish green #009E73, lighter  L* 71 (was 58)
//   yellow  #F0E442  Okabe-Ito yellow, unchanged          L* 89
//   blue    #005A96  Okabe-Ito blue #0072B2, darker       L* 37 (was 46)
// Steps of about 17 L* units. Red and green keep their blue-yellow difference
// for protan and deutan viewers. The dark outline (#1F2937) gives yellow its
// 3:1 contrast on the white card and separates the shapes by form. The card
// face is white, like a physical card. There is deliberately no tooltip: it
// would name colour, shape and number, the dimensions the instructions leave
// unnamed. Screen readers get the description as text (aria-label of the key
// cards, status line for the card to sort).
const CARD_HUES: Record<CardColor, string> = {
    red: "#D55E00",
    green: "#33C3A0",
    yellow: "#F0E442",
    blue: "#005A96"
}
const SHAPE_OUTLINE = "#1F2937"
const CARD_EDGE = "#64748B"

// viewBox 0 0 100 100; every figure has the same size whatever the count, so
// size never becomes a fourth cue
const FIGURE_POSITIONS: Record<CardCount, ReadonlyArray<readonly [number, number]>> = {
    1: [[50, 50]],
    2: [[30, 30], [70, 70]],
    3: [[50, 26], [26, 72], [74, 72]],
    4: [[28, 28], [72, 28], [28, 72], [72, 72]]
}

// five points, outer radius 16, inner radius 6.5, first point at the top
const STAR_POINTS = Array.from({ length: 10 }, (_, index) => {
    const radius = index % 2 === 0 ? 16 : 6.5
    const angle = -Math.PI / 2 + (index * Math.PI) / 5
    return `${(radius * Math.cos(angle)).toFixed(2)},${(radius * Math.sin(angle)).toFixed(2)}`
}).join(" ")

function CardFigure({ shape, fill }: { shape: CardShape; fill: string }) {
    const paint = { fill, stroke: SHAPE_OUTLINE, strokeWidth: 2, strokeLinejoin: "round" as const }
    if (shape === "circle") return <circle r={14} {...paint} />
    if (shape === "triangle") return <polygon points="0,-15 15,11 -15,11" {...paint} />
    if (shape === "star") return <polygon points={STAR_POINTS} {...paint} />
    return <path d="M-5,-15H5V-5H15V5H5V15H-5V5H-15V-5H-5Z" {...paint} />
}

function SortingCardImage({ card }: { card: SortingCard }) {
    return (
        <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" className="block h-full w-full">
            {/* the frame stays 1.5px whatever the card size */}
            <rect x={1} y={1} width={98} height={98} rx={8} fill="#FFFFFF" stroke={CARD_EDGE} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
            {FIGURE_POSITIONS[card.count].map(([x, y]) => (
                <g key={`${x}_${y}`} transform={`translate(${x} ${y})`}>
                    <CardFigure shape={card.shape} fill={CARD_HUES[card.color]} />
                </g>
            ))}
        </svg>
    )
}

// --- Instructions (Heaton-style: no rule, no dimension, no rule change named) ---

const InstructionsComp = ({ config }: { config: CardSortingConfig }) => {
    const isTouchDevice = useTouchDevice()
    const locale = useLocale()
    const settings = validateCardSortingConfig(config)
    const seconds = (settings.timeoutMs / 1000).toLocaleString(displayTag(locale))

    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Card Sorting</h3>
            <p>Four key cards lie in a row. Below them, one new card appears at a time.</p>
            <p>Put each new card on the key card where you think it belongs.</p>
            <p>We cannot tell you how to match the cards. After each card you only see whether you were right or wrong. Use that to get as many cards right as possible.</p>
            <p>{isTouchDevice ? "Tap the key card." : "Click the key card or press 1–4."}</p>
            <p>Take your time: only correct sorting counts, not speed.</p>
            <p>If you do not answer for {seconds} seconds, the next card appears.</p>
            <PracticeNotice practiceTrials={settings.practiceTrials} />
            {settings.practiceTrials > 0 && <p>In the practice round every card is identical to one key card. Put it on its twin.</p>}
            <p className="text-sm italic text-muted-foreground">At most {settings.maxCards} cards. The task ends on its own.</p>
        </div>
    )
}

// Key cards and one card to sort, no answer shown: three blue triangles
// takes its colour from key 4, its shape from key 1 and its number from key 3
const EXAMPLE_CARD: SortingCard = { color: "blue", shape: "triangle", count: 3 }

const PreviewComp = () => {
    const locale = useLocale()

    return (
        <div role="img" aria-label={describeExample(EXAMPLE_CARD, locale)} className="flex w-full max-w-xs flex-col items-center gap-3">
            <div className="grid w-full grid-cols-4 gap-2">
                {KEY_CARDS.map((key) => (
                    <div key={`${key.color}_${key.shape}`} className="aspect-square">
                        <SortingCardImage card={key} />
                    </div>
                ))}
            </div>
            <div className="aspect-square w-1/3">
                <SortingCardImage card={EXAMPLE_CARD} />
            </div>
        </div>
    )
}

// --- Runner ---------------------------------------------------------------------

type RunnerPhase = "GET_READY" | "ACTIVE" | "FEEDBACK" | "PRACTICE_TRANSITION" | "COMPLETE"
type FeedbackOutcome = "correct" | "wrong" | "timeout"

interface Cursor {
    block: "practice" | "main"
    index: number
}

// keys.ts tokens
const RESPONSE_KEYS = ["1", "2", "3", "4"]

const RunnerComp = ({ config, onComplete }: { config: CardSortingConfig; onComplete: (trials: CardSortingTrial[]) => void }) => {
    const locale = useLocale()
    const isTouchDevice = useTouchDevice()
    // useState, not useMemo: settings and the random decks stay fixed for the
    // whole run, even when a sync hands over a new config object
    const [settings] = useState(() => validateCardSortingConfig(config))
    const [practiceDeck] = useState(() => buildPracticeDeck(settings.practiceTrials))
    const [mainDeck] = useState(() => buildMainDeck(settings.maxCards))
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [cursor, setCursor] = useState<Cursor>(() => ({ block: practiceDeck.length > 0 ? "practice" : "main", index: 0 }))
    const [feedback, setFeedback] = useState<{ pile: number | null; outcome: FeedbackOutcome }>({ pile: null, outcome: "correct" })

    // the phase as event handlers see it, set together with the state
    const phaseRef = useRef<RunnerPhase>("GET_READY")
    const sortingRef = useRef<SortingState>(INITIAL_SORTING_STATE)
    const trialsRef = useRef<CardSortingTrial[]>([])
    const onCompleteRef = useRef(onComplete)
    // Visible time of the current card: the time limit and the response time
    // both stop while the page is hidden (another app, a locked phone)
    const clockRef = useRef<{ elapsedMs: number; visibleSince: number | null }>({ elapsedMs: 0, visibleSince: null })

    // Re-entrancy guard: React batches state updates from native listeners,
    // so several keydowns/clicks (or an answer racing the time limit) within
    // one task all see phase ACTIVE. Set synchronously, so every card is
    // answered exactly once.
    const answeredRef = useRef("")

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const goTo = useCallback((next: RunnerPhase) => {
        phaseRef.current = next
        setPhase(next)
    }, [])

    const card = cursor.block === "practice" ? practiceDeck[cursor.index] : mainDeck[cursor.index]

    const respond = useCallback((pile: number | null) => {
        if (phaseRef.current !== "ACTIVE") return
        const cardKey = `${cursor.block}:${cursor.index}`
        if (answeredRef.current === cardKey) return
        answeredRef.current = cardKey

        const clock = clockRef.current
        const visibleMs = clock.elapsedMs + (clock.visibleSince === null ? 0 : performance.now() - clock.visibleSince)
        const input = {
            trialIndex: trialsRef.current.length,
            card: cursor.block === "practice" ? practiceDeck[cursor.index] : mainDeck[cursor.index],
            responsePile: pile,
            rtMs: pile === null ? settings.timeoutMs : Math.round(visibleMs),
            timestampIso: new Date().toISOString()
        }

        let trial: CardSortingTrial
        if (cursor.block === "practice") {
            trial = buildPracticeTrial(input, settings.criterionRun)
        } else {
            const scored = buildMainTrial(sortingRef.current, input, settings.criterionRun)
            trial = scored.trial
            sortingRef.current = scored.next
        }
        trialsRef.current = [...trialsRef.current, trial]

        // no feedback after the last card: the run ends at once
        if (cursor.block === "main" && isRunFinished(sortingRef.current, cursor.index + 1, settings.maxCards)) {
            goTo("COMPLETE")
            onCompleteRef.current(trialsRef.current)
            return
        }

        setFeedback({ pile, outcome: trial.timeout ? "timeout" : trial.correct ? "correct" : "wrong" })
        goTo("FEEDBACK")
    }, [cursor, goTo, mainDeck, practiceDeck, settings])

    // keys 1-4 while a card waits; a held key (auto-repeat) and shortcuts
    // with modifiers never sort
    useEffect(() => {
        if (phase !== "ACTIVE") return

        const keydown = (event: KeyboardEvent) => {
            if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
            const pile = RESPONSE_KEYS.indexOf(keyToken(event) ?? "")
            if (pile >= 0) respond(pile)
        }
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [phase, respond])

    // time limit of the current card, paused while the page is hidden
    useEffect(() => {
        if (phase !== "ACTIVE") return

        const clock = clockRef.current
        clock.elapsedMs = 0
        clock.visibleSince = null
        let timer: ReturnType<typeof setTimeout> | null = null

        const resume = () => {
            if (clock.visibleSince !== null) return
            clock.visibleSince = performance.now()
            timer = setTimeout(() => respond(null), Math.max(0, settings.timeoutMs - clock.elapsedMs))
        }
        const pause = () => {
            if (timer !== null) {
                clearTimeout(timer)
                timer = null
            }
            if (clock.visibleSince !== null) {
                clock.elapsedMs += performance.now() - clock.visibleSince
                clock.visibleSince = null
            }
        }
        const handleVisibilityChange = () => {
            if (document.visibilityState === "hidden") pause()
            else resume()
        }

        if (document.visibilityState !== "hidden") resume()
        document.addEventListener("visibilitychange", handleVisibilityChange)
        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange)
            pause()
        }
    }, [phase, respond, settings.timeoutMs])

    useEffect(() => {
        if (phase === "GET_READY") {
            const timer = setTimeout(() => goTo("ACTIVE"), GET_READY_MS)
            return () => clearTimeout(timer)
        }

        if (phase === "FEEDBACK") {
            const timer = setTimeout(() => {
                // after the last practice card, the "Start the real task"
                // screen takes the place of the next card
                if (cursor.block === "practice" && cursor.index + 1 >= practiceDeck.length) {
                    setCursor({ block: "main", index: 0 })
                    goTo("PRACTICE_TRANSITION")
                    return
                }
                setCursor({ block: cursor.block, index: cursor.index + 1 })
                goTo("ACTIVE")
            }, FEEDBACK_MS)
            return () => clearTimeout(timer)
        }
    }, [cursor, goTo, phase, practiceDeck.length])

    if (phase === "COMPLETE" || !card) return null

    const showCards = phase === "ACTIVE" || phase === "FEEDBACK"
    const showFeedback = phase === "FEEDBACK"

    return (
        <div
            data-cardsort-phase={phase}
            data-cardsort-block={cursor.block}
            className="flex w-full max-w-3xl flex-col items-center gap-[min(1rem,2.5dvh)]"
        >
            {/* stays mounted through get-ready and feedback of the practice
                block, so the frame label does not flicker */}
            {cursor.block === "practice" && <PracticeBadge />}
            {phase === "GET_READY" && <div className="text-2xl font-bold">Get Ready...</div>}
            {phase === "PRACTICE_TRANSITION" && <PracticeTransition onContinue={() => goTo("ACTIVE")} />}
            {showCards && (
                <>
                    {/* key cards: 4 in a row, 62px wide on a 360px phone
                        (measured in the live and /try hosts, whose frames
                        take 44px a side; above the 44px target size of WCAG
                        2.5.5), about 127px on desktop; height-capped for
                        landscape phones */}
                    <div role="group" aria-label="Key cards" className="grid w-[min(100%,calc(96dvh_+_1.5rem),34rem)] grid-cols-4 gap-2 sm:gap-3">
                        {KEY_CARDS.map((key, index) => {
                            const chosen = showFeedback && feedback.pile === index
                            return (
                                <div key={`${key.color}_${key.shape}`} className="flex flex-col items-center gap-1">
                                    {/* sorts on click (release): Enter/Space and
                                        screen readers fire it too, and a resting
                                        thumb or a scroll in portrait does not.
                                        touch-manipulation keeps scrolling and
                                        only drops double-tap zoom. aria-disabled
                                        instead of disabled keeps keyboard focus
                                        on the card between cards, so a held
                                        Enter/Space must not click again */}
                                    <button
                                        type="button"
                                        data-cardsort-key={index}
                                        data-color={key.color}
                                        data-shape={key.shape}
                                        data-count={key.count}
                                        aria-label={describeKeyCard(index + 1, key, locale)}
                                        aria-keyshortcuts={RESPONSE_KEYS[index]}
                                        aria-disabled={phase !== "ACTIVE"}
                                        onKeyDown={(event) => {
                                            if (isHeldActivationKey(event)) event.preventDefault()
                                        }}
                                        onClick={() => respond(index)}
                                        className={cn(
                                            "relative block aspect-square w-full touch-manipulation rounded-[10%] outline-none focus-visible:ring-4 focus-visible:ring-primary/60",
                                            chosen && "ring-4 ring-foreground ring-offset-2 ring-offset-background"
                                        )}
                                    >
                                        <SortingCardImage card={key} />
                                        {/* neutral marker on the chosen card: red
                                            and green are stimulus colours here */}
                                        {chosen && (
                                            <span aria-hidden="true" className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-background text-foreground ring-2 ring-foreground">
                                                {feedback.outcome === "correct"
                                                    ? <Check className="h-4 w-4" strokeWidth={3} />
                                                    : <X className="h-4 w-4" strokeWidth={3} />}
                                            </span>
                                        )}
                                    </button>
                                    {!isTouchDevice && (
                                        <kbd aria-hidden="true" className="font-mono text-xs text-muted-foreground [@media(max-height:480px)]:hidden">{index + 1}</kbd>
                                    )}
                                </div>
                            )
                        })}
                    </div>

                    <div
                        data-cardsort-card="current"
                        data-color={card.color}
                        data-shape={card.shape}
                        data-count={card.count}
                        className="aspect-square w-[min(60%,32dvh,12rem)]"
                    >
                        <SortingCardImage card={card} />
                    </div>

                    {/* fixed height: nothing moves when feedback appears.
                        Icon plus word (colour is only a secondary cue); the
                        status line below reads it out */}
                    <div
                        aria-hidden="true"
                        data-cardsort-feedback={showFeedback ? feedback.outcome : undefined}
                        className="flex h-8 items-center justify-center gap-2 text-xl font-black"
                    >
                        {showFeedback && feedback.outcome === "correct" && (
                            <span className="flex items-center gap-2 text-success">
                                <Check className="h-6 w-6 shrink-0" strokeWidth={3} />
                                <span>Correct</span>
                            </span>
                        )}
                        {showFeedback && feedback.outcome === "wrong" && (
                            <span className="flex items-center gap-2 text-destructive">
                                <X className="h-6 w-6 shrink-0" strokeWidth={3} />
                                <span>Wrong</span>
                            </span>
                        )}
                        {showFeedback && feedback.outcome === "timeout" && (
                            <span className="flex items-center gap-2 text-muted-foreground">
                                <Clock className="h-6 w-6 shrink-0" strokeWidth={2.5} />
                                <span>No response</span>
                            </span>
                        )}
                    </div>

                </>
            )}
            {/* screen readers: the card to sort, then the feedback word. Mounted
                in every phase: a live region that appears together with its
                text is often not announced */}
            <div role="status" className="sr-only">
                {phase === "ACTIVE" && <span>{describeCardToSort(card, locale)}</span>}
                {showFeedback && feedback.outcome === "correct" && <span>Correct</span>}
                {showFeedback && feedback.outcome === "wrong" && <span>Wrong</span>}
                {showFeedback && feedback.outcome === "timeout" && <span>No response</span>}
            </div>
        </div>
    )
}

// --- Result tiles -------------------------------------------------------------------

// listed one by one: strict TS, no template-indexed keys
const CATEGORY_COLUMNS: ReadonlyArray<{ key: keyof CardSortingSummary; position: number; rule: SortingRule }> = [
    { key: "errorsCategory1", position: 1, rule: RULE_SEQUENCE[0] },
    { key: "errorsCategory2", position: 2, rule: RULE_SEQUENCE[1] },
    { key: "errorsCategory3", position: 3, rule: RULE_SEQUENCE[2] },
    { key: "errorsCategory4", position: 4, rule: RULE_SEQUENCE[3] },
    { key: "errorsCategory5", position: 5, rule: RULE_SEQUENCE[4] },
    { key: "errorsCategory6", position: 6, rule: RULE_SEQUENCE[5] }
]

const RuleName = ({ rule }: { rule: SortingRule }) => (
    <span>{rule === "color" ? "Color" : rule === "shape" ? "Shape" : "Number"}</span>
)

// Results of version 1.0 (stored trials of a run before the rebuild, or an
// aggregate of an old session)
const LegacySummary = ({ summary }: { summary: Partial<LegacyCardSortingSummary> }) => (
    <SummaryGrid>
        <SummaryTile label="Categories Completed" value={formatMetric(summary.categoriesCompleted)} emphasis />
        <SummaryTile label="Total Errors" value={formatMetric(summary.totalErrors)} />
        <SummaryTile label="Perseverative" value={formatMetric(summary.perseverativeErrors)} />
        <SummaryTile label="Median RT" value={formatMetric(summary.medianRt)} unit="ms" />
    </SummaryGrid>
)

const SummaryComp = ({ summary }: { summary: CardSortingAnySummary }) => {
    if (!isCardSortingV2Summary(summary)) {
        return <LegacySummary summary={summary as Partial<LegacyCardSortingSummary>} />
    }

    // every value goes through formatMetric: class aggregates and runs
    // without a single sort carry nulls
    const timeouts = typeof summary.timeouts === "number" ? summary.timeouts : 0

    return (
        <div className="space-y-4">
            <SummaryGrid>
                <SummaryTile
                    label="Total Errors"
                    value={formatMetric(summary.totalErrors)}
                    sub={timeouts > 0 ? <><span>{"No response: "}</span>{formatMetric(timeouts)}</> : undefined}
                    emphasis
                />
                <SummaryTile label="Perseverative Errors" value={formatMetric(summary.perseverativeErrors)} sub="kept to a wrong rule" />
                <SummaryTile label="Categories Completed" value={formatMetric(summary.categoriesCompleted)} unit={`/ ${CARD_SORTING_CATEGORIES}`} />
                <SummaryTile label="Cards to 1st Category" value={formatMetric(summary.trialsToFirstCategory)} />
                <SummaryTile label="Lost the Rule" value={formatMetric(summary.failuresToMaintainSet)} sub="error after a correct run" />
                <SummaryTile label="Cards Shown" value={formatMetric(summary.trialsAdministered)} />
            </SummaryGrid>
            <div className="rounded-lg border bg-muted/50 px-3 py-3">
                <div className="mb-2 text-center text-xs font-bold uppercase text-muted-foreground">Errors per Category</div>
                <ol className="grid grid-cols-3 gap-2 min-[480px]:grid-cols-6">
                    {CATEGORY_COLUMNS.map(({ key, position, rule }) => (
                        <li key={key} className="text-center">
                            <div className="text-lg font-bold tabular-nums">{formatMetric(summary[key] as number | null | undefined)}</div>
                            <div className="text-[11px] leading-tight text-muted-foreground">
                                <span>{position}</span> <RuleName rule={rule} />
                            </div>
                        </li>
                    ))}
                </ol>
                <p className="mt-2 text-center text-xs text-muted-foreground">Completed categories only.</p>
            </div>
        </div>
    )
}

export const cardSortingTask: TaskNode<CardSortingConfig, CardSortingAnyTrial, CardSortingAnySummary> = {
    taskName: "card_sorting",
    taskVersion: "2.1",
    displayName: "Card Sorting Task",
    defaultConfig: CARD_SORTING_DEFAULT_CONFIG,
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: computeCardSortingSummary,
    validateConfig: validateCardSortingConfig
}
