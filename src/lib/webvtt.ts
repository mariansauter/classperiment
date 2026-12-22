// Minimal WebVTT reader for the lecturer-page videos: the chapter list and the
// transcript are built from the same .vtt files the <track> element plays.
// The files are converted from SRT, so SRT leftovers are accepted as well
// (comma as decimal separator, numeric cue identifiers, a missing header).
// Pure and dependency-free: it runs in the browser and in the node unit tests.

export interface VttCue {
    start: number
    end: number
    text: string
}

const TIMING_LINE = /^\s*([\d:.,]+)\s*-->\s*([\d:.,]+)(?:\s.*)?$/
// hours are optional; the fraction too, so hand-written chapter files
// ("00:42 --> 01:10") still produce a chapter list
const TIMESTAMP = /^(?:(\d+):)?(\d{1,2}):(\d{2})(?:[.,](\d{1,3}))?$/
// NOTE may carry text on its line; STYLE and REGION stand alone
const COMMENT_BLOCK = /^(?:NOTE(?:[ \t].*)?|STYLE[ \t]*|REGION[ \t]*)$/
// Only real tag shapes (<i>, </b>, <v Name>, <c.loud>, <00:01.000>) and never
// past the next "<": statistics in a psychology video ("p<0.05 und d>0.5",
// "Werte <5 und >3") must survive as text.
const TAG = /<\/?(?:[a-zA-Z][^<>]*|\d+:\d{2}(?::\d{2})?[.,]\d{3})>/g
const ENTITY = /&(?:#(\d{1,7})|#x([0-9a-fA-F]{1,6})|(amp|lt|gt|nbsp|lrm|rlm|quot|apos));/g
const ENTITY_TEXT: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    nbsp: " ",
    lrm: "",
    rlm: "",
    quot: "\"",
    apos: "'"
}

function decodeEntity(entity: string, decimal?: string, hex?: string, name?: string): string {
    if (name) return ENTITY_TEXT[name] ?? entity
    const codePoint = decimal ? Number.parseInt(decimal, 10) : Number.parseInt(hex ?? "", 16)
    // surrogates and out-of-range values are not characters: leave the text as written
    if (!Number.isInteger(codePoint) || codePoint <= 0 || codePoint > 0x10ffff || (codePoint >= 0xd800 && codePoint <= 0xdfff)) {
        return entity
    }
    return String.fromCodePoint(codePoint)
}

function parseTimestamp(value: string): number | null {
    const match = TIMESTAMP.exec(value)
    if (!match) return null
    const hours = match[1] ? Number(match[1]) : 0
    const minutes = Number(match[2])
    const seconds = Number(match[3])
    if (minutes > 59 || seconds > 59) return null
    const milliseconds = match[4] ? Number(match[4].padEnd(3, "0")) : 0
    // integer milliseconds first: summing fractions would turn 9.469 into
    // 9.469000000000001
    return ((hours * 3600 + minutes * 60 + seconds) * 1000 + milliseconds) / 1000
}

function cleanCueText(lines: string[]): string {
    return lines
        .join(" ")
        .replace(TAG, "")
        // one pass, so "&amp;lt;" becomes "&lt;" and is not decoded twice
        .replace(ENTITY, decodeEntity)
        .replace(/\s+/g, " ")
        .trim()
}

// Never throws: anything that is not a well-formed cue (header, identifiers,
// NOTE/STYLE/REGION blocks, broken timing lines, cues without text) is skipped.
export function parseVtt(source: string): VttCue[] {
    if (typeof source !== "string" || source.length === 0) return []

    // byte-order mark written as an escape: a literal U+FEFF is invisible and
    // an editor or formatter can drop it without anyone noticing
    const lines = source.replace(/^﻿/, "").replace(/\r\n?/g, "\n").split("\n")
    const cues: VttCue[] = []
    let index = 0

    while (index < lines.length) {
        const line = lines[index]

        if (COMMENT_BLOCK.test(line)) {
            // a comment block ends at the blank line — or at a timing line, which
            // belongs to the next cue when a converter dropped the blank line
            index += 1
            while (index < lines.length && lines[index].trim() !== "" && !lines[index].includes("-->")) index += 1
            continue
        }

        if (!line.includes("-->")) {
            // blank line, WEBVTT header, header metadata or a cue identifier
            index += 1
            continue
        }

        const timing = TIMING_LINE.exec(line)
        const start = timing ? parseTimestamp(timing[1]) : null
        const end = timing ? parseTimestamp(timing[2]) : null
        index += 1

        // the text runs to the next blank line; a further timing line also ends
        // it, which keeps cues apart when a converter dropped the blank line
        const textLines: string[] = []
        while (index < lines.length && lines[index].trim() !== "" && !lines[index].includes("-->")) {
            textLines.push(lines[index])
            index += 1
        }

        if (start === null || end === null || end < start) continue
        const text = cleanCueText(textLines)
        if (text.length === 0) continue
        cues.push({ start, end, text })
    }

    // Array.prototype.sort is stable: cues sharing a start keep their file order
    return cues.sort((a, b) => a.start - b.start)
}

// "0:42", "3:05", "1:02:03" — whole seconds, rounded down like a player clock
export function formatTimestamp(seconds: number): string {
    const total = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0
    const hours = Math.floor(total / 3600)
    const minutes = Math.floor((total % 3600) / 60)
    const paddedSeconds = String(total % 60).padStart(2, "0")
    if (hours > 0) return `${hours}:${String(minutes).padStart(2, "0")}:${paddedSeconds}`
    return `${minutes}:${paddedSeconds}`
}

// a seek to a chapter start can report a currentTime a few milliseconds
// before it; without the tolerance the previous chapter would stay marked
const ACTIVE_CUE_TOLERANCE_SECONDS = 0.05

// Index of the last cue that has started at `time` (cues sorted by start), or
// -1 before the first one. Deliberately ignores the end times, so a gap
// between two chapters keeps the earlier chapter marked.
export function findActiveCueIndex(cues: VttCue[], time: number): number {
    if (!Number.isFinite(time)) return -1
    let active = -1
    for (let index = 0; index < cues.length; index += 1) {
        if (cues[index].start > time + ACTIVE_CUE_TOLERANCE_SECONDS) break
        active = index
    }
    return active
}

const PARAGRAPH_GAP_SECONDS = 1.5
const PARAGRAPH_TARGET_CUES = 6
// cap for a run of cues without sentence-ending punctuation
const PARAGRAPH_MAX_CUES = 9
const SENTENCE_END = /[.!?…]["'“”’»)\]]*$/

// Caption cues are sentence fragments; the transcript merges them into
// paragraphs. A pause in the narration (> 1.5 s) starts a new paragraph, and
// so does roughly every sixth cue — preferably where a sentence ends.
export function groupCuesIntoParagraphs(cues: VttCue[]): string[] {
    const paragraphs: string[] = []
    let current: string[] = []
    let previousEnd = 0

    for (const cue of cues) {
        if (current.length > 0) {
            const pause = cue.start - previousEnd > PARAGRAPH_GAP_SECONDS
            const complete = current.length >= PARAGRAPH_TARGET_CUES && SENTENCE_END.test(current[current.length - 1])
            if (pause || complete || current.length >= PARAGRAPH_MAX_CUES) {
                paragraphs.push(current.join(" "))
                current = []
            }
        }
        current.push(cue.text)
        previousEnd = cue.end
    }

    if (current.length > 0) paragraphs.push(current.join(" "))
    return paragraphs
}
