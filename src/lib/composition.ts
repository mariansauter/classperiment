// Text fields and input methods. While a Chinese or Japanese input method
// composes, the field holds unfinished text; a new value set by the page would
// break or double it. Fields whose text the page rewrites while typing (codes,
// numbers) therefore wait for the end of the composition.
import type { ChangeEvent, CompositionEvent, KeyboardEvent } from "react"

import { hasCjk } from "./cjkLabel"
import { isUnnamedKeyB } from "./keys"

const CJK_PAGE = /^(hans|jpan)$/

// Phone keyboards and dead keys compose Latin text too. There the field is
// rewritten at once, as before: only full-width text or a Chinese or Japanese
// page (data-script on <html>) waits.
export function keepsComposedText(native: object, value: string): boolean {
    if ((native as { isComposing?: boolean }).isComposing !== true) return false
    return hasCjk(value) || (typeof document !== "undefined" && CJK_PAGE.test(document.documentElement.getAttribute("data-script") ?? ""))
}

// a key press that belongs to the input method (Safari reports it as key code 229)
export function isComposingKey(native: object): boolean {
    const event = native as { isComposing?: boolean; keyCode?: number }
    return event.isComposing === true || event.keyCode === 229
}

// The B key of the Arabic layout types two letters at once, lam and alef. In a
// code field the second one is cut at the last place, or the two arrive one by
// one and read as G and H (session/typedCode.ts). So the key itself writes the
// B. A browser that does not name a key with two letters calls it Unidentified.
// No Latin layout is concerned: its B key is "b".
export function typeArabicB(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key !== "\u0644\u0627" && !isUnnamedKeyB(event)) return
    event.preventDefault()
    const field = event.currentTarget
    const start = field.selectionStart ?? field.value.length
    const end = field.selectionEnd ?? start
    if (field.maxLength >= 0 && field.value.length - (end - start) >= field.maxLength) return
    field.setRangeText("B", start, end, "end")
    // the field's own onChange takes the new text
    field.dispatchEvent(new Event("input", { bubbles: true }))
}

// the handlers of a controlled field whose text is cleaned while typing
export function cleanedFieldHandlers(clean: (text: string) => string, setText: (text: string) => void) {
    return {
        onChange: (event: ChangeEvent<HTMLInputElement>) => {
            const text = event.target.value
            setText(keepsComposedText(event.nativeEvent, text) ? text : clean(text))
        },
        onCompositionEnd: (event: CompositionEvent<HTMLInputElement>) => {
            const text = event.currentTarget.value
            const cleaned = clean(text)
            if (cleaned !== text) setText(cleaned)
        }
    }
}
