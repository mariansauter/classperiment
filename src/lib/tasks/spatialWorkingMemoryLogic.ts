// Spatial working memory (Corsi): trial plan and scoring (unit-tested in
// tests/spatialWorkingMemory.test.ts). The runner (spatial_working_memory.tsx)
// shows the plan; nothing here touches the DOM. Pure TypeScript with relative
// imports only, so the unit tests can import it without JSX or the @/ alias.

export interface CorsiTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    sequenceLength: number
    correctSequence: number[]
    responseSequence: number[]
    correct: boolean
    rtMs: number // Time from response phase start to the final box click
    timeout: boolean
    timestampIso: string
}

export interface CorsiSummary {
    meanSpanEstimate: number
    maxSpanReached: number
    accOverall: number
    accLength3: number
    accLength4: number
    accLength5: number
    accLength6: number
    accLength7: number
    suspectWarning: boolean
    timeoutWarning: boolean
}

export const CORSI_GRID_SIZE = 4 // 4x4 grid = 16 boxes (0-15)

// the sequence lengths of the scored deck, in the order the trial index cycles them
export const CORSI_LENGTHS = [3, 4, 5, 6, 7]

export interface CorsiStimulus {
    length: number
    sequence: number[]
    isPractice: boolean
}

// `length` distinct boxes, so each sequence contains unique spatial locations
function sampleSequence(length: number, random: () => number): number[] {
    const seq: number[] = []
    const usedChoices = new Set<number>()

    while (seq.length < length) {
        const choice = Math.floor(random() * (CORSI_GRID_SIZE * CORSI_GRID_SIZE))
        if (!usedChoices.has(choice)) {
            seq.push(choice)
            usedChoices.add(choice)
        }
    }
    return seq
}

// The deck of the runner before v0.25.0: lengths 3 to 7 in turn up to the
// count (20 trials = 4 of each length), shuffled.
export function buildCorsiDeck(trialsCount: number, random: () => number = Math.random): CorsiStimulus[] {
    const generated: CorsiStimulus[] = []

    for (let i = 0; i < trialsCount; i++) {
        const length = CORSI_LENGTHS[i % CORSI_LENGTHS.length]
        generated.push({ length, sequence: sampleSequence(length, random), isPractice: false })
    }

    for (let i = generated.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [generated[i], generated[j]] = [generated[j], generated[i]]
    }

    return generated
}

// v0.25.0: the practice sequences all have the shortest length, drawn by the
// same rule (distinct boxes)
export function buildCorsiPractice(count: number, random: () => number = Math.random): CorsiStimulus[] {
    return Array.from({ length: count }, () => ({ length: CORSI_LENGTHS[0], sequence: sampleSequence(CORSI_LENGTHS[0], random), isPractice: true }))
}

// The run: the practice sequences first, then the scored deck. The scored
// deck is drawn first, so with the same random numbers it is the deck a run
// without practice gets (with practiceTrials = 0 exactly the deck of the
// runner before v0.25.0).
export function buildCorsiTrialPlan(trialsCount: number, practiceTrials: number, random: () => number = Math.random): CorsiStimulus[] {
    const main = buildCorsiDeck(trialsCount, random)
    const practice = practiceTrials > 0 ? buildCorsiPractice(practiceTrials, random) : []
    return [...practice, ...main]
}

export function computeCorsiSummary(allTrials: CorsiTrial[], meta?: any): CorsiSummary {
    // practice sequences are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    // Timeout/unfinished trials are scored as incorrect (they are recorded with correct === false),
    // so accuracy is computed over all trials rather than excluding timeouts.
    const getAccForLength = (len: number) => {
        const lenTrials = trials.filter(t => t.sequenceLength === len)
        if (!lenTrials.length) return 0
        return Math.round((lenTrials.filter(t => t.correct).length / lenTrials.length) * 100)
    }

    const accLength3 = getAccForLength(3)
    const accLength4 = getAccForLength(4)
    const accLength5 = getAccForLength(5)
    const accLength6 = getAccForLength(6)
    const accLength7 = getAccForLength(7)

    const accOverall = trials.length ? Math.round((trials.filter(t => t.correct).length / trials.length) * 100) : 0

    // Typical span estimation: the max sequence length where accuracy is > 50%
    const accs = [
        { l: 3, a: accLength3 },
        { l: 4, a: accLength4 },
        { l: 5, a: accLength5 },
        { l: 6, a: accLength6 },
        { l: 7, a: accLength7 }
    ]

    // Reverse find the longest string passed at 50%
    let estimatedSpan = 2
    for (const bin of accs) {
        if (bin.a >= 50) estimatedSpan = bin.l
        else break // Span assumes a sharp drop-off usually
    }

    // Identify the absolute max length they ever got right
    const maxSpanReached = trials.filter(t => t.correct).reduce((acc, curr) => Math.max(acc, curr.sequenceLength), 0)

    return {
        meanSpanEstimate: estimatedSpan,
        maxSpanReached,
        accOverall,
        accLength3,
        accLength4,
        accLength5,
        accLength6,
        accLength7,
        suspectWarning: false, // Memory tasks RTs are variable, suspect check less relevant
        timeoutWarning: (trials.filter(t => t.timeout).length / trials.length) > 0.1
    }
}
