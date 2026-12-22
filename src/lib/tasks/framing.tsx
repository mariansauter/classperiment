"use client"

// Risky-choice framing, shown to students as "A decision about two
// programmes": one decision between a safe and a risky relief programme,
// described either by the people saved (gain wording) or by the people who
// die (loss wording). The wording is the condition the server assigns
// (TaskAssignmentDesign); the order of the two programmes is balanced
// within each wording. Both programmes are "Programme A" and "Programme B"
// on the page; which one is safe is recorded for the scoring. No time
// limit, no feedback, no practice. In a session the resolution waits for
// the instructor's reveal (holdResultUntilReveal). Material:
// framingMaterials.ts; records and scoring: framingLogic.ts; timing:
// taskMetadata.ts (FRAMING_TIMING).

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"
import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { cn } from "@/lib/utils"
import { materialLangTagFor } from "./material/resolve"
import { TaskNode } from "./registry"
import { NO_VALUE } from "./summaryFormat"
import { FRAMING_TASK_VERSION, FRAMING_TIMING, type FramingSettings } from "./taskMetadata"
import { computeFramingSummary, contentAt, isFramingFrame, isFramingOptionOrder, type FramingRecord, type FramingSummary } from "./framingLogic"
import { FRAMING_MATERIAL_VERSION, framingMaterialLanguage, getFramingMaterial, type FramingFrame, type FramingOptionOrder } from "./framingMaterials"

export type { FramingRecord, FramingSummary } from "./framingLogic"

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">A decision about two programmes</h3>
        <p>Read the hypothetical situation and choose the programme you prefer, using only the stated outcomes. Decide independently and discuss it after the shared explanation.</p>
        <p>There is no time limit, and you may skip the decision. The explanation will be released to the class together.</p>
        <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
            <div className="space-y-2 text-center">
                <div className="border-b border-primary/20 pb-1 font-bold">How to respond</div>
                <div className="mt-2 font-mono text-sm">Choose a programme, then confirm</div>
            </div>
        </div>
        <p className="text-sm italic text-muted-foreground">Total decisions: 1</p>
    </div>
)

// Two neutral programme panels, without any wording of the outcomes: the
// situation appears only in the task itself.
const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
        <div className="grid w-full grid-cols-2 gap-2" aria-hidden="true">
            <div className="rounded-xl border-2 border-border bg-card px-2 py-3 text-center text-sm font-semibold">Programme A</div>
            <div className="rounded-xl border-2 border-border bg-card px-2 py-3 text-center text-sm font-semibold">Programme B</div>
        </div>
        <div className="text-sm text-muted-foreground">One decision between two programmes</div>
    </div>
)

type RunnerPhase = "DECIDE" | "DONE" | "COMPLETE"

// a programme panel: a radio in a group of two, equal in width and type
const ProgrammeCard = ({ selected, onSelect, title, text, action, cardRef, lang }: {
    selected: boolean
    onSelect: () => void
    title: string
    text: string
    action: string
    cardRef?: React.Ref<HTMLButtonElement>
    // LANG-8: the language of the material text
    lang?: string
}) => (
    <button
        ref={cardRef}
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        className={cn(
            "flex min-h-28 w-full flex-col items-start justify-between gap-3 rounded-2xl border-2 px-4 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            selected ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-foreground hover:border-primary/50"
        )}
    >
        <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{title}</span>
        <span lang={lang} className="block text-base leading-relaxed sm:text-lg">{text}</span>
        <span className={cn("block text-sm font-semibold", selected ? "text-primary" : "text-foreground/70")}>{action}</span>
    </button>
)

const RunnerComp = ({ assignment, onComplete }: { config: FramingSettings; assignment?: Record<string, string>; onComplete: (records: FramingRecord[]) => void }) => {
    const locale = useMaterialLocale("framing")
    const material = useMemo(() => getFramingMaterial(locale), [locale])
    // LANG-8: the situation and the programmes in the material's language (English on a French page)
    const lang = materialLangTagFor("framing", locale)
    // the wording and the order of the programmes: assigned by the server
    // (balanced across the class), drawn only when no assignment came (a
    // solo run draws before the runner mounts)
    const [frame] = useState<FramingFrame>(() => (isFramingFrame(assignment?.frame) ? assignment.frame : (Math.random() < 0.5 ? "gain" : "loss")))
    const [optionOrder] = useState<FramingOptionOrder>(() => (isFramingOptionOrder(assignment?.optionOrder) ? assignment.optionOrder : (Math.random() < 0.5 ? "SR" : "RS")))
    const [phase, setPhase] = useState<RunnerPhase>("DECIDE")
    const [selected, setSelected] = useState<"A" | "B" | null>(null)
    const shownAtRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    const recordRef = useRef<FramingRecord | null>(null)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const firstCardRef = useRef<HTMLButtonElement>(null)
    const secondCardRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    // the decision time counts from the page appearing; the heading takes
    // the focus so a screen reader starts at the situation
    useEffect(() => {
        if (phase !== "DECIDE") return
        shownAtRef.current = performance.now()
        headingRef.current?.focus({ preventScroll: true })
    }, [phase])

    useEffect(() => {
        if (phase !== "DONE") return
        const timer = setTimeout(() => {
            setPhase("COMPLETE")
            onCompleteRef.current(recordRef.current ? [recordRef.current] : [])
        }, FRAMING_TIMING.DONE_MS)
        return () => clearTimeout(timer)
    }, [phase])

    // Left/Right (or Up/Down) on a card select the other one
    const handleGroupKey = useCallback((event: React.KeyboardEvent) => {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return
        event.preventDefault()
        const goRight = event.key === "ArrowRight" || event.key === "ArrowDown"
        const target = goRight ? "B" : "A"
        setSelected(target)
        ;(target === "A" ? firstCardRef : secondCardRef).current?.focus()
    }, [])

    const finish = useCallback((choice: "A" | "B" | null) => {
        if (phase !== "DECIDE") return
        recordRef.current = {
            kind: "decision",
            frame,
            optionOrder,
            choice,
            content: choice === null ? null : contentAt(choice, optionOrder),
            skipped: choice === null,
            rtMs: Math.round(performance.now() - shownAtRef.current),
            language: framingMaterialLanguage(locale),
            materialVersion: FRAMING_MATERIAL_VERSION,
            timestampIso: new Date().toISOString()
        }
        setPhase("DONE")
    }, [frame, locale, optionOrder, phase])

    if (phase === "COMPLETE") return null

    if (phase === "DONE") {
        return <div className="text-center text-xl font-semibold">Your decision is saved.</div>
    }

    const textA = material.options[frame][contentAt("A", optionOrder)]
    const textB = material.options[frame][contentAt("B", optionOrder)]

    return (
        <div className="w-full max-w-3xl space-y-5" data-framing-frame={frame} data-framing-order={optionOrder}>
            <div role="status" className="text-center text-sm font-medium text-muted-foreground">Decision 1 of 1</div>
            <h2 ref={headingRef} tabIndex={-1} id="framing-situation" className="text-xl font-semibold outline-none">The situation</h2>
            <div lang={lang} className="space-y-3 text-base leading-relaxed sm:text-lg">
                {material.situation.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <p id="framing-question" lang={lang} className="text-lg font-semibold">{material.question}</p>
            <div role="radiogroup" aria-labelledby="framing-question" className="grid gap-3 sm:grid-cols-2" onKeyDown={handleGroupKey}>
                <ProgrammeCard cardRef={firstCardRef} selected={selected === "A"} onSelect={() => setSelected("A")} title="Programme A" text={textA} action="Choose Programme A" lang={lang} />
                <ProgrammeCard cardRef={secondCardRef} selected={selected === "B"} onSelect={() => setSelected("B")} title="Programme B" text={textB} action="Choose Programme B" lang={lang} />
            </div>
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button type="button" size="lg" disabled={selected === null} onClick={() => finish(selected)} className="w-full sm:w-auto">Confirm choice</Button>
                <Button type="button" variant="outline" size="lg" onClick={() => finish(null)} className="w-full sm:w-auto">Skip the decision</Button>
            </div>
        </div>
    )
}

// the resolution: the own wording and choice, then both wordings side by
// side with what they have in common
const SummaryComp = ({ summary }: { summary: FramingSummary }) => {
    const locale = useMaterialLocale("framing")
    const material = getFramingMaterial(locale)
    // LANG-8: the wordings, equivalences and the closing sentence are material
    const lang = materialLangTagFor("framing", locale)
    // class aggregates carry no strings: everything is optional here
    const values = summary as Partial<FramingSummary>
    const frame = isFramingFrame(values.frame) ? values.frame : null
    const wording = frame === "gain" ? "Gains: the people saved" : frame === "loss" ? "Losses: the people who die" : NO_VALUE
    const choice = values.choice === "safe"
        ? "The safe programme"
        : values.choice === "risky"
            ? "The risky programme"
            : values.choice === "skipped"
                ? "Skipped"
                : NO_VALUE
    const position = values.choice === "safe" || values.choice === "risky"
        ? ((values.choice === "safe") === (values.optionOrder === "SR") ? "shown as Programme A" : "shown as Programme B")
        : undefined
    const seconds = typeof values.decisionMs === "number" && Number.isFinite(values.decisionMs) ? (values.decisionMs / 1000).toFixed(1) : NO_VALUE

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Risky-choice framing</p>
            <SummaryGrid>
                {/* the values are sentences: they wrap inside the tile instead of running out of it */}
                <SummaryTile label="Your wording" value={<span className="block whitespace-normal text-[0.85em] leading-snug">{wording}</span>} preserveCase />
                <SummaryTile label="Your choice" value={<span className="block whitespace-normal text-[0.85em] leading-snug">{choice}</span>} sub={position} preserveCase />
                <SummaryTile label="Decision time" value={seconds} unit="s" />
            </SummaryGrid>
            {/* both wordings side by side (stacked on phones): a table would not fit a 320 px screen */}
            <div className="space-y-3">
                <p className="text-sm font-medium text-foreground">Both wordings describe the same outcomes</p>
                <div className="grid gap-3 sm:grid-cols-2">
                    {(["gain", "loss"] as const).map((wording) => (
                        <div key={wording} className={cn("rounded-2xl border border-border/80 p-4", frame === wording && "border-primary/40 bg-primary/5")}>
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{wording === "gain" ? "Gains" : "Losses"}</p>
                            <dl className="mt-2 space-y-2 text-sm">
                                <div>
                                    <dt className="font-semibold text-foreground">Safe programme</dt>
                                    <dd lang={lang} className="text-foreground/80">{material.options[wording].safe}</dd>
                                </div>
                                <div>
                                    <dt className="font-semibold text-foreground">Risky programme</dt>
                                    <dd lang={lang} className="text-foreground/80">{material.options[wording].risky}</dd>
                                </div>
                            </dl>
                        </div>
                    ))}
                </div>
            </div>
            <ul lang={lang} className="list-disc space-y-1 pl-5 text-sm text-foreground/80">
                {material.equivalences.map(([gain, loss]) => (
                    <li key={gain}>{gain} = {loss}</li>
                ))}
            </ul>
            <p lang={lang} className="text-sm text-foreground/80">{material.expectedValue}</p>
        </div>
    )
}

export const framingTask: TaskNode<FramingSettings, FramingRecord, FramingSummary> = {
    taskName: "framing",
    taskVersion: FRAMING_TASK_VERSION,
    displayName: "A decision about two programmes",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records: FramingRecord[]) => computeFramingSummary(records),
    validateConfig: () => ({})
}
