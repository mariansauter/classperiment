"use client"

// Choosing a room (mouselab_search, v0.20.5; instructors see "Multi-attribute
// decisions with information search (Mouselab)"): information search in
// hypothetical decisions after Payne (1976), with our own material. The start
// screen checks the room (MLS_STAGE) and offers "Start practice" and "Skip
// task"; one practice decision between two cafés with two covered details
// (PracticeBadge; saving needs an opened field and a choice), a screen
// between, then four decisions between rooms in a shared flat, two with 2
// rooms and two with 5 (order SLLS or LSSL, rooms as rows or as columns: both
// from the server, drawn on /try). The four details of every room are
// covered; a tap, a click, Enter or Space opens one field (the task-local
// information board below: one field open at a time, a second press on the
// open field closes it, 300 ms of arm time after a board's first painted
// frame, 400 ms of same-field debounce, close reasons next / same / save /
// end / hidden, roving focus with the arrow keys, a polite live line). The
// room cards (ChoiceCards with the letter badge) and "Save choice" under the
// board; "End task" under them from the practice on. After a save the stage
// stays empty for 300 ms; after the fourth the closing line, then the records.
// No time limit, no feedback, no way back.
//
// The first painted frame of decision 1 sets the session run's repeat marker
// and the material marker (repeatMarker.ts): a later start in the same
// session run is a repeat, kept apart; a device that showed the rooms before
// is noted (descriptive). In a session the own result waits for the reveal;
// then the tiles, the picture of the first decision with five rooms and the
// case notes. The projector offers the panel "Class search map" after the
// reveal. Material and every runner, result and panel text:
// mouselabSearchMaterials.ts (device language at the start); the plan, the
// measures and the summary: mouselabSearchLogic.ts; the instructions and the
// preview are English here with their German entries in
// runtimeCopy/de/mouselab_search.ts.

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { fitStageLayout } from "@/lib/taskRoom"
import { cn } from "@/lib/utils"
import { ChoiceCards, type ChoiceCardOption } from "./ChoiceCards"
import { EndTaskControl, isEndTaskTarget, useEndTask } from "./EndTaskControl"
import { PracticeBadge } from "./practice"
import type { ProjectorPanelProps, TaskNode } from "./registry"
import { hasRepeatMarker, materialMarkerKey, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import { isAssistiveClick, isPrimaryPress, pointerMethod } from "./responseFieldsLogic"
import type { TaskRunContext } from "./runContext"
import { revealArea } from "./stageReveal"
import { MLS_DEVICE_MATERIAL, MLS_GEOMETRY, MLS_STAGE, MLS_TIMING, MOUSELAB_SEARCH_TASK_VERSION, type MouselabSearchSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { useKeyPressGuard } from "./useKeyPressGuard"
import {
    MLS_SLOT_BOARDS,
    computeMouselabSearchSummary,
    mlsAssignmentFrom,
    mlsLetterOf,
    mlsParseAttributeOrder,
    mlsParseRoomOrder,
    mlsPerBoard,
    mlsPlan,
    mlsResultTiles,
    mlsShowsNoSearchNote,
    mlsTokenOf,
    readMlsPanelData,
    type MlsAbortPhase,
    type MlsBoardRecord,
    type MlsCloseReason,
    type MlsEndRecord,
    type MlsLayout,
    type MlsMethod,
    type MlsOpening,
    type MlsRecord,
    type MouselabSearchSummary
} from "./mouselabSearchLogic"
import {
    MLS_ATTRS,
    MLS_BOARDS,
    MLS_LETTERS,
    MLS_PRACTICE_ATTRS,
    MLS_PRACTICE_CAFES,
    getMlsMaterial,
    mlsRoomCount,
    mlsValue,
    type MlsAttr,
    type MlsBoardId,
    type MlsMaterial,
    type MlsPracticeAttr
} from "./mouselabSearchMaterials"

export type { MlsRecord, MouselabSearchSummary } from "./mouselabSearchLogic"

const G = MLS_GEOMETRY

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Choosing a room</h3>
        {/* the specification's introduction (German: verbatim, lower-case du) */}
        <p>Imagine you are looking for a room in a shared flat. You are about to make four decisions between rooms. Each room has four details: rent per month in € (bills included), travel time to the university in minutes, room size in m² and light from 1 (dark) to 5 (very bright). The details are covered. Tap or click a field to uncover it; it stays open until you open another field. Look at as many or as few details as you like, then choose the room you would take. There is no right or wrong choice and no time limit. The rooms and amounts are made up.</p>
        <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
            <div className="space-y-2 text-center">
                <div className="border-b border-primary/20 pb-1 font-bold">How to respond</div>
                <div className="mt-2 text-sm">Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room&apos;s letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.</div>
            </div>
        </div>
        <p className="text-sm italic text-muted-foreground">One practice round, then four decisions</p>
    </div>
)

// --- the information board ---------------------------------------------------------

interface BoardPlace {
    letter: string
    // the room's (or café's) id on the board
    room: number
}

interface BoardDetail {
    code: string
    name: string
    unit: string
    spoken: string
}

interface BoardSpec {
    // S1, S2, L1, L2, or P (the practice)
    id: string
    layout: MlsLayout
    places: BoardPlace[]
    details: BoardDetail[]
    // the value in the field and inside a spoken name
    value: (room: number, code: string) => string
    spoken: (room: number, code: string) => string
    placeName: (letter: string) => string
}

const fieldKey = (room: number, code: string) => `${room}${code}`

// the time base of every record (performance.now(), as the board's onset frame)
function clock(): number {
    return performance.now()
}

// a click this long after its field's pointerdown no longer belongs to it
const POINTER_CLICK_MS = 2000

// a pointer's method (the platform's rule: touch, pen, else mouse)
const pointerOf = (pointerType: string): MlsMethod => {
    const method = pointerMethod(pointerType)
    return method === "touch" || method === "pen" ? method : "mouse"
}

// the place and the detail of a screen position (row and column from 0)
function cellAt(spec: BoardSpec, row: number, column: number): { place: BoardPlace; detail: BoardDetail } {
    return spec.layout === "rows" ? { place: spec.places[row], detail: spec.details[column] } : { place: spec.places[column], detail: spec.details[row] }
}

function boardSize(spec: BoardSpec): { rows: number; columns: number } {
    return spec.layout === "rows" ? { rows: spec.places.length, columns: spec.details.length } : { rows: spec.details.length, columns: spec.places.length }
}

// the label of a detail: name over unit
const DetailLabel = ({ detail, nameClass, unitClass }: { detail: BoardDetail; nameClass: string; unitClass: string }) => (
    <span className="flex flex-col items-center justify-center text-center leading-tight" style={{ color: G.INK }}>
        <span className={nameClass}>{detail.name}</span>
        <span className={unitClass}>{detail.unit}</span>
    </span>
)

// the light board panel (both themes; never adjusted by forced colours)
const PANEL_STYLE: React.CSSProperties = {
    boxSizing: "content-box",
    width: "max-content",
    padding: G.PANEL_PAD,
    border: `${G.PANEL_BORDER}px solid ${G.PANEL_EDGE}`,
    borderRadius: G.PANEL_RADIUS,
    background: G.PANEL_FILL
}

const ARROWS: Readonly<Record<string, [number, number]>> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }

interface InfoBoardProps {
    spec: BoardSpec
    openKey: string | null
    focus: { row: number; column: number }
    onFocusChange: (row: number, column: number) => void
    onCellPointerDown: (key: string, event: React.PointerEvent<HTMLButtonElement>) => void
    onCellPointerCancel: (key: string) => void
    onCellClick: (room: number, code: string, event: React.MouseEvent<HTMLButtonElement>) => void
    labelledBy: string
    description: string
    cellName: (place: string, detail: string, value: string | null) => string
}

// The grid of covered fields: one tab stop (the field last in focus, at first
// the top left), the arrow keys move without wrapping and without opening,
// Home and End go to the ends of the row, Enter and Space press the field
// in focus (its native click). The labels are hidden from screen readers:
// every field names its place and its detail.
const InfoBoard = ({ spec, openKey, focus, onFocusChange, onCellPointerDown, onCellPointerCancel, onCellClick, labelledBy, description, cellName }: InfoBoardProps) => {
    const descriptionId = useId()
    const cellsRef = useRef(new Map<string, HTMLButtonElement>())
    const size = boardSize(spec)
    const rowsLayout = spec.layout === "rows"
    const gridStyle: React.CSSProperties = rowsLayout
        ? { gridTemplateColumns: `${G.ROWS_LETTER_COL}px repeat(${size.columns}, ${G.CELL_W}px)`, gridTemplateRows: `${G.ROWS_HEADER_ROW}px repeat(${size.rows}, ${G.CELL_H}px)` }
        : { gridTemplateColumns: `${G.COLS_LABEL_COL}px repeat(${size.columns}, ${G.CELL_W}px)`, gridTemplateRows: `${G.COLS_HEADER_ROW}px repeat(${size.rows}, ${G.CELL_H}px)` }

    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        let row = focus.row
        let column = focus.column
        const arrow = ARROWS[event.key]
        if (arrow) {
            row = Math.min(size.rows - 1, Math.max(0, row + arrow[0]))
            column = Math.min(size.columns - 1, Math.max(0, column + arrow[1]))
        } else if (event.key === "Home") {
            column = 0
        } else if (event.key === "End") {
            column = size.columns - 1
        } else {
            return
        }
        // the arrows never scroll the page
        event.preventDefault()
        onFocusChange(row, column)
        cellsRef.current.get(`${row}:${column}`)?.focus()
    }

    const letter = (place: BoardPlace) => (
        <span key={`letter-${place.letter}`} aria-hidden="true" className="flex items-center justify-center text-[15px] font-bold" style={{ color: G.INK }} data-mls-letter={place.letter}>
            {place.letter}
        </span>
    )
    const detailLabel = (detail: BoardDetail) => (
        <span key={`detail-${detail.code}`} aria-hidden="true" className="flex items-center justify-center">
            <DetailLabel detail={detail} nameClass="text-[13px] font-semibold" unitClass="text-[12px] font-normal" />
        </span>
    )
    const cell = (row: number, column: number) => {
        const { place, detail } = cellAt(spec, row, column)
        const key = fieldKey(place.room, detail.code)
        const open = openKey === key
        const inFocus = focus.row === row && focus.column === column
        return (
            <button
                key={`cell-${key}`}
                ref={(element) => {
                    if (element) cellsRef.current.set(`${row}:${column}`, element)
                    else cellsRef.current.delete(`${row}:${column}`)
                }}
                type="button"
                tabIndex={inFocus ? 0 : -1}
                aria-pressed={open}
                aria-label={cellName(spec.placeName(place.letter), detail.spoken, open ? spec.spoken(place.room, detail.code) : null)}
                className="flex items-center justify-center border-2 border-[#404040] p-0 text-[16px] font-bold tabular-nums whitespace-nowrap [forced-color-adjust:none] [touch-action:manipulation] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 [@media(hover:hover)]:hover:border-[#1a1a1a]"
                style={{
                    width: G.CELL_W,
                    height: G.CELL_H,
                    borderRadius: G.CELL_RADIUS,
                    background: open ? G.OPEN : G.COVERED,
                    color: G.INK,
                    boxShadow: open ? `inset 0 0 0 3px ${G.INK}` : undefined
                }}
                onFocus={() => {
                    if (!inFocus) onFocusChange(row, column)
                }}
                onPointerDown={(event) => onCellPointerDown(key, event)}
                onPointerCancel={() => onCellPointerCancel(key)}
                onClick={(event) => onCellClick(place.room, detail.code, event)}
                data-mls-cell={key}
                data-mls-open={open ? "true" : "false"}
                data-mls-row={row + 1}
                data-mls-col={column + 1}
            >
                {open ? spec.value(place.room, detail.code) : null}
            </button>
        )
    }

    const items: React.ReactNode[] = [<span key="corner" aria-hidden="true" />]
    if (rowsLayout) {
        spec.details.forEach((detail) => items.push(detailLabel(detail)))
        for (let row = 0; row < size.rows; row++) {
            items.push(letter(spec.places[row]))
            for (let column = 0; column < size.columns; column++) items.push(cell(row, column))
        }
    } else {
        spec.places.forEach((place) => items.push(letter(place)))
        for (let row = 0; row < size.rows; row++) {
            items.push(detailLabel(spec.details[row]))
            for (let column = 0; column < size.columns; column++) items.push(cell(row, column))
        }
    }

    return (
        <>
            <span id={descriptionId} className="sr-only">{description}</span>
            <div
                role="group"
                aria-labelledby={labelledBy}
                aria-describedby={descriptionId}
                className="select-none [forced-color-adjust:none] [-webkit-touch-callout:none]"
                style={PANEL_STYLE}
                data-mls-board={spec.id}
                data-mls-layout={spec.layout}
            >
                <div className="grid" style={{ gap: G.GAP, ...gridStyle }} onKeyDown={onKeyDown}>
                    {items}
                </div>
            </div>
        </>
    )
}

// the board of a decision in the person's plan
function decisionBoard(material: MlsMaterial, board: MlsBoardId, layout: MlsLayout, roomOrder: readonly number[], attributeOrder: readonly MlsAttr[]): BoardSpec {
    return {
        id: board,
        layout,
        places: roomOrder.map((room, index) => ({ letter: MLS_LETTERS[index], room })),
        details: attributeOrder.map((attr) => ({ code: attr, ...material.details[attr] })),
        value: (room, code) => String(mlsValue(board, room, code as MlsAttr)),
        spoken: (room, code) => material.spokenValue(code as MlsAttr, mlsValue(board, room, code as MlsAttr)),
        placeName: material.roomPlace
    }
}

// the practice board: fixed places (café A on top or on the left) and details (price, travel)
function practiceBoard(material: MlsMaterial, layout: MlsLayout): BoardSpec {
    const valueOf = (room: number, code: string) => MLS_PRACTICE_CAFES[room - 1][code as MlsPracticeAttr]
    return {
        id: "P",
        layout,
        places: MLS_PRACTICE_CAFES.map((_, index) => ({ letter: MLS_LETTERS[index], room: index + 1 })),
        details: MLS_PRACTICE_ATTRS.map((attr) => ({ code: attr, ...material.practiceDetails[attr] })),
        value: (room, code) => material.practiceValue(code as MlsPracticeAttr, valueOf(room, code)),
        spoken: (room, code) => material.practiceSpoken(code as MlsPracticeAttr, valueOf(room, code)),
        placeName: material.cafePlace
    }
}

// the preview: the practice board as rows with Café A · Price open (English
// here; "Price", "Travel" and "2.80" have their German entries)
const PREVIEW_DETAILS: readonly BoardDetail[] = [
    { code: "P", name: "Price", unit: "€", spoken: "price" },
    { code: "T", name: "Travel", unit: "min", spoken: "travel" }
]
const PreviewComp = () => (
    <div className="flex w-full flex-col items-center" aria-hidden="true" data-mls-preview="">
        <div style={PANEL_STYLE} className="[forced-color-adjust:none]">
            <div className="grid" style={{ gap: G.GAP, gridTemplateColumns: `${G.ROWS_LETTER_COL}px repeat(2, ${G.CELL_W}px)`, gridTemplateRows: `${G.ROWS_HEADER_ROW}px repeat(2, ${G.CELL_H}px)` }}>
                <span />
                {PREVIEW_DETAILS.map((detail) => (
                    <span key={detail.code} className="flex items-center justify-center">
                        <DetailLabel detail={detail} nameClass="text-[13px] font-semibold" unitClass="text-[12px] font-normal" />
                    </span>
                ))}
                {["A", "B"].map((letter, row) => (
                    <React.Fragment key={letter}>
                        <span className="flex items-center justify-center text-[15px] font-bold" style={{ color: G.INK }}>{letter}</span>
                        {PREVIEW_DETAILS.map((detail, column) => {
                            const open = row === 0 && column === 0
                            return (
                                <span
                                    key={detail.code}
                                    className="flex items-center justify-center border-2 border-[#404040] text-[16px] font-bold tabular-nums"
                                    style={{ width: G.CELL_W, height: G.CELL_H, borderRadius: G.CELL_RADIUS, background: open ? G.OPEN : G.COVERED, color: G.INK, boxShadow: open ? `inset 0 0 0 3px ${G.INK}` : undefined }}
                                >
                                    {open ? <span>2.80</span> : null}
                                </span>
                            )
                        })}
                    </React.Fragment>
                ))}
            </div>
        </div>
    </div>
)

// --- the runner --------------------------------------------------------------------------

type Phase = "START" | "PRACTICE" | "TRANSITION" | "DECISION" | "BLANK" | "DONE" | "COMPLETE"

// the board on screen: what its records need (refs: no stale closure in the handlers)
interface BoardRun {
    onset: number | null
    openings: Array<Omit<MlsOpening, "attr"> & { attr: string }>
    open: { room: number; attr: string; openAt: number; method: MlsMethod } | null
    opens: number
    hiddenMs: number
    hiddenSince: number | null
    choices: number
    // the field of the last primary pointerdown since the last click, with its
    // pointer type and time (a press without a click - dragged off, cancelled -
    // goes stale, so a later key press on that field still counts as a key)
    pointer: { key: string; type: string; at: number } | null
}

const freshBoard = (): BoardRun => ({ onset: null, openings: [], open: null, opens: 0, hiddenMs: 0, hiddenSince: null, choices: 0, pointer: null })

const RunnerComp = ({ assignment, runContext, onComplete }: { config: MouselabSearchSettings; assignment?: Record<string, string>; runContext?: TaskRunContext; onComplete: (records: MlsRecord[]) => void }) => {
    const locale = useMaterialLocale("mouselab_search")
    // the session's material language, else the device's language (v0.25),
    // at the start, the server's (or a drawn) layout
    // and order, and the plan from one seed: fixed for the whole run
    const [setup] = useState(() => {
        const levels = mlsAssignmentFrom(assignment)
        const material = getMlsMaterial(locale)
        const plan = mlsPlan(drawSeed())
        const markerKey = repeatMarkerKey("mouselab_search", runContext)
        const deviceKey = materialMarkerKey("mouselab_search", MLS_DEVICE_MATERIAL)
        return { ...levels, material, plan, markerKey, deviceKey, repeat: hasRepeatMarker(markerKey), deviceSeenBefore: hasRepeatMarker(deviceKey) }
    })
    const { material, plan, layout, order } = setup
    const keyGuard = useKeyPressGuard()
    const { cancel: endCancel, request: endRequest, confirm: endConfirm, stateRef: endStateRef, state: endState } = useEndTask()
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))

    const [phase, setPhaseState] = useState<Phase>("START")
    const [slot, setSlot] = useState(0)
    const [openKey, setOpenKey] = useState<string | null>(null)
    const [opens, setOpens] = useState(0)
    const [choice, setChoice] = useState<string | null>(null)
    const [onset, setOnset] = useState<number | null>(null)
    const [focus, setFocus] = useState({ row: 0, column: 0 })
    const [announcement, setAnnouncement] = useState({ text: "", count: 0 })
    const [transitionArmed, setTransitionArmed] = useState(false)
    const [fit, setFit] = useState<"checking" | "ok" | "tooSmall">("checking")

    const phaseRef = useRef<Phase>("START")
    const slotRef = useRef(0)
    const boardRef = useRef<BoardRun>(freshBoard())
    const choiceRef = useRef<string | null>(null)
    const recordsRef = useRef<MlsRecord[]>([])
    const finishedRef = useRef(false)
    const timersRef = useRef<number[]>([])
    const onCompleteRef = useRef(onComplete)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const areaRef = useRef<HTMLDivElement>(null)
    const transitionRef = useRef<HTMLParagraphElement>(null)
    const doneRef = useRef<HTMLParagraphElement>(null)
    const startButtonRef = useRef<HTMLButtonElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    const questionId = useId()

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const setPhase = useCallback((next: Phase) => {
        phaseRef.current = next
        setPhaseState(next)
    }, [])

    const later = useCallback((ms: number, action: () => void) => {
        const id = window.setTimeout(action, ms)
        timersRef.current.push(id)
    }, [])

    useEffect(() => {
        const timers = timersRef.current
        return () => {
            for (const id of timers) window.clearTimeout(id)
            wakeLock.release()
        }
    }, [wakeLock])

    // the room check on the start screen: the stage, else the platform's notice
    const fitEnabled = phase === "START"
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const box = probeRef.current
            if (!box) return
            setFit(fitStageLayout(box.getBoundingClientRect().width, window.innerHeight, MLS_STAGE) ? "ok" : "tooSmall")
        }
        check()
        const viewport = window.visualViewport ?? null
        window.addEventListener("resize", check)
        viewport?.addEventListener("resize", check)
        return () => {
            window.removeEventListener("resize", check)
            viewport?.removeEventListener("resize", check)
        }
    }, [fitEnabled])
    useEffect(() => {
        if (phase === "START" && fit === "ok") startButtonRef.current?.focus({ preventScroll: true })
    }, [phase, fit])

    // the run's last record
    const endRecord = useCallback((options: { skipped?: boolean; aborted?: boolean; abortPhase?: MlsAbortPhase | null }): MlsEndRecord => ({
        kind: "end",
        language: material.language,
        materialVersion: material.materialVersion,
        seed: plan.seed,
        layout,
        order,
        attributeOrder: plan.attributeOrder.join(""),
        repeat: setup.repeat,
        deviceSeenBefore: setup.deviceSeenBefore,
        skipped: options.skipped === true,
        aborted: options.aborted === true,
        abortPhase: options.abortPhase ?? null
    }), [layout, material, order, plan, setup.deviceSeenBefore, setup.repeat])

    const complete = useCallback((records: MlsRecord[]) => {
        if (finishedRef.current) return
        finishedRef.current = true
        wakeLock.release()
        setPhase("COMPLETE")
        onCompleteRef.current(records)
    }, [setPhase, wakeLock])

    // the open field closes (one reason, one moment)
    const closeOpen = useCallback((reason: MlsCloseReason, at: number) => {
        const board = boardRef.current
        if (!board.open) return
        board.openings.push({ room: board.open.room, attr: board.open.attr, openAt: board.open.openAt, closeAt: at, closeBy: reason, method: board.open.method })
        board.open = null
        setOpenKey(null)
    }, [])

    // a new board: nothing open, nothing chosen, not armed until its first painted frame
    const beginBoard = useCallback((next: Phase, nextSlot: number) => {
        boardRef.current = freshBoard()
        choiceRef.current = null
        slotRef.current = nextSlot
        setSlot(nextSlot)
        setOpenKey(null)
        setOpens(0)
        setChoice(null)
        setOnset(null)
        setFocus({ row: 0, column: 0 })
        setPhase(next)
    }, [setPhase])

    // the board into view (heading to Save choice; the heading on top where the
    // area is taller than the room), the focus on the heading, then the onset
    // at the first painted frame
    const boardKey = phase === "PRACTICE" ? "P" : phase === "DECISION" ? `D${slot}` : null
    useLayoutEffect(() => {
        if (boardKey === null) return
        const area = areaRef.current
        if (area) revealArea(area, { prefer: headingRef.current })
        headingRef.current?.focus({ preventScroll: true })
        let frame = window.requestAnimationFrame((timestamp) => {
            const at = Number.isFinite(timestamp) && timestamp > 0 ? timestamp : clock()
            boardRef.current.onset = at
            setOnset(at)
            if (boardKey === "D0") {
                // the first decision is on screen: a later start is a repeat
                setRepeatMarker(setup.markerKey)
                setRepeatMarker(setup.deviceKey)
            }
            frame = 0
        })
        return () => {
            if (frame) window.cancelAnimationFrame(frame)
        }
    }, [boardKey, setup.deviceKey, setup.markerKey])

    const armed = (at: number) => {
        const start = boardRef.current.onset
        return start !== null && at - start >= MLS_TIMING.ARM_MS && !endStateRef.current.open && !finishedRef.current
    }

    // a hidden page closes the open field and its time is summed per decision
    useEffect(() => {
        const onVisibility = () => {
            const board = boardRef.current
            const onBoard = phaseRef.current === "PRACTICE" || phaseRef.current === "DECISION"
            const at = clock()
            if (document.visibilityState === "hidden") {
                if (!onBoard) return
                closeOpen("hidden", at)
                if (board.hiddenSince === null) board.hiddenSince = at
            } else {
                if (board.hiddenSince !== null) {
                    board.hiddenMs += at - board.hiddenSince
                    board.hiddenSince = null
                }
                wakeLock.renew()
            }
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [closeOpen, wakeLock])

    const onCellPointerDown = (key: string, event: React.PointerEvent<HTMLButtonElement>) => {
        if (!isPrimaryPress(event)) return
        boardRef.current.pointer = { key, type: event.pointerType, at: clock() }
    }
    const onCellPointerCancel = (key: string) => {
        const board = boardRef.current
        if (board.pointer !== null && board.pointer.key === key) board.pointer = null
    }

    const onCellClick = (room: number, code: string, event: React.MouseEvent<HTMLButtonElement>) => {
        const at = clock()
        const board = boardRef.current
        const key = fieldKey(room, code)
        const pressed = board.pointer !== null && board.pointer.key === key && at - board.pointer.at <= POINTER_CLICK_MS
        const native = event.nativeEvent as MouseEvent & { pointerType?: unknown }
        const method: MlsMethod = isAssistiveClick(native, pressed) ? "key" : pointerOf(pressed && board.pointer ? board.pointer.type : typeof native.pointerType === "string" && native.pointerType !== "" ? native.pointerType : "mouse")
        board.pointer = null
        if (!armed(at)) return
        const open = board.open
        if (open && fieldKey(open.room, open.attr) === key) {
            // a double click never closes the field it just opened
            if (at - open.openAt < MLS_TIMING.SAME_FIELD_DEBOUNCE_MS) return
            closeOpen("same", at)
            return
        }
        closeOpen("next", at)
        board.open = { room, attr: code, openAt: at, method }
        board.opens += 1
        setOpenKey(key)
        setOpens(board.opens)
        const spec = currentSpec()
        const place = spec.places.find((entry) => entry.room === room)
        const detail = spec.details.find((entry) => entry.code === code)
        if (place && detail) setAnnouncement((previous) => ({ text: material.cellName(spec.placeName(place.letter), detail.spoken, spec.spoken(room, code)), count: previous.count + 1 }))
    }

    const onChoose = (letter: string) => {
        if (!armed(clock())) return
        if (choiceRef.current !== null) boardRef.current.choices += 1
        choiceRef.current = letter
        setChoice(letter)
    }

    const boardOfSlot = (index: number) => MLS_SLOT_BOARDS[order][index]
    const currentSpec = (): BoardSpec => {
        if (phaseRef.current === "PRACTICE") return practiceBoard(material, layout)
        const board = boardOfSlot(slotRef.current)
        return decisionBoard(material, board, layout, plan.roomOrders[board], plan.attributeOrder)
    }

    const finishDone = () => {
        setPhase("DONE")
        later(MLS_TIMING.DONE_MS, () => complete([...recordsRef.current, endRecord({})]))
    }
    useEffect(() => {
        if (phase === "DONE") doneRef.current?.focus({ preventScroll: true })
        if (phase === "TRANSITION") transitionRef.current?.focus({ preventScroll: true })
    }, [phase])

    const onSave = () => {
        const at = clock()
        if (!armed(at)) return
        const letter = choiceRef.current
        const board = boardRef.current
        if (letter === null || board.onset === null) return
        const practice = phaseRef.current === "PRACTICE"
        if (practice && board.opens < 1) return
        closeOpen("save", at)
        if (practice) {
            recordsRef.current.push({ kind: "practice", isPractice: true, openings: board.opens, ms: Math.round(at - board.onset) })
            reportPracticeEnded()
            setTransitionArmed(false)
            setPhase("TRANSITION")
            later(MLS_TIMING.TRANSITION_ARM_MS, () => setTransitionArmed(true))
            return
        }
        const index = slotRef.current
        const id = boardOfSlot(index)
        const roomOrder = plan.roomOrders[id]
        const record: MlsBoardRecord = {
            kind: "board",
            slot: index + 1,
            board: id,
            rooms: mlsRoomCount(id),
            layout,
            roomOrder: [...roomOrder],
            attributeOrder: plan.attributeOrder.join(""),
            onset: board.onset,
            openings: board.openings.map((opening) => ({ ...opening, attr: opening.attr as MlsAttr })),
            choice: roomOrder[MLS_LETTERS.indexOf(letter as (typeof MLS_LETTERS)[number])],
            choiceChanges: board.choices,
            savedAt: at,
            hiddenMs: Math.round(board.hiddenMs)
        }
        recordsRef.current.push(record)
        reportTaskProgress(index + 1, MLS_SLOT_BOARDS[order].length)
        if (index + 1 >= MLS_SLOT_BOARDS[order].length) {
            finishDone()
            return
        }
        setPhase("BLANK")
        later(MLS_TIMING.BLANK_MS, () => {
            if (finishedRef.current || endStateRef.current.open) return
            beginBoard("DECISION", index + 1)
        })
    }

    const onStartPractice = () => {
        if (fit !== "ok") return
        wakeLock.request()
        beginBoard("PRACTICE", 0)
    }
    const onSkip = () => complete([endRecord({ skipped: true })])
    const onStartDecisions = () => {
        if (!transitionArmed || endStateRef.current.open) return
        beginBoard("DECISION", 0)
    }

    const abortPhase = (): MlsAbortPhase => (phaseRef.current === "PRACTICE" ? "practice" : phaseRef.current === "TRANSITION" ? "transition" : (`decision${slotRef.current + 1}` as MlsAbortPhase))
    const onEndRequest = () => {
        // the dialog closes the open field; no timed trial waits
        closeOpen("end", clock())
        endRequest(false, abortPhase())
    }
    const onEndCancel = () => endCancel()
    const onEndConfirm = () => {
        endConfirm()
        complete([...recordsRef.current, endRecord({ aborted: true, abortPhase: endStateRef.current.phase as MlsAbortPhase })])
    }

    // a key held from the screen before, or an auto-repeat, never presses a
    // field, a card or a button (the end control guards its own buttons)
    const onKeyDownCapture = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (isEndTaskTarget(event.target)) return
        if (event.key !== "Enter" && event.key !== " " && event.key !== "Spacebar") return
        if (!keyGuard.keyDown(event)) {
            event.preventDefault()
            event.stopPropagation()
        }
    }

    if (phase === "COMPLETE") return null

    const onBoard = phase === "PRACTICE" || phase === "DECISION"
    const practice = phase === "PRACTICE"
    const spec = onBoard ? (practice ? practiceBoard(material, layout) : decisionBoard(material, boardOfSlot(slot), layout, plan.roomOrders[boardOfSlot(slot)], plan.attributeOrder)) : null
    const cards: ChoiceCardOption<string>[] = spec
        ? spec.places.map((place) => ({
            value: place.letter,
            badge: <span aria-hidden="true">{place.letter}</span>,
            label: <span className="sr-only">{spec.placeName(place.letter)}</span>
        }))
        : []
    const saveEnabled = choice !== null && (!practice || opens >= 1) && !endState.open

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also 8 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 352 px window offers the 320 px column; a narrower one gets the
        // room notice (MLS_STAGE). The texts keep a padding of their own
        <div
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center sm:mx-0 sm:w-full"
            onKeyDownCapture={onKeyDownCapture}
            data-mls-root=""
            data-mls-seed={plan.seed}
            data-mls-layout={layout}
            data-mls-order={order}
            data-mls-language={material.language}
            data-mls-repeat={setup.repeat ? "yes" : "no"}
            data-mls-fit={fitEnabled ? fit : undefined}
        >
            {practice && <PracticeBadge />}
            <div
                className="flex w-full flex-col items-center"
                data-mls-stage=""
                data-mls-phase={phase === "START" ? "start" : phase === "PRACTICE" ? "practice" : phase === "TRANSITION" ? "transition" : phase === "DONE" ? "done" : "decision"}
                data-mls-slot={phase === "DECISION" || phase === "BLANK" ? slot + 1 : undefined}
                data-mls-onset={onBoard && onset !== null ? onset.toFixed(1) : undefined}
                data-mls-opens={onBoard ? opens : undefined}
            >
                {phase === "START" && (
                    <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-mls-start="">
                        <p className="text-base">{material.runner.start}</p>
                        {fit === "tooSmall" && <StageFitNotice />}
                        <div className="flex flex-wrap justify-center gap-3">
                            {fit !== "tooSmall" && <Button ref={startButtonRef} size="lg" className="min-h-[44px] [touch-action:manipulation]" disabled={fit !== "ok"} onClick={onStartPractice} data-mls-start-practice="">{material.runner.startPractice}</Button>}
                            <Button size="lg" variant="outline" className="min-h-[44px] [touch-action:manipulation]" onClick={onSkip} data-mls-skip="">{material.runner.skipTask}</Button>
                        </div>
                    </div>
                )}

                {onBoard && spec && (
                    <div ref={areaRef} className="flex w-[320px] flex-col items-stretch" data-mls-area="">
                        <h2 ref={headingRef} tabIndex={-1} className="text-center text-lg font-semibold leading-7 outline-none" data-mls-heading="">
                            {practice ? material.runner.practiceHeading : material.runner.decisionHeading(slot + 1)}
                        </h2>
                        <p id={questionId} className="mt-2 text-center text-base leading-6">{practice ? material.runner.practiceQuestion : material.runner.decisionQuestion}</p>
                        <div className="mt-3 flex justify-center">
                            <InfoBoard
                                spec={spec}
                                openKey={openKey}
                                focus={focus}
                                onFocusChange={(row, column) => setFocus({ row, column })}
                                onCellPointerDown={onCellPointerDown}
                                onCellPointerCancel={onCellPointerCancel}
                                onCellClick={onCellClick}
                                labelledBy={questionId}
                                description={practice ? material.runner.practiceGridDescription : material.runner.gridDescription(spec.places.length)}
                                cellName={material.cellName}
                            />
                        </div>
                        {practice && <p className="mt-2 text-center text-sm text-muted-foreground" data-mls-practice-hint="">{material.runner.practiceHint}</p>}
                        <ChoiceCards
                            options={cards}
                            value={choice}
                            onChange={onChoose}
                            labelledBy={questionId}
                            layout="row"
                            className="mt-4 w-[320px] gap-2 [&>button]:[touch-action:manipulation]"
                            cardClassName="justify-center gap-0 px-2 py-1.5"
                        />
                        <Button size="lg" className="mt-3 w-full [touch-action:manipulation]" disabled={!saveEnabled} onClick={onSave} data-mls-save="">
                            {material.runner.save}
                        </Button>
                        {practice && opens < 1 && <p className="mt-2 text-center text-sm text-muted-foreground" data-mls-practice-note="">{material.runner.practiceNote}</p>}
                    </div>
                )}

                {phase === "TRANSITION" && (
                    <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-mls-transition="">
                        <p ref={transitionRef} tabIndex={-1} className="text-base outline-none">{material.runner.transition}</p>
                        <Button size="lg" className="min-h-[44px] [touch-action:manipulation]" disabled={!transitionArmed || endState.open} onClick={onStartDecisions} data-mls-start-decisions="">
                            {material.runner.transitionButton}
                        </Button>
                    </div>
                )}

                {phase === "DONE" && (
                    <p ref={doneRef} role="status" tabIndex={-1} className="mt-2 max-w-xl px-2 text-center text-lg font-semibold outline-none" data-mls-done="">{material.runner.done}</p>
                )}
            </div>

            {/* each opening is announced (closing is not) */}
            <div aria-live="polite" className="sr-only" data-mls-live="">
                {announcement.count > 0 && <span key={announcement.count}>{announcement.text}</span>}
            </div>

            {/* below Save choice, never between or beside the fields (24 px or more) */}
            <EndTaskControl
                label={<span>{material.runner.end.label}</span>}
                question={<span>{material.runner.end.question}</span>}
                continueLabel={<span>{material.runner.end.continueLabel}</span>}
                confirmLabel={<span>{material.runner.end.confirm}</span>}
                state={endState}
                onRequest={onEndRequest}
                onCancel={onEndCancel}
                onConfirm={onEndConfirm}
                keyGuard={keyGuard}
                hidden={!(phase === "PRACTICE" || phase === "TRANSITION" || phase === "DECISION")}
                className="mt-6"
            />

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-mls-probe="" />}
        </div>
    )
}

// --- the own result ---------------------------------------------------------------------

const RG = {
    cell: G.RESULT_CELL,
    gap: G.RESULT_GAP,
    pad: G.RESULT_PAD
}

// the first decision with five rooms in the person's layout and places: the
// rank of each field's first opening over its value, grey "–" for a field
// never opened; the chosen room's letter in a ring. Hidden from screen
// readers: the list below carries the same.
const SearchPicture = ({ summary, material }: { summary: Partial<MouselabSearchSummary>; material: MlsMaterial }) => {
    const roomOrders = mlsParseRoomOrder(summary.roomOrder)
    const attributeOrder = mlsParseAttributeOrder(summary.attributeOrder)
    const token = mlsTokenOf(summary as Record<string, unknown>, "L1")
    const chosenId = Number(mlsPerBoard(summary.choices).L1)
    const layout: MlsLayout = summary.layout === "cols" ? "cols" : "rows"
    if (!roomOrders || !attributeOrder || !token) return null
    const roomOrder = roomOrders.L1
    const ranks = new Map<string, number>()
    const firsts: Array<{ room: number; attr: MlsAttr }> = []
    for (const opening of token.openings) {
        const key = fieldKey(opening.room, opening.attr)
        if (ranks.has(key)) continue
        ranks.set(key, ranks.size + 1)
        firsts.push({ room: opening.room, attr: opening.attr })
    }
    const chosenLetter = Number.isInteger(chosenId) ? mlsLetterOf(roomOrder, chosenId) : null
    const rowsLayout = layout === "rows"
    const rows = rowsLayout ? roomOrder.length : attributeOrder.length
    const columns = rowsLayout ? attributeOrder.length : roomOrder.length
    const gridStyle: React.CSSProperties = rowsLayout
        ? { gridTemplateColumns: `${G.RESULT_ROWS_LETTER_COL}px repeat(${columns}, ${RG.cell}px)`, gridTemplateRows: `${G.RESULT_ROWS_HEADER_ROW}px repeat(${rows}, ${RG.cell}px)` }
        : { gridTemplateColumns: `${G.RESULT_COLS_LABEL_COL}px repeat(${columns}, ${RG.cell}px)`, gridTemplateRows: `${G.RESULT_COLS_HEADER_ROW}px repeat(${rows}, ${RG.cell}px)` }
    const letterOf = (index: number) => {
        const letter = MLS_LETTERS[index]
        const chosen = letter === chosenLetter
        return (
            <span key={`letter-${letter}`} className="flex items-center justify-center">
                <span
                    className="flex h-[22px] min-w-[22px] items-center justify-center rounded-full text-[13px] font-bold"
                    style={{ color: G.INK, boxShadow: chosen ? `0 0 0 3px ${G.INK}` : undefined }}
                    data-mls-result-letter={letter}
                    data-mls-result-chosen={chosen ? "true" : undefined}
                >
                    {letter}
                </span>
            </span>
        )
    }
    const labelOf = (attr: MlsAttr) => (
        <span key={`detail-${attr}`} className="flex items-center justify-center">
            <DetailLabel detail={{ code: attr, ...material.details[attr] }} nameClass="text-[11px] font-semibold" unitClass="text-[10px] font-normal" />
        </span>
    )
    const cellOf = (place: number, attr: MlsAttr) => {
        const room = roomOrder[place]
        const rank = ranks.get(fieldKey(room, attr))
        return (
            <span
                key={`cell-${room}${attr}`}
                className="flex flex-col items-center justify-center border-2 border-[#404040] leading-none"
                style={{ width: RG.cell, height: RG.cell, borderRadius: G.CELL_RADIUS, background: rank ? G.OPEN : G.COVERED, color: G.INK }}
                data-mls-result-cell={`${room}${attr}`}
                data-mls-result-rank={rank ?? ""}
            >
                {rank ? (
                    <>
                        <span className="text-[15px] font-bold tabular-nums">{rank}</span>
                        <span className="mt-0.5 text-[11px] font-normal tabular-nums">{mlsValue("L1", room, attr)}</span>
                    </>
                ) : (
                    <span className="text-[13px]">–</span>
                )}
            </span>
        )
    }
    const items: React.ReactNode[] = [<span key="corner" />]
    if (rowsLayout) {
        attributeOrder.forEach((attr) => items.push(labelOf(attr)))
        roomOrder.forEach((_, place) => {
            items.push(letterOf(place))
            attributeOrder.forEach((attr) => items.push(cellOf(place, attr)))
        })
    } else {
        roomOrder.forEach((_, place) => items.push(letterOf(place)))
        attributeOrder.forEach((attr) => {
            items.push(labelOf(attr))
            roomOrder.forEach((_, place) => items.push(cellOf(place, attr)))
        })
    }
    return (
        <div className="space-y-2" data-mls-result-search="">
            <p className="text-sm font-semibold text-foreground">{material.result.searchHeading}</p>
            <div className="flex justify-center">
                <div
                    aria-hidden="true"
                    className="[forced-color-adjust:none]"
                    style={{ ...PANEL_STYLE, padding: RG.pad }}
                    data-mls-result-board="L1"
                    data-mls-result-layout={layout}
                >
                    <div className="grid" style={{ gap: RG.gap, ...gridStyle }}>{items}</div>
                </div>
            </div>
            {chosenLetter && <p className="text-center text-sm font-medium text-foreground" data-mls-result-chosen-line="">{material.result.chosen(chosenLetter)}</p>}
            <p className="text-xs leading-relaxed text-muted-foreground">{material.result.searchNote}</p>
            <ol className="sr-only" data-mls-result-list="">
                {firsts.map((entry, index) => {
                    const letter = mlsLetterOf(roomOrder, entry.room) ?? "?"
                    return <li key={index}>{material.result.searchItem(index + 1, material.roomPlace(letter), material.details[entry.attr].spoken, material.spokenValue(entry.attr, mlsValue("L1", entry.room, entry.attr)))}</li>
                })}
            </ol>
        </div>
    )
}

const SummaryComp = ({ summary }: { summary: MouselabSearchSummary; shared?: boolean }) => {
    const locale = useMaterialLocale("mouselab_search")
    const material = getMlsMaterial(locale)
    const values = summary as Partial<MouselabSearchSummary>
    const number = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : null)
    if (values.skipped === true) {
        return (
            <div className="space-y-4" data-mls-summary="skipped">
                <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground" data-mls-result-title="">{material.result.title}</p>
                <p className="text-sm font-medium leading-relaxed text-foreground" data-mls-personal="skipped">{material.result.skipped}</p>
            </div>
        )
    }
    // whole numbers that add up: the difference tile is the difference of the two share tiles
    const tiles = mlsResultTiles(values as Record<string, unknown>)
    const siSmall = number(values.siSmall)
    const siLarge = number(values.siLarge)
    const chosenL1 = mlsPerBoard(values.choices).L1
    const l1Saved = typeof chosenL1 === "string" && chosenL1 !== "-"
    // every opening of the saved decisions: exact from the means of a
    // complete run (two decisions per size), else from the tokens ("+" where
    // a token was shortened)
    const opensSmall = number(values.opensSmall)
    const opensLarge = number(values.opensLarge)
    const tokenOpenings = MLS_BOARD_IDS_ORDER.reduce((sum, id) => sum + (mlsTokenOf(values as Record<string, unknown>, id)?.openings.length ?? 0), 0)
    const truncated = MLS_BOARD_IDS_ORDER.some((id) => mlsTokenOf(values as Record<string, unknown>, id)?.truncated === true)
    const boardsSaved = number(values.boardsDone) ?? 0
    const openingsText = opensSmall !== null && opensLarge !== null ? String(Math.round(2 * (opensSmall + opensLarge))) : boardsSaved > 0 ? `${tokenOpenings}${truncated ? "+" : ""}` : null
    return (
        <div className="space-y-4" data-mls-summary="">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground" data-mls-result-title="">{material.result.title}</p>
            {values.repeat === true && <p className="text-sm font-medium leading-relaxed text-foreground" data-mls-personal="repeat">{material.result.repeat}</p>}
            {values.aborted === true && <p className="text-sm font-medium leading-relaxed text-foreground" data-mls-personal="aborted">{material.result.aborted}</p>}
            {mlsShowsNoSearchNote(values as Record<string, unknown>) && <p className="text-sm font-medium leading-relaxed text-foreground" data-mls-personal="noSearch">{material.result.noSearch}</p>}
            <SummaryGrid>
                <SummaryTile label={material.result.smallTile} value={tiles.small === null ? null : material.result.percent(tiles.small)} />
                <SummaryTile label={material.result.largeTile} value={tiles.large === null ? null : material.result.percent(tiles.large)} />
                <SummaryTile label={material.result.differenceTile} value={tiles.difference === null ? null : material.result.points(tiles.difference)} unit={material.result.pointsUnit} emphasis />
                <SummaryTile label={material.result.siSmallTile} value={material.result.index(siSmall)} sub={siSmall === null ? undefined : <span>{material.result.randomOrder(material.result.index(number(values.chanceSiSmall)))}</span>} />
                <SummaryTile label={material.result.siLargeTile} value={material.result.index(siLarge)} sub={siLarge === null ? undefined : <span>{material.result.randomOrder(material.result.index(number(values.chanceSiLarge)))}</span>} />
                <SummaryTile label={material.result.openingsTile} value={openingsText} />
            </SummaryGrid>
            {l1Saved && <SearchPicture summary={values} material={material} />}
            <p className="text-xs leading-relaxed text-muted-foreground" data-mls-debriefing="">{material.result.debriefing}</p>
        </div>
    )
}

const MLS_BOARD_IDS_ORDER: readonly MlsBoardId[] = ["S1", "S2", "L1", "L2"]

// --- the panel "Class search map" (Lane Q2) --------------------------------------------
// After the reveal the projector's panel view and, on the dashboard, the
// disclosure of the same name receive the presenter's panelData
// (mlsPanelData: the counted persons of the main value). Both boards with
// five rooms in a fixed orientation: the rooms as columns by their material
// id (not the persons' letters), the details as rows (rent, travel, size,
// light), a row "chosen" below; every field shows its value and the share of
// the persons who opened it, the fill darker with the share (#ffffff at 0 %
// to #9a9a9a at 100 %, the text always #1a1a1a). Texts in the language of
// the instructor's view, from the material module.

const PANEL_TITLE_PROJECTOR = "text-[clamp(0.95rem,2.2vmin,1.5rem)] font-semibold leading-tight text-slate-900"
const PANEL_TEXT_PROJECTOR = "text-[clamp(0.8rem,1.7vmin,1.2rem)] leading-snug text-slate-700"

// #ffffff at 0 % to #9a9a9a at 100 %
function panelFill(share: number | null): string {
    if (share === null) return "#ffffff"
    const level = Math.round(255 - ((255 - 154) * Math.min(100, Math.max(0, share))) / 100)
    const hex = level.toString(16).padStart(2, "0")
    return `#${hex}${hex}${hex}`
}

const PanelComp = ({ data, variant }: ProjectorPanelProps) => {
    const locale = useMaterialLocale("mouselab_search")
    const material = getMlsMaterial(locale)
    const panel = readMlsPanelData(data)
    const projector = variant !== "dashboard"
    const n = panel?.n ?? 0
    const share = (count: number) => (n > 0 ? (100 * count) / n : null)
    const cellBase = projector ? "text-[clamp(0.7rem,1.6vmin,1.1rem)]" : "text-[11px] sm:text-xs"
    const board = (id: "L1" | "L2") => {
        const counts = panel?.boards[id]
        const rooms = Array.from({ length: mlsRoomCount(id) }, (_, index) => index + 1)
        return (
            <div key={id} className="min-w-0 space-y-1" data-mls-panel-board={id}>
                <p className={projector ? PANEL_TITLE_PROJECTOR : "text-sm font-semibold"}>{material.panel.board(id)}</p>
                <table className={cn("w-full table-fixed border-separate [border-spacing:3px] [forced-color-adjust:none]", cellBase)} style={{ color: G.INK }}>
                    <thead>
                        <tr>
                            <th scope="col" className="w-[22%]" />
                            {rooms.map((room) => <th key={room} scope="col" className={cn("font-semibold", projector ? "text-slate-800" : "text-foreground")}>{material.panel.room(room)}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {MLS_ATTRS.map((attr, attrIndex) => (
                            <tr key={attr}>
                                <th scope="row" className={cn("text-left font-semibold", projector ? "text-slate-800" : "text-foreground")}>{material.details[attr].name}</th>
                                {rooms.map((room) => {
                                    const value = counts ? share(counts.opened[room - 1][attrIndex]) : null
                                    return (
                                        <td key={room} className="rounded-md border border-[#d4d4d4] px-1 py-1 text-center" style={{ background: panelFill(value), color: G.INK }} data-mls-panel-cell={`${id}:${room}${attr}`} data-mls-panel-share={value === null ? "" : Math.round(value)}>
                                            <span className="block font-bold tabular-nums">{MLS_BOARDS[id].rooms[room - 1][attr]}</span>
                                            <span className="block tabular-nums">{material.panel.share(value)}</span>
                                        </td>
                                    )
                                })}
                            </tr>
                        ))}
                        <tr>
                            <th scope="row" className={cn("text-left font-semibold", projector ? "text-slate-800" : "text-foreground")}>{material.panel.chosen}</th>
                            {rooms.map((room) => {
                                const value = counts ? share(counts.chosen[room - 1]) : null
                                return (
                                    <td key={room} className="rounded-md border border-[#d4d4d4] px-1 py-1 text-center font-semibold tabular-nums" style={{ background: panelFill(value), color: G.INK }} data-mls-panel-chosen={`${id}:${room}`}>
                                        {material.panel.share(value)}
                                    </td>
                                )
                            })}
                        </tr>
                    </tbody>
                </table>
            </div>
        )
    }
    return (
        <div className="space-y-2" data-mls-panel={n > 0 ? "data" : "empty"}>
            <div className="grid gap-4 md:grid-cols-2">
                {board("L1")}
                {board("L2")}
            </div>
            {n > 0 ? (
                <>
                    <p className={projector ? PANEL_TEXT_PROJECTOR : "text-xs font-medium text-foreground"} data-mls-panel-n="">{material.panel.count(n)}</p>
                    <p className={projector ? PANEL_TEXT_PROJECTOR : "text-xs leading-relaxed text-muted-foreground"}>{material.panel.note}</p>
                </>
            ) : (
                <p className={projector ? PANEL_TEXT_PROJECTOR : "text-sm text-muted-foreground"} data-mls-panel-empty="">{material.panel.noData}</p>
            )}
        </div>
    )
}

export const mouselabSearchTask: TaskNode<MouselabSearchSettings, MlsRecord, MouselabSearchSummary> = {
    taskName: "mouselab_search",
    taskVersion: MOUSELAB_SEARCH_TASK_VERSION,
    displayName: "Choosing a room",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    // a skipped run gets no result hint (Lane G, piece A); an ended or a complete one keeps it
    resultHintFor: (summary) => summary.skipped !== true,
    // after the reveal: the projector's panel and, on the dashboard, its disclosure (Lane Q2)
    ProjectorPanel: { label: "Class search map", labelKey: "pages.instructorSession.projector.taskPanel.mouselab_search", Component: PanelComp, dashboard: true },
    computeSummary: (records) => computeMouselabSearchSummary(records),
    validateConfig: () => ({})
}

