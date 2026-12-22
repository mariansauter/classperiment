// Four decks: learning from gains and losses (four_deck_learning, v0.18.11):
// the own point schedules of the four hidden deck types and the practice
// deck, material four-decks-own-v1 (the same in both interface languages).
// The specification's table, per type: the gain of every draw and the extra
// losses within ten own draws of that type.
//
//   Type  gain per draw  extra losses in ten own draws  net / ten draws  mean net / draw
//   A     +100           5 x -250, 5 x 0                -250             -25
//   B     +100           1 x -1,250, 9 x 0              -250             -25
//   C     +50            5 x -50, 5 x 0                 +250             +25
//   D     +50            1 x -250, 9 x 0                +250             +25
//
// A and B are unfavourable, C and D favourable in the long run. Our own
// simplified structure of ten (a balanced sequence with fixed frequencies
// per cycle, the positions drawn at random per participation), declared a
// new variant: no IGT/IGT2 card sequences, norms, manual or images. The
// students see four equal neutral decks 1-4; the types, the expected values
// and the loss rates appear only after the reveal. No words here: every text
// the student sees is JSX in four_deck_learning.tsx (the German runtime copy
// rewrites it).
import { FDL_MATERIAL_VERSION, FDL_STRUCTURE, FDL_TYPES, type FdlType } from "./taskMetadata"
import type { TaskMaterialSpec } from "./material/types"

export interface FdlTypeSchedule {
    // added on every draw of this type
    gain: number
    // the size of one extra loss
    loss: number
    // extra losses within one cycle of ten own draws
    lossesPerCycle: number
    // a positive net per cycle (C, D)
    favourable: boolean
}

export const FDL_SCHEDULES: Readonly<Record<FdlType, FdlTypeSchedule>> = {
    A: { gain: 100, loss: 250, lossesPerCycle: 5, favourable: false },
    B: { gain: 100, loss: 1250, lossesPerCycle: 1, favourable: false },
    C: { gain: 50, loss: 50, lossesPerCycle: 5, favourable: true },
    D: { gain: 50, loss: 250, lossesPerCycle: 1, favourable: true }
}

// The material registry's spec (src/lib/tasks/material): neutral decks, no
// words; the class result counts the runs per interface language (pooled)
export const FDL_MATERIAL_SPEC: TaskMaterialSpec<null> = {
    taskName: "four_deck_learning",
    kinds: ["neutral"],
    variants: [
        { language: "de", version: FDL_MATERIAL_VERSION, material: null },
        { language: "en", version: FDL_MATERIAL_VERSION, material: null }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "pooled"
}

export function isFdlType(value: unknown): value is FdlType {
    return typeof value === "string" && (FDL_TYPES as readonly string[]).includes(value)
}

export function isFdlFavourable(type: FdlType): boolean {
    return FDL_SCHEDULES[type].favourable
}

// the net of one full cycle of ten own draws: gains minus the cycle's losses
export function fdlNetPerCycle(type: FdlType): number {
    const schedule = FDL_SCHEDULES[type]
    return schedule.gain * FDL_STRUCTURE.CYCLE - schedule.loss * schedule.lossesPerCycle
}

// the mean net per draw over a full cycle
export function fdlMeanPerDraw(type: FdlType): number {
    return fdlNetPerCycle(type) / FDL_STRUCTURE.CYCLE
}

// the score after choosing only this type 100 times (A, B: -500; C, D: 4,500)
export function fdlOnlyTypeEnd(type: FdlType): number {
    return FDL_STRUCTURE.START_POINTS + fdlNetPerCycle(type) * FDL_STRUCTURE.CYCLES
}

// the practice deck: two fixed outcomes, a separate practice score from 0
// (0 -> 10 -> 15), never carried over; it tells nothing about the four decks
export const FDL_PRACTICE_DRAWS: ReadonlyArray<{ gain: number; loss: number }> = [
    { gain: 10, loss: 0 },
    { gain: 10, loss: 5 }
]
