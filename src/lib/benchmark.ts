import type { TaskEffectBenchmark } from "./tasks/taskMetadata"

// How a single value (a student's own effect, or a class median) relates to
// the task's typical lab range. Deliberately soft vocabulary — the UI phrases
// every bucket as "consistent with"/"smaller than typical", never pass/fail:
// short browser runs legitimately land outside classic lab bands.
export type BenchmarkComparison = "inRange" | "belowRange" | "aboveRange" | "oppositeDirection"

export function compareToBenchmark(value: number, benchmark: TaskEffectBenchmark): BenchmarkComparison {
    // a signed effect that comes out on the wrong side of zero is a different
    // statement than "smaller than typical" — call it out separately (only
    // meaningful when the whole typical band sits on one side of zero).
    // Exactly zero counts as belowRange: for capacity metrics a zero is a
    // degenerate run, not a reversed effect.
    if (benchmark.min > 0 && value < 0) return "oppositeDirection"
    if (benchmark.max < 0 && value > 0) return "oppositeDirection"
    if (value < benchmark.min) return "belowRange"
    if (value > benchmark.max) return "aboveRange"
    return "inRange"
}
