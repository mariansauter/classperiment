import { applyRuntimeReplacements } from "./apply"
import { isLocaleNeutral } from "./neutral"
import type { RuntimeReplacementTable, RuntimeSection } from "./types"

// The DOM side of the runtime copy, moved out of runtimeLocalization.tsx in
// v0.22.0 (Batch 7, B1) without a change in behaviour, so Node tests can drive
// it with a stand-in DOM (the test runner compiles no JSX). The only addition
// is the optional development miss recorder, which production never passes.

type ReplacementTable = RuntimeReplacementTable

export const LOCALIZED_ATTRIBUTES = ["aria-label", "title", "placeholder"] as const

type LocalizedAttribute = (typeof LOCALIZED_ATTRIBUTES)[number]
type TrackedText = Text & { __taskRuntimeOriginal?: string; __taskRuntimeTranslated?: string }
type TrackedElement = HTMLElement & Record<string, string | undefined>

// development only: called with a text node's value that stayed untranslated
export type RuntimeMissRecorder = (text: string) => void

function localizeValue(value: string, replacements: ReplacementTable) {
    return applyRuntimeReplacements(value, replacements)
}

export function localizeTextNode(node: Text, replacements: ReplacementTable, misses?: RuntimeMissRecorder) {
    const tracked = node as TrackedText
    const current = node.nodeValue ?? ""

    // A value that matches neither the cached original nor our own last write
    // was set by the app (e.g. React updating a stimulus in place): re-seed the
    // source text instead of reverting to the stale cached original.
    if (
        tracked.__taskRuntimeOriginal === undefined ||
        (current !== tracked.__taskRuntimeOriginal && current !== tracked.__taskRuntimeTranslated)
    ) {
        tracked.__taskRuntimeOriginal = current
    }

    const translated = localizeValue(tracked.__taskRuntimeOriginal, replacements)
    tracked.__taskRuntimeTranslated = translated
    if (misses && translated === tracked.__taskRuntimeOriginal) misses(translated)
    if (node.nodeValue !== translated) {
        node.nodeValue = translated
    }
}

function localizeElementAttribute(
    element: HTMLElement,
    attribute: LocalizedAttribute,
    replacements: ReplacementTable
) {
    if (!element.hasAttribute(attribute)) return

    const tracked = element as TrackedElement
    const originalKey = `__taskRuntimeOriginal_${attribute}` as const
    const translatedKey = `__taskRuntimeTranslated_${attribute}` as const
    const current = element.getAttribute(attribute) ?? ""

    if (
        tracked[originalKey] === undefined ||
        (current !== tracked[originalKey] && current !== tracked[translatedKey])
    ) {
        tracked[originalKey] = current
    }

    const translated = localizeValue(tracked[originalKey] ?? "", replacements)
    tracked[translatedKey] = translated
    if (element.getAttribute(attribute) !== translated) {
        element.setAttribute(attribute, translated)
    }
}

function localizeElementAttributes(element: HTMLElement, replacements: ReplacementTable) {
    LOCALIZED_ATTRIBUTES.forEach((attribute) => {
        localizeElementAttribute(element, attribute, replacements)
    })
}

// Full pass over one subtree: the initial mount pass and subtrees added while
// the observer is active (e.g. a freshly inserted trial stimulus).
export function localizeSubtree(node: Node, replacements: ReplacementTable, misses?: RuntimeMissRecorder) {
    if (node.nodeType === Node.TEXT_NODE) {
        localizeTextNode(node as Text, replacements, misses)
        return
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return

    const root = node as HTMLElement
    const textWalker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    const textNodes: Text[] = []

    while (textWalker.nextNode()) {
        textNodes.push(textWalker.currentNode as Text)
    }

    for (const textNode of textNodes) {
        localizeTextNode(textNode, replacements, misses)
    }

    localizeElementAttributes(root, replacements)
    root.querySelectorAll<HTMLElement>("*").forEach((element) => {
        localizeElementAttributes(element, replacements)
    })
}

// Localizes only what each MutationRecord points at — never the whole
// container. Full rescans on every batch added main-thread work between
// React's commit and paint, a locale-correlated RT bias on slow devices.
export function processMutations(root: HTMLElement, records: MutationRecord[], replacements: ReplacementTable, misses?: RuntimeMissRecorder) {
    for (const record of records) {
        if (record.type === "characterData") {
            const target = record.target

            // Nodes detached by a later mutation in the batch were never
            // touched by the old full rescan either.
            if (target.nodeType !== Node.TEXT_NODE || !root.contains(target)) continue

            // Our own translated write echoes back as a record: recognize it
            // via the cached translation and skip without recomputing.
            if (target.nodeValue === (target as TrackedText).__taskRuntimeTranslated) continue

            localizeTextNode(target as Text, replacements, misses)
        } else if (record.type === "childList") {
            record.addedNodes.forEach((added) => {
                if (root.contains(added)) {
                    localizeSubtree(added, replacements, misses)
                }
            })
        } else if (record.type === "attributes") {
            const attribute = record.attributeName

            if (!attribute || !(LOCALIZED_ATTRIBUTES as readonly string[]).includes(attribute)) continue

            const element = record.target as HTMLElement

            if (!root.contains(element)) continue
            // Echo of our own setAttribute: skip cheaply.
            if (element.getAttribute(attribute) === (element as TrackedElement)[`__taskRuntimeTranslated_${attribute}`]) continue

            localizeElementAttribute(element, attribute as LocalizedAttribute, replacements)
        }
    }
}

// The mount pass before paint, then the record-targeted observer. Returns the
// cleanup (disconnect). Called by LocalizedTaskRuntime only for a locale that
// has runtime copy (hasRuntimeCopy).
export function attachRuntimeLocalization(root: HTMLElement, replacements: ReplacementTable, misses?: RuntimeMissRecorder): () => void {
    localizeSubtree(root, replacements, misses)

    const observer = new MutationObserver((records) => {
        processMutations(root, records, replacements, misses)
    })

    observer.observe(root, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: [...LOCALIZED_ATTRIBUTES]
    })

    return () => observer.disconnect()
}

export interface RuntimeMiss {
    task: string
    section: RuntimeSection
    text: string
}

declare global {
    interface Window {
        __cpRuntimeMisses?: RuntimeMiss[]
    }
}

const LETTER = new RegExp("\\p{L}", "u")

// Development only: records a text that has letters, is not locale-neutral and
// stayed untranslated under a locale that has a dictionary, once per task,
// section and text, into window.__cpRuntimeMisses (and console.debug).
// reference: the German table of the task and section (LocalizedTaskRuntime
// always passes it); then only an English source text counts, one the German
// table would change, so texts that next-intl or a task's own copy table
// rendered in the page language, and stimulus words, are never reported. The
// list is a pointer for translators, not a gate.
export function createRuntimeMissRecorder(task: string, section: RuntimeSection, reference?: RuntimeReplacementTable): RuntimeMissRecorder {
    const seen = new Set<string>()
    return (text: string) => {
        if (seen.has(text) || !LETTER.test(text) || isLocaleNeutral(text)) return
        if (reference && applyRuntimeReplacements(text, reference) === text) return
        seen.add(text)
        if (typeof window === "undefined") return
        const list = window.__cpRuntimeMisses ?? (window.__cpRuntimeMisses = [])
        if (list.some((miss) => miss.task === task && miss.section === section && miss.text === text)) return
        list.push({ task, section, text })
        console.debug(`[runtime copy] untranslated (${task}/${section}): ${JSON.stringify(text)}`)
    }
}
