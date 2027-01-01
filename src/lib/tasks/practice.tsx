"use client"
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { useTranslations } from "next-intl"
import { Check, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ANALYTICS_EVENTS, track } from "@/lib/analytics"
import { cn } from "@/lib/utils"
import {
    isTaskPracticeActive,
    reportPracticeBadgeMounted,
    reportPracticeBadgeUnmounted,
    reportPracticeEnded,
    resetTaskPractice,
    subscribeTaskPractice
} from "./taskPractice"

// Single import point for runners: the config field and clamp live in
// taskMetadata.ts (which must stay import-free for the catalog generator).
export { PRACTICE_CONFIG_FIELD, clampPracticeTrials } from "./taskMetadata"
export { configHasPractice } from "./taskPractice"

// Trials that opt into the practice mechanism carry this flag. Summaries must
// filter with `isPractice !== true` so untagged legacy trials stay included.
export interface PracticeTaggedTrial {
    isPractice?: boolean
}

export function filterMainTrials<TrialType extends PracticeTaggedTrial>(trials: TrialType[]): TrialType[] {
    return trials.filter((trial) => trial.isPractice !== true)
}

// Practice marker for runners: keep rendering `{isPractice && <PracticeBadge />}`
// during practice trials. It draws nothing in the stimulus area any more (the
// old chip covered stimuli in visual search, n-back and ANT); it reports to
// the practice channel (taskPractice.ts) and the page frame shows the label
// next to the progress bar. Unmounting it between trials is fine: the label
// waits PRACTICE_BADGE_GRACE_MS for the next badge before it goes off.
export const PracticeBadge = () => {
    useEffect(() => {
        reportPracticeBadgeMounted()
        return () => reportPracticeBadgeUnmounted()
    }, [])
    return null
}

// Full-runner-cell interstitial between the practice and main blocks. Waits
// for an explicit continue so students decide when the scored block begins;
// needs no input plumbing from the hosting runner beyond onContinue.
//
// armDelayMs: for runners whose response keys include the space bar or Enter.
// The focused button would take a response that was meant for the next
// practice trial and start the scored block unread, so it only reacts after
// this time (and looks inactive until then).
export const PracticeTransition = ({ onContinue, armDelayMs = 0 }: { onContinue: () => void; armDelayMs?: number }) => {
    const continueButtonRef = useRef<HTMLButtonElement>(null)
    const [armed, setArmed] = useState(armDelayMs <= 0)

    // practice is over: the frame label goes off now, not after the grace time
    useEffect(() => {
        reportPracticeEnded()
    }, [])

    // Focus on mount: Enter/Space continue without tabbing. Safe where the
    // runner ignores response keys outside its stimulus phases; a runner
    // that answers with Space or Enter passes armDelayMs.
    useEffect(() => {
        continueButtonRef.current?.focus()
    }, [])

    useEffect(() => {
        if (armDelayMs <= 0) return
        const timer = setTimeout(() => setArmed(true), armDelayMs)
        return () => clearTimeout(timer)
    }, [armDelayMs])

    // Phase boundary, not a trial: the only analytics call inside the runners.
    const handleContinue = () => {
        if (!armed) return
        track(ANALYTICS_EVENTS.taskPracticeDone)
        onContinue()
    }

    return (
        <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold">Practice complete</h2>
            <p>From here on your responses count. Continue when you are ready.</p>
            {/* aria-disabled, not disabled: the button keeps the focus while it waits */}
            <Button
                ref={continueButtonRef}
                type="button"
                size="lg"
                onClick={handleContinue}
                aria-disabled={armed ? undefined : true}
                className={cn("transition-opacity", !armed && "opacity-50")}
            >
                Start the real task
            </Button>
        </div>
    )
}

// One-sentence notice for Instructions pages, rendered only when the session
// config enables practice trials.
export const PracticeNotice = ({ practiceTrials }: { practiceTrials: number | undefined }) => {
    if (!practiceTrials || practiceTrials <= 0) return null
    return <p>Starts with a short practice round that is not scored.</p>
}

// --- Corrective feedback after practice trials (opt-in per runner) ---
// First used by the Posner letter match; meant for the v0.13.0 practice
// rollout. A runner that uses it shows PracticeFeedback after every practice
// trial (never after main trials), mounts PracticeFeedbackAnnouncer once for
// the whole run, and shows PracticeFeedbackNotice in its instructions:
//
//   {phase === "FEEDBACK" && <PracticeFeedback outcome={feedback} reminder={REMINDER} />}
//   <PracticeFeedbackAnnouncer outcome={phase === "FEEDBACK" ? feedback : null} reminder={REMINDER} />

// A correct answer only needs a short confirmation; a wrong or missed one
// leaves time to read the reminder.
export const PRACTICE_FEEDBACK_CORRECT_MS = 600
export const PRACTICE_FEEDBACK_ERROR_MS = 1500

export type PracticeFeedbackOutcome = "correct" | "wrong" | "timeout"

export function getPracticeFeedbackMs(outcome: PracticeFeedbackOutcome) {
    return outcome === "correct" ? PRACTICE_FEEDBACK_CORRECT_MS : PRACTICE_FEEDBACK_ERROR_MS
}

// The feedback word as its own text node, so the shared runner copy matches
// it exactly (visible feedback and announcement use the same words)
const PracticeFeedbackWord = ({ outcome }: { outcome: PracticeFeedbackOutcome }) => (
    <span>{outcome === "correct" ? "Correct" : outcome === "wrong" ? "Wrong" : "Too slow"}</span>
)

// Shown in place of the stimulus for getPracticeFeedbackMs(outcome). Icon and
// word, so colour is never the only cue (lucide icons: the latin-subset app
// font has no check-mark glyphs). `reminder` is the task's one-line rule
// reminder after a wrong answer; it needs an entry in the task's own runner
// section. Visual only (aria-hidden): screen readers get the same words from
// PracticeFeedbackAnnouncer. Keep the runner's PracticeBadge mounted
// meanwhile, so the frame label stays on.
export const PracticeFeedback = ({ outcome, reminder }: { outcome: PracticeFeedbackOutcome; reminder?: string }) => {
    const isCorrect = outcome === "correct"
    const Icon = isCorrect ? Check : X

    return (
        <div aria-hidden="true" className="flex max-w-md flex-col items-center gap-3 text-center">
            <div className={cn("flex items-center gap-2 text-3xl font-bold rtl:flex-row-reverse", isCorrect ? "text-success" : "text-destructive")}>
                <Icon className="h-8 w-8 shrink-0" strokeWidth={3} />
                <PracticeFeedbackWord outcome={outcome} />
            </div>
            {outcome === "wrong" && reminder && <p className="text-base font-medium">{reminder}</p>}
        </div>
    )
}

// Screen-reader side of PracticeFeedback: an sr-only live region that the
// runner mounts once and keeps mounted through every trial phase (a live
// region inserted together with its text is often not announced). Pass the
// outcome while PracticeFeedback is on screen and null otherwise; the region
// is empty between feedbacks, so two equal feedbacks in a row are both read.
// Same `reminder` string as PracticeFeedback.
export const PracticeFeedbackAnnouncer = ({ outcome, reminder }: { outcome: PracticeFeedbackOutcome | null; reminder?: string }) => (
    <div role="status" aria-live="polite" className="sr-only">
        {outcome && <PracticeFeedbackWord outcome={outcome} />}
        {/* reminder in its own text node, so the runtime copy matches it */}
        {outcome === "wrong" && reminder && <>{" "}<span>{reminder}</span></>}
    </div>
)

// Instructions sentence for runners with PracticeFeedback, rendered only
// when the config enables practice trials (place it after PracticeNotice).
export const PracticeFeedbackNotice = ({ practiceTrials }: { practiceTrials: number | undefined }) => {
    if (!practiceTrials || practiceTrials <= 0) return null
    return <p>During practice you will see after each answer whether it was right.</p>
}

// --- Page frame (task-page.tsx, try-task-page.tsx) ---

// Top padding of the runner area that holds the label slot under the
// progress bar (bar 4px; label from 8px, or from 6px on landscape phones,
// where the page header is hidden). Use it in place of the area's normal top
// padding while usePracticeFrame says reserveSlot.
export const PRACTICE_SLOT_PADDING_CLASS = "pt-8 [@media(max-height:480px)]:pt-7"

// Host side of the practice channel. resetKey must change whenever the runner
// remounts or the stage changes (run key, session status, orientation): that
// drops a label left over from the previous runner. reserveSlot is true for
// the whole run when the config schedules practice (configHasPractice), and
// from the first practice trial on otherwise, so the stimulus never moves
// between practice and main trials.
export function usePracticeFrame(resetKey: string, configuredPractice: boolean) {
    const active = useSyncExternalStore(subscribeTaskPractice, isTaskPracticeActive, () => false)
    const [seenForKey, setSeenForKey] = useState<string | null>(null)

    useEffect(() => {
        resetTaskPractice()
    }, [resetKey])

    // host unmount (task done, navigation): no timer outlives the page
    useEffect(() => () => resetTaskPractice(), [])

    // remember during render (React's "state from the previous render"
    // pattern) that this runner has shown practice
    if (active && seenForKey !== resetKey) setSeenForKey(resetKey)

    return {
        active,
        reserveSlot: configuredPractice || active || seenForKey === resetKey
    }
}

// The label in the frame. Render it inside the runner area (position:
// relative, top padding PRACTICE_SLOT_PADDING_CLASS) whenever the runner is
// on screen. The live region stays mounted so the start of practice is
// announced; the visible chip is aria-hidden so it is not read twice. Text
// from the message files (common.practice), not the runtime DOM rewrite.
export const PracticeFrameLabel = ({ active }: { active: boolean }) => {
    const t = useTranslations("common.practice")

    return (
        <>
            <div role="status" aria-live="polite" className="sr-only">
                {active ? t("announcement") : ""}
            </div>
            {active && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-2 z-20 -translate-x-1/2 select-none whitespace-nowrap rounded-full border border-primary/30 bg-primary/10 px-3 text-[11px] font-bold uppercase leading-[18px] tracking-wide text-primary [@media(max-height:480px)]:top-1.5"
                >
                    {t("label")}
                </div>
            )}
        </>
    )
}
