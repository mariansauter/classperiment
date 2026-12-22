// Scoring of the change detection task (arrays of 2, 4 and 6 coloured
// squares), kept apart from the JSX in change_detection.tsx so the unit tests
// (tests/detectionSummaries.test.ts) can import it without JSX or the @/ alias.
// Since v0.25.0 also the trial plan with its practice block
// (tests/changeDetection.test.ts).
//
// A cell without trials has no value: a set size without a single valid trial
// has no accuracy (null, shown as "—"), not 0 %. Cowan's K needs a hit rate
// AND a false-alarm rate, so it is null when either kind of trial is missing,
// and the overall K (mean of set sizes 4 and 6) is null when one of them is
// (owner decision, QA round 3 known item h).

import { medianOrNull, roundOrNull } from "./taskMath"

export interface ChangeTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    setSize: 2 | 4 | 6
    isChangeTrial: boolean
    response: "same" | "different" | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface ChangeSummary {
    k2: number | null
    k4: number | null
    k6: number | null
    acc2: number | null
    acc4: number | null
    acc6: number | null
    medRt: number | null
    overallCapacityK: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

export const CHANGE_COLORS = ["#ef4444", "#3b82f6", "#22c55e", "#eab308", "#d946ef", "#06b6d4", "#f97316", "#000000", "#92400e"]

export type ChangeSetSize = 2 | 4 | 6
export type ChangeSquare = { id: number, color: string, left: string, top: string }
export type ChangeStimulus = {
    setSize: ChangeSetSize,
    isChangeTrial: boolean,
    memArr: ChangeSquare[],
    testArr: ChangeSquare[],
    isPractice: boolean
}

const SET_SIZES: readonly ChangeSetSize[] = [2, 4, 6]

// One memory array and its test array, as the runner built them before v0.25.0
function buildChangeDisplay(setSize: ChangeSetSize, isChangeTrial: boolean, isPractice: boolean, random: () => number): ChangeStimulus {
    // Shuffle colors and pick `setSize` colors
    const shuffledColors = [...CHANGE_COLORS].sort(() => random() - 0.5)
    const selectedColors = shuffledColors.slice(0, setSize)

    // Generate random positions (avoiding exact center and edges via basic bounds)
    const posList: { l: number, t: number }[] = []

    // Helper to check for overlap
    const tooClose = (l: number, t: number) => {
        for (const p of posList) {
            if (Math.abs(p.l - l) < 15 && Math.abs(p.t - t) < 15) return true
        }
        // Also keep away from dead center (50,50 +- 10)
        if (Math.abs(l - 50) < 10 && Math.abs(t - 50) < 10) return true
        return false
    }

    for (let i = 0; i < setSize; i++) {
        let l = 0, t = 0;
        let valid = false
        let attempts = 0
        while (!valid && attempts < 100) {
            l = 10 + random() * 80 // 10% to 90%
            t = 10 + random() * 80
            if (!tooClose(l, t)) valid = true
            attempts++
        }
        posList.push({ l, t })
    }

    const memArr: ChangeSquare[] = []
    const testArr: ChangeSquare[] = []

    for (let i = 0; i < setSize; i++) {
        memArr.push({
            id: i,
            color: selectedColors[i],
            left: posList[i].l + "%",
            top: posList[i].t + "%"
        })
    }

    // Clone for test array
    for (let i = 0; i < setSize; i++) {
        testArr.push({ ...memArr[i] })
    }

    if (isChangeTrial) {
        // Change one item's color to a completely new one not in the set
        const unusedColors = CHANGE_COLORS.filter(c => !selectedColors.includes(c))
        const replacementColor = unusedColors[Math.floor(random() * unusedColors.length)]
        const targetIdx = Math.floor(random() * setSize)
        testArr[targetIdx].color = replacementColor
    }

    return { setSize, isChangeTrial, memArr, testArr, isPractice }
}

// The scored deck, as the runner dealt it before v0.25.0: every set size
// with and without a change repsPerSetSize times, shuffled
export function buildChangeDeck(repsPerSetSize: number, random: () => number = Math.random): ChangeStimulus[] {
    const generated: ChangeStimulus[] = []
    const conditions = [true, false] // change vs no-change

    for (let rep = 0; rep < repsPerSetSize; rep++) {
        for (const setSize of SET_SIZES) {
            for (const isChangeTrial of conditions) {
                generated.push(buildChangeDisplay(setSize, isChangeTrial, false, random))
            }
        }
    }

    // Shuffle the block
    for (let i = generated.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [generated[i], generated[j]] = [generated[j], generated[i]]
    }
    return generated
}

// Practice arrays from the same generator: change and no change alternate,
// the set size goes up in pairs from 2 (four practice trials: 2 and 4
// squares, each with and without a change), shuffled
export function buildChangePracticeDeck(count: number, random: () => number = Math.random): ChangeStimulus[] {
    const practice = Array.from({ length: Math.max(0, count) }, (_, i) =>
        buildChangeDisplay(SET_SIZES[Math.floor(i / 2) % SET_SIZES.length], i % 2 === 0, true, random))
    for (let i = practice.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [practice[i], practice[j]] = [practice[j], practice[i]]
    }
    return practice
}

// The run: the practice block first, then the scored deck. The scored deck
// is drawn first, so with the same random numbers it is the deck a run
// without practice gets (and with practiceTrials = 0 the plan is exactly the
// deck of the runner before v0.25.0).
export function buildChangeTrialPlan(repsPerSetSize: number, practiceTrials: number, random: () => number = Math.random): ChangeStimulus[] {
    const main = buildChangeDeck(repsPerSetSize, random)
    const practice = practiceTrials > 0 ? buildChangePracticeDeck(practiceTrials, random) : []
    return [...practice, ...main]
}

export function computeChangeSummary(allTrials: ChangeTrial[]): ChangeSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    const valid = trials.filter(t => !t.timeout && !t.suspectRT)

    // Cowan's K = SetSize * (HitRate - FalseAlarmRate)
    // Hit: saying different when different. false alarm: saying different when same.
    const getK = (ss: 2 | 4 | 6) => {
        const ssTrials = valid.filter(t => t.setSize === ss)
        const changeTrials = ssTrials.filter(t => t.isChangeTrial)
        const sameTrials = ssTrials.filter(t => !t.isChangeTrial)
        if (!changeTrials.length || !sameTrials.length) return null

        const hitRate = changeTrials.filter(t => t.correct).length / changeTrials.length
        const faRate = sameTrials.filter(t => !t.correct).length / sameTrials.length

        const k = ss * (Math.max(0, hitRate - faRate)) // Clamp to 0
        return Number(k.toFixed(2))
    }

    const getAcc = (ss: 2 | 4 | 6) => {
        const ssTrials = valid.filter(t => t.setSize === ss)
        if (!ssTrials.length) return null
        return Math.round((ssTrials.filter(t => t.correct).length / ssTrials.length) * 100)
    }

    const k2 = getK(2)
    const k4 = getK(4)
    const k6 = getK(6)

    // An average K estimate over the demanding set sizes (4, 6)
    const overallCapacityK = k4 === null || k6 === null ? null : Number(((k4 + k6) / 2).toFixed(2))

    // no valid trial at all: no median RT (null), not 0 ms
    const medRt = roundOrNull(medianOrNull(valid.map(t => t.rtMs)))

    return {
        k2, k4, k6,
        acc2: getAcc(2), acc4: getAcc(4), acc6: getAcc(6),
        overallCapacityK,
        medRt,
        suspectWarning: (trials.filter(t => t.suspectRT).length / trials.length) > 0.1,
        timeoutWarning: (trials.filter(t => t.timeout).length / trials.length) > 0.1
    }
}
