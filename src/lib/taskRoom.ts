// The least room a task needs before it starts (v0.15.1), in CSS pixels of
// the window. Low on purpose: a 320 px phone in portrait and a landscape
// phone with its browser bars open must pass; only a tiny desktop window or
// a split screen does not. Checked once when the runner is about to mount,
// never during a run (a change of room mid-run is the runner's own matter:
// the hidden-tab pause, or the stage guard of tasks with geometrically
// stable stimuli). Stimulus sizes are not derived from the room.
//
// A task may declare the least stimulus area it needs (TaskDefinition
// minStage, v0.16.1; the font-size task: 280 x 180). The window then needs
// that area plus the page around the runner, and the runner checks its own
// stimulus box before the start (stageFits).
//
// v0.16.2 (the colour report): a stage minimum may name a second layout for
// short landscape windows (stimulus area beside its controls instead of
// above them) and its own page margin; the window then passes with either
// layout (windowMinimaFor), and the runner chooses the layout before a
// block starts (fitStageLayout).
//
// v0.21.0: the area may follow the session's settings (TaskDefinition
// minStageFor: line bisection's "Confirm" row, cancellation's wide field).
// The window functions take the session's or the preview's config; without
// one, or for a task without the resolver, minStage holds as before.

export const MIN_TASK_VIEWPORT = { width: 300, height: 220 } as const

export interface RoomSize {
    width: number
    height: number
}

// a task's least stimulus area (TaskDefinition.minStage): the area of the
// upright layout, optionally a landscape layout, and the page margin the
// runner leaves around it on a narrow screen (else STAGE_CHROME)
export interface StageMinimum extends RoomSize {
    landscape?: RoomSize
    chrome?: RoomSize
}

// what the page takes from the window around a runner's stimulus box on a
// narrow screen: the main column's side padding (a runner with a stage
// minimum reclaims the task page's and the stage's own padding there), and
// a line above and below the box
export const STAGE_CHROME = { width: 32, height: 40 } as const

function windowFor(area: RoomSize, chrome: RoomSize): RoomSize {
    return {
        width: Math.max(MIN_TASK_VIEWPORT.width, area.width + chrome.width),
        height: Math.max(MIN_TASK_VIEWPORT.height, area.height + chrome.height)
    }
}

// what windowMinimumFor and windowMinimaFor read of a task definition
export interface StageSource {
    minStage?: StageMinimum
    minStageFor?: (config: Record<string, unknown>) => StageMinimum | undefined
}

// the stimulus area of a session with these settings: the task's resolver
// with a config, else its fixed area (undefined: the general minimum)
export function stageMinimumFor(definition: StageSource | null | undefined, config?: unknown): StageMinimum | undefined {
    if (!definition) return undefined
    if (definition.minStageFor && config !== undefined) {
        return definition.minStageFor(config !== null && typeof config === "object" ? config as Record<string, unknown> : {})
    }
    return definition.minStage
}

// the window a task needs: the general minimum, or more for a task whose
// stimulus area needs more (the upright layout)
export function windowMinimumFor(definition: StageSource | null | undefined, config?: unknown): RoomSize {
    const stage = stageMinimumFor(definition, config)
    if (!stage) return MIN_TASK_VIEWPORT
    return windowFor(stage, stage.chrome ?? STAGE_CHROME)
}

// every window that is enough for the task: the upright layout and, where
// the task has one, the landscape layout
export function windowMinimaFor(definition: StageSource | null | undefined, config?: unknown): RoomSize[] {
    const stage = stageMinimumFor(definition, config)
    if (!stage?.landscape) return [windowMinimumFor(definition, config)]
    return [windowMinimumFor(definition, config), windowFor(stage.landscape, stage.chrome ?? STAGE_CHROME)]
}

// too small when the window is below every minimum given
export function isViewportTooSmall(width: number, height: number, minimum: RoomSize | readonly RoomSize[] = MIN_TASK_VIEWPORT): boolean {
    if (!Number.isFinite(width) || !Number.isFinite(height)) return false
    const minima: readonly RoomSize[] = Array.isArray(minimum) ? minimum : [minimum as RoomSize]
    if (minima.length === 0) return false
    return minima.every((entry) => width < entry.width || height < entry.height)
}

export function isWindowTooSmall(minimum: RoomSize | readonly RoomSize[] = MIN_TASK_VIEWPORT): boolean {
    if (typeof window === "undefined") return false
    return isViewportTooSmall(window.innerWidth, window.innerHeight, minimum)
}

// a runner's stimulus box and the window's height against a task's
// stimulus area
export function stageFits(box: RoomSize, windowHeight: number, minStage: RoomSize): boolean {
    if (![box.width, box.height, windowHeight].every(Number.isFinite)) return false
    return box.width >= minStage.width && windowHeight >= minStage.height + STAGE_CHROME.height
}

// The layout a runner with a landscape alternative uses (v0.16.2): the
// upright one where its area fits the runner's width and the window's
// height, else the landscape one where that fits, else none (the device
// hint instead of the start button). Chosen before a block starts and kept
// for the block.
export function fitStageLayout(boxWidth: number, windowHeight: number, minStage: StageMinimum): "portrait" | "landscape" | null {
    if (!Number.isFinite(boxWidth) || !Number.isFinite(windowHeight)) return null
    const chrome = minStage.chrome ?? STAGE_CHROME
    if (boxWidth >= minStage.width && windowHeight >= minStage.height + chrome.height) return "portrait"
    const landscape = minStage.landscape
    if (landscape && boxWidth >= landscape.width && windowHeight >= landscape.height + chrome.height) return "landscape"
    return null
}
