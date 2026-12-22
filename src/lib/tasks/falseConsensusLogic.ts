// False consensus (false_consensus): the records, the summary, the progress
// kept in the tab (a reload continues at the next open question with the
// same order, sides and committed answers), the readers the presenter uses
// and the rehearsal reconciler. Per question one record: the own choice A or
// B (null when the question was skipped on the choice page) and the
// estimate of the share of option A in percent (null when skipped on either
// page). A valid pair needs both; 0 and 100 are valid estimates and are never
// changed. There is no score across the questions: the class compares, per
// question, the estimates of the persons who chose A with those of the
// persons who chose B (falseConsensusPresenter.ts). Material:
// falseConsensusMaterials.ts.

import type { TaskRunContext } from "./runContext"
import { clamp } from "./taskMath"
import {
    FC_ITEM_IDS,
    FC_ITEM_ORDERS,
    FC_MATERIAL_VERSIONS,
    isFcItemId,
    isFcItemOrder,
    isFcOption,
    isFcSide,
    itemsInOrder,
    type FcItemId,
    type FcItemOrder,
    type FcLanguage,
    type FcOption,
    type FcSide
} from "./falseConsensusMaterials"

export interface FalseConsensusItemRecord {
    kind: "item"
    item: FcItemId
    // 1 to 4, the question's place in the person's order
    position: number
    // which option came first on the screen
    side: FcSide
    // the committed own choice, null when the question was skipped on the choice page
    choice: FcOption | null
    // the saved estimate of the share of option A (0 to 100), null when skipped
    estimate: number | null
    // time on the choice page and on the estimate page (descriptive only)
    choiceMs: number | null
    estimateMs: number | null
    // the page was hidden this often while the question was open (descriptive only)
    hiddenEvents: number
    language: FcLanguage
    materialVersion: string
    timestampIso: string
}

// closes the run: what holds for the whole run
export interface FalseConsensusEndRecord {
    kind: "end"
    itemOrder: FcItemOrder
    sides: Record<FcItemId, FcSide>
    // a later run of this device in the same session run (repeatMarker.ts)
    repeat: boolean
    // the run went on after a reload or a return to the page (the progress kept in the tab)
    resumeCount: number
    language: FcLanguage
    materialVersion: string
    timestampIso: string
}

export type FalseConsensusRecord = FalseConsensusItemRecord | FalseConsensusEndRecord

export interface FalseConsensusSummary {
    itemOrder: FcItemOrder | null
    sideP1: FcSide | null
    sideP2: FcSide | null
    sideP3: FcSide | null
    sideP4: FcSide | null
    // "A", "B", "skipped" (on the choice page), or null when not reached
    choiceP1: FcOption | "skipped" | null
    choiceP2: FcOption | "skipped" | null
    choiceP3: FcOption | "skipped" | null
    choiceP4: FcOption | "skipped" | null
    // the estimate of the share of option A, null when skipped or not reached
    estimateP1: number | null
    estimateP2: number | null
    estimateP3: number | null
    estimateP4: number | null
    // a complete pair: a choice and an estimate
    validP1: boolean
    validP2: boolean
    validP3: boolean
    validP4: boolean
    // 1 to 4, the question's place in the order, null when not reached
    positionP1: number | null
    positionP2: number | null
    positionP3: number | null
    positionP4: number | null
    // descriptive times (never a reason to leave a pair out)
    choiceMsP1: number | null
    choiceMsP2: number | null
    choiceMsP3: number | null
    choiceMsP4: number | null
    estimateMsP1: number | null
    estimateMsP2: number | null
    estimateMsP3: number | null
    estimateMsP4: number | null
    // questions reached, complete pairs and missing pairs among the reached
    openedCount: number
    validCount: number
    missingCount: number
    hiddenEvents: number
    resumed: boolean
    resumeCount: number
    repeat: boolean
    // the task's own rule: only a repeated run stays out of the class result
    qualityExclude: boolean
    language: FcLanguage | null
    materialVersion: string | null
    // the time on the eight pages together
    totalMs: number | null
    suspectCount: number
    timeoutRate: number
}

const isEstimate = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 100

function itemRecordOf(records: readonly FalseConsensusRecord[], item: FcItemId): FalseConsensusItemRecord | null {
    return records.find((record): record is FalseConsensusItemRecord => Boolean(record) && record.kind === "item" && record.item === item) ?? null
}

function endRecordOf(records: readonly FalseConsensusRecord[]): FalseConsensusEndRecord | null {
    return records.find((record): record is FalseConsensusEndRecord => Boolean(record) && record.kind === "end") ?? null
}

export function isValidPair(record: Pick<FalseConsensusItemRecord, "choice" | "estimate"> | null): boolean {
    return Boolean(record) && isFcOption(record!.choice) && isEstimate(record!.estimate)
}

export function computeFalseConsensusSummary(records: readonly FalseConsensusRecord[]): FalseConsensusSummary {
    const end = endRecordOf(records)
    const items = records.filter((record): record is FalseConsensusItemRecord => Boolean(record) && record.kind === "item")
    const ordered = [...items].sort((a, b) => a.position - b.position)
    const derivedOrder = ordered.length === 4 ? ordered.map((record) => record.item).join("") : null
    const itemOrder = end && isFcItemOrder(end.itemOrder) ? end.itemOrder : isFcItemOrder(derivedOrder) ? derivedOrder : null
    const first = ordered[0] ?? null
    const out: Record<string, unknown> = { itemOrder }
    let validCount = 0
    let msTotal = 0
    let msCount = 0
    for (const item of FC_ITEM_IDS) {
        const record = itemRecordOf(records, item)
        const valid = isValidPair(record)
        if (valid) validCount += 1
        const side = end?.sides && isFcSide(end.sides[item]) ? end.sides[item] : record && isFcSide(record.side) ? record.side : null
        out[`side${item}`] = side
        out[`choice${item}`] = record ? (isFcOption(record.choice) ? record.choice : "skipped") : null
        // an estimate only with a choice: a skipped choice leaves no estimate, never a 0
        out[`estimate${item}`] = record && isFcOption(record.choice) && isEstimate(record.estimate) ? record.estimate : null
        out[`valid${item}`] = valid
        out[`position${item}`] = record ? record.position : null
        out[`choiceMs${item}`] = record && typeof record.choiceMs === "number" ? Math.round(record.choiceMs) : null
        out[`estimateMs${item}`] = record && typeof record.estimateMs === "number" ? Math.round(record.estimateMs) : null
        for (const ms of [record?.choiceMs, record?.estimateMs]) {
            if (typeof ms === "number" && Number.isFinite(ms)) {
                msTotal += ms
                msCount += 1
            }
        }
    }
    const repeat = end?.repeat === true
    const resumeCount = end && typeof end.resumeCount === "number" && end.resumeCount > 0 ? Math.round(end.resumeCount) : 0
    return {
        ...(out as Pick<FalseConsensusSummary, "itemOrder" | `side${FcItemId}` | `choice${FcItemId}` | `estimate${FcItemId}` | `valid${FcItemId}` | `position${FcItemId}` | `choiceMs${FcItemId}` | `estimateMs${FcItemId}`>),
        openedCount: items.length,
        validCount,
        missingCount: items.length - validCount,
        hiddenEvents: items.reduce((sum, record) => sum + (typeof record.hiddenEvents === "number" ? record.hiddenEvents : 0), 0),
        resumed: resumeCount > 0,
        resumeCount,
        repeat,
        qualityExclude: repeat,
        language: end?.language ?? first?.language ?? null,
        materialVersion: end?.materialVersion ?? first?.materialVersion ?? null,
        totalMs: msCount > 0 ? Math.round(msTotal) : null,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- the readers of the class result ----------------------------------------

// the person's own choice on an item when the pair is complete, else null
// (then the person is in neither group of that item nor in its share)
export function fcPairChoice(summary: Record<string, unknown>, item: FcItemId): FcOption | null {
    const choice = summary[`choice${item}`]
    return summary[`valid${item}`] === true && isFcOption(choice) && isEstimate(summary[`estimate${item}`]) ? choice : null
}

export function fcPairEstimate(summary: Record<string, unknown>, item: FcItemId): number | null {
    return fcPairChoice(summary, item) !== null ? (summary[`estimate${item}`] as number) : null
}

// the person reached the item's choice page
export function fcItemOpened(summary: Record<string, unknown>, item: FcItemId): boolean {
    const choice = summary[`choice${item}`]
    return isFcOption(choice) || choice === "skipped"
}

export function fcLanguageOf(summary: Record<string, unknown>): FcLanguage | null {
    return summary.language === "de" || summary.language === "en" ? summary.language : null
}

// --- the progress kept in the tab -------------------------------------------

// the choice of the open question, committed with "Continue to the
// estimate": the estimate page follows, the choice can no longer change
export interface FcPendingChoice {
    item: FcItemId
    position: number
    side: FcSide
    choice: FcOption
    choiceMs: number
    hiddenEvents: number
}

export interface FcProgress {
    v: 1
    itemOrder: FcItemOrder
    sides: Record<FcItemId, FcSide>
    language: FcLanguage
    // the questions finished (answered or skipped), in their order
    records: FalseConsensusItemRecord[]
    pending: FcPendingChoice | null
    repeat: boolean
    resumeCount: number
}

const PROGRESS_PREFIX = "classperiment.falseConsensus.progress:"

// one key per session, its run and the rehearsal lane (a reset or another
// session starts clean); on /try per page
export function fcProgressKey(context: TaskRunContext | null | undefined, pathname: string): string | null {
    if (context?.kind === "session" && context.sessionCode) {
        return `${PROGRESS_PREFIX}${context.sessionCode}:${context.runId ?? "-"}${context.testLane ? ":test" : ""}`
    }
    if (context?.kind === "try" || !context) return `${PROGRESS_PREFIX}try:${pathname}`
    return null
}

function isItemRecord(value: unknown): value is FalseConsensusItemRecord {
    if (!value || typeof value !== "object") return false
    const record = value as Record<string, unknown>
    return record.kind === "item"
        && isFcItemId(record.item)
        && typeof record.position === "number" && Number.isInteger(record.position) && record.position >= 1 && record.position <= 4
        && isFcSide(record.side)
        && (record.choice === null || isFcOption(record.choice))
        && (record.estimate === null || isEstimate(record.estimate))
        && (record.choice !== null || record.estimate === null)
        && (record.choiceMs === null || typeof record.choiceMs === "number")
        && (record.estimateMs === null || typeof record.estimateMs === "number")
        && typeof record.hiddenEvents === "number"
        && (record.language === "de" || record.language === "en")
        && typeof record.materialVersion === "string"
        && typeof record.timestampIso === "string"
}

// a stored progress, or null when it is missing, of another version or
// inconsistent in any way (then the run starts afresh)
export function parseFcProgress(raw: string | null | undefined): FcProgress | null {
    if (!raw) return null
    let value: unknown
    try {
        value = JSON.parse(raw)
    } catch {
        return null
    }
    if (!value || typeof value !== "object") return null
    const progress = value as Record<string, unknown>
    if (progress.v !== 1 || !isFcItemOrder(progress.itemOrder)) return null
    if (progress.language !== "de" && progress.language !== "en") return null
    if (typeof progress.repeat !== "boolean" || typeof progress.resumeCount !== "number" || !Number.isInteger(progress.resumeCount) || progress.resumeCount < 0) return null
    const sides = progress.sides as Record<string, unknown> | null
    if (!sides || typeof sides !== "object" || !FC_ITEM_IDS.every((item) => isFcSide(sides[item]))) return null
    if (!Array.isArray(progress.records) || progress.records.length > 4 || !progress.records.every(isItemRecord)) return null
    const order = itemsInOrder(progress.itemOrder)
    const records = progress.records as FalseConsensusItemRecord[]
    // the finished questions are the first ones of the order, each in its place and on its side
    if (!records.every((record, index) => record.item === order[index] && record.position === index + 1 && record.side === sides[record.item])) return null
    const pending = progress.pending as Record<string, unknown> | null
    if (pending !== null) {
        if (!pending || typeof pending !== "object") return null
        const index = records.length
        if (index >= 4 || pending.item !== order[index] || pending.position !== index + 1 || pending.side !== sides[pending.item as string]) return null
        if (!isFcOption(pending.choice) || typeof pending.choiceMs !== "number" || typeof pending.hiddenEvents !== "number") return null
    }
    return {
        v: 1,
        itemOrder: progress.itemOrder,
        sides: { P1: sides.P1 as FcSide, P2: sides.P2 as FcSide, P3: sides.P3 as FcSide, P4: sides.P4 as FcSide },
        language: progress.language,
        records,
        pending: pending as FcPendingChoice | null,
        repeat: progress.repeat,
        resumeCount: progress.resumeCount
    }
}

export function serializeFcProgress(progress: FcProgress): string {
    return JSON.stringify(progress)
}

// sessionStorage (this tab only), or this page's memory where storage is
// blocked; cleared when the run ends
const progressMemory = new Map<string, string>()

function tabStorage(): Storage | null {
    try {
        return typeof window !== "undefined" ? window.sessionStorage : null
    } catch {
        return null
    }
}

export function loadFcProgress(key: string | null, storage: Storage | null = tabStorage()): FcProgress | null {
    if (!key) return null
    let raw: string | null = null
    try {
        raw = storage?.getItem(key) ?? null
    } catch {
        raw = null
    }
    return parseFcProgress(raw ?? progressMemory.get(key) ?? null)
}

export function saveFcProgress(key: string | null, progress: FcProgress, storage: Storage | null = tabStorage()): void {
    if (!key) return
    const raw = serializeFcProgress(progress)
    progressMemory.set(key, raw)
    try {
        storage?.setItem(key, raw)
    } catch {
        // blocked or full: the memory copy remains
    }
}

export function clearFcProgress(key: string | null, storage: Storage | null = tabStorage()): void {
    if (!key) return
    progressMemory.delete(key)
    try {
        storage?.removeItem(key)
    } catch {
        // nothing stored
    }
}

// --- rehearsal --------------------------------------------------------------

// the share of A of a synthetic class per item: the second option is the
// commoner one on three items, the morning start a clear minority (small
// groups and now and then an empty one in the cards)
const SIMULATED_A_RATES: Record<FcItemId, number> = { P1: 0.55, P2: 0.45, P3: 0.3, P4: 0.45 }
// half the expected difference between the choice groups' mean estimates
const SIMULATED_PULL = 12

// Rehearsal: a synthetic student answers afresh in the order and on the
// sides the session assigned (applied to the variant before this runs):
// a choice per item at the item's rate, an estimate of the share of A near
// the item's rate, pulled up by about 12 points for an A choice and down for
// a B choice, whole numbers from 0 to 100, about 5 % skipped choices and
// 3 % skipped estimates.
export function reconcileSimulatedFalseConsensusSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number = Math.random
): Record<string, unknown> {
    const itemOrder: FcItemOrder = isFcItemOrder(variant.itemOrder) ? variant.itemOrder : isFcItemOrder(seed.itemOrder) ? seed.itemOrder : FC_ITEM_ORDERS[Math.min(3, Math.floor(random() * 4))]
    const language: FcLanguage = seed.language === "de" ? "de" : "en"
    const out: Record<string, unknown> = { ...variant, itemOrder }
    const order = itemsInOrder(itemOrder)
    let valid = 0
    let msTotal = 0
    for (const item of FC_ITEM_IDS) {
        const key = `side${item}`
        out[key] = isFcSide(variant[key]) ? variant[key] : isFcSide(seed[key]) ? seed[key] : (random() < 0.5 ? "AB" : "BA")
        out[`position${item}`] = order.indexOf(item) + 1
        const choiceMs = Math.round(3_000 + random() * 9_000)
        out[`choiceMs${item}`] = choiceMs
        msTotal += choiceMs
        if (random() < 0.05) {
            out[`choice${item}`] = "skipped"
            out[`estimate${item}`] = null
            out[`valid${item}`] = false
            out[`estimateMs${item}`] = null
            continue
        }
        const choice: FcOption = random() < SIMULATED_A_RATES[item] ? "A" : "B"
        out[`choice${item}`] = choice
        const estimateMs = Math.round(4_000 + random() * 12_000)
        out[`estimateMs${item}`] = estimateMs
        msTotal += estimateMs
        if (random() < 0.03) {
            out[`estimate${item}`] = null
            out[`valid${item}`] = false
            continue
        }
        const noise = (random() + random() + random() - 1.5) * 24
        const estimate = Math.round(clamp(SIMULATED_A_RATES[item] * 100 + (choice === "A" ? SIMULATED_PULL : -SIMULATED_PULL) + noise, 0, 100))
        out[`estimate${item}`] = estimate
        out[`valid${item}`] = true
        valid += 1
    }
    out.openedCount = 4
    out.validCount = valid
    out.missingCount = 4 - valid
    out.hiddenEvents = 0
    out.resumed = false
    out.resumeCount = 0
    out.repeat = false
    out.qualityExclude = false
    out.language = language
    out.materialVersion = FC_MATERIAL_VERSIONS[language]
    out.totalMs = msTotal
    out.suspectCount = 0
    out.timeoutRate = 0
    return out
}
