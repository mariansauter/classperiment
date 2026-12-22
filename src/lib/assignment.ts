// The random assignment of students to versions of a task (v0.14.0): the
// pure part, shared by the server (which allocates it at the first task
// start and keeps it per session), the student pages (/try draws it) and
// the tests. The design of a task comes from TaskDefinition.assignmentFor.
//
// Blocked randomisation: every factor keeps an open block, a shuffled copy
// of its levels, and hands out its levels one by one; an empty block is
// replaced by a new shuffle. So after 20 first starts of a two-level factor
// each level has 10 students, after 21 the counts are 10 and 11, and no
// student can tell their level from the order of starts. A counterbalance
// factor inside a condition keeps one block per condition level, so the
// orders and versions are balanced within every group.
// v0.16.3: a counterbalance factor may name an earlier counterbalance factor
// (AssignmentFactor.within); it then keeps one block per level of that
// factor, so it is balanced within every level of it as well (nested).

import { shuffle } from "./tasks/taskMath"
import type { AssignmentFactor, TaskAssignmentDesign, TaskDefinition } from "./tasks/taskMetadata"

// one student's assignment: factor key → level
export type Assignment = Record<string, string>

// What a student's device keeps for the run (store.ts): the levels, the
// session and run they belong to, and where they came from. "local" is the
// fallback draw of a counterbalance-only design when the server could not
// be reached; "test" is the rehearsal lane's random draw.
export interface StudentAssignment {
    sessionCode: string
    runId?: string
    factors: Assignment
    source: "server" | "local" | "test"
}

// the open blocks of a session, by scope (see scopeKey)
export type AssignmentBlocks = Record<string, string[]>

// The state of one session. byClient and blocks are objects without a
// prototype: client ids come from the devices, and "__proto__" as a key of
// a plain object would set its prototype instead of an entry. The design is
// frozen at the first allocation, so an update of the task's design while a
// session runs cannot hand later students other versions.
export interface SessionAssignmentState {
    byClient: Record<string, Assignment>
    blocks: AssignmentBlocks
    design?: TaskAssignmentDesign
}

export const MAX_ASSIGNMENT_LEVELS = 48
// a condition holds two to four versions (the dashboard compares the groups)
export const MAX_CONDITION_LEVELS = 4

export function createAssignmentState(design?: TaskAssignmentDesign): SessionAssignmentState {
    const state: SessionAssignmentState = { byClient: Object.create(null) as Record<string, Assignment>, blocks: Object.create(null) as AssignmentBlocks }
    if (design) state.design = design
    return state
}

const FACTOR_KEY_PATTERN = /^[A-Za-z][A-Za-z0-9]*$/

function isFactor(value: unknown): value is AssignmentFactor {
    if (!value || typeof value !== "object") return false
    const { key, levels, within } = value as { key?: unknown; levels?: unknown; within?: unknown }
    if (typeof key !== "string" || !FACTOR_KEY_PATTERN.test(key)) return false
    if (within !== undefined && (typeof within !== "string" || !FACTOR_KEY_PATTERN.test(within))) return false
    if (!Array.isArray(levels) || levels.length < 2 || levels.length > MAX_ASSIGNMENT_LEVELS) return false
    if (!levels.every((level) => typeof level === "string" && level.length > 0 && level.length <= 60)) return false
    return new Set(levels).size === levels.length
}

// A design a task definition may declare: distinct factor keys, two to four
// condition levels, every factor with at least two distinct levels; a
// nested factor (within) names an EARLIER counterbalance factor, never
// itself, a later one, an unknown key or the condition (every
// counterbalance factor is nested in the condition already), and the
// condition itself is never nested
export function isAssignmentDesign(value: unknown): value is TaskAssignmentDesign {
    if (!value || typeof value !== "object") return false
    const { condition, counterbalance } = value as { condition?: unknown; counterbalance?: unknown }
    if (condition !== undefined && (!isFactor(condition) || condition.levels.length > MAX_CONDITION_LEVELS || condition.within !== undefined)) return false
    if (counterbalance !== undefined && (!Array.isArray(counterbalance) || !counterbalance.every(isFactor))) return false
    const balanced = (counterbalance as AssignmentFactor[] | undefined) ?? []
    for (const [index, factor] of balanced.entries()) {
        if (factor.within === undefined) continue
        if (!balanced.slice(0, index).some((earlier) => earlier.key === factor.within)) return false
    }
    const keys = designFactors({ condition: condition as AssignmentFactor | undefined, counterbalance: counterbalance as AssignmentFactor[] | undefined }).map((factor) => factor.key)
    return keys.length > 0 && new Set(keys).size === keys.length
}

// the factors of a design, the condition first
export function designFactors(design: TaskAssignmentDesign | null | undefined): AssignmentFactor[] {
    if (!design) return []
    return [...(design.condition ? [design.condition] : []), ...(design.counterbalance ?? [])]
}

// The design of a session with these settings, or null: everyone the same.
// A definition that declares an invalid design counts as none (and the
// unit tests check every registered task's design).
export function getAssignmentDesign(definition: Pick<TaskDefinition, "assignmentFor"> | null | undefined, config: unknown): TaskAssignmentDesign | null {
    if (!definition?.assignmentFor) return null
    const design = definition.assignmentFor((config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>)
    return isAssignmentDesign(design) ? design : null
}

export function hasCondition(design: TaskAssignmentDesign | null | undefined): design is TaskAssignmentDesign & { condition: AssignmentFactor } {
    return Boolean(design?.condition)
}

// "1:1" for two groups, "1:1:1" for three
export function describeAssignmentRatio(factor: AssignmentFactor): string {
    return factor.levels.map(() => "1").join(":")
}

// the block a factor draws from: its own, or one per condition level for a
// counterbalance factor inside a condition; a nested factor (within, v0.16.3)
// one per level of its parent factor as well: `${key}@${parentKey}=${level}`
export function scopeKey(factor: AssignmentFactor, conditionLevel: string | null, parentLevel: string | null = null): string {
    const base = conditionLevel === null ? factor.key : `${factor.key}@${conditionLevel}`
    return factor.within && parentLevel !== null ? `${base}@${factor.within}=${parentLevel}` : base
}

// The next level of a factor's open block; an empty (or foreign) block is
// replaced by a fresh shuffle of the levels. Mutates `blocks`.
export function takeFromBlock(blocks: AssignmentBlocks, scope: string, levels: readonly string[], random: () => number = Math.random): string {
    let block = blocks[scope]
    // a block from an earlier design of the task (levels changed by an
    // update) is thrown away
    if (!Array.isArray(block) || block.length === 0 || !block.every((level) => levels.includes(level))) {
        block = shuffle(levels, random)
    }
    const [level, ...rest] = block
    if (rest.length > 0) blocks[scope] = rest
    else delete blocks[scope]
    return level
}

// The assignment of a student: the stored one, or a new allocation from the
// blocks. Idempotent per client, so a reload or reconnect keeps the version.
export function allocateAssignment(design: TaskAssignmentDesign, state: SessionAssignmentState, clientId: string, random: () => number = Math.random): Assignment {
    const existing = state.byClient[clientId]
    if (existing && isValidAssignment(design, existing)) return existing

    const assignment: Assignment = {}
    const conditionLevel = design.condition ? takeFromBlock(state.blocks, scopeKey(design.condition, null), design.condition.levels, random) : null
    if (design.condition) assignment[design.condition.key] = conditionLevel as string
    for (const factor of design.counterbalance ?? []) {
        // a nested factor draws from the block of its parent's level (the
        // parent comes earlier, so it is assigned already)
        const parentLevel = factor.within ? assignment[factor.within] ?? null : null
        assignment[factor.key] = takeFromBlock(state.blocks, scopeKey(factor, conditionLevel, parentLevel), factor.levels, random)
    }
    state.byClient[clientId] = assignment
    return assignment
}

// an independent random draw (solo /try, the rehearsal test lane)
export function drawAssignment(design: TaskAssignmentDesign, random: () => number = Math.random): Assignment {
    const assignment: Assignment = {}
    for (const factor of designFactors(design)) {
        assignment[factor.key] = factor.levels[Math.min(factor.levels.length - 1, Math.floor(random() * factor.levels.length))]
    }
    return assignment
}

// every factor of the design present with one of its levels
export function isValidAssignment(design: TaskAssignmentDesign, value: unknown): value is Assignment {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false
    const record = value as Record<string, unknown>
    return designFactors(design).every((factor) => typeof record[factor.key] === "string" && factor.levels.includes(record[factor.key] as string))
}

// the level of one factor, or null
export function assignedLevel(assignment: Assignment | null | undefined, key: string): string | null {
    const level = assignment?.[key]
    return typeof level === "string" ? level : null
}

// The balanced factors of a counterbalance-only design as the dashboard
// shows them (v0.16.1): the devices assigned, and per factor how often each
// level was handed out, how many blocks of all its levels are complete and
// how many levels the open block has used (a block left open is reported
// as such, never filled up or reweighted)
export interface AssignmentFactorCounts {
    key: string
    levels: Array<{ level: string; count: number }>
    completeBlocks: number
    openBlockUsed: number
    // a nested factor (v0.16.3): its parent and the same counts within each
    // of the parent's levels, where the blocks are kept
    within?: {
        key: string
        byLevel: Array<{ parentLevel: string; levels: Array<{ level: string; count: number }>; completeBlocks: number; openBlockUsed: number }>
    }
}

export interface AssignmentCounts {
    assigned: number
    factors: AssignmentFactorCounts[]
}

// blocked: every block hands out each level once
function blockCounts(factor: AssignmentFactor, counts: Record<string, number>) {
    const handedOut = factor.levels.reduce((sum, level) => sum + counts[level], 0)
    const completeBlocks = Math.min(...factor.levels.map((level) => counts[level]))
    return {
        levels: factor.levels.map((level) => ({ level, count: counts[level] })),
        completeBlocks,
        openBlockUsed: handedOut - completeBlocks * factor.levels.length
    }
}

export function countAssignmentBlocks(design: TaskAssignmentDesign, state: Pick<SessionAssignmentState, "byClient">): AssignmentCounts {
    const assigned = Object.keys(state.byClient).length
    const balanced = design.counterbalance ?? []
    return {
        assigned,
        factors: balanced.map((factor) => {
            const parent = factor.within ? balanced.find((candidate) => candidate.key === factor.within) : undefined
            return {
                key: factor.key,
                ...blockCounts(factor, countLevels(state, factor)),
                ...(parent
                    ? {
                        within: {
                            key: parent.key,
                            byLevel: parent.levels.map((parentLevel) => ({ parentLevel, ...blockCounts(factor, countLevels(state, factor, { key: parent.key, level: parentLevel })) }))
                        }
                    }
                    : {})
            }
        })
    }
}

// how many students hold each level of a factor (only those with the given
// level of another factor, for the counts of a nested factor)
export function countLevels(state: Pick<SessionAssignmentState, "byClient">, factor: AssignmentFactor, only?: { key: string; level: string }): Record<string, number> {
    const counts: Record<string, number> = Object.fromEntries(factor.levels.map((level) => [level, 0]))
    for (const assignment of Object.values(state.byClient)) {
        if (only && assignment[only.key] !== only.level) continue
        const level = assignment[factor.key]
        if (level in counts) counts[level] += 1
    }
    return counts
}
