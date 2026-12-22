"use client"
// A group of choice cards (v0.17.0): one answer out of a few, each a large
// card that works as a radio button. Shared by the decision tasks of
// Batch 3; the look and the behaviour are those of the answer cards of
// anchoring, delay discounting, framing and representativeness, which keep
// their own copies.
//
// The group (role=radiogroup) is named by the question (labelledBy) and is
// one tab stop: the chosen card holds it, or the first card while nothing is
// chosen. Nothing is preselected. The arrow keys move to the next or
// previous card and choose it (wrapping), Home and End go to the first and
// the last card, Enter and Space choose the card in focus (choiceCardsLogic.ts).
// A click or a tap chooses the card and gives it the focus (Safari does not
// focus a clicked button by itself). onChange reports a new choice only;
// choosing the chosen card again reports nothing. A disabled card can be
// neither chosen nor reached with the keys.
//
// Layout: "stack" (one card per row), "row" (all cards side by side) or
// "responsive" (the default: stacked on phones, side by side from the sm
// width); the first option is at the top or on the left. Every card is at
// least 48 px high and as wide as its column (touch targets of 44 px or
// more). A badge (e.g. the letter of an option) stands before the label.
// Every word comes from the task; the cards render no text of their own.
import React, { useRef, type ReactNode, type Ref } from "react"

import { cn } from "@/lib/utils"
import { choiceCardsKeyTarget, choiceCardsTabStop } from "./choiceCardsLogic"

export type ChoiceCardsLayout = "stack" | "row" | "responsive"

export interface ChoiceCardOption<T extends string> {
    value: T
    label: ReactNode
    // before the label, e.g. the fixed letter of the option
    badge?: ReactNode
    // the id of an element that describes this card (e.g. a line under it)
    describedBy?: string
    disabled?: boolean
}

export interface ChoiceCardsProps<T extends string> {
    options: ReadonlyArray<ChoiceCardOption<T>>
    value: T | null
    onChange: (value: T) => void
    // the id of the question element: the group's accessible name
    labelledBy: string
    layout?: ChoiceCardsLayout
    groupRef?: Ref<HTMLDivElement>
    className?: string
    cardClassName?: string
}

const LAYOUT_CLASS: Record<ChoiceCardsLayout, string> = {
    stack: "grid gap-3",
    row: "grid grid-flow-col auto-cols-fr gap-3",
    responsive: "grid gap-3 sm:grid-flow-col sm:auto-cols-fr"
}

const CARD_CLASS =
    "flex min-h-12 w-full items-center justify-start gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-medium leading-relaxed text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
// hover only where a pointer hovers: a tapped phone keeps the hover on the
// spot, which would look like a choice
const CARD_IDLE_CLASS = "border-border bg-card [@media(hover:hover)]:hover:border-primary/50"
const CARD_SELECTED_CLASS = "border-primary bg-primary/10"
const BADGE_CLASS = "flex h-8 min-w-[2rem] shrink-0 items-center justify-center rounded-full border-2 px-1.5 text-sm font-bold leading-none"

export function ChoiceCards<T extends string>({ options, value, onChange, labelledBy, layout = "responsive", groupRef, className, cardClassName }: ChoiceCardsProps<T>): React.JSX.Element {
    const cardsRef = useRef<Array<HTMLButtonElement | null>>([])
    const enabled = options.map((option) => !option.disabled)
    const selectedIndex = value === null ? -1 : options.findIndex((option) => option.value === value)
    const tabStop = choiceCardsTabStop(enabled, selectedIndex)

    const choose = (index: number) => {
        const option = options[index]
        if (!option || option.disabled) return
        if (option.value !== value) onChange(option.value)
    }

    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const focused = cardsRef.current.findIndex((card) => card !== null && card === event.target)
        const target = choiceCardsKeyTarget(event, focused >= 0 ? focused : selectedIndex, enabled)
        if (target === null) return
        // the card's own activation (Enter on press, Space on release) is
        // replaced by this one
        event.preventDefault()
        cardsRef.current[target]?.focus()
        choose(target)
    }

    const onKeyUp = (event: React.KeyboardEvent<HTMLDivElement>) => {
        // Space would click the card in focus on release
        if (event.key === " " || event.key === "Spacebar") event.preventDefault()
    }

    return (
        <div
            ref={groupRef}
            role="radiogroup"
            aria-labelledby={labelledBy}
            onKeyDown={onKeyDown}
            onKeyUp={onKeyUp}
            className={cn(LAYOUT_CLASS[layout], className)}
            data-choice-cards=""
        >
            {options.map((option, index) => {
                const selected = index === selectedIndex
                const hasBadge = option.badge !== undefined && option.badge !== null && option.badge !== false
                return (
                    <button
                        key={option.value}
                        ref={(element) => {
                            cardsRef.current[index] = element
                        }}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-describedby={option.describedBy}
                        disabled={option.disabled}
                        tabIndex={index === tabStop ? 0 : -1}
                        onClick={() => {
                            cardsRef.current[index]?.focus()
                            choose(index)
                        }}
                        data-choice-value={option.value}
                        data-choice-selected={selected ? "" : undefined}
                        className={cn(CARD_CLASS, selected ? CARD_SELECTED_CLASS : CARD_IDLE_CLASS, cardClassName)}
                    >
                        {hasBadge && (
                            <span className={cn(BADGE_CLASS, selected ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground/80")}>
                                {option.badge}
                            </span>
                        )}
                        <span className="min-w-0">{option.label}</span>
                    </button>
                )
            })}
        </div>
    )
}
