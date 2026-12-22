"use client"

// Endowment effect with hypothetical valuations, shown to students as "An
// object and its price" ("Ein Gegenstand und sein Preis"): one imagined
// role for one fixed object, a new A5 notebook that the app draws itself.
// The selling role (the notebook was a present; the lowest price at which
// the student would give it up, WTA) or the buying role (it belongs to
// someone else; the highest price the student would pay, WTP) is the
// condition the server assigns in random blocks of two (TaskAssignmentDesign);
// /try draws it. The role never changes within the run.
//
// Pages: the object and the role text, the role question (two attempts; a
// second answer that does not match the role ends the run without a price),
// exactly one price answer (0 to 1000 euros with at most two decimals, or an
// additional answer; no slider, no default, no example amount), the optional
// awareness question, the closing line. No time limit, no right answer, no
// feedback on the price, no way back after "Continue". In a session the
// result waits for the instructor's reveal (holdResultUntilReveal). Browser
// mode only: nobody buys, sells or receives anything.
//
// Every text comes from endowmentHypotheticalMaterials.ts in the device's
// language (the German texts are the specification's): the runner renders
// no English literals of its own, so nothing here depends on the runtime
// rewrite of English copy. Records and scoring: endowmentHypotheticalLogic.ts;
// timing: taskMetadata.ts (ENDOWMENT_TIMING).

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { TaskNode } from "./registry"
import { ChoiceCards } from "./ChoiceCards"
import { ComprehensionCheck, type ComprehensionOutcome } from "./ComprehensionCheck"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { ENDOWMENT_TASK_VERSION, ENDOWMENT_TIMING, type EndowmentSettings } from "./taskMetadata"
import { computeEndowmentSummary, parseEuroAmount, type EndowmentRecord, type EndowmentSummary } from "./endowmentHypotheticalLogic"
import {
    ENDOWMENT_AWARENESS,
    ENDOWMENT_EXTRA_OPTIONS,
    ENDOWMENT_NOTEBOOK,
    endowmentMaterialLanguage,
    endowmentMaterialVersion,
    formatEndowmentEuros,
    getEndowmentMaterial,
    isEndowmentAwareness,
    isEndowmentResponseType,
    isEndowmentRole,
    type EndowmentAwareness,
    type EndowmentExtraOption,
    type EndowmentMaterial,
    type EndowmentResponseType,
    type EndowmentRole
} from "./endowmentHypotheticalMaterials"

export type { EndowmentRecord, EndowmentSummary } from "./endowmentHypotheticalLogic"

const TASK_NAME = "endowment_hypothetical"

// The specification's drawing in fixed CSS pixels (never scaled with the
// window), on a plain light panel in both themes. scale 2 only for the
// projector's panel, where the room looks at it from afar.
const NotebookIllustration = ({ label, scale = 1 }: { label: string; scale?: 1 | 2 }) => {
    const notebook = ENDOWMENT_NOTEBOOK
    const width = notebook.width * scale
    const height = notebook.height * scale
    return (
        <div
            className="inline-flex shrink-0 rounded-xl"
            style={{ backgroundColor: notebook.panel, padding: notebook.panelPadding * scale }}
            data-endowment-notebook=""
        >
            <svg
                width={width}
                height={height}
                viewBox={`0 0 ${notebook.width} ${notebook.height}`}
                style={{ width, height, display: "block" }}
                role="img"
                aria-label={label}
            >
                <rect x={0} y={0} width={notebook.width} height={notebook.height} fill={notebook.cover} />
                <rect x={0} y={0} width={notebook.spineWidth} height={notebook.height} fill={notebook.spine} />
                <rect x={notebook.width - notebook.edgeWidth} y={0} width={notebook.edgeWidth} height={notebook.height} fill={notebook.edge} />
            </svg>
        </div>
    )
}

// the drawing with the identical description of both roles
const ObjectCard = ({ material }: { material: EndowmentMaterial }) => (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-border/80 bg-card p-4 sm:flex-row sm:items-start" data-endowment-object="">
        <NotebookIllustration label={material.notebookLabel} />
        <p className="text-base leading-relaxed text-foreground">{material.object}</p>
    </div>
)

// the role text: the situation and the role's price question
const RoleText = ({ material, role, withQuestion = true }: { material: EndowmentMaterial; role: EndowmentRole; withQuestion?: boolean }) => (
    <div className="space-y-2 rounded-2xl border border-primary/25 bg-primary/5 p-4 text-base leading-relaxed text-foreground" data-endowment-role-text={role}>
        <p>{material.roles[role].situation}</p>
        {withQuestion && <p className="font-semibold">{material.roles[role].question}</p>}
    </div>
)

const InstructionsComp = () => {
    const material = getEndowmentMaterial(useMaterialLocale("endowment_hypothetical"))
    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">{material.title}</h3>
            {material.intro.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
            ))}
        </div>
    )
}

// the example box of the instructions page: the drawing only, no price and no role
const PreviewComp = () => {
    const material = getEndowmentMaterial(useMaterialLocale("endowment_hypothetical"))
    return (
        <div className="flex w-full justify-center">
            <NotebookIllustration label={material.notebookLabel} />
        </div>
    )
}

type Page = "ROLE" | "CHECK" | "PRICE" | "AWARE" | "DONE" | "FAILED" | "COMPLETE"
type PriceError = "outOfRange" | "format" | null

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: EndowmentSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: EndowmentRecord[]) => void
}) => {
    const locale = useLocale()
    // v0.25: the material of the session's language, else of the page's; an
    // amount is still typed and read in the page's format
    const materialLocale = useMaterialLocale("endowment_hypothetical")
    const material = useMemo(() => getEndowmentMaterial(materialLocale), [materialLocale])
    const language = endowmentMaterialLanguage(materialLocale)
    // the role: assigned by the server (balanced across the class), drawn
    // only when no assignment came (/try); fixed for the whole run
    const [role] = useState<EndowmentRole>(() => (isEndowmentRole(assignment?.role) ? assignment.role : (Math.random() < 0.5 ? "sell" : "buy")))
    // the device ran this task in this session run before: this run is a
    // repeat (the first participation counts); set at the price confirmation
    // or at the end after a failed role question
    const markerKey = repeatMarkerKey(TASK_NAME, runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const [page, setPage] = useState<Page>("ROLE")
    const [input, setInput] = useState("")
    const [option, setOption] = useState<EndowmentExtraOption | null>(null)
    const [priceError, setPriceError] = useState<PriceError>(null)
    const [awareness, setAwareness] = useState<EndowmentAwareness | null>(null)
    const recordsRef = useRef<EndowmentRecord[]>([])
    const shownAtRef = useRef(0)
    const invalidRef = useRef({ outOfRange: 0, format: 0 })
    const onCompleteRef = useRef(onComplete)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const ids = useId()
    const questionId = `${ids}-question`
    const promptId = `${ids}-prompt`
    const errorId = `${ids}-error`
    const optionsId = `${ids}-options`
    const inputId = `${ids}-amount`
    const awareId = `${ids}-aware`

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    // every page starts its clock; the pages with an own heading take the
    // focus to it (the role question focuses its own question). On the
    // price page the object and the role text stand above the question: where
    // the amount field would stay below the window (a phone), the question
    // moves to the top, below the sticky header, so the field is in view
    useEffect(() => {
        shownAtRef.current = performance.now()
        if (page === "ROLE" || page === "AWARE" || page === "DONE" || page === "FAILED") {
            headingRef.current?.focus()
        }
        if (page === "PRICE") {
            const heading = headingRef.current
            heading?.focus({ preventScroll: true })
            const field = inputRef.current?.getBoundingClientRect()
            if (heading && field && field.bottom > window.innerHeight) heading.scrollIntoView({ block: "start" })
            else heading?.scrollIntoView({ block: "nearest" })
        }
    }, [page])

    // the closing line, then the result
    useEffect(() => {
        if (page !== "DONE" && page !== "FAILED") return
        const timer = setTimeout(() => {
            setPage("COMPLETE")
            onCompleteRef.current(recordsRef.current)
        }, page === "DONE" ? ENDOWMENT_TIMING.DONE_MS : ENDOWMENT_TIMING.FAILED_END_MS)
        return () => clearTimeout(timer)
    }, [page])

    const elapsed = () => Math.round(performance.now() - shownAtRef.current)

    const leaveRolePage = useCallback(() => {
        if (page !== "ROLE") return
        recordsRef.current = [...recordsRef.current, {
            kind: "role",
            role,
            ms: elapsed(),
            language,
            materialVersion: endowmentMaterialVersion(language),
            repeat,
            timestampIso: new Date().toISOString()
        }]
        setPage("CHECK")
    }, [language, page, repeat, role])

    const finishCheck = useCallback((result: ComprehensionOutcome<EndowmentRole>) => {
        const first = isEndowmentRole(result.firstAnswer) ? result.firstAnswer : null
        if (first === null) return
        const passed = result.outcome === "passed"
        recordsRef.current = [...recordsRef.current, {
            kind: "check",
            firstAnswer: first,
            secondAnswer: isEndowmentRole(result.secondAnswer) ? result.secondAnswer : null,
            attempts: result.attempts,
            passed,
            ms: result.ms,
            timestampIso: new Date().toISOString()
        }]
        if (passed) {
            setPage("PRICE")
            return
        }
        // the run ends here, without a price: it counts as this device's run
        setRepeatMarker(markerKey)
        setPage("FAILED")
    }, [markerKey])

    const confirmPrice = useCallback(() => {
        if (page !== "PRICE") return
        let responseType: EndowmentResponseType
        let priceCents: number | null = null
        if (option !== null) {
            responseType = option
            priceCents = option === "wouldNotBuy" ? 0 : null
        } else {
            // the message still stands, so the field has not changed since it
            // was rejected: the same entry is not counted again
            if (priceError !== null) {
                inputRef.current?.focus()
                return
            }
            const parsed = parseEuroAmount(input, locale)
            if (parsed.kind === "empty") return
            if (parsed.kind !== "ok") {
                invalidRef.current = { ...invalidRef.current, [parsed.kind]: invalidRef.current[parsed.kind] + 1 }
                setPriceError(parsed.kind)
                inputRef.current?.focus()
                return
            }
            responseType = "amount"
            priceCents = parsed.cents
        }
        recordsRef.current = [...recordsRef.current, {
            kind: "price",
            responseType,
            priceCents,
            invalidOutOfRange: invalidRef.current.outOfRange,
            invalidFormat: invalidRef.current.format,
            ms: elapsed(),
            timestampIso: new Date().toISOString()
        }]
        // the price answer is final: from here the device's run counts
        setRepeatMarker(markerKey)
        setPage("AWARE")
    }, [input, locale, markerKey, option, page, priceError])

    const confirmAwareness = useCallback(() => {
        if (page !== "AWARE" || awareness === null) return
        recordsRef.current = [...recordsRef.current, {
            kind: "aware",
            answer: awareness,
            ms: elapsed(),
            timestampIso: new Date().toISOString()
        }]
        setPage("DONE")
    }, [awareness, page])

    if (page === "COMPLETE") return null

    const root = (children: React.ReactNode) => (
        <div className="w-full max-w-2xl space-y-5" data-endowment-page={page.toLowerCase()} data-endowment-role={role} data-endowment-repeat={repeat ? "true" : undefined}>
            {children}
        </div>
    )

    if (page === "DONE" || page === "FAILED") {
        return root(
            <div role="status">
                <h2 ref={headingRef} tabIndex={-1} className="text-center text-xl font-semibold leading-snug outline-none">
                    {page === "DONE" ? material.doneLine : material.check.failedEnd}
                </h2>
            </div>
        )
    }

    if (page === "ROLE") {
        return root(
            <>
                <h2 ref={headingRef} tabIndex={-1} className="text-xl font-semibold leading-snug outline-none">{material.rolePageLabel}</h2>
                <ObjectCard material={material} />
                <RoleText material={material} role={role} />
                <div className="flex justify-center">
                    <Button type="button" size="lg" onClick={leaveRolePage} className="w-full sm:w-auto" data-endowment-continue="">{material.continueLabel}</Button>
                </div>
            </>
        )
    }

    if (page === "CHECK") {
        return root(
            <>
                <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">{material.checkPageLabel}</p>
                <ComprehensionCheck<EndowmentRole>
                    question={<span>{material.check.question}</span>}
                    options={[
                        { value: "sell", label: <span>{material.check.options.sell}</span> },
                        { value: "buy", label: <span>{material.check.options.buy}</span> }
                    ]}
                    correct={role}
                    correction={<span>{material.check.correction}</span>}
                    reshow={(
                        <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">{material.check.reshowLabel}</p>
                            <RoleText material={material} role={role} />
                        </div>
                    )}
                    confirmLabel={<span>{material.continueLabel}</span>}
                    onDone={finishCheck}
                    layout="stack"
                />
            </>
        )
    }

    if (page === "PRICE") {
        const extraOptions = ENDOWMENT_EXTRA_OPTIONS[role]
        const canContinue = option !== null || input.trim() !== ""
        const describedBy = [promptId, priceError ? errorId : null].filter(Boolean).join(" ")
        return root(
            <>
                <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">{material.pricePageLabel}</p>
                <ObjectCard material={material} />
                <RoleText material={material} role={role} withQuestion={false} />
                <form
                    className="space-y-4"
                    noValidate
                    onSubmit={(event) => {
                        event.preventDefault()
                        confirmPrice()
                    }}
                >
                    <div className="space-y-1">
                        <h2 ref={headingRef} tabIndex={-1} id={questionId} className="scroll-mt-32 text-lg font-semibold leading-snug outline-none">{material.roles[role].question}</h2>
                        <p id={promptId} className="text-sm leading-relaxed text-foreground/80">{material.pricePrompt}</p>
                    </div>
                    <div className="space-y-1">
                        <label htmlFor={inputId} className="text-sm font-medium text-foreground">{material.amountLabel}</label>
                        <div className="flex max-w-xs items-center gap-2">
                            <Input
                                ref={inputRef}
                                id={inputId}
                                value={input}
                                onChange={(event) => {
                                    const value = event.target.value
                                    setInput(value)
                                    // typing clears the additional answer
                                    if (value.trim() !== "") setOption(null)
                                    if (priceError) setPriceError(null)
                                }}
                                inputMode="decimal"
                                autoComplete="off"
                                spellCheck={false}
                                maxLength={24}
                                aria-invalid={priceError ? true : undefined}
                                aria-describedby={describedBy}
                                className="h-12 text-lg tabular-nums"
                                data-endowment-amount=""
                            />
                            <span className="shrink-0 text-lg font-medium text-foreground/80" aria-hidden="true">{material.currency}</span>
                        </div>
                    </div>
                    {priceError && (
                        <p id={errorId} role="alert" className="max-w-xl rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900" data-endowment-error={priceError}>
                            {priceError === "outOfRange" ? material.outOfRange : material.formatError}
                        </p>
                    )}
                    <div className="space-y-2">
                        <p id={optionsId} className="text-sm font-medium text-foreground">{material.extraOptionsLabel}</p>
                        <ChoiceCards<EndowmentExtraOption>
                            options={extraOptions.map((value) => ({ value, label: material.extraOptions[value] }))}
                            value={option}
                            onChange={(value) => {
                                setOption(value)
                                // choosing an additional answer clears the field
                                setInput("")
                                setPriceError(null)
                            }}
                            labelledBy={optionsId}
                            layout="stack"
                        />
                    </div>
                    <div className="flex flex-col items-center gap-2 pt-1">
                        <Button type="submit" size="lg" disabled={!canContinue} className="w-full sm:w-auto" data-endowment-continue="">{material.continueLabel}</Button>
                        <p className="text-center text-xs text-muted-foreground">{material.finalHint}</p>
                    </div>
                </form>
            </>
        )
    }

    // AWARE
    return root(
        <>
            <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">{material.awarePageLabel}</p>
            <h2 ref={headingRef} tabIndex={-1} id={awareId} className="text-lg font-semibold leading-snug outline-none">{material.awareness.question}</h2>
            <ChoiceCards<EndowmentAwareness>
                options={ENDOWMENT_AWARENESS.map((value) => ({ value, label: material.awareness.options[value] }))}
                value={awareness}
                onChange={setAwareness}
                labelledBy={awareId}
                layout="responsive"
                cardClassName="justify-center text-center"
            />
            <div className="flex justify-center">
                <Button type="button" size="lg" disabled={awareness === null} onClick={confirmAwareness} className="w-full sm:w-auto" data-endowment-continue="">{material.continueLabel}</Button>
            </div>
        </>
    )
}

// the personal text: the role and the amount or the answer type (the
// specification's sentence), the awareness answer and the object
const SummaryComp = ({ summary }: { summary: EndowmentSummary }) => {
    const locale = useLocale()
    const material = getEndowmentMaterial(useMaterialLocale("endowment_hypothetical"))
    // class aggregates can lack any field
    const values = summary as Partial<EndowmentSummary>
    const role = isEndowmentRole(values.role) ? values.role : null
    const responseType = isEndowmentResponseType(values.responseType) ? values.responseType : null
    const cents = typeof values.priceCents === "number" && Number.isFinite(values.priceCents) ? values.priceCents : null
    const answer = responseType === "amount"
        ? (cents !== null ? formatEndowmentEuros(cents, locale) : null)
        : responseType !== null ? material.summary.answers[responseType] : null
    const personal = role === null
        ? null
        : values.comprehensionPassed === false
            ? material.summary.failed(role)
            : answer !== null ? material.summary.personal(role, answer) : null
    const aware = isEndowmentAwareness(values.hypotheticalAware) ? material.awareness.options[values.hypotheticalAware] : material.summary.awarenessNotAsked

    return (
        <div className="space-y-4" data-endowment-result="">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{material.summary.heading}</p>
            {personal && <p className="text-base leading-relaxed text-foreground" data-endowment-personal="">{personal}</p>}
            <dl className="space-y-3 text-sm">
                {role && (
                    <div>
                        <dt className="font-medium text-foreground/70">{material.summary.roleLabel}</dt>
                        <dd className="mt-0.5 text-foreground">{material.summary.roleDescriptions[role]}</dd>
                    </div>
                )}
                <div>
                    <dt className="font-medium text-foreground/70">{material.summary.awarenessLabel}</dt>
                    <dd className="mt-0.5 text-foreground">{aware}</dd>
                </div>
            </dl>
            {values.repeat === true && <p className="text-sm font-medium leading-relaxed text-foreground" data-endowment-repeat-note="">{material.summary.repeatNote}</p>}
            <div className="space-y-2">
                <p className="text-sm font-medium text-foreground/70">{material.summary.objectLabel}</p>
                <ObjectCard material={material} />
            </div>
        </div>
    )
}

// the projector's panel after the reveal: the object, drawn at twice the
// size for the room, beside its description and both role texts as the
// students read them (fits a 1366 x 768 projector without scrolling)
const ProjectorObjectComp = () => {
    const material = getEndowmentMaterial(useMaterialLocale("endowment_hypothetical"))
    return (
        <div className="grid items-start gap-[3vmin] md:grid-cols-[auto_minmax(0,1fr)]" data-endowment-projector-object="">
            <div className="flex justify-center">
                <NotebookIllustration label={material.notebookLabel} scale={2} />
            </div>
            <div className="space-y-[2vmin]">
                <p className="text-[clamp(1rem,2.4vmin,1.6rem)] leading-snug text-slate-900">{material.object}</p>
                {(["sell", "buy"] as const).map((item) => (
                    <div key={item} className="space-y-[0.6vmin] rounded-2xl border border-slate-200 px-[2vmin] py-[1.5vmin] text-[clamp(0.9rem,2vmin,1.3rem)] leading-snug text-slate-900" data-endowment-projector-role={item}>
                        <p className="font-semibold">{material.summary.roleDescriptions[item]}</p>
                        <p>{material.roles[item].situation}</p>
                        <p className="font-semibold">{material.roles[item].question}</p>
                    </div>
                ))}
            </div>
        </div>
    )
}

export const endowmentHypotheticalTask: TaskNode<EndowmentSettings, EndowmentRecord, EndowmentSummary> = {
    taskName: "endowment_hypothetical",
    taskVersion: ENDOWMENT_TASK_VERSION,
    displayName: "An object and its price",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    ProjectorPanel: { label: "Show the object", labelKey: "pages.instructorSession.projector.taskPanel.endowment_hypothetical", Component: ProjectorObjectComp },
    computeSummary: (records: EndowmentRecord[]) => computeEndowmentSummary(records),
    validateConfig: () => ({})
}
