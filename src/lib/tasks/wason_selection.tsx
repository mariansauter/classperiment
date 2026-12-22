"use client"

// Four cards, one rule (wason_selection, v0.19.3): the Wason selection task
// with a letter rule and a drinks rule. Without a time limit, every person
// first solves the classic vowel rule with the cards E, K, 4 and 7, then a
// drinks rule with the same if-then form ("Bier ab 18"), then answers one
// question on prior knowledge. Each problem page: the progress heading (it
// takes the focus), the intro, the boxed rule, the question, four toggle
// cards in a seeded random order (a row of four from a 496-px container,
// else a 2 x 2 grid; fixed CSS px, never scaled with the window), the hint,
// a live line naming the selection, "Save selection" (locked without a card;
// fires once) and "Skip this question". A page ignores cards and buttons for
// 300 ms after it appears. No feedback, no going back. The drinks rule enters
// the DOM only after problem 1 is saved or skipped.
//
// The cards' first painted frame of problem 1 marks the device for the
// session run (a later run there is a repeat, kept apart) and for the
// material (a year, across sessions and /try; descriptive only). The screen
// wake lock is held on both problem pages (asked for at each page's first
// frame, again when the page is visible again, released after problem 2).
// While a problem page is shown, the time with the page hidden adds up (on
// the wall clock too, which runs on while a phone sleeps) and the window's
// blurs are counted; the summary decides from it whether an answer counts
// (wasonSelectionLogic.ts). The task shows no notice of its own: the
// platform's focus banner may appear.
//
// In a session the student's own result waits for the reveal; then, per
// problem, the four cards in the canonical order with the needed ones ringed,
// whether the student chose each, the reason, the selection and the solution.
// The projector offers the same resolution after the reveal ("Resolution",
// ProjectorPanel, two steps). Material: wasonSelectionMaterials.ts; records
// and scoring: wasonSelectionLogic.ts.

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"
import { Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { browserScreenWakeLock, createScreenWakeLock, type ScreenWakeLockController } from "@/lib/screenWakeLock"
import { cn } from "@/lib/utils"
import { ChoiceCards, type ChoiceCardOption } from "./ChoiceCards"
import { materialLangTagFor } from "./material/resolve"
import type { TaskNode } from "./registry"
import { hasRepeatMarker, materialMarkerKey, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { WASON_TASK_VERSION, WASON_TIMING, type WasonSelectionSettings } from "./taskMetadata"
import { drawSeed } from "./taskSequence"
import {
    computeWasonSummary,
    createWasonHiddenClock,
    isWasonRole,
    wasonCanonical,
    wasonInScreenOrder,
    wasonOrdersFromSeed,
    wasonShowsCarryOver,
    wasonToggle,
    type WasonClockReading,
    type WasonFamiliarity,
    type WasonHiddenClock,
    type WasonPhase,
    type WasonProblemRecord,
    type WasonRecord,
    type WasonSummary
} from "./wasonSelectionLogic"
import {
    WASON_CANONICAL_ROLES,
    WASON_FAMILIARITY_ANSWERS,
    WASON_MATERIALS,
    WASON_NEEDED_ROLES,
    WASON_PROBLEMS,
    getWasonMaterial,
    joinCardFaces,
    wasonLanguage,
    type WasonFamiliarityAnswer,
    type WasonMaterial,
    type WasonProblem,
    type WasonRole
} from "./wasonSelectionMaterials"

export type { WasonRecord, WasonSummary } from "./wasonSelectionLogic"

// the device saw the cards: language-free, the same in every session and on /try
const MATERIAL_MARKER = materialMarkerKey("wason_selection", "cards-1")

// now on both clocks of the hidden time: the wall clock runs on while a phone
// sleeps (performance.now can stand still then); the times on the page
// (ms) stay on performance.now
const clockNow = (): WasonClockReading => ({ wall: Date.now(), mono: performance.now() })

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Four cards, one rule</h3>
        {/* the specification's introduction (German: verbatim, lower-case du) */}
        <p>You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.</p>
        <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
            <div className="space-y-2 text-center">
                <div className="border-b border-primary/20 pb-1 font-bold">How to answer</div>
                <div className="mt-2 text-sm">Tap or click the cards you want to select, then save your selection. You can deselect a card before saving.</div>
            </div>
        </div>
        <p className="text-sm italic text-muted-foreground">Problems: 2 and one short question</p>
    </div>
)

// four blank card backs: no card face before the task
const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
        <div className="flex justify-center gap-2" aria-hidden="true" data-wason-preview="">
            {[0, 1, 2, 3].map((index) => (
                <div key={index} className="h-[60px] w-[44px] rounded-[6px] border-2 border-[#404040] bg-[#f1f1f1] p-[3px] [forced-color-adjust:none]">
                    <div className="h-full w-full rounded-[3px] border border-[#a3a3a3]" />
                </div>
            ))}
        </div>
        <div className="text-sm text-muted-foreground">Two rules, four cards each</div>
    </div>
)

// --- the cards ------------------------------------------------------------------

// a card of a problem page: 112 x 152 CSS px, white with a 2-px #404040
// border in both themes; selected = an inset ring of 5 px, a check badge and
// the word "selected" (never colour alone; the size never changes)
const WasonCard = ({ role, face, kind, position, selected, name, selectedWord, onToggle }: {
    role: WasonRole
    face: string
    kind: "symbol" | "text"
    position: number
    selected: boolean
    name: string
    selectedWord: string
    onToggle: (role: WasonRole) => void
}) => (
    <button
        type="button"
        aria-pressed={selected}
        aria-label={name}
        onClick={() => onToggle(role)}
        onKeyDown={(event) => {
            // a held Enter repeats the click: one toggle per press
            if (event.key === "Enter" && event.repeat) event.preventDefault()
        }}
        className={cn(
            "relative flex h-[152px] w-[112px] touch-manipulation items-center justify-center rounded-[12px] border-2 border-[#404040] bg-white p-[6px] text-center text-[#1a1a1a] [forced-color-adjust:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-[3px] focus-visible:ring-offset-background",
            selected && "shadow-[inset_0_0_0_5px_#1a1a1a]"
        )}
        data-wason-card={role}
        data-wason-position={position}
        data-wason-selected={selected ? "" : undefined}
    >
        {/* a drink text keeps 2 px from the selection ring on either side (92 of the 96 px): every drink face then breaks into its two lines alike */}
        <span className={cn("block w-full", kind === "symbol" ? "text-[56px] font-bold leading-none" : "px-[2px] text-[20px] font-semibold leading-[1.2]")} data-wason-face="">{face}</span>
        {selected && (
            <>
                <span className="absolute right-[6px] top-[6px] flex h-[28px] w-[28px] items-center justify-center rounded-full bg-[#1a1a1a] text-white" aria-hidden="true" data-wason-badge="">
                    <Check className="h-[18px] w-[18px]" strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="absolute inset-x-0 bottom-[8px] text-center text-[14px] font-semibold leading-none text-[#1a1a1a]" aria-hidden="true">{selectedWord}</span>
            </>
        )}
    </button>
)

// --- a problem page -------------------------------------------------------------

const ProblemPage = ({ problem, position, order, material, onFirstFrame, onDone, wakeLock }: {
    problem: WasonProblem
    position: 1 | 2
    order: readonly WasonRole[]
    material: WasonMaterial
    onFirstFrame: (problem: WasonProblem) => void
    onDone: (record: WasonProblemRecord) => void
    wakeLock: ScreenWakeLockController
}) => {
    const entry = material.problems[problem]
    // LANG-8: the problem's texts are material (English on a French page)
    const lang = materialLangTagFor("wason_selection", material.language)
    const idBase = useId()
    const questionId = `${idBase}-question`
    const ruleId = `${idBase}-rule`
    const [selected, setSelected] = useState<WasonRole[]>([])
    const [done, setDone] = useState(false)
    const [armed, setArmed] = useState(false)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const armedRef = useRef(false)
    const doneRef = useRef(false)
    const mountedAtRef = useRef(0)
    const shownAtRef = useRef<number | null>(null)
    const changesRef = useRef(0)
    const blursRef = useRef(0)
    const clockRef = useRef<WasonHiddenClock | null>(null)
    const onFirstFrameRef = useRef(onFirstFrame)

    useEffect(() => {
        onFirstFrameRef.current = onFirstFrame
    }, [onFirstFrame])

    // the page appears: it opens at its top (a phone keeps the scroll position
    // of the page before, whose buttons sit at its foot) and the progress
    // heading takes the focus; the hidden time and the blurs are counted from
    // here, the time from the cards' first painted frame; cards and buttons
    // answer 300 ms after that frame
    useEffect(() => {
        const start = clockNow()
        mountedAtRef.current = start.mono
        clockRef.current = createWasonHiddenClock(start, document.hidden)
        if (window.scrollY > 0) window.scrollTo(0, 0)
        headingRef.current?.focus({ preventScroll: true })
        const onVisibility = () => {
            const now = clockNow()
            if (document.hidden) {
                clockRef.current?.hide(now)
            } else {
                clockRef.current?.show(now)
                // the browser drops the lock of a hidden page
                if (!doneRef.current) wakeLock.renew()
            }
        }
        const onBlur = () => {
            if (!doneRef.current) blursRef.current += 1
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        let armTimer: ReturnType<typeof setTimeout> | null = null
        const frame = requestAnimationFrame(() => {
            shownAtRef.current = performance.now()
            onFirstFrameRef.current(problem)
            armTimer = setTimeout(() => {
                armedRef.current = true
                setArmed(true)
            }, WASON_TIMING.ARM_MS)
        })
        return () => {
            cancelAnimationFrame(frame)
            if (armTimer !== null) clearTimeout(armTimer)
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
        }
    }, [problem, wakeLock])

    const toggle = useCallback((role: WasonRole) => {
        if (!armedRef.current || doneRef.current) return
        changesRef.current += 1
        setSelected((current) => wasonToggle(current, role))
    }, [])

    const finish = (status: "answered" | "skipped") => {
        if (!armedRef.current || doneRef.current) return
        if (status === "answered" && selected.length === 0) return
        doneRef.current = true
        setDone(true)
        const now = clockNow()
        onDone({
            kind: "problem",
            problem,
            position,
            order: [...order],
            selected: status === "answered" ? wasonCanonical(selected) : [],
            status,
            ms: Math.max(0, Math.round(now.mono - (shownAtRef.current ?? mountedAtRef.current))),
            changes: changesRef.current,
            hiddenMs: clockRef.current?.total(now) ?? 0,
            blurs: blursRef.current,
            timestampIso: new Date().toISOString()
        })
    }

    const inScreenOrder = wasonInScreenOrder(selected, order)
    const statusLine = inScreenOrder.length === 0
        ? material.noneSelected
        : material.selectedLine(joinCardFaces(inScreenOrder.map((role) => entry.faces[role]), material.language))

    return (
        <div
            className="w-full max-w-2xl space-y-4"
            data-wason-phase="PROBLEM"
            data-wason-problem={problem}
            data-wason-page={position}
            data-wason-order={order.join(",")}
            data-wason-armed={armed ? "true" : "false"}
            data-wason-selection={wasonCanonical(selected).join("+")}
        >
            <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold leading-snug outline-none sm:text-xl" data-wason-progress="">{entry.progress}</h2>
            <p lang={lang} className="leading-relaxed" data-wason-intro="">{entry.intro}</p>
            <p id={ruleId} lang={lang} className="rounded-xl border-2 border-foreground/80 px-4 py-3 text-[18px] font-bold leading-snug" data-wason-rule="">{entry.rule}</p>
            <p id={questionId} lang={lang} className="font-medium leading-relaxed" data-wason-question="">{entry.question}</p>
            {/* a row of four from a container of 496 px (4 x 112 + 3 x 16), else 2 x 2 (240 px); positions 1-4 in reading order */}
            <div role="group" aria-labelledby={questionId} aria-describedby={ruleId} className="w-full py-1 [container-type:inline-size]" data-wason-cards="">
                <div className="mx-auto grid w-fit grid-cols-[repeat(2,112px)] gap-4 [@container(min-width:496px)]:grid-cols-[repeat(4,112px)]">
                    {order.map((role, index) => (
                        <WasonCard
                            key={role}
                            role={role}
                            face={entry.faces[role]}
                            kind={entry.faceKind}
                            position={index + 1}
                            selected={selected.includes(role)}
                            name={material.cardName(problem, entry.faces[role])}
                            selectedWord={material.selectedWord}
                            onToggle={toggle}
                        />
                    ))}
                </div>
            </div>
            <p className="text-center text-sm text-muted-foreground" data-wason-hint="">{material.hint}</p>
            <p className="text-center text-sm font-medium" aria-live="polite" data-wason-status-line="">{statusLine}</p>
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button type="button" size="lg" disabled={selected.length === 0 || done} onClick={() => finish("answered")} className="w-full sm:w-auto" data-wason-save="">{material.save}</Button>
                <Button type="button" size="lg" variant="outline" disabled={done} onClick={() => finish("skipped")} className="w-full sm:w-auto" data-wason-skip="">{material.skip}</Button>
            </div>
        </div>
    )
}

// --- the closing question -------------------------------------------------------

const FamiliarityPage = ({ material, onDone }: { material: WasonMaterial; onDone: (answer: WasonFamiliarity, ms: number) => void }) => {
    const idBase = useId()
    const questionId = `${idBase}-familiarity`
    const [answer, setAnswer] = useState<WasonFamiliarityAnswer | null>(null)
    const [done, setDone] = useState(false)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const armedRef = useRef(false)
    const doneRef = useRef(false)
    const shownAtRef = useRef(0)

    useEffect(() => {
        shownAtRef.current = performance.now()
        if (window.scrollY > 0) window.scrollTo(0, 0)
        headingRef.current?.focus({ preventScroll: true })
        const timer = setTimeout(() => {
            armedRef.current = true
        }, WASON_TIMING.ARM_MS)
        return () => clearTimeout(timer)
    }, [])

    const finish = (value: WasonFamiliarity) => {
        if (!armedRef.current || doneRef.current) return
        doneRef.current = true
        setDone(true)
        onDone(value, Math.max(0, Math.round(performance.now() - shownAtRef.current)))
    }

    const options: Array<ChoiceCardOption<WasonFamiliarityAnswer>> = WASON_FAMILIARITY_ANSWERS.map((value) => ({ value, label: material.familiarity.options[value] }))

    return (
        <div className="w-full max-w-2xl space-y-5" data-wason-phase="FAMILIARITY" data-wason-answer={answer ?? ""}>
            <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold leading-snug outline-none sm:text-xl" data-wason-progress="">{material.familiarity.heading}</h2>
            <p id={questionId} lang={materialLangTagFor("wason_selection", material.language)} className="font-medium leading-relaxed" data-wason-question="">{material.familiarity.question}</p>
            <ChoiceCards<WasonFamiliarityAnswer>
                options={options}
                value={answer}
                onChange={(value) => {
                    if (!armedRef.current || doneRef.current) return
                    setAnswer(value)
                }}
                labelledBy={questionId}
                layout="responsive"
            />
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button type="button" size="lg" disabled={answer === null || done} onClick={() => answer !== null && finish(answer)} className="w-full sm:w-auto" data-wason-familiarity-save="">{material.familiarity.save}</Button>
                <Button type="button" size="lg" variant="outline" disabled={done} onClick={() => finish("skipped")} className="w-full sm:w-auto" data-wason-familiarity-skip="">{material.familiarity.skip}</Button>
            </div>
        </div>
    )
}

// --- the runner -----------------------------------------------------------------

const RunnerComp = ({ runContext, onComplete }: {
    config: WasonSelectionSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: WasonRecord[]) => void
}) => {
    const locale = useLocale()
    // the session's material language, else the interface language, at the
    // start decides the material for the whole run (v0.25)
    const materialLocale = useMaterialLocale("wason_selection")
    const [uiLanguage] = useState(() => locale)
    const [language] = useState(() => wasonLanguage(materialLocale))
    const material = WASON_MATERIALS[language]
    // the card positions of both problems from one seed per run
    const [seed] = useState(() => drawSeed())
    const orders = useMemo(() => wasonOrdersFromSeed(seed), [seed])
    const markerKey = repeatMarkerKey("wason_selection", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const [deviceSeenBefore] = useState(() => hasRepeatMarker(MATERIAL_MARKER))
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))
    const [wakeLockApi] = useState(() => browserScreenWakeLock() !== null)
    const [phase, setPhase] = useState<WasonPhase>("PROBLEM")
    const [index, setIndex] = useState<0 | 1>(0)
    const recordsRef = useRef<WasonRecord[]>([])
    // the closing line takes the focus, so a screen reader announces it
    const messageRef = useRef<HTMLDivElement>(null)
    const onCompleteRef = useRef(onComplete)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    // the runner goes (finished, the page left): no lock any more
    useEffect(() => () => wakeLock.release(), [wakeLock])

    // a problem's first painted frame: the screen should stay on; at problem 1
    // the device is marked for the session run and for the material
    const onFirstFrame = useCallback((problem: WasonProblem) => {
        if (problem === "letter") {
            setRepeatMarker(markerKey)
            setRepeatMarker(MATERIAL_MARKER)
        }
        wakeLock.request()
    }, [markerKey, wakeLock])

    const onProblemDone = useCallback((record: WasonProblemRecord) => {
        recordsRef.current = [...recordsRef.current, record]
        if (record.problem === "letter") {
            setIndex(1)
        } else {
            wakeLock.release()
            setPhase("FAMILIARITY")
        }
    }, [wakeLock])

    const onFamiliarityDone = useCallback((answer: WasonFamiliarity, ms: number) => {
        recordsRef.current = [...recordsRef.current, { kind: "familiarity", answer, ms, timestampIso: new Date().toISOString() }]
        setPhase("DONE")
    }, [])

    // the closing line, then the run's records
    useEffect(() => {
        if (phase !== "DONE") return
        messageRef.current?.focus({ preventScroll: true })
        const timer = setTimeout(() => {
            recordsRef.current = [...recordsRef.current, {
                kind: "end",
                language,
                materialVersion: material.materialVersion,
                uiLanguage,
                seed,
                repeat,
                deviceSeenBefore,
                wakeLockApi,
                timestampIso: new Date().toISOString()
            }]
            setPhase("COMPLETE")
            onCompleteRef.current(recordsRef.current)
        }, WASON_TIMING.DONE_MS)
        return () => clearTimeout(timer)
    }, [deviceSeenBefore, language, material.materialVersion, phase, repeat, seed, uiLanguage, wakeLockApi])

    if (phase === "COMPLETE") return null

    if (phase === "DONE") {
        return <div ref={messageRef} tabIndex={-1} className="text-center text-xl font-semibold outline-none" role="status" data-wason-phase="DONE">{material.saved}</div>
    }

    if (phase === "FAMILIARITY") {
        return <FamiliarityPage material={material} onDone={onFamiliarityDone} />
    }

    const problem = WASON_PROBLEMS[index]
    return (
        <ProblemPage
            key={problem}
            problem={problem}
            position={index === 0 ? 1 : 2}
            order={orders[problem]}
            material={material}
            onFirstFrame={onFirstFrame}
            onDone={onProblemDone}
            wakeLock={wakeLock}
        />
    )
}

// --- the result -------------------------------------------------------------------

// a card of the result list: 80 x 108 CSS px, not operable; the needed cards
// (p and not-q) carry an inset ring of 4 px
const ResultCard = ({ face, kind, needed }: { face: string; kind: "symbol" | "text"; needed: boolean }) => (
    <span
        className={cn(
            "flex h-[108px] w-[80px] shrink-0 items-center justify-center rounded-[8px] border-2 border-[#404040] bg-white p-[4px] text-center text-[#1a1a1a] [forced-color-adjust:none]",
            needed && "shadow-[inset_0_0_0_4px_#1a1a1a]"
        )}
        aria-hidden="true"
        data-wason-result-face=""
    >
        <span className={cn("block w-full", kind === "symbol" ? "text-[40px] font-bold leading-none" : "px-[2px] text-[14px] font-semibold leading-[1.2]")}>{face}</span>
    </span>
)

const isSavedStatus = (status: unknown) => status === "answered" || status === "pageLeft"

// one problem as the student solved it: the rule, the four cards in the
// canonical order with whether the student chose each and why it is needed
// or not, the selection and the solution; a skipped problem shows the cards
// and their reasons only; a note when the answer does not count for the class
// (a saved drinks answer after a long absence in problem 1 also names that,
// beside its own pageLeft note). A screen reader hears each card's name
// ("Card E") before its lines: the drawn card is hidden from it
const ResultBlock = ({ problem, values, material }: { problem: WasonProblem; values: Partial<WasonSummary>; material: WasonMaterial }) => {
    const entry = material.problems[problem]
    const status = problem === "letter" ? values.letterStatus : values.drinkStatus
    const cards = problem === "letter" ? values.letterCards : values.drinkCards
    const saved = isSavedStatus(status)
    const chosen = new Set<WasonRole>(typeof cards === "string" ? cards.split("+").filter(isWasonRole) : [])
    const chosenFaces = WASON_CANONICAL_ROLES.filter((role) => chosen.has(role)).map((role) => entry.faces[role])
    const neededFaces = WASON_NEEDED_ROLES.map((role) => entry.faces[role])
    const correct = problem === "letter" ? values.letterCorrect : values.drinkCorrect
    const carryOver = problem === "drink" && wasonShowsCarryOver(values)
    return (
        <section className="space-y-3" data-wason-result={problem} data-wason-result-status={typeof status === "string" ? status : ""}>
            <h3 className="text-base font-semibold text-foreground">{entry.resultHeading}</h3>
            <p lang={materialLangTagFor("wason_selection", material.language)} className="rounded-xl border-2 border-foreground/70 px-3 py-2 text-sm font-semibold leading-snug">{entry.rule}</p>
            {status === "skipped" && <p className="text-sm font-medium" data-wason-result-skipped="">{material.result.skipped}</p>}
            <ul className="space-y-3">
                {WASON_CANONICAL_ROLES.map((role) => {
                    const needed = WASON_NEEDED_ROLES.includes(role)
                    const reason = entry.reasons[role]
                    return (
                        <li key={role} className="flex items-start gap-3" data-wason-result-card={role} data-wason-needed={needed ? "true" : "false"} data-wason-chosen={saved ? (chosen.has(role) ? "true" : "false") : ""}>
                            {/* out of the flow (sr-only is absolute): the row's layout stays as it is */}
                            <span className="sr-only" data-wason-result-name="">{material.cardName(problem, entry.faces[role])}</span>
                            <ResultCard face={entry.faces[role]} kind={entry.faceKind} needed={needed} />
                            <div className="min-w-0 flex-1 space-y-1 text-base leading-snug">
                                {saved && (
                                    <p className="flex items-start gap-1.5 font-medium">
                                        {chosen.has(role) && <Check className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={3} aria-hidden="true" />}
                                        <span>{chosen.has(role) ? material.result.chose : material.result.notChose}</span>
                                    </p>
                                )}
                                <p className="text-foreground/85"><strong className="font-semibold text-foreground">{reason.lead}:</strong> {reason.rest}</p>
                            </div>
                        </li>
                    )
                })}
            </ul>
            {saved && (
                <div className="space-y-1 text-sm" data-wason-result-lines="">
                    <p data-wason-result-selection="">{material.result.selection(joinCardFaces(chosenFaces, material.language), joinCardFaces(neededFaces, material.language))}</p>
                    <p data-wason-result-match="">{material.result.matches(correct === 100)}</p>
                </div>
            )}
            {status === "pageLeft" && <p className="rounded-xl bg-muted/40 px-3 py-2 text-sm" data-wason-result-note="pageLeft">{material.result.pageLeft}</p>}
            {carryOver && <p className="rounded-xl bg-muted/40 px-3 py-2 text-sm" data-wason-result-note="carryOver">{material.result.carryOver}</p>}
        </section>
    )
}

// the student's own result: the real name, both problems, the answer on
// prior knowledge; no score, no praise, no label (the result hint follows
// from the library). Class aggregates carry no strings: everything is optional
const SummaryComp = ({ summary }: { summary: WasonSummary }) => {
    const material = getWasonMaterial(useMaterialLocale("wason_selection"))
    const values = summary as Partial<WasonSummary>
    const familiarity = values.familiarity
    return (
        <div className="space-y-6" data-wason-summary="">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{material.result.title}</p>
            {WASON_PROBLEMS.map((problem) => <ResultBlock key={problem} problem={problem} values={values} material={material} />)}
            {(familiarity === "yes" || familiarity === "no" || familiarity === "unsure" || familiarity === "skipped") && (
                <p className="text-sm" data-wason-result-familiarity={familiarity}>{material.result.familiarity("")}{material.result.familiarityAnswers[familiarity]}</p>
            )}
        </div>
    )
}

// --- the projector's resolution ---------------------------------------------------

// one rule in the panel: its name, the rule and the four cards in the
// canonical order; in the second step the needed cards are ringed and every
// card names whether it must be turned over and why
const PanelRule = ({ problem, material, open }: { problem: WasonProblem; material: WasonMaterial; open: boolean }) => {
    const entry = material.problems[problem]
    // LANG-8: the rule and the faces are material
    const lang = materialLangTagFor("wason_selection", material.language)
    return (
        <section className="min-w-0 space-y-[1.2vmin]" data-wason-panel-rule={problem}>
            <h3 className="text-[clamp(1.05rem,2.6vmin,1.9rem)] font-semibold leading-tight text-slate-900">{entry.name}</h3>
            <p lang={lang} className="rounded-[1vmin] border-2 border-slate-700 px-[1.2vmin] py-[0.8vmin] font-bold leading-snug text-slate-900">{entry.rule}</p>
            <ul className="grid grid-cols-4 gap-[1.5vmin]">
                {WASON_CANONICAL_ROLES.map((role) => {
                    const needed = WASON_NEEDED_ROLES.includes(role)
                    const reason = entry.reasons[role]
                    return (
                        <li key={role} className="flex min-w-0 flex-col items-center gap-[0.8vmin] text-center" data-wason-panel-card={role} data-wason-panel-mark={open ? (needed ? "needed" : "notNeeded") : "none"}>
                            <span
                                className={cn(
                                    "flex h-[12vmin] w-[9vmin] shrink-0 items-center justify-center rounded-[1.2vmin] border-2 border-[#404040] bg-white p-[0.7vmin] text-[#1a1a1a] [forced-color-adjust:none]",
                                    open && needed && "shadow-[inset_0_0_0_0.6vmin_#1a1a1a]"
                                )}
                                aria-hidden="true"
                            >
                                <span className={cn("block w-full", entry.faceKind === "symbol" ? "text-[5.5vmin] font-bold leading-none" : "text-[clamp(0.75rem,1.5vmin,1.15rem)] font-semibold leading-[1.2]")}>{entry.faces[role]}</span>
                            </span>
                            <span lang={lang} className="sr-only">{entry.faces[role]}</span>
                            {open && (
                                <span className="block leading-snug">
                                    <strong className="block font-semibold text-slate-900">{reason.lead}</strong>
                                    <span className="block text-slate-700">{reason.rest}</span>
                                </span>
                            )}
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}

// the projector's panel after the reveal, in two steps: both rules with their
// cards unmarked under the question, then (the button) the solution with the
// reasons and the closing sentence; both fit a 1280 x 720 projector without
// scrolling
const ProjectorResolutionComp = () => {
    const material = getWasonMaterial(useMaterialLocale("wason_selection"))
    const [open, setOpen] = useState(false)
    const panelId = useId()
    return (
        <div className="space-y-[2vmin] text-[clamp(0.85rem,1.8vmin,1.3rem)] text-slate-800" data-wason-panel="" data-wason-panel-step={open ? "2" : "1"}>
            <div className="flex flex-wrap items-center justify-between gap-[2vmin]">
                <p className="text-[clamp(1rem,2.4vmin,1.7rem)] font-semibold text-slate-900">{material.panel.question}</p>
                <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpen((value) => !value)}
                    className="text-[clamp(0.9rem,2vmin,1.4rem)]"
                    data-wason-panel-toggle=""
                >
                    {open ? material.panel.hide : material.panel.show}
                </Button>
            </div>
            <div id={panelId} className="space-y-[2vmin]">
                <div className="grid grid-cols-2 gap-[3vmin]">
                    {WASON_PROBLEMS.map((problem) => <PanelRule key={problem} problem={problem} material={material} open={open} />)}
                </div>
                {open && <p className="font-medium leading-snug text-slate-900" data-wason-panel-closing="">{material.panel.closing}</p>}
            </div>
        </div>
    )
}

export const wasonSelectionTask: TaskNode<WasonSelectionSettings, WasonRecord, WasonSummary> = {
    taskName: "wason_selection",
    taskVersion: WASON_TASK_VERSION,
    displayName: "Four cards, one rule",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    ProjectorPanel: { label: "Resolution", labelKey: "pages.instructorSession.projector.taskPanel.wason_selection", Component: ProjectorResolutionComp },
    computeSummary: (records: WasonRecord[]) => computeWasonSummary(records),
    validateConfig: () => ({})
}
