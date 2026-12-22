"use client"
// The answer fields of a reaction-time runner (v0.18.0, Batch 4 Lane C):
// the first fresh press after a frame-stamped onset, by key or by
// pointerdown, once per opening of the answer window. The rules are pure in
// responseFieldsLogic.ts; ResponseField.tsx is an optional button that
// takes fieldProps(index). It generalises the answer fields of the AMP and
// the weather task (which keep their copies).
//
// The runner calls open(frameTimestamp[, { closesAt }]) in the frame
// callback that paints the stimulus (or with the useTrialPhases onset of
// that phase) and close() when the answer window ends; open/close work on
// refs, so a press between the painted frame and the next render already
// counts. One answer per opening: the first press stamped at or after the
// onset (and before closesAt when given) → onAnswer(index, method, stamp,
// stamp − onset); later presses → onExtra; closed or before the onset →
// onEarly; at or after closesAt → onLate. The runner classifies the answer
// further (premature, too fast, errors): the hook only says who was first.
//
// Keys: the runner passes EVERY keydown to onKeyDown from its one window
// listener and never calls the key-press guard itself: the hook is the
// single caller (keyGuard.keyDown) and returns `fresh`, so the runner can
// use it for its own keys. A modifier chord (Ctrl/Cmd/Alt) is ignored and
// not tracked; a field key that is not fresh (auto-repeat, or held from
// before the onset) returns "held" and never answers; a field key gets
// preventDefault; with blockWhileOtherHeld a fresh key while another
// field's key is held returns "blocked" (the IAT/weather rule; a held key is
// known by its key token: isHeldFieldKey). Which field a key belongs to is
// decided per keydown by src/lib/keys.ts (v0.22.0): the lists hold tokens
// ("f", "space"), keyMode "physicalAlso" adds the physical key on any layout
// (the hybrid runners). The key rules are pure in responseFieldsLogic.ts
// (routeResponseKey, createOpening, applyPress).
// Pointer: pointerdown with the primary button only (preventDefault: no
// focus move, no compatibility mouse events, no text selection), the method
// from pointerType, the event's own time behind the plausibility guard; a
// contact that began before the onset gives no new pointerdown, so it never
// answers. A click of assistive technology (detail 0, no pointer named, no
// pointerdown on that field since its last click: isAssistiveClick) answers
// as "key", stamped now (privacy audit 2026-11, the owner's decision:
// a run must not report that assistive technology was used, which could
// point to a disability; until then such a click was its own method,
// "assistive"); every other click is ignored, also the
// detail-0 click Chromium sends at the end of a prevented tap (its
// pointerdown counted). A long press opens no menu; a focused field never
// answers by keyboard activation (Enter/Space prevented on keydown, Space
// on keyup; tabIndex -1: keyboard users use the mapped keys).

import { useCallback, useLayoutEffect, useMemo, useRef } from "react"
import type React from "react"

import type { KeyMode } from "../keys"
import type { KeyPressTracker } from "./keyPressGuard"
import { applyPress, ariaKeyShortcuts, createOpening, isAssistiveClick, isPrimaryPress, plausibleStamp, pointerMethod, routeResponseKey, type PressOutcome, type ResponseMethod, type ResponseOpening } from "./responseFieldsLogic"

export interface ResponseFieldsOptions {
    // per field, key tokens (keys.ts), e.g. [["f"], ["j"]] or [["1"], …, ["5"]]
    keys: ReadonlyArray<readonly string[]>
    // v0.22.0: how a keydown becomes a token (keys.ts); default "standard",
    // "physicalAlso" for the runners that also take the physical key
    keyMode?: KeyMode
    keyGuard: KeyPressTracker
    // at most once per opening
    onAnswer: (index: number, method: ResponseMethod, timeStamp: number, rtMs: number) => void
    // closed, or stamped before the onset
    onEarly?: (index: number, method: ResponseMethod) => void
    // after this opening's answer (a double tap)
    onExtra?: (index: number, method: ResponseMethod) => void
    // stamped at or after closesAt
    onLate?: (index: number, method: ResponseMethod) => void
    // weather/IAT: a fresh key while another field's key is held does not
    // answer (key-name and code entries alike: isHeldFieldKey)
    blockWhileOtherHeld?: boolean
    onBlocked?: (index: number) => void
}

export interface ResponseFieldProps {
    onPointerDown: React.PointerEventHandler<HTMLElement>
    onClick: React.MouseEventHandler<HTMLElement>
    onContextMenu: React.MouseEventHandler<HTMLElement>
    onKeyDown: React.KeyboardEventHandler<HTMLElement>
    // beyond the brief's list: Space would click a focused button on its
    // release in some browsers, so its keyup is prevented too (as in
    // TimedRatingScale and EndTaskControl)
    onKeyUp: React.KeyboardEventHandler<HTMLElement>
    tabIndex: -1
    "data-response-field": number
    "aria-keyshortcuts"?: string
}

export interface ResponseKeyResult {
    fresh: boolean
    field: number
    outcome: PressOutcome | null
}

export interface ResponseFields {
    // call it in the frame callback that painted the stimulus
    open: (acceptFrom: number, options?: { closesAt?: number | null }) => void
    close: () => void
    isOpen: () => boolean
    fieldProps: (index: number) => ResponseFieldProps
    // pass EVERY keydown here
    onKeyDown: (event: KeyboardEvent) => ResponseKeyResult
}

const ACTIVATION_KEYS: ReadonlySet<string> = new Set(["Enter", " ", "Spacebar"])

function now(): number {
    return performance.now()
}

export function useResponseFields(options: ResponseFieldsOptions): ResponseFields {
    const optionsRef = useRef(options)
    useLayoutEffect(() => {
        optionsRef.current = options
    })
    const openingRef = useRef<ResponseOpening | null>(null)
    // per field: a primary pointerdown came since the field's last click
    // (that click ends the pointer press and is never an answer of its own)
    const pointerPressedRef = useRef<boolean[]>([])

    // one press of field `index`: classified against the current opening
    // (an answer marks it answered)
    const press = useCallback((index: number, method: ResponseMethod, stamp: number): "answer" | "early" | "extra" | "late" => {
        const current = optionsRef.current
        const opening = openingRef.current
        const { outcome, opening: next } = applyPress(opening, stamp)
        openingRef.current = next
        if (outcome === "answer" && opening) {
            current.onAnswer(index, method, stamp, stamp - opening.acceptFrom)
        } else if (outcome === "early") {
            current.onEarly?.(index, method)
        } else if (outcome === "extra") {
            current.onExtra?.(index, method)
        } else if (outcome === "late") {
            current.onLate?.(index, method)
        }
        return outcome
    }, [])

    const open = useCallback((acceptFrom: number, openOptions?: { closesAt?: number | null }) => {
        openingRef.current = createOpening(acceptFrom, openOptions?.closesAt, now())
    }, [])
    const close = useCallback(() => {
        openingRef.current = null
    }, [])
    const isOpen = useCallback(() => openingRef.current !== null, [])

    const onKeyDown = useCallback((event: KeyboardEvent): ResponseKeyResult => {
        const { keys, keyMode, keyGuard, blockWhileOtherHeld, onBlocked } = optionsRef.current
        const { fresh, field, route } = routeResponseKey(keys, keyGuard, event, blockWhileOtherHeld === true, keyMode)
        if (route === "ignored" || route === "other") return { fresh, field: -1, outcome: null }
        // a field key never scrolls, types or activates anything
        event.preventDefault()
        if (route === "held") return { fresh, field, outcome: "held" }
        if (route === "blocked") {
            onBlocked?.(field)
            return { fresh, field, outcome: "blocked" }
        }
        return { fresh, field, outcome: press(field, "key", plausibleStamp(event.timeStamp, now())) }
    }, [press])

    // the fields' aria-keyshortcuts, from this render's keys
    const keysSignature = JSON.stringify(options.keys)
    const shortcuts = useMemo(() => (JSON.parse(keysSignature) as string[][]).map((entries) => ariaKeyShortcuts(entries)), [keysSignature])

    const fieldProps = useCallback((index: number): ResponseFieldProps => {
        const named = shortcuts[index] ?? ""
        return {
            onPointerDown: (event) => {
                if (!isPrimaryPress(event)) return
                event.preventDefault()
                pointerPressedRef.current[index] = true
                press(index, pointerMethod(event.pointerType), plausibleStamp(event.timeStamp, now()))
            },
            onClick: (event) => {
                // only a click without a pointer press before it (assistive
                // technology); the click that ends a tap or a mouse press is
                // ignored, whatever its detail
                const pointerPressed = pointerPressedRef.current[index] === true
                pointerPressedRef.current[index] = false
                const pointerType = (event.nativeEvent as MouseEvent & { pointerType?: unknown }).pointerType
                if (!isAssistiveClick({ detail: event.detail, pointerType }, pointerPressed)) return
                press(index, "key", now())
            },
            onContextMenu: (event) => {
                event.preventDefault()
            },
            onKeyDown: (event) => {
                if (ACTIVATION_KEYS.has(event.key)) event.preventDefault()
            },
            onKeyUp: (event) => {
                if (event.key === " " || event.key === "Spacebar") event.preventDefault()
            },
            tabIndex: -1,
            "data-response-field": index,
            ...(named ? { "aria-keyshortcuts": named } : {})
        }
    }, [press, shortcuts])

    return useMemo(() => ({ open, close, isOpen, fieldProps, onKeyDown }), [open, close, isOpen, fieldProps, onKeyDown])
}
