// Constrained random orders for trial lists (v0.16.0), shared by the tasks
// that need more than a plain shuffle: at most N items in a row with the
// same value of an attribute (a valence, a match condition), and no two
// neighbours that share a named field (the same prime or target word).
// Seeded, so a run can rebuild its whole order from one stored number.
//
// Pure TypeScript without imports, so the unit tests can load it directly.

export interface RunConstraint<Item> {
    // the attribute whose equal values may follow each other at most maxRun times
    value: (item: Item) => string | number | boolean
    maxRun: number
}

export interface SequenceConstraints<Item> {
    runs?: readonly RunConstraint<Item>[]
    // fields that two neighbouring items must never share
    noRepeat?: readonly ((item: Item) => string | number | boolean)[]
    // v0.16.3: may the item stand at this place of the order (0-based)?
    // Fixed slots, such as the IAT's combined sections: target words on the
    // odd trials, evaluation words on the even ones
    allowedAt?: (item: Item, position: number) => boolean
    // v0.16.5: any further rule on the items placed so far (the prefix of
    // an earlier block included) and the candidate (the Gabor patches: no
    // strictly rising or falling run of four contrast levels)
    accept?: (placed: readonly Item[], candidate: Item) => boolean
}

// A small, fast generator of numbers in [0, 1) from a 32-bit seed
// (mulberry32): the same seed gives the same order on every device.
export function seededRandom(seed: number): () => number {
    let state = (Math.floor(seed) >>> 0) || 0x9e3779b9
    return () => {
        state = (state + 0x6d2b79f5) >>> 0
        let t = state
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

// a seed for seededRandom: a whole number from 1 to 2^31 - 1
export function drawSeed(random: () => number = Math.random): number {
    return 1 + Math.min(2147483646, Math.floor(random() * 2147483646))
}

export function isSeed(value: unknown): value is number {
    return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 2147483647
}

// may the candidate follow the items placed so far? offset: the items of
// placed that come from a prefix (an earlier block), which count for the
// neighbours and the runs but not for the place of the order
function fits<Item>(placed: readonly Item[], candidate: Item, constraints: SequenceConstraints<Item>, offset = 0): boolean {
    if (constraints.allowedAt && !constraints.allowedAt(candidate, placed.length - offset)) return false
    if (constraints.accept && !constraints.accept(placed, candidate)) return false
    const last = placed[placed.length - 1]
    if (last === undefined) return true
    for (const field of constraints.noRepeat ?? []) {
        if (field(last) === field(candidate)) return false
    }
    for (const run of constraints.runs ?? []) {
        const value = run.value(candidate)
        let length = 0
        for (let index = placed.length - 1; index >= 0 && run.value(placed[index]) === value; index--) length++
        if (length >= run.maxRun) return false
    }
    return true
}

// does the whole order keep every constraint? prefix (v0.16.5): the items
// before it (an earlier block), checked at the boundary
export function satisfiesConstraints<Item>(order: readonly Item[], constraints: SequenceConstraints<Item>, prefix: readonly Item[] = []): boolean {
    const all = [...prefix, ...order]
    for (let index = prefix.length; index < all.length; index++) {
        if (!fits(all.slice(0, index), all[index], constraints, prefix.length)) return false
    }
    return true
}

// the longest run of equal values of an attribute (for checks and tests)
export function longestRun<Item>(order: readonly Item[], value: (item: Item) => string | number | boolean): number {
    let longest = 0
    let current = 0
    for (let index = 0; index < order.length; index++) {
        current = index > 0 && value(order[index]) === value(order[index - 1]) ? current + 1 : 1
        longest = Math.max(longest, current)
    }
    return longest
}

// One forward draw: each position takes an item drawn uniformly from those
// that may stand there; null when the draw gets stuck. The prefix only
// constrains the first places.
function drawForward<Item>(items: readonly Item[], constraints: SequenceConstraints<Item>, random: () => number, prefix: readonly Item[] = []): Item[] | null {
    const pool = [...items]
    const placed: Item[] = [...prefix]
    while (pool.length > 0) {
        const allowed: number[] = []
        pool.forEach((item, index) => {
            if (fits(placed, item, constraints, prefix.length)) allowed.push(index)
        })
        if (allowed.length === 0) return null
        const pick = allowed[Math.min(allowed.length - 1, Math.floor(random() * allowed.length))]
        placed.push(pool.splice(pick, 1)[0])
    }
    return placed.slice(prefix.length)
}

// The fallback: a depth-first search over randomly ordered candidates with
// backtracking, bounded by a number of steps.
function searchWithBacktracking<Item>(items: readonly Item[], constraints: SequenceConstraints<Item>, random: () => number, maxSteps: number, prefix: readonly Item[] = []): Item[] | null {
    const used = new Array<boolean>(items.length).fill(false)
    const placed: Item[] = [...prefix]
    let steps = 0
    const order = (): number[] => {
        const indices = items.map((_, index) => index)
        for (let index = indices.length - 1; index > 0; index--) {
            const swap = Math.min(index, Math.floor(random() * (index + 1)))
            ;[indices[index], indices[swap]] = [indices[swap], indices[index]]
        }
        return indices
    }
    const extend = (): boolean => {
        if (placed.length === prefix.length + items.length) return true
        for (const index of order()) {
            if (used[index]) continue
            if (++steps > maxSteps) return false
            if (!fits(placed, items[index], constraints, prefix.length)) continue
            used[index] = true
            placed.push(items[index])
            if (extend()) return true
            placed.pop()
            used[index] = false
            if (steps > maxSteps) return false
        }
        return false
    }
    return extend() ? placed.slice(prefix.length) : null
}

// A random order of the items that keeps the constraints: forward draws
// that start over when they get stuck (rejection sampling), then a bounded
// backtracking search, and only if neither finds one (constraints that
// cannot be met) a plain shuffle. options.prefix (v0.16.5): the items that
// come before this order (an earlier block); the constraints hold across
// the boundary, the prefix is not part of the result.
export function arrangeSequence<Item>(
    items: readonly Item[],
    constraints: SequenceConstraints<Item>,
    random: () => number = Math.random,
    options: { attempts?: number; maxSteps?: number; prefix?: readonly Item[] } = {}
): Item[] {
    const attempts = options.attempts ?? 200
    const prefix = options.prefix ?? []
    for (let attempt = 0; attempt < attempts; attempt++) {
        const order = drawForward(items, constraints, random, prefix)
        if (order) return order
    }
    const searched = searchWithBacktracking(items, constraints, random, options.maxSteps ?? 200000, prefix)
    if (searched) return searched
    const copy = [...items]
    for (let index = copy.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
    }
    return copy
}
