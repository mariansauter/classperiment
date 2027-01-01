"use client"

import { Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent, type KeyboardEvent } from "react"
import { useLocale, useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, History, Link2, Minus, PlayCircle, Plus, Search, Timer, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { VIEWPORT_PINNED_WORKSPACE } from "@/components/ui/experience"
import { InTestingBadge, InTestingIcon } from "@/components/ui/in-testing"
import { formatLabelColon, formatLabelValue } from "@/components/presenter/labelText"
import { ANALYTICS_EVENTS, track } from "@/lib/analytics"
import { INSTRUCTOR_TOKEN_HEADER } from "@/lib/apiContract"
import { forgetInstructorToken, instructorTokenStorageKey, isStoredSessionPastServerLifetime, listStoredInstructorSessions, rememberInstructorToken, type StoredInstructorSession } from "@/lib/client/instructorToken"
import { Link, useRouter } from "@/lib/i18nNavigation"
import { numberTag } from "@/lib/locale"
import {
    getLocalizedTaskCatalogEntry,
    getTaskCatalogEntry,
    listLocalizedTaskCatalogGroups,
    type LocalizedTaskCatalogEntry
} from "@/lib/tasks/catalog"
import {
    changedSettingKeys,
    countLibrary,
    DEFAULT_LIBRARY_FILTER,
    filterLibraryGroups,
    isLibraryFiltered,
    isLibraryGroupOpen,
    nextRovingIndex,
    previewParagraph,
    resolveRovingTaskName,
    searchLibraryGroups,
    starterTasks,
    type LibraryFilter
} from "@/lib/tasks/libraryView"
import type { TaskLibraryCategoryId } from "@/lib/tasks/taskLibrary"
import { clampConfigToFields, getTaskDefinition, isExperimentalConfig, taskVersionForConfig } from "@/lib/tasks/taskMetadata"
import { getAssignmentDesign } from "@/lib/assignment"
import { canStepDown, defaultsForConfig, withDependentDefaults, withEditedSetting, withEffectiveConfig } from "@/lib/tasks/effectiveConfig"
import { getTaskDurationLabel } from "@/lib/tasks/taskDuration"
import { formatDurationLabel } from "@/lib/tasks/durationText"
import { decodeLessonPreset, encodeLessonPreset } from "@/lib/presetLink"
import { TASK_LINK_PARAM, readTaskLink } from "@/lib/taskLink"
import { publishBlock } from "@/lib/publishEligibility"
import { setupPreviewBox } from "@/lib/tasks/previewSizes"
import { shareLocale } from "@/lib/shareLinks"
import { CREATED_MAX_AGE_HOURS } from "@/lib/sessionLifetimes"
import { cleanedFieldHandlers, typeArabicB } from "@/lib/composition"
import { cleanTypedCode } from "@/lib/session/typedCode"
import { getTaskIcon } from "@/lib/tasks/taskIcons"
import { cn } from "@/lib/utils"
import { newsPagePath } from "@/lib/news"
import { SUPPORT_PAGE_PATH, SUPPORT_SIGNATURE } from "@/lib/supportLink"
import { shouldShowWhatsNew, WHATS_NEW_ID, WHATS_NEW_SIGNED, WHATS_NEW_STORAGE_KEY, WHATS_NEW_SUPPORT_LINK, WHATS_NEW_TITLE_VISIBLE } from "@/lib/whatsNew"
import { TaskIconGlyph } from "@/components/ui/task-icon-glyph"
import { TutorialInlineLink } from "@/components/teach/TutorialInlineLink"
import { MaterialCredits } from "@/components/tasks/MaterialCredits"
import { MaterialLanguageBadge } from "@/components/tasks/MaterialLanguageNotice"
import { ConfigChoiceField, unavailableChoiceValues } from "@/components/instructor/ConfigChoiceField"
import { MaterialLanguageField } from "@/components/instructor/MaterialLanguageField"
import { SessionMaterialLanguageProvider } from "@/components/tasks/SessionMaterialLanguage"
import { DEVICE_MATERIAL_LANGUAGE, defaultSessionMaterialLanguage, readOfferedMaterialLanguage, readSessionMaterialLanguage, sessionMaterialLanguagesOf } from "@/lib/tasks/material/sessionLanguage"
import { SetupPreviewCard } from "@/components/tasks/SetupPreviewCard"

// distinct color per category (mock idea): icon tiles, the category select's
// dot and the group-heading dots all share the same hue so tasks are scannable
const CATEGORY_STYLES: Record<string, { tile: string; dot: string }> = {
    attention_selection: { tile: "bg-sky-600", dot: "bg-sky-500" },
    conflict_control: { tile: "bg-rose-600", dot: "bg-rose-500" },
    working_memory: { tile: "bg-violet-600", dot: "bg-violet-500" },
    learning_exec: { tile: "bg-emerald-600", dot: "bg-emerald-500" },
    perception_spatial: { tile: "bg-amber-600", dot: "bg-amber-500" },
    judgement_decision: { tile: "bg-teal-600", dot: "bg-teal-500" },
    social_affective: { tile: "bg-fuchsia-600", dot: "bg-fuchsia-500" },
    emotion_attention: { tile: "bg-indigo-600", dot: "bg-indigo-500" }
}

function getCategoryStyle(categoryId: string | undefined) {
    return (categoryId && CATEGORY_STYLES[categoryId]) || { tile: "bg-primary", dot: "bg-primary" }
}

function cloneDefaultConfig(taskName: string) {
    const task = getTaskCatalogEntry(taskName)
    return task ? { ...task.defaultConfig } : {}
}

// v0.28.0 layout (the Create page redesign, owner decisions of 2026-11-16):
// from lg (1024 px) two panes side by side, the task list and the task view.
// A click on a row selects the task; nothing follows the pointer. Below lg
// there is one column and two views: the list, and after a tap the task view
// with a back link and a start bar that stays at the foot of the window.
// Which of the two shows below lg is plain CSS over one state, so the server
// render and the first client render agree on every width.

// the stored sessions shown as chips under the heading; further ones are
// listed in the "Resume a session" popover
const SESSION_STRIP_MAX = 3

// Below lg the page has one column. The width is read through
// useSyncExternalStore whose server snapshot is "wide": the first client
// render agrees with the server's, and a phone learns its width right after.
// Only behaviour hangs on it (which category groups start closed, where the
// focus goes); what is shown at which width is CSS.
const COMPACT_QUERY = "(max-width: 1023.98px)"

function subscribeCompact(onChange: () => void) {
    const query = window.matchMedia(COMPACT_QUERY)
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
}

function readCompact() {
    return window.matchMedia(COMPACT_QUERY).matches
}

function readCompactOnServer() {
    return false
}

// The what's-new note (v0.18.15, src/lib/whatsNew.ts): shown until it is
// closed in this browser, no expiry date. One store read through
// useSyncExternalStore whose server snapshot is "hidden": the server render
// and hydration show nothing and the client decides after mounting, so a
// dismissed note never flashes and the markup never mismatches. Every
// storage access in try/catch; the dismissal is kept in memory as well, so
// blocked storage shows the note and closing it still hides it for the visit.
const WHATS_NEW_CHANGE_EVENT = "cogclass:whats-new"
let whatsNewVisibleMemory: boolean | null = null

function readWhatsNewVisible() {
    if (whatsNewVisibleMemory === null) {
        let stored: string | null = null
        try {
            stored = window.localStorage.getItem(WHATS_NEW_STORAGE_KEY)
        } catch {
            // storage blocked: the note shows
        }
        whatsNewVisibleMemory = shouldShowWhatsNew(stored)
    }
    return whatsNewVisibleMemory
}

function readWhatsNewVisibleOnServer() {
    return false
}

function subscribeWhatsNew(onChange: () => void) {
    // another tab of this browser dismissed the note (or cleared the storage)
    const onStorage = (event: StorageEvent) => {
        if (event.key !== null && event.key !== WHATS_NEW_STORAGE_KEY) return
        whatsNewVisibleMemory = shouldShowWhatsNew(event.newValue)
        onChange()
    }
    window.addEventListener(WHATS_NEW_CHANGE_EVENT, onChange)
    window.addEventListener("storage", onStorage)
    return () => {
        window.removeEventListener(WHATS_NEW_CHANGE_EVENT, onChange)
        window.removeEventListener("storage", onStorage)
    }
}

function dismissWhatsNew() {
    whatsNewVisibleMemory = false
    try {
        if (WHATS_NEW_ID !== null) window.localStorage.setItem(WHATS_NEW_STORAGE_KEY, WHATS_NEW_ID)
    } catch {
        // storage blocked: hidden for this visit only
    }
    window.dispatchEvent(new Event(WHATS_NEW_CHANGE_EVENT))
}

// One line above the heading, not an alert (v0.28.0, owner decision 7): the
// badge, one sentence, the link to all news and a close button. It wraps on
// a phone. The 2026-12 note (v1.0.1) has a title that is shown, three
// sentences, the operator's name and a link to the support page, so it wraps
// on a laptop as well. The title is the section's label for screen readers and no
// heading: the page's outline starts with the heading below. The badge is
// decoration (aria-hidden); the title says the same.
// data-route-focus: after an in-app navigation the focus starts on the note
// rather than on the heading below it (src/app/template.tsx), so the note
// is read first and its link is the first Tab stop.
function WhatsNewNote({ className, onDismissed }: { className?: string; onDismissed: () => void }) {
    const t = useTranslations("pages.instructor")
    const translate = useTranslations()
    const locale = useLocale()
    const visible = useSyncExternalStore(subscribeWhatsNew, readWhatsNewVisible, readWhatsNewVisibleOnServer)
    if (!visible) return null

    return (
        <section
            aria-labelledby="whats-new-title"
            data-whats-new=""
            data-route-focus=""
            className={cn("flex-wrap items-center gap-x-2.5 gap-y-1 rounded-xl bg-primary/[0.06] py-[5px] ps-3 pe-1.5 text-sm leading-snug text-foreground/85", className ?? "flex")}
        >
            <span aria-hidden="true" className="shrink-0 rounded-full bg-primary px-2 py-px text-[11.5px] font-semibold uppercase tracking-[0.04em] text-primary-foreground">
                {t("whatsNew.badge")}
            </span>
            <p className="min-w-0 flex-[1_1_260px]">
                {/* v1.0.1: the 2026-12 note shows its title, in bold before the text */}
                <span id="whats-new-title" className={WHATS_NEW_TITLE_VISIBLE ? "font-semibold text-foreground" : "sr-only"}>{WHATS_NEW_TITLE_VISIBLE ? t("whatsNew.title") : formatLabelColon(translate, t("whatsNew.title"))} </span>
                {t("whatsNew.body")}
                {/* v1.0.1: a note in the first person names who speaks */}
                {WHATS_NEW_SIGNED && <span className="ms-1.5 whitespace-nowrap text-xs text-muted-foreground" data-whats-new-signature="">{SUPPORT_SIGNATURE}</span>}
            </p>
            {WHATS_NEW_SUPPORT_LINK && (
                <a href={`/${locale}/${SUPPORT_PAGE_PATH}`} className="inline-flex min-h-11 shrink-0 items-center rounded-sm font-semibold text-primary underline underline-offset-[3px] transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:min-h-0">
                    {translate("common.footerSupportLink")}
                </a>
            )}
            {/* v0.21.1: the full list, newest first, and the semester update */}
            <a href={newsPagePath(locale)} className="inline-flex min-h-11 shrink-0 items-center rounded-sm font-semibold text-primary underline underline-offset-[3px] transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:min-h-0">
                {t("whatsNew.allNews")}
            </a>
            <button
                type="button"
                aria-label={t("whatsNew.dismiss")}
                title={t("whatsNew.dismiss")}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-primary/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-9 lg:w-9"
                onClick={() => {
                    dismissWhatsNew()
                    onDismissed()
                }}
            >
                <X className="h-[17px] w-[17px]" aria-hidden="true" />
            </button>
        </section>
    )
}

function TaskIconTile({ taskName, categoryId, className, iconClassName }: { taskName: string, categoryId?: string, className?: string, iconClassName?: string }) {
    return (
        <span aria-hidden="true" className={`flex shrink-0 items-center justify-center ${getCategoryStyle(categoryId).tile} text-white ${className ?? "h-10 w-10 rounded-lg"}`}>
            <TaskIconGlyph icon={getTaskIcon(taskName)} className={iconClassName ?? "h-5 w-5"} />
        </span>
    )
}

// One row of the list: icon tile, name (a between-subjects task says so in a
// second line), task time with default settings, the Core pill, the
// in-testing mark and a check while selected. A click, Enter or Space
// selects the task; hovering or focusing a row changes nothing in the task
// view. The list is one tab stop: only the row with tabbable set takes the
// Tab (see the list's key handler).
function TaskRow({
    task,
    selected,
    tabbable,
    onSelect,
    onFocusRow,
    coreBadgeLabel,
    coreBadgeTitle,
    inTestingLabel,
    inTestingTitle,
    durationText,
    durationSpokenText,
    durationTitle,
    designLine
}: {
    task: LocalizedTaskCatalogEntry
    selected: boolean
    tabbable: boolean
    onSelect: () => void
    onFocusRow: () => void
    coreBadgeLabel: string
    coreBadgeTitle: string
    inTestingLabel: string
    inTestingTitle: string
    // estimated task time with default settings, e.g. "1.5 min"; the spoken
    // form names what the number is ("Task time: about 1.5 min")
    durationText: string | null
    durationSpokenText: string | null
    durationTitle: string
    // "Random assignment to one of 2 versions" for a between-subjects task
    designLine?: string | null
}) {
    return (
        <button
            type="button"
            onClick={onSelect}
            onFocus={onFocusRow}
            tabIndex={tabbable ? 0 : -1}
            aria-pressed={selected}
            data-task-row={task.taskName}
            className={cn(
                // relative: the row's sr-only text stays inside the scrolling
                // list instead of stretching the page below it
                "relative flex min-h-12 w-full items-center gap-2.5 border-s-[3px] py-1.5 ps-[11px] pe-3 text-left rtl:text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                selected
                    ? "border-s-primary bg-primary/10"
                    : "border-s-transparent hover:border-s-primary hover:bg-primary/[0.05] focus-visible:border-s-primary focus-visible:bg-primary/[0.07]"
            )}
        >
            <TaskIconTile taskName={task.taskName} categoryId={task.categoryId} className="h-[30px] w-[30px] rounded-lg" iconClassName="h-4 w-4" />
            {/* long (esp. German) names wrap; nothing is cut */}
            <span className="flex min-w-0 flex-1 flex-col gap-px">
                <span className={cn("hyphens-auto break-words text-[14.5px] leading-[1.3] text-foreground", selected ? "font-semibold" : "font-medium")}>
                    {task.instructorName}
                </span>
                {designLine && <span className="text-[12.5px] leading-snug text-muted-foreground">{designLine}</span>}
            </span>
            {durationText && (
                <span title={durationTitle} className="shrink-0 whitespace-nowrap text-[12.5px] tabular-nums text-muted-foreground">
                    <span aria-hidden="true">{durationText}</span>
                    {durationSpokenText && <span className="sr-only">, {durationSpokenText}</span>}
                </span>
            )}
            {/* opaque ground: the row's blue tint must not lower the small
                type's contrast */}
            {task.isCoreTask && (
                <span title={coreBadgeTitle} className="shrink-0 rounded-full bg-blue-50 px-[7px] py-px text-[11.5px] font-semibold leading-normal text-blue-700">
                    {coreBadgeLabel}
                </span>
            )}
            {task.experimental && (
                <span title={inTestingTitle} className="flex shrink-0 text-amber-700">
                    <InTestingIcon label={inTestingLabel} />
                </span>
            )}
            {selected && (
                <span aria-hidden="true" className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="h-[11px] w-[11px]" strokeWidth={3.2} />
                </span>
            )}
        </button>
    )
}

function ConfigStepperField({
    field,
    value,
    fallbackValue,
    canDecrease = true,
    changed = false,
    changedLabel,
    onCommit
}: {
    field: LocalizedTaskCatalogEntry["configFields"][number]
    value: number | undefined
    fallbackValue: number
    // false when one step down would be raised back (see canStepDown)
    canDecrease?: boolean
    // the value is not the task's default: the blue box
    changed?: boolean
    changedLabel?: string
    // settled: false while typing, true for a stepper click or on leaving
    // the field, when the form shows the effective value
    onCommit: (nextValue: number, settled: boolean) => void
}) {
    const [draft, setDraft] = useState<string | null>(null)
    const step = field.step ?? 1
    const currentValue = typeof value === "number" && Number.isFinite(value) ? value : fallbackValue

    // whole numbers only, like the server (clampConfigToFields)
    const clampValue = (candidate: number) => Math.min(field.max, Math.max(field.min, Math.round(candidate)))

    const adjustBy = (direction: 1 | -1) => {
        setDraft(null)
        onCommit(clampValue(currentValue + direction * step), true)
    }

    const handleInputChange = (rawValue: string) => {
        setDraft(rawValue)
        const parsed = Number(rawValue)
        if (rawValue.trim() !== "" && Number.isFinite(parsed)) {
            onCommit(parsed, false)
        }
    }

    const handleBlur = () => {
        const parsed = draft === null ? currentValue : Number(draft)
        const nextValue = draft !== null && draft.trim() === ""
            ? fallbackValue
            : Number.isFinite(parsed) ? parsed : fallbackValue
        onCommit(clampValue(nextValue), true)
        setDraft(null)
    }

    return (
        // a cell of the settings grid: the catalog description ships as a hover
        // tooltip and as screen-reader text on the label, and (v0.30.1) shows
        // under the control while the setting has the focus, for keyboard and
        // touch. 40 px controls from lg, 44 px below it (touch)
        <div className="group/setting flex min-w-0 flex-col gap-1" title={field.description || undefined} data-setting-changed={changed ? "" : undefined}>
            <Label htmlFor={field.key} className="block text-[13.5px] font-medium leading-snug text-foreground/70">
                {field.label}
                {changed && changedLabel && <span className="sr-only"> ({changedLabel})</span>}
                {field.description && <span className="sr-only"> — {field.description}</span>}
            </Label>
            <div className="flex items-center gap-1.5">
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-11 w-11 shrink-0 rounded-[10px] bg-card lg:h-10 lg:w-10"
                    aria-label={`− ${field.label}`}
                    onClick={() => adjustBy(-1)}
                    disabled={currentValue <= field.min || !canDecrease}
                >
                    <Minus className="h-[15px] w-[15px]" aria-hidden="true" />
                </Button>
                <Input
                    id={field.key}
                    type="number"
                    min={field.min}
                    max={field.max}
                    step={step}
                    value={draft ?? currentValue}
                    onChange={(event) => handleInputChange(event.target.value)}
                    onBlur={handleBlur}
                    className={cn("h-11 min-w-0 rounded-[10px] bg-card px-1 text-center font-mono text-[15px] font-medium shadow-none lg:h-10", changed && "border-primary bg-primary/10")}
                />
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-11 w-11 shrink-0 rounded-[10px] bg-card lg:h-10 lg:w-10"
                    aria-label={`+ ${field.label}`}
                    onClick={() => adjustBy(1)}
                    disabled={currentValue >= field.max}
                >
                    <Plus className="h-[15px] w-[15px]" aria-hidden="true" />
                </Button>
            </div>
            {field.description && <p aria-hidden="true" data-setting-description="" className="hidden text-[12.5px] leading-snug text-muted-foreground group-focus-within/setting:block">{field.description}</p>}
        </div>
    )
}

// A setting of the selected task (v0.21.0): a choice setting (named
// options) as a drop-down select, a quantity as the number stepper. The
// select stores the option's number and commits it as settled (the form
// then shows the effective settings, as after a stepper click); it has no
// step, so canStepDown does not apply to it; instead an option that would
// not stick with the rest of the form is disabled (unavailableValues).
function TaskSettingsField({
    field,
    value,
    fallbackValue,
    canDecrease,
    unavailableValues,
    changed,
    changedLabel,
    onCommit
}: {
    field: LocalizedTaskCatalogEntry["configFields"][number]
    value: number | undefined
    fallbackValue: number
    canDecrease?: boolean
    unavailableValues?: readonly number[]
    changed?: boolean
    changedLabel?: string
    onCommit: (nextValue: number, settled: boolean) => void
}) {
    if (field.options && field.options.length > 0) {
        return <ConfigChoiceField field={field} value={value} fallbackValue={fallbackValue} unavailableValues={unavailableValues} changed={changed} changedLabel={changedLabel} onCommit={(nextValue) => onCommit(nextValue, true)} />
    }
    return <ConfigStepperField field={field} value={value} fallbackValue={fallbackValue} canDecrease={canDecrease} changed={changed} changedLabel={changedLabel} onCommit={onCommit} />
}

// "What students do" and "What the class sees" (owner decision 8): cut to
// four lines, with one button that opens both in full. The whole text stays
// in the page either way; the button shows only when a text is in fact cut,
// which is measured (the cut depends on the pane's width).
function TaskFacts({
    facts,
    expanded,
    onToggle,
    showAllLabel,
    showLessLabel
}: {
    facts: Array<{ title: string; text: string }>
    expanded: boolean
    onToggle: () => void
    showAllLabel: string
    showLessLabel: string
}) {
    const textRefs = useRef<Array<HTMLElement | null>>([])
    const [cut, setCut] = useState(false)

    useEffect(() => {
        // an opened text has nothing to measure; the button stays for "Show less"
        if (expanded) return
        const measure = () => setCut(textRefs.current.some((element) => element !== null && element.scrollHeight > element.clientHeight + 1))
        if (typeof ResizeObserver === "undefined") {
            const frame = window.requestAnimationFrame(measure)
            return () => window.cancelAnimationFrame(frame)
        }
        // the observer reports once on observe and again whenever the pane's width changes
        const observer = new ResizeObserver(measure)
        for (const element of textRefs.current) {
            if (element) observer.observe(element)
        }
        return () => observer.disconnect()
    }, [expanded])

    return (
        <>
            <dl className="grid gap-x-[22px] gap-y-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))]" data-task-facts="">
                {facts.map((fact, index) => (
                    <div key={fact.title} className="min-w-0">
                        <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">{fact.title}</dt>
                        <dd
                            ref={(element) => {
                                textRefs.current[index] = element
                            }}
                            className={cn("mt-0.5 text-[14.5px] leading-[1.45] text-foreground/85", !expanded && "line-clamp-4")}
                        >
                            {fact.text}
                        </dd>
                    </div>
                ))}
            </dl>
            {(cut || expanded) && (
                <button
                    type="button"
                    onClick={onToggle}
                    aria-expanded={expanded}
                    data-facts-toggle=""
                    className="-mt-1.5 min-h-8 self-start rounded-sm text-sm font-semibold text-primary underline underline-offset-[3px] transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                    {expanded ? showLessLabel : showAllLabel}
                </button>
            )}
        </>
    )
}

function InstructorPageContent() {
    const t = useTranslations("pages.instructor")
    const tDuration = useTranslations("common.duration")
    const tExperimental = useTranslations("common.experimental")
    const translateTask = useTranslations()
    const locale = useLocale()
    const router = useRouter()
    const searchParams = useSearchParams()
    const templateCode = searchParams ? searchParams.get("template") : null
    const presetParam = searchParams ? searchParams.get("preset") : null
    const taskParam = searchParams ? searchParams.get(TASK_LINK_PARAM) : null

    const [loading, setLoading] = useState(false)
    const [createError, setCreateError] = useState("")
    // a session created in a browser that cannot store its key (site data
    // blocked): the key is shown here as the backup code instead of being
    // lost on the way to the dashboard
    const [unsavedKey, setUnsavedKey] = useState<{ sessionCode: string; token: string } | null>(null)
    const [unsavedKeyCopied, setUnsavedKeyCopied] = useState(false)
    const [joinCode, setJoinCode] = useState("")
    // v0.26 (LEC-6): the sessions whose key this browser stores, as chips
    // under the heading (filled after the check below)
    const [storedSessions, setStoredSessions] = useState<StoredInstructorSession[]>([])
    // no preselection: until the lecturer picks a task the task view shows
    // the start view (the core tasks)
    const [selectedTask, setSelectedTask] = useState<string | null>(null)
    // v0.28.0 (owner decision 3): each task keeps the settings the lecturer
    // gave it while the page is open, so clicking through the list and coming
    // back shows them again. In memory only; a reload shows the defaults.
    const [taskConfigs, setTaskConfigs] = useState<Record<string, Record<string, number>>>({})
    // v0.29.0: for a task whose defaults depend on another setting (Posner
    // cueing's cue type), the values the lecturer entered, so switching the
    // cue type and back gives them back (effectiveConfig.ts withEditedSetting)
    const [editedSettings, setEditedSettings] = useState<Record<string, Record<string, number>>>({})
    // v0.28.0 (owner decision 9, his wording): the two voluntary questions
    // are asked unless the lecturer unticks them. A lesson link or a template
    // still sets the box as its session had it (applyPrefill).
    const [collectDemographics, setCollectDemographics] = useState(true)
    // v0.34.0 (owner decision of 2026-12-11): pre-selected, the lecturer can switch it off
    const [autoPublish, setAutoPublish] = useState(true)
    const [feedbackUrl, setFeedbackUrl] = useState("")
    const [completionUrl, setCompletionUrl] = useState("")
    // the two link fields open on "Add" (or when a link arrives by prefill)
    const [feedbackOpen, setFeedbackOpen] = useState(false)
    const [completionOpen, setCompletionOpen] = useState(false)
    // v0.25 (decision 5): the "Material language" setting per task; absent
    // or null until the lecturer changes it (or a template brings one): the
    // default for the task and this page (defaultSessionMaterialLanguage)
    const [materialChoices, setMaterialChoices] = useState<Record<string, string | null>>({})
    const [taskQuery, setTaskQuery] = useState("")
    // two independent filters above the list: one category or all of them,
    // and the switch that leaves out the tasks still in testing
    const [libraryFilter, setLibraryFilter] = useState<LibraryFilter>(DEFAULT_LIBRARY_FILTER)
    // the category groups the lecturer opened or closed by hand; a change of
    // the search or of a filter clears them, so no hit stays folded away
    const [groupToggles, setGroupToggles] = useState<Record<string, boolean>>({})
    // the row last focused: it keeps the list's one tab stop
    const [focusedRowTaskName, setFocusedRowTaskName] = useState<string | null>(null)
    // below lg: the task view instead of the list. The task stays selected
    // when the lecturer goes back to the list
    const [taskViewOpen, setTaskViewOpen] = useState(false)
    // the two long texts of a task, opened in full (per task, not stored)
    const [factsExpanded, setFactsExpanded] = useState<Record<string, boolean>>({})
    const [notesOpen, setNotesOpen] = useState(false)
    const [resumeOpen, setResumeOpen] = useState(false)
    const [lessonLinkCopied, setLessonLinkCopied] = useState(false)
    const copiedResetTimerRef = useRef<number | null>(null)
    const compact = useSyncExternalStore(subscribeCompact, readCompact, readCompactOnServer)
    // below lg a tap on a task opens its view: the focus moves to the task's
    // name, and back to the row (at the list's old scroll position) afterwards
    const taskTitleRef = useRef<HTMLHeadingElement | null>(null)
    const focusTaskTitleRef = useRef(false)
    // the task view's scrolling body is one node for every task
    const taskBodyRef = useRef<HTMLDivElement | null>(null)
    // where the focus goes when the control that had it leaves the page
    const settingsTitleRef = useRef<HTMLHeadingElement | null>(null)
    const searchInputRef = useRef<HTMLInputElement | null>(null)
    const unsavedKeyRef = useRef<HTMLDivElement | null>(null)
    const createResetTimerRef = useRef<number | null>(null)
    const workspaceRef = useRef<HTMLDivElement | null>(null)
    // Below lg the start bar stands at the foot of the window, and its
    // height depends on the width and the language (its hint wraps). The
    // height is measured and handed to the rule that scrolls a focused
    // field clear of the bar (globals.css, --start-bar-height). The tall
    // backup-code block is in the flow, like the bar from lg: no value then.
    const startBarObserverRef = useRef<ResizeObserver | null>(null)
    const startBarRef = useCallback((element: HTMLDivElement | null) => {
        startBarObserverRef.current?.disconnect()
        startBarObserverRef.current = null
        const root = document.documentElement
        if (!element) {
            root.style.removeProperty("--start-bar-height")
            return
        }
        const measure = () => {
            if (window.getComputedStyle(element).position !== "sticky") {
                root.style.removeProperty("--start-bar-height")
                return
            }
            root.style.setProperty("--start-bar-height", `${Math.round(element.getBoundingClientRect().height)}px`)
        }
        measure()
        if (typeof ResizeObserver !== "undefined") {
            startBarObserverRef.current = new ResizeObserver(measure)
            startBarObserverRef.current.observe(element)
        }
    }, [])
    const restoreListRef = useRef(false)
    const listScrollRef = useRef(0)
    const pickedFromRef = useRef<"row" | "starter">("row")
    // closing the what's-new note moves the focus to the heading, since the
    // button leaves with the note
    const pageHeadingRef = useRef<HTMLHeadingElement | null>(null)
    const resumeRef = useRef<HTMLDivElement | null>(null)
    const resumeButtonRef = useRef<HTMLButtonElement | null>(null)
    const resumeInputRef = useRef<HTMLInputElement | null>(null)
    const feedbackInputRef = useRef<HTMLInputElement | null>(null)
    const completionInputRef = useRef<HTMLInputElement | null>(null)
    const focusLinkFieldRef = useRef<"feedback" | "completion" | null>(null)

    const taskGroups = useMemo(() => listLocalizedTaskCatalogGroups(translateTask, locale), [translateTask, locale])
    const activeTaskDef = useMemo(
        () => (selectedTask ? getLocalizedTaskCatalogEntry(selectedTask, translateTask) : null),
        [selectedTask, translateTask]
    )
    // the selected task's settings: what the lecturer set, else its defaults
    const formConfig = useMemo(
        () => (selectedTask ? taskConfigs[selectedTask] ?? (cloneDefaultConfig(selectedTask) as Record<string, number>) : {}),
        [selectedTask, taskConfigs]
    )
    const materialChoice = selectedTask ? materialChoices[selectedTask] ?? null : null
    // v0.34.0: the option "Publish the class result anonymously" is offered
    // where the rankings list this task with these settings, by the rule of
    // the server (publishEligibility.ts), with the settings as the create
    // route stores them
    const autoPublishOffered = useMemo(() => {
        const definition = selectedTask ? getTaskDefinition(selectedTask) : undefined
        if (!selectedTask || !definition) return false
        const config = clampConfigToFields(definition, definition.validateConfig(formConfig))
        return publishBlock({ taskName: selectedTask, taskVersion: taskVersionForConfig(definition, config) ?? definition.taskVersion, config }) === null
    }, [formConfig, selectedTask])

    // another task: its view starts at the top. The scrolling body is the same
    // node for every task, so without this the next task would open where the
    // last one was left, its settings and its in-testing note out of sight
    useEffect(() => {
        if (taskBodyRef.current) taskBodyRef.current.scrollTop = 0
    }, [selectedTask])

    // the task view opened in place of what had the focus (below lg the list,
    // from lg the start view with its tiles): the task's name takes the focus
    useEffect(() => {
        if (!taskViewOpen || !focusTaskTitleRef.current) return
        focusTaskTitleRef.current = false
        if (window.matchMedia(COMPACT_QUERY).matches) window.scrollTo(0, 0)
        taskTitleRef.current?.focus({ preventScroll: true })
    }, [taskViewOpen, selectedTask])

    // the backup code of a session whose key could not be stored: brought into view
    useEffect(() => {
        if (unsavedKey) unsavedKeyRef.current?.scrollIntoView({ block: "nearest" })
    }, [unsavedKey])

    useEffect(() => () => {
        if (createResetTimerRef.current !== null) window.clearTimeout(createResetTimerRef.current)
    }, [])

    // The workspace ends at the foot of the first viewport whatever stands
    // above it: the header, and in some languages one or two notice bands
    // (which can be closed, and wrap on a narrower window). Its top in the
    // document is measured and handed to the height rule
    // (VIEWPORT_PINNED_WORKSPACE), so the start bar is never cut off.
    useEffect(() => {
        const element = workspaceRef.current
        if (!element) return
        const measure = () => {
            const top = Math.round(element.getBoundingClientRect().top + window.scrollY)
            element.style.setProperty("--workspace-top", `${top}px`)
        }
        measure()
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure)
        observer?.observe(document.body)
        window.addEventListener("resize", measure)
        return () => {
            observer?.disconnect()
            window.removeEventListener("resize", measure)
        }
    }, [])

    // below lg: back in the list, at the place it was left, on the task's row
    useEffect(() => {
        if (taskViewOpen || !restoreListRef.current) return
        restoreListRef.current = false
        window.scrollTo(0, listScrollRef.current)
        if (!selectedTask) return
        const name = CSS.escape(selectedTask)
        const selectors = pickedFromRef.current === "starter"
            ? [`[data-starter-row="${name}"]`, `[data-task-row="${name}"]`]
            : [`[data-task-row="${name}"]`, `[data-starter-row="${name}"]`]
        for (const selector of selectors) {
            const row = document.querySelector<HTMLElement>(selector)
            if (row && row.offsetParent !== null) {
                row.focus({ preventScroll: true })
                return
            }
        }
        document.getElementById("library-title")?.focus({ preventScroll: true })
    }, [taskViewOpen, selectedTask])

    // "Add" opened a link field: the field takes the focus
    useEffect(() => {
        const target = focusLinkFieldRef.current
        if (!target) return
        focusLinkFieldRef.current = null
        const input = target === "feedback" ? feedbackInputRef.current : completionInputRef.current
        input?.focus()
    }, [feedbackOpen, completionOpen])

    // the "Resume a session" popover: the code field takes the focus; a click
    // outside closes it (Escape is handled on the popover's container)
    useEffect(() => {
        if (!resumeOpen) return
        resumeInputRef.current?.focus()
        const onPointerDown = (event: PointerEvent) => {
            if (resumeRef.current && event.target instanceof Node && !resumeRef.current.contains(event.target)) setResumeOpen(false)
        }
        document.addEventListener("pointerdown", onPointerDown)
        return () => document.removeEventListener("pointerdown", onPointerDown)
    }, [resumeOpen])

    // list rows: task time with default settings; selected task: with the
    // settings currently in the form, so it follows the steppers
    // a between-subjects task says so in the list (v0.14.0)
    const designLineOf = (task: LocalizedTaskCatalogEntry) => {
        const design = getAssignmentDesign(task, task.defaultConfig)
        return design?.condition ? t("library.designRandom", { count: design.condition.levels.length }) : null
    }
    const listDurationText = (taskName: string) =>
        formatDurationLabel(getTaskDurationLabel(taskName), locale, tDuration, "short")
    const listDurationSpokenText = (taskName: string) => {
        const text = formatDurationLabel(getTaskDurationLabel(taskName), locale, tDuration)
        return text ? formatLabelValue(translateTask, tDuration("label"), text) : null
    }
    // the status follows the settings in the form (digit span: the two-sequence protocol only)
    const selectedExperimental = activeTaskDef ? isExperimentalConfig(activeTaskDef, { ...activeTaskDef.defaultConfig, ...formConfig }) : false
    // v0.25: the material language setting's value (a language of the task or
    // "device"; undefined for a task without the setting) and the language it
    // fixes. Only a task with language-dependent material has the setting: a
    // template of any other task brings "device", which must not count as a
    // choice (no "Restore defaults", no material language in the request)
    const hasMaterialSetting = selectedTask ? sessionMaterialLanguagesOf(selectedTask).length > 0 : false
    const materialDefault = selectedTask && hasMaterialSetting ? defaultSessionMaterialLanguage(selectedTask, locale) : undefined
    const materialChoiceValue = selectedTask && hasMaterialSetting
        ? (materialChoice === DEVICE_MATERIAL_LANGUAGE ? DEVICE_MATERIAL_LANGUAGE : readOfferedMaterialLanguage(selectedTask, materialChoice) ?? materialDefault)
        : undefined
    const selectedMaterialLanguage = materialChoiceValue === DEVICE_MATERIAL_LANGUAGE ? undefined : materialChoiceValue
    const materialChanged = materialChoiceValue !== undefined && materialChoiceValue !== materialDefault
    // v0.21.0: the settings the task view's preview draws: the form's
    // values over the defaults, settled as a finished edit settles them
    // (withEffectiveConfig), so the preview shows what the session will get
    const previewConfig = useMemo(
        () => (activeTaskDef ? withEffectiveConfig(activeTaskDef, { ...(activeTaskDef.defaultConfig as Record<string, number>), ...formConfig }) : null),
        [activeTaskDef, formConfig]
    )
    const selectedDurationText = selectedTask
        ? formatDurationLabel(getTaskDurationLabel(selectedTask, formConfig), locale, tDuration)
        : null
    // the settings that are not the task's default (the blue box, "Restore defaults");
    // v0.29.0: a default that depends on another setting is that setting's
    // (Posner cueing's central arrow: 64 trials and 500 ms are its defaults)
    const formDefaults = useMemo(
        () => (activeTaskDef ? defaultsForConfig(activeTaskDef, formConfig) : {}),
        [activeTaskDef, formConfig]
    )
    const changedKeys = useMemo(
        () => (activeTaskDef ? changedSettingKeys(formConfig, formDefaults) : []),
        [activeTaskDef, formConfig, formDefaults]
    )
    const settingsChanged = changedKeys.length > 0 || materialChanged

    const shortCategoryLabel = (categoryId: string, fallback: string) => {
        try {
            return t(`library.categoryShort.${categoryId}` as never)
        } catch {
            return fallback
        }
    }

    // Shared prefill path for both link kinds: whatever arrives is validated
    // by the task's own validateConfig and clamped to the declared field
    // bounds — preset payloads and stale session configs are untrusted input.
    const applyPrefill = useCallback((taskName: string, incomingConfig: Record<string, unknown>, incomingFeedbackUrl?: unknown, incomingCollectDemographics?: unknown, incomingCompletionUrl?: unknown, incomingMaterialChoice?: string | null) => {
        const definition = getTaskCatalogEntry(taskName)
        if (!definition) return

        // the incoming settings are validated on their own first: a digit
        // span link from before v0.13.1 (maxSpan only) keeps its protocol
        // instead of taking the defaults' two-sequence one
        const sanitized = clampConfigToFields(definition, definition.validateConfig({
            ...definition.defaultConfig,
            ...definition.validateConfig(incomingConfig)
        }))
        setSelectedTask(taskName)
        // below lg the page opens in the task view, with the focus on the task's
        // name (the what's-new note, where an in-app navigation would put it,
        // is not shown there)
        if (window.matchMedia(COMPACT_QUERY).matches) focusTaskTitleRef.current = true
        setTaskViewOpen(true)
        setTaskConfigs((previous) => ({ ...previous, [taskName]: sanitized as Record<string, number> }))
        // v0.29.0: the link's or template's settings start a new record of entered values
        setEditedSettings((previous) => {
            if (!(taskName in previous)) return previous
            const next = { ...previous }
            delete next[taskName]
            return next
        })
        if (typeof incomingFeedbackUrl === "string" && incomingFeedbackUrl) {
            setFeedbackUrl(incomingFeedbackUrl)
            setFeedbackOpen(true)
        }
        if (typeof incomingCompletionUrl === "string" && incomingCompletionUrl) {
            setCompletionUrl(incomingCompletionUrl)
            setCompletionOpen(true)
        }
        // faithful rerun: a demographics-enabled session must prefill with the
        // checkbox on, and one without them with the checkbox off
        setCollectDemographics(incomingCollectDemographics === true)
        // v0.25: a template brings its session's choice; a lesson link none (the default)
        setMaterialChoices((previous) => ({ ...previous, [taskName]: incomingMaterialChoice ?? null }))
    }, [])

    // ?preset= — a session-independent lesson link (task + config in the URL)
    useEffect(() => {
        if (!presetParam) return
        const preset = decodeLessonPreset(presetParam)
        if (preset) {
            applyPrefill(preset.taskName, preset.config, preset.feedbackUrl, preset.collectDemographics)
        }
    }, [applyPrefill, presetParam])

    // ?task= — the catalogue's "run this task with your class" link (v0.36.3):
    // it only chooses the task, as a click on its row does, so every setting
    // keeps its default. A lesson link or a template in the same address wins.
    const applyTaskLink = useCallback((taskName: string) => {
        setSelectedTask(taskName)
        if (window.matchMedia(COMPACT_QUERY).matches) focusTaskTitleRef.current = true
        setTaskViewOpen(true)
    }, [])
    useEffect(() => {
        const linked = readTaskLink(
            { task: taskParam, preset: presetParam, template: templateCode },
            (taskName) => Boolean(getTaskCatalogEntry(taskName))
        )
        if (linked) applyTaskLink(linked)
    }, [applyTaskLink, presetParam, taskParam, templateCode])

    // ?template=CODE — prefill from a live session ("new session from this
    // one" on the dashboard). Read through the dashboard route, which works
    // on ended and locked sessions too (rerunning is most useful right after
    // End Session). With this browser's instructor key it includes the
    // completion link; without the key the link stays out, as it does for
    // every device that only knows the session code.
    useEffect(() => {
        if (!templateCode || presetParam) return

        const fetchTemplate = async () => {
            try {
                const code = templateCode.toUpperCase()
                let token: string | null = null
                try {
                    token = window.localStorage.getItem(instructorTokenStorageKey(code))
                } catch {
                    // storage blocked: prefill without the key-only fields
                }
                const response = await fetch(`/api/instructor/session?code=${encodeURIComponent(code)}`, {
                    cache: "no-store",
                    // header, not query string: the key must stay out of URLs and logs
                    headers: token ? { [INSTRUCTOR_TOKEN_HEADER]: token } : undefined
                })
                const payload = await response.json()
                const meta = payload?.data?.meta
                if (response.ok && payload.ok && meta) {
                    // v0.25: a faithful rerun keeps the material language; a session
                    // without one (each device's own language, or older) keeps that
                    applyPrefill(meta.taskName, meta.config ?? {}, meta.feedbackUrl, meta.collectDemographics, meta.completionUrl, readSessionMaterialLanguage(meta.taskName, meta.materialLanguage) ?? DEVICE_MATERIAL_LANGUAGE)
                }
            } catch (error) {
                console.warn("Failed to load template session data", error)
            }
        }

        void fetchTemplate()
    }, [applyPrefill, presetParam, templateCode])

    // v0.26 (LEC-6): the sessions this browser holds a key for, so a lecturer
    // who lost the six-character code still finds the dashboard. Each is
    // checked with the dashboard's read, without the key: it says only whether
    // the session still exists (and its task and creation time where the
    // dashboard has not stored them yet). A session the server reports gone
    // leaves the list; its key leaves this browser only once the session is
    // past every lifetime on the server (a server that started empty after a
    // failed restore answers 404 too); offline, the stored entries stay.
    // Storage blocked: nothing is stored, so there is no list.
    useEffect(() => {
        let cancelled = false
        const checkStoredSessions = async () => {
            const stored = listStoredInstructorSessions()
            if (stored.length === 0) return
            const checked = await Promise.all(stored.map(async (session): Promise<StoredInstructorSession | null> => {
                try {
                    const response = await fetch(`/api/instructor/session?code=${encodeURIComponent(session.sessionCode)}`, { cache: "no-store" })
                    if (response.status === 404) {
                        if (isStoredSessionPastServerLifetime(session, Date.now())) forgetInstructorToken(session.sessionCode)
                        return null
                    }
                    const payload = await response.json().catch(() => null)
                    const meta = payload?.ok ? payload.data?.meta : null
                    return {
                        ...session,
                        taskName: session.taskName ?? (typeof meta?.taskName === "string" ? meta.taskName : null),
                        createdAtIso: session.createdAtIso ?? (typeof meta?.createdAtIso === "string" ? meta.createdAtIso : null)
                    }
                } catch {
                    return session
                }
            }))
            if (!cancelled) setStoredSessions(checked.filter((session): session is StoredInstructorSession => session !== null))
        }
        void checkStoredSessions()
        return () => {
            cancelled = true
        }
    }, [])

    // A click, Enter or Space on a row, a start tile or a start row selects
    // the task. From lg the task view shows it and the focus stays on the row;
    // a start tile leaves with the start view, so the task's name takes the
    // focus. Below lg the task view replaces the list.
    const handleTaskChange = (taskId: string, pickedFrom: "row" | "starter" | "tile" = "row") => {
        setSelectedTask(taskId)
        if (window.matchMedia(COMPACT_QUERY).matches) {
            listScrollRef.current = window.scrollY
            pickedFromRef.current = pickedFrom === "starter" ? "starter" : "row"
            focusTaskTitleRef.current = true
        } else if (pickedFrom === "tile") {
            focusTaskTitleRef.current = true
        }
        setTaskViewOpen(true)
    }

    // below lg: "All tasks" leads back to the list; the task stays selected
    const handleBackToList = () => {
        restoreListRef.current = true
        setTaskViewOpen(false)
    }

    const handleSearchChange = (query: string) => {
        setTaskQuery(query)
        setGroupToggles({})
    }
    const handleCategoryChange = (categoryId: string) => {
        setLibraryFilter((previous) => ({ ...previous, category: categoryId ? categoryId as TaskLibraryCategoryId : null }))
        setGroupToggles({})
    }
    const handleOnlyTestedChange = () => {
        setLibraryFilter((previous) => ({ ...previous, onlyTested: !previous.onlyTested }))
        setGroupToggles({})
    }
    // the button leaves with the filters: the search field takes the focus
    const handleResetFilters = () => {
        setTaskQuery("")
        setLibraryFilter(DEFAULT_LIBRARY_FILTER)
        setGroupToggles({})
        searchInputRef.current?.focus()
    }

    // "Copy lesson link": the currently configured task + settings as a
    // session-independent URL a colleague can open to a prefilled form.
    // Never the completion link: the link is meant to be passed on.
    const handleCopyLessonLink = async () => {
        if (!selectedTask) return
        const encoded = encodeLessonPreset({
            taskName: selectedTask,
            config: formConfig,
            feedbackUrl: feedbackUrl.trim() || undefined,
            collectDemographics: collectDemographics || undefined
        })
        const href = `${window.location.origin}/${shareLocale(locale)}/instructor?preset=${encoded}`
        try {
            await navigator.clipboard.writeText(href)
            setLessonLinkCopied(true)
            // clear a still-pending reset from an earlier click, or the fresh
            // "Link copied" state flips back almost immediately
            if (copiedResetTimerRef.current !== null) window.clearTimeout(copiedResetTimerRef.current)
            copiedResetTimerRef.current = window.setTimeout(() => setLessonLinkCopied(false), 2500)
        } catch {
            // clipboard unavailable (permissions/http): silently keep the button state
        }
    }

    // While typing, the raw number is kept (the input shows the draft, and
    // the duration estimate validates on its own). A settled edit (stepper
    // click, leaving the field) shows the value the session will get, the
    // same validateConfig + clampConfigToFields as the create API: card
    // sorting raises Max Cards with the criterion. Only on settle, so a
    // typo on the way to the final number (100 before 10) raises nothing.
    // v0.29.0: a settled edit that changes the defaults of other fields
    // (Posner cueing's cue type) first moves the fields left at their old
    // default to the new one (withDependentDefaults); a value the instructor
    // entered comes back (editedSettings), raised to a new minimum by the
    // validator if need be.
    const commitConfigField = (fieldKey: string, nextValue: number, settled: boolean) => {
        if (!selectedTask) return
        const edited = editedSettings[selectedTask]
        setTaskConfigs((previous) => {
            const current = previous[selectedTask] ?? (cloneDefaultConfig(selectedTask) as Record<string, number>)
            const next = { ...current, [fieldKey]: nextValue }
            return { ...previous, [selectedTask]: settled && activeTaskDef ? withEffectiveConfig(activeTaskDef, withDependentDefaults(activeTaskDef, current, next, edited)) : next }
        })
        // only a task with dependent defaults keeps the record (every other task: nothing changes)
        if (settled && activeTaskDef?.defaultsFor) {
            const recorded = withEditedSetting(activeTaskDef, edited, formConfig, fieldKey, nextValue)
            setEditedSettings((previous) => ({ ...previous, [selectedTask]: recorded ?? {} }))
        }
    }

    const setMaterialChoice = (next: string) => {
        if (!selectedTask) return
        setMaterialChoices((previous) => ({ ...previous, [selectedTask]: next }))
    }

    // "Restore defaults": the task's settings and its material language. The
    // button leaves once nothing differs: the settings' heading takes the focus
    const handleResetSettings = () => {
        if (!selectedTask) return
        settingsTitleRef.current?.focus()
        setTaskConfigs((previous) => {
            const next = { ...previous }
            delete next[selectedTask]
            return next
        })
        setEditedSettings((previous) => {
            if (!(selectedTask in previous)) return previous
            const next = { ...previous }
            delete next[selectedTask]
            return next
        })
        setMaterialChoices((previous) => {
            const next = { ...previous }
            delete next[selectedTask]
            return next
        })
    }

    const filtered = isLibraryFiltered(taskQuery, libraryFilter)
    const searchedGroups = useMemo(() => searchLibraryGroups(taskGroups, taskQuery), [taskGroups, taskQuery])
    const shownGroups = useMemo(() => filterLibraryGroups(searchedGroups, libraryFilter), [searchedGroups, libraryFilter])
    const counts = useMemo(() => countLibrary(searchedGroups, libraryFilter), [searchedGroups, libraryFilter])
    const starters = useMemo(() => starterTasks(taskGroups), [taskGroups])
    const groupIsOpen = (categoryId: string) => isLibraryGroupOpen(groupToggles[categoryId], filtered, compact)
    // the rows that are in the page: the tasks of the open groups
    const rowTaskNames = shownGroups.flatMap((group) => (groupIsOpen(group.categoryId) ? group.visibleTasks.map((task) => task.taskName) : []))
    const rovingTaskName = resolveRovingTaskName(rowTaskNames, [focusedRowTaskName, selectedTask])

    // the list is one tab stop: the arrow keys, Home and End move between the
    // rows (nothing else happens), Enter or Space chooses the task, and Tab
    // leaves the list for the task view
    const handleTaskListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
        const rows = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-task-row]"))
        const next = nextRovingIndex(rows.indexOf(event.target as HTMLButtonElement), event.key, rows.length)
        if (next === null) return
        event.preventDefault()
        rows[next].focus()
    }

    const handleCreateSession = async () => {
        if (!activeTaskDef) return

        setLoading(true)
        setCreateError("")
        setUnsavedKey(null)
        setUnsavedKeyCopied(false)
        // the session exists and the dashboard is on its way: the button stays
        // off, or a second click on a slow network would create a second
        // session. It comes back after a while, should the navigation fail
        let dashboardOpens = false
        try {
            const response = await fetch("/api/instructor/session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "create",
                    taskName: selectedTask,
                    config: formConfig,
                    collectDemographics,
                    // v0.34.0: only where the rankings list this kind of session
                    autoPublish: autoPublishOffered && autoPublish,
                    feedbackUrl: feedbackUrl.trim() || undefined,
                    completionUrl: completionUrl.trim() || undefined,
                    // v0.25: a language of the task, or "device"
                    materialLanguage: materialChoiceValue,
                    // v0.31.3: this page's language, for the anonymous usage record
                    uiLocale: locale
                })
            })
            const payload = await response.json()
            if (response.ok && payload.ok) {
                track(ANALYTICS_EVENTS.sessionCreate, { task: activeTaskDef.taskName })
                // the server has created the session: a browser that cannot
                // store the key (site data blocked) must not turn this into a
                // "network error" (a retry would create another session).
                // The key is shown here instead, before the dashboard opens
                if (typeof payload.instructorToken === "string" && !rememberInstructorToken(payload.sessionCode, payload.instructorToken)) {
                    setUnsavedKey({ sessionCode: payload.sessionCode, token: payload.instructorToken })
                    return
                }
                dashboardOpens = true
                router.push(`/instructor/session/${payload.sessionCode}`)
                return
            }

            if (payload.code === "server_full") {
                setCreateError(t("errors.serverFull"))
                return
            }
            if (payload.code === "too_many_open_sessions") {
                setCreateError(t("errors.tooManyOpenSessions"))
                return
            }

            const detail = payload.code === "session_code_exists"
                ? t("errors.sessionCodeExists")
                : payload.code === "unknown_task_requested"
                    ? t("errors.unknownTask")
                    : payload.code === "invalid_feedback_url"
                        ? t("errors.invalidFeedbackUrl")
                        : payload.code === "invalid_completion_url"
                            ? t("errors.invalidCompletionUrl")
                            : t("errors.unknown")

            setCreateError(t("errors.createFailed", { detail }))
        } catch {
            setCreateError(t("errors.networkCreate"))
        } finally {
            if (dashboardOpens) {
                if (createResetTimerRef.current !== null) window.clearTimeout(createResetTimerRef.current)
                createResetTimerRef.current = window.setTimeout(() => setLoading(false), 8000)
            } else {
                setLoading(false)
            }
        }
    }

    const handleJoinSession = (event: FormEvent) => {
        event.preventDefault()
        const code = cleanTypedCode(joinCode)
        if (code.length === 6) {
            router.push(`/instructor/session/${code}`)
        }
    }

    if (selectedTask && !activeTaskDef) {
        return <div className="flex flex-1 items-center justify-center p-4">{t("errors.missingTask")}</div>
    }

    // below lg the task view stands in place of the list, and the note, the
    // tutorial link, "Resume a session" and the session strip leave with it
    const taskOnly = taskViewOpen && activeTaskDef !== null
    const listOnlyClass = taskOnly ? "hidden lg:flex" : "flex"
    const stripSessions = storedSessions.slice(0, SESSION_STRIP_MAX)
    const moreSessions = storedSessions.slice(SESSION_STRIP_MAX)
    const sessionTaskLabel = (session: StoredInstructorSession) => (session.taskName
        ? getLocalizedTaskCatalogEntry(session.taskName, translateTask)?.instructorName ?? session.taskName
        : null)
    const sessionCreatedText = (session: StoredInstructorSession) => (session.createdAtIso
        ? t("resume.storedCreated", { time: new Intl.DateTimeFormat(numberTag(locale), { dateStyle: "medium", timeStyle: "short" }).format(new Date(session.createdAtIso)) })
        : null)
    const activeCategoryStyle = libraryFilter.category ? getCategoryStyle(libraryFilter.category) : null
    const activeCategoryGroup = libraryFilter.category ? taskGroups.find((group) => group.categoryId === libraryFilter.category) : undefined
    const inTestingLabel = tExperimental("badge")
    const inTestingTitle = tExperimental("short")
    // the preview's box decides how wide the right column wants to be
    const previewBox = activeTaskDef ? setupPreviewBox(activeTaskDef.taskName) : null
    const sideColumnBasis = Math.max(330, (previewBox?.width ?? 300) + 30)

    const renderTaskRow = (task: LocalizedTaskCatalogEntry) => (
        <TaskRow
            key={task.taskName}
            task={task}
            selected={selectedTask === task.taskName}
            tabbable={rovingTaskName === task.taskName}
            onSelect={() => handleTaskChange(task.taskName)}
            onFocusRow={() => setFocusedRowTaskName(task.taskName)}
            coreBadgeLabel={t("library.coreBadge")}
            coreBadgeTitle={t("library.coreExplainer")}
            inTestingLabel={inTestingLabel}
            inTestingTitle={inTestingTitle}
            durationText={listDurationText(task.taskName)}
            durationSpokenText={listDurationSpokenText(task.taskName)}
            durationTitle={tDuration("listHint")}
            designLine={designLineOf(task)}
        />
    )

    return (
        // podium contract (1366x768): the workspace takes what is left of the
        // first viewport under the note, the heading and the session strip, so
        // choosing, setting up and creating never need a page scroll; the page
        // itself stays scrollable (the full footer sits below the fold).
        // data-workspace="wide": up to 1440 px from 1100 px (globals.css)
        <div
            ref={workspaceRef}
            data-workspace="wide"
            data-task-open={taskOnly ? "" : undefined}
            className={`page-transition flex w-full flex-1 flex-col gap-3 ${VIEWPORT_PINNED_WORKSPACE}`}
        >
            <WhatsNewNote className={listOnlyClass} onDismissed={() => pageHeadingRef.current?.focus()} />

            <div className="flex flex-wrap items-center gap-x-[18px] gap-y-1.5">
                <h1 ref={pageHeadingRef} tabIndex={-1} className="font-display text-[22px] font-semibold leading-[1.15] tracking-[-0.02em] text-foreground focus:outline-none sm:text-2xl lg:text-[28px]">
                    {t("hero.title")}
                </h1>
                {/* new tab: the form keeps its state only in memory, a
                    navigation would throw away a task that is already set up */}
                <a
                    href={`/${locale}/tutorials`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn("min-h-11 items-center text-sm font-medium text-foreground/70 underline underline-offset-4 transition-colors hover:text-foreground lg:min-h-0", taskOnly ? "hidden lg:inline-flex" : "inline-flex")}
                >
                    {t("hero.tutorialLink")}
                </a>
                {/* "Resume a session": a button in the heading's row; the code
                    field (and the stored sessions beyond the strip) in a popover */}
                <div
                    ref={resumeRef}
                    className={cn("relative ms-auto", taskOnly ? "hidden lg:block" : "block")}
                    onBlur={(event) => {
                        // the focus moved on to something outside (Tab): the popover closes.
                        // Without a new focus target (a click, which some browsers do not
                        // focus a button for) the pointer handler decides
                        if (resumeOpen && event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) setResumeOpen(false)
                    }}
                    onKeyDown={(event) => {
                        if (event.key !== "Escape" || !resumeOpen) return
                        event.stopPropagation()
                        setResumeOpen(false)
                        resumeButtonRef.current?.focus()
                    }}
                >
                    <button
                        ref={resumeButtonRef}
                        type="button"
                        onClick={() => setResumeOpen((open) => !open)}
                        aria-expanded={resumeOpen}
                        aria-controls="resume-popover"
                        data-resume-button=""
                        className="inline-flex h-11 items-center gap-2 rounded-xl border border-input bg-card px-3.5 text-[14.5px] font-semibold text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:h-10"
                    >
                        <History className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {t("resume.titleShort")}
                        <ChevronDown className={cn("h-[15px] w-[15px] shrink-0 motion-safe:transition-transform", resumeOpen && "rotate-180")} aria-hidden="true" />
                    </button>
                    {resumeOpen && (
                        <div
                            id="resume-popover"
                            className="absolute end-0 top-[calc(100%+6px)] z-20 flex w-[min(330px,calc(100vw-2rem))] flex-col gap-2.5 rounded-[14px] border border-border bg-card p-3.5 shadow-[0_18px_40px_-22px_rgba(8,13,33,0.45)]"
                        >
                            <p className="text-sm leading-snug text-foreground/70">{t("resume.description")}</p>
                            <form onSubmit={handleJoinSession} className="flex gap-2">
                                <Input
                                    ref={resumeInputRef}
                                    placeholder={t("resume.placeholder")}
                                    aria-label={t("resume.placeholder")}
                                    maxLength={6}
                                    value={joinCode}
                                    {...cleanedFieldHandlers(cleanTypedCode, setJoinCode)}
                                    onKeyDown={typeArabicB}
                                    // the placeholder drops the code's wide tracking, or
                                    // "6-stelligen Code eingeben" is cut off
                                    className="h-11 min-w-0 flex-1 rounded-[10px] bg-card px-2.5 text-center font-mono text-base uppercase tracking-[0.22em] shadow-none placeholder:font-sans placeholder:text-xs placeholder:normal-case placeholder:tracking-normal"
                                />
                                <Button type="submit" variant="outline" className="h-11 shrink-0 rounded-[10px] bg-card px-3.5 text-[14.5px] font-semibold" disabled={joinCode.length !== 6}>
                                    {t("resume.button")}
                                </Button>
                            </form>
                            {moreSessions.length > 0 && (
                                <ul className="space-y-1.5 border-t border-border/60 pt-2.5" data-more-sessions="">
                                    {moreSessions.map((session) => (
                                        <li key={session.sessionCode}>
                                            <Link
                                                href={`/instructor/session/${session.sessionCode}`}
                                                className="block rounded-[10px] border border-border/70 bg-muted/40 px-3 py-1.5 text-[13.5px] leading-snug text-foreground/85 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                            >
                                                <span className="font-mono text-sm font-semibold tracking-[0.16em] text-foreground">{session.sessionCode}</span>
                                                {sessionTaskLabel(session) && <span className="block break-words">{sessionTaskLabel(session)}</span>}
                                                {sessionCreatedText(session) && <span className="block text-muted-foreground">{sessionCreatedText(session)}</span>}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* v0.26 (LEC-6), v0.28.0: the sessions this browser holds a key
                for, newest first, in sight under the heading */}
            {stripSessions.length > 0 && (
                <section
                    aria-labelledby="stored-sessions-title"
                    data-stored-sessions=""
                    className={cn("flex-wrap items-center gap-x-2.5 gap-y-2 rounded-[14px] border border-border/80 bg-card py-2 ps-3.5 pe-2", listOnlyClass)}
                >
                    <h2 id="stored-sessions-title" className="me-1 text-[13.5px] font-semibold leading-snug text-foreground/70">{t("resume.storedTitle")}</h2>
                    {stripSessions.map((session) => (
                        <Link
                            key={session.sessionCode}
                            href={`/instructor/session/${session.sessionCode}`}
                            className="inline-flex min-h-11 min-w-0 flex-wrap items-center gap-x-2.5 rounded-[10px] border border-border/60 bg-muted/40 py-1 ps-3 pe-2.5 text-[13.5px] leading-snug text-foreground/85 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:min-h-10"
                        >
                            <span className="font-mono text-sm font-semibold tracking-[0.16em] text-foreground">{session.sessionCode}</span>
                            {sessionTaskLabel(session) && <span className="min-w-0 break-words">{sessionTaskLabel(session)}</span>}
                            {sessionCreatedText(session) && <span className="text-muted-foreground">{sessionCreatedText(session)}</span>}
                            <ArrowRight className="h-[15px] w-[15px] shrink-0 text-primary" aria-hidden="true" />
                        </Link>
                    ))}
                </section>
            )}

            <div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row lg:items-stretch">
                {/* the list: search, category select, the switch, the status,
                    the category groups and the legend. From lg the list
                    scrolls inside its card; below lg the page scrolls */}
                <section
                    aria-labelledby="library-title"
                    data-library=""
                    className={cn("min-w-0 flex-col rounded-[18px] border border-border/80 bg-card lg:w-[clamp(330px,30vw,410px)] lg:flex-none lg:overflow-hidden", listOnlyClass)}
                >
                    <div className="flex shrink-0 flex-col gap-2.5 border-b border-border/60 px-3.5 pb-2.5 pt-3.5">
                        <h2 id="library-title" tabIndex={-1} className="font-display text-[17px] font-semibold leading-tight tracking-[-0.01em] text-foreground focus:outline-none">
                            {t("library.title")}
                        </h2>
                        <div className="relative">
                            <Search className="pointer-events-none absolute start-[13px] top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                            <Input
                                ref={searchInputRef}
                                type="search"
                                value={taskQuery}
                                onChange={(event) => handleSearchChange(event.target.value)}
                                placeholder={t("library.searchPlaceholder")}
                                aria-label={t("library.searchPlaceholder")}
                                className="h-11 rounded-xl bg-card ps-10 pe-3 text-[15.5px] shadow-none"
                            />
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                            {/* the native select (keyboard, the phone's own picker) lies
                                unseen over a box that shows the chosen category without its
                                count; the options in the open list carry the counts.
                                The box is as wide as its name wants: where name and
                                switch do not fit one row (a narrow list, a longer
                                language), the switch moves to the next line */}
                            <div className="relative min-w-0 flex-[1_1_auto]">
                                <select
                                    value={libraryFilter.category ?? ""}
                                    onChange={(event) => handleCategoryChange(event.target.value)}
                                    aria-label={t("library.categoryFilterLabel")}
                                    data-category-filter=""
                                    className="peer absolute inset-0 z-[1] h-full w-full cursor-pointer appearance-none opacity-0"
                                >
                                    <option value="">{t("library.categoryOption", { label: t("library.allCategories"), count: counts.allCategories })}</option>
                                    {searchedGroups.map((group) => (
                                        <option key={group.categoryId} value={group.categoryId}>
                                            {t("library.categoryOption", { label: shortCategoryLabel(group.categoryId, group.label), count: counts.categories[group.categoryId] ?? 0 })}
                                        </option>
                                    ))}
                                </select>
                                <div
                                    aria-hidden="true"
                                    className={cn(
                                        "flex h-11 items-center gap-2 rounded-[10px] border ps-3 pe-2.5 text-[14.5px] font-medium text-foreground transition-colors peer-hover:bg-muted/60 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 lg:h-10",
                                        libraryFilter.category ? "border-primary bg-primary/10" : "border-input bg-card"
                                    )}
                                >
                                    <span className={cn("h-2 w-2 shrink-0 rounded-full", activeCategoryStyle ? activeCategoryStyle.dot : "bg-slate-400")} />
                                    <span className="min-w-0 flex-1 truncate">{activeCategoryGroup ? shortCategoryLabel(activeCategoryGroup.categoryId, activeCategoryGroup.label) : t("library.allCategories")}</span>
                                    <ChevronDown className="h-[15px] w-[15px] shrink-0 text-foreground/70" />
                                </div>
                            </div>
                            <button
                                type="button"
                                role="switch"
                                aria-checked={libraryFilter.onlyTested}
                                onClick={handleOnlyTestedChange}
                                data-only-tested=""
                                className="group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md text-[14.5px] font-medium text-foreground/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:min-h-10"
                            >
                                <span aria-hidden="true" className={cn("relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors", libraryFilter.onlyTested ? "bg-primary" : "bg-[#7C86A2]")}>
                                    <span className={cn("absolute start-[3px] top-[3px] h-4 w-4 rounded-full bg-white motion-safe:transition-transform", libraryFilter.onlyTested && "translate-x-4 rtl:-translate-x-4")} />
                                </span>
                                {t("library.onlyTested")}
                            </button>
                            {/* the count: beside the switch where the row has room for
                                it (a narrow list), else on the next line */}
                            <p className="flex min-w-0 flex-[1_1_auto] flex-wrap items-center gap-x-2.5 text-[13px] leading-snug text-muted-foreground">
                                <span role="status" className="tabular-nums">
                                    {counts.shown === counts.total
                                        ? t("library.count", { total: counts.total })
                                        : t("library.countFiltered", { shown: counts.shown, total: counts.total })}
                                </span>
                                {filtered && (
                                    <button
                                        type="button"
                                        onClick={handleResetFilters}
                                        className="min-h-7 rounded-sm font-semibold text-primary underline underline-offset-[3px] transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        {t("library.resetFilters")}
                                    </button>
                                )}
                            </p>
                        </div>
                    </div>

                    {/* v0.31.4: a column from lg, so the legend at its end stands at the
                        card's foot while the list is shorter than its room */}
                    <div className="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:overflow-y-auto" data-library-scroll="">
                        {/* below lg, while nothing narrows the list: the core
                            tasks stand above the (closed) category groups */}
                        {!filtered && (
                            <div className="border-b border-border/60 pb-1.5 lg:hidden" data-starters-list="">
                                <div className="flex items-baseline gap-2 px-3.5 pb-1 pt-3">
                                    <h3 className="text-[15px] font-semibold leading-snug text-foreground">{t("start.title")}</h3>
                                    <span className="text-[13px] text-muted-foreground">{t("start.listNote", { count: starters.length })}</span>
                                </div>
                                {starters.map((task) => (
                                    <button
                                        key={task.taskName}
                                        type="button"
                                        onClick={() => handleTaskChange(task.taskName, "starter")}
                                        data-starter-row={task.taskName}
                                        className="flex min-h-12 w-full items-center gap-2.5 py-1.5 ps-3.5 pe-3.5 text-left rtl:text-right transition-colors hover:bg-primary/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                                    >
                                        <TaskIconTile taskName={task.taskName} categoryId={task.categoryId} className="h-[30px] w-[30px] rounded-lg" iconClassName="h-4 w-4" />
                                        <span className="min-w-0 flex-1 hyphens-auto break-words text-[14.5px] font-medium leading-[1.3] text-foreground">{task.instructorName}</span>
                                        {listDurationText(task.taskName) && (
                                            <span className="shrink-0 whitespace-nowrap text-[12.5px] tabular-nums text-muted-foreground">
                                                <span aria-hidden="true">{listDurationText(task.taskName)}</span>
                                                <span className="sr-only">, {listDurationSpokenText(task.taskName)}</span>
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                        {counts.shown === 0 ? (
                            <div className="m-3 flex flex-col items-center gap-2 rounded-[14px] border border-dashed border-border px-4 py-[22px] text-center">
                                <p className="text-[14.5px] leading-snug text-foreground/70">{t("library.noMatches")}</p>
                                <Button type="button" variant="outline" onClick={handleResetFilters} className="h-10 rounded-[10px] bg-card px-3.5 text-[14.5px] font-semibold">
                                    {t("library.resetFilters")}
                                </Button>
                            </div>
                        ) : (
                            // one tab stop (roving tabindex, see
                            // handleTaskListKeyDown); relative: the sr-only
                            // texts stay inside the scrolling list
                            <div
                                role="group"
                                aria-label={t("library.listLabel")}
                                aria-describedby="library-task-list-hint"
                                onKeyDown={handleTaskListKeyDown}
                                className="relative"
                            >
                                <p id="library-task-list-hint" className="sr-only">{t("library.listHint")}</p>
                                {shownGroups.map((group, groupIndex) => {
                                    const open = groupIsOpen(group.categoryId)
                                    // not toggled and nothing filtered: open from lg, closed
                                    // below it. The class says the same as the state, so a
                                    // phone shows the groups closed before it has hydrated
                                    const byWidth = groupToggles[group.categoryId] === undefined && !filtered
                                    return (
                                        <div key={group.categoryId} data-library-group={group.categoryId}>
                                            <h3 className="bg-card lg:sticky lg:top-0 lg:z-[1]">
                                                <button
                                                    type="button"
                                                    onClick={() => setGroupToggles((previous) => ({ ...previous, [group.categoryId]: !open }))}
                                                    aria-expanded={open}
                                                    className={cn(
                                                        "flex min-h-12 w-full items-center gap-2 pb-1.5 ps-3.5 pe-3 pt-2 text-left rtl:text-right transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring lg:min-h-9",
                                                        groupIndex > 0 && "border-t border-border/60"
                                                    )}
                                                >
                                                    <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${getCategoryStyle(group.categoryId).dot}`} />
                                                    <span className="min-w-0 flex-1 text-xs font-semibold uppercase tracking-[0.1em] text-foreground/70">
                                                        {shortCategoryLabel(group.categoryId, group.label)}
                                                    </span>
                                                    <span className="shrink-0 text-[12.5px] tabular-nums text-muted-foreground">{group.visibleTasks.length}</span>
                                                    <ChevronDown
                                                        className={cn("h-[15px] w-[15px] shrink-0 text-muted-foreground motion-safe:transition-transform", byWidth ? "lg:rotate-180" : open && "rotate-180")}
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </h3>
                                            {open && (
                                                <div className={cn("pb-1", byWidth && "hidden lg:block")}>
                                                    {group.visibleTasks.map(renderTaskRow)}
                                                </div>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        )}

                        {/* the two marks of the rows. The in-testing line is the status'
                            own short text (the mark's tooltip), so the legend says what
                            the tooltip says: new, and not yet fully tested.
                            v0.31.4: the last part of the scrolling list, no longer a
                            fixed foot of the card. In a low window (a projector with
                            1024 x 768 and the browser's bars) the fixed foot took about
                            100 px and left 36 px for the rows of a search */}
                        <div className="shrink-0 space-y-0.5 border-t border-border/60 px-3.5 pb-[11px] pt-[9px] text-[12.5px] leading-normal text-muted-foreground lg:mt-auto" data-library-legend="">
                            <p>
                                <span className="me-[5px] inline-block rounded-full bg-blue-50 px-[7px] text-[11.5px] font-semibold text-blue-700">{t("library.coreBadge")}</span>
                                {t("library.legendCore")}
                            </p>
                            <p>
                                <InTestingIcon className="me-1 inline-block h-3.5 w-3.5 align-[-2px] text-amber-700" />
                                {formatLabelColon(translateTask, inTestingLabel)} {inTestingTitle}
                            </p>
                            {/* v0.36.3 (interviews with lecturers, 2026-12): what the colours
                                of the icons and dots stand for */}
                            <p data-library-legend-colours="">
                                <span aria-hidden="true" className="me-[5px] inline-flex items-center gap-[3px] align-[1px]">
                                    {Object.entries(CATEGORY_STYLES).map(([categoryId, style]) => (
                                        <span key={categoryId} className={`h-[7px] w-[7px] rounded-full ${style.dot}`} />
                                    ))}
                                </span>
                                {t("library.legendColours")}
                            </p>
                        </div>
                    </div>
                </section>

                {/* the task view: the start view until a task is chosen, then
                    the task with its settings and the start bar at its foot */}
                <section
                    aria-label={activeTaskDef ? t("selected.regionLabel") : undefined}
                    aria-labelledby={activeTaskDef ? undefined : "start-view-title"}
                    data-task-view={activeTaskDef ? activeTaskDef.taskName : ""}
                    className={cn("min-w-0 flex-1 flex-col rounded-[18px] border border-border/80 bg-card lg:min-h-0 lg:overflow-hidden", taskOnly ? "flex" : "hidden lg:flex")}
                >
                    {!activeTaskDef ? (
                        <div className="flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto p-7" data-start-view="">
                            <div className="flex flex-col gap-1.5">
                                <h2 id="start-view-title" className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-foreground">{t("start.title")}</h2>
                                <p className="max-w-[40em] text-[15.5px] leading-normal text-foreground/70">{t("start.text", { count: starters.length, total: counts.total })}</p>
                            </div>
                            <ul className="grid gap-2.5 [grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr))]">
                                {starters.map((task) => (
                                    <li key={task.taskName} className="flex">
                                        <button
                                            type="button"
                                            onClick={() => handleTaskChange(task.taskName, "tile")}
                                            data-starter-tile={task.taskName}
                                            className="flex min-h-[60px] min-w-0 flex-1 items-center gap-[11px] rounded-[14px] border border-border/80 bg-card px-3 py-[9px] text-left rtl:text-right transition-colors hover:border-primary/60 hover:bg-primary/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        >
                                            <TaskIconTile taskName={task.taskName} categoryId={task.categoryId} className="h-9 w-9 rounded-[10px]" iconClassName="h-[19px] w-[19px]" />
                                            <span className="flex min-w-0 flex-1 flex-col gap-px">
                                                <span className="hyphens-auto break-words text-[14.5px] font-semibold leading-[1.3] text-foreground">{task.instructorName}</span>
                                                <span className="text-[13px] leading-snug text-muted-foreground">
                                                    {shortCategoryLabel(task.categoryId, task.categoryLabel)}
                                                    {listDurationText(task.taskName) && (
                                                        <>
                                                            {" · "}
                                                            <span aria-hidden="true">{listDurationText(task.taskName)}</span>
                                                            <span className="sr-only">{listDurationSpokenText(task.taskName)}</span>
                                                        </>
                                                    )}
                                                </span>
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                            <ol className="mt-auto flex flex-wrap gap-x-[26px] gap-y-2 border-t border-border/60 pt-3.5 text-sm leading-snug text-foreground/70">
                                {[t("start.step1"), t("start.step2"), t("start.step3")].map((step, index) => (
                                    <li key={step} className="inline-flex items-center gap-2">
                                        <span aria-hidden="true" className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-muted font-mono text-[12.5px] font-semibold text-foreground">{index + 1}</span>
                                        {step}
                                    </li>
                                ))}
                            </ol>
                        </div>
                    ) : (
                        <>
                            <div className="flex shrink-0 flex-col gap-2.5 border-b border-border/60 px-3.5 pb-3.5 pt-3.5 lg:px-[22px] lg:pt-[18px]" data-task-head="">
                                <button
                                    type="button"
                                    onClick={handleBackToList}
                                    data-back-to-list=""
                                    className="-mb-1 -ms-1 -mt-2 inline-flex min-h-11 items-center gap-1.5 self-start rounded-md ps-1 pe-2 text-[15px] font-semibold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
                                >
                                    <ArrowLeft className="h-[17px] w-[17px]" aria-hidden="true" />
                                    {t("library.backToList")}
                                </button>
                                <div className="flex items-start gap-3.5">
                                    <TaskIconTile
                                        taskName={activeTaskDef.taskName}
                                        categoryId={activeTaskDef.categoryId}
                                        className="h-[46px] w-[46px] rounded-[13px]"
                                        iconClassName="h-6 w-6"
                                    />
                                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                                        <div className="flex flex-wrap items-start gap-x-4 gap-y-1">
                                            <h2
                                                ref={taskTitleRef}
                                                tabIndex={-1}
                                                data-task-title=""
                                                className="min-w-0 flex-[1_1_280px] hyphens-auto break-words font-display text-xl font-semibold leading-tight tracking-[-0.02em] text-foreground focus:outline-none lg:text-2xl"
                                            >
                                                {activeTaskDef.instructorName}
                                            </h2>
                                            {/* new tab: the form lives in memory, a navigation in
                                                this tab would throw the settings away */}
                                            <a
                                                href={`/${locale}/try/${activeTaskDef.taskName}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                title={t("preview.opensNewTab")}
                                                className="inline-flex min-h-11 shrink-0 items-center gap-[5px] rounded-sm text-[14.5px] font-semibold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:min-h-[30px]"
                                            >
                                                {t("preview.tryFirst")}
                                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                                {/* v0.36.3: that it opens in a new tab, in words too */}
                                                <span className="sr-only">({t("preview.opensNewTab")})</span>
                                            </a>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[13px] leading-snug text-muted-foreground">
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-[9px] py-px font-medium text-foreground/85">
                                                <span aria-hidden="true" className={`h-[7px] w-[7px] shrink-0 rounded-full ${getCategoryStyle(activeTaskDef.categoryId).dot}`} />
                                                {shortCategoryLabel(activeTaskDef.categoryId, activeTaskDef.categoryLabel)}
                                            </span>
                                            {activeTaskDef.isCoreTask && (
                                                <span title={t("library.coreExplainer")} className="rounded-full bg-blue-50 px-[9px] py-px font-semibold text-blue-700">
                                                    {t("library.coreBadge")}
                                                </span>
                                            )}
                                            {selectedExperimental && (
                                                <InTestingBadge label={inTestingLabel} title={inTestingTitle} className="px-[9px] py-px text-[13px]" />
                                            )}
                                            {/* v0.24.0 (LANG-2): a word task without material in this page's
                                                language says so; v0.25: names the language the setting
                                                below fixes where it is not this page's */}
                                            <MaterialLanguageBadge task={activeTaskDef.taskName} sessionLanguage={selectedMaterialLanguage} />
                                            {/* the scientific name above; what students see before the run */}
                                            {activeTaskDef.instructorName !== activeTaskDef.displayName && (
                                                <span>{t("library.studentsSee", { name: activeTaskDef.displayName })}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div ref={taskBodyRef} className="flex flex-col gap-[18px] px-3.5 pb-[18px] pt-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:px-[22px]" data-task-body="">
                                <div className="flex flex-col gap-3">
                                    <p className="max-w-[46em] text-[15.5px] leading-normal text-foreground/85">{previewParagraph(activeTaskDef)}</p>
                                    {/* v0.16.6: the task's note on its material (the AMP's pictures) */}
                                    {activeTaskDef.contentNote && (
                                        <p className="rounded-xl border border-border/60 bg-muted/40 px-3 py-[9px] text-[14.5px] leading-[1.45] text-foreground/85" data-content-note="">
                                            {activeTaskDef.contentNote}
                                        </p>
                                    )}
                                    {/* a new, not yet class-tested task (or setting): the full note before the start */}
                                    {selectedExperimental && (
                                        <p className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-[9px] text-[14.5px] leading-[1.45] text-amber-900" data-in-testing-note="">
                                            {tExperimental("note")}
                                        </p>
                                    )}
                                </div>

                                {/* two columns that wrap: the settings, the options and
                                    the notes; beside them the preview and the two facts.
                                    Below lg the preview and the facts come first */}
                                <div className="flex flex-wrap items-start gap-x-[26px] gap-y-[18px]">
                                    <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-[18px]">
                                        <section aria-labelledby="task-settings-title" className="flex flex-col gap-2.5" data-task-settings="">
                                            <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-0.5">
                                                <h3 ref={settingsTitleRef} tabIndex={-1} id="task-settings-title" className="font-display text-[17px] font-semibold leading-tight tracking-[-0.01em] text-foreground focus:outline-none">{t("selected.settingsTitle")}</h3>
                                                {settingsChanged && (
                                                    <button
                                                        type="button"
                                                        onClick={handleResetSettings}
                                                        data-reset-settings=""
                                                        className="min-h-7 rounded-sm text-sm font-semibold text-primary underline underline-offset-[3px] transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                                    >
                                                        {t("selected.resetSettings")}
                                                    </button>
                                                )}
                                            </div>
                                            {activeTaskDef.configFields.length === 0 && materialChoiceValue === undefined ? (
                                                <p className="rounded-xl border border-dashed border-border px-3.5 py-3 text-[14.5px] leading-[1.45] text-foreground/70">{t("selected.noSettings")}</p>
                                            ) : (
                                                // as many columns as the pane holds; 158 px keeps a
                                                // five-digit value whole between the steppers
                                                <div className="grid items-end gap-x-3 gap-y-2.5 [grid-template-columns:repeat(auto-fill,minmax(min(100%,158px),1fr))]">
                                                    {activeTaskDef.configFields.map((field) => (
                                                        <TaskSettingsField
                                                            key={`${selectedTask}_${field.key}`}
                                                            field={field}
                                                            value={formConfig[field.key]}
                                                            fallbackValue={formDefaults[field.key] ?? (activeTaskDef.defaultConfig as Record<string, number>)[field.key]}
                                                            canDecrease={field.options ? undefined : canStepDown(activeTaskDef, formConfig, field.key)}
                                                            unavailableValues={field.options ? unavailableChoiceValues(activeTaskDef, formConfig, field) : undefined}
                                                            changed={changedKeys.includes(field.key)}
                                                            changedLabel={t("selected.changedValue")}
                                                            onCommit={(nextValue, settled) => commitConfigField(field.key, nextValue, settled)}
                                                        />
                                                    ))}
                                                    {/* v0.25 (decision 5): only for a task with language-dependent material */}
                                                    {materialChoiceValue !== undefined && (
                                                        <MaterialLanguageField taskName={activeTaskDef.taskName} value={materialChoiceValue} changed={materialChanged} changedLabel={t("selected.changedValue")} onChange={setMaterialChoice} />
                                                    )}
                                                </div>
                                            )}
                                        </section>

                                        {/* owner decision 9: the three options in one block */}
                                        <section aria-labelledby="task-options-title" className="flex flex-col gap-2.5" data-task-options="">
                                            <h3 id="task-options-title" className="font-display text-[17px] font-semibold leading-tight tracking-[-0.01em] text-foreground">{t("selected.optionsTitle")}</h3>
                                            <div className="overflow-hidden rounded-[14px] border border-border/80">
                                                <label className="flex min-h-14 cursor-pointer items-start gap-3 px-3.5 py-[9px] transition-colors hover:bg-muted/30">
                                                    <Checkbox
                                                        id="collect-demographics"
                                                        checked={collectDemographics}
                                                        onCheckedChange={(checked) => setCollectDemographics(checked === true)}
                                                        className="mt-0.5 h-5 w-5 rounded-md"
                                                    />
                                                    <span className="flex min-w-0 flex-1 flex-col gap-px">
                                                        <span className="text-[14.5px] font-semibold leading-snug text-foreground">{t("selected.collectDemographics.label")}</span>
                                                        <span className="text-[13.5px] leading-snug text-muted-foreground" title={t("selected.collectDemographics.hint")}>
                                                            {t("selected.collectDemographics.short")}
                                                        </span>
                                                    </span>
                                                </label>
                                                {/* v0.34.0: only for a session the rankings can list; the line on
                                                    research below it holds for every session */}
                                                {autoPublishOffered && (
                                                    <label className="flex min-h-14 cursor-pointer items-start gap-3 border-t border-border/60 px-3.5 py-[9px] transition-colors hover:bg-muted/30" data-auto-publish-option="">
                                                        <Checkbox
                                                            id="auto-publish"
                                                            checked={autoPublish}
                                                            onCheckedChange={(checked) => setAutoPublish(checked === true)}
                                                            className="mt-0.5 h-5 w-5 rounded-md"
                                                        />
                                                        <span className="flex min-w-0 flex-1 flex-col gap-px">
                                                            <span className="text-[14.5px] font-semibold leading-snug text-foreground">{t("selected.autoPublish.label")}</span>
                                                            <span className="text-[13.5px] leading-snug text-muted-foreground">{t("selected.autoPublish.help")}</span>
                                                        </span>
                                                    </label>
                                                )}
                                                <p className="border-t border-border/60 px-3.5 py-[9px] text-[13.5px] leading-snug text-muted-foreground" data-research-note="">
                                                    {t("selected.autoPublish.research")}{" "}
                                                    <Link href="/privacy" className="font-medium text-foreground underline underline-offset-2 hover:text-primary">{t("selected.autoPublish.researchLink")}</Link>
                                                </p>
                                                {([
                                                    { key: "feedback", id: "feedback-url", open: feedbackOpen, setOpen: setFeedbackOpen, value: feedbackUrl, setValue: setFeedbackUrl, inputRef: feedbackInputRef, texts: "selected.feedbackUrl" },
                                                    { key: "completion", id: "completion-url", open: completionOpen, setOpen: setCompletionOpen, value: completionUrl, setValue: setCompletionUrl, inputRef: completionInputRef, texts: "selected.completionUrl" }
                                                ] as const).map((row) => (
                                                    <div key={row.key} className="flex flex-col gap-2 border-t border-border/60 px-3.5 py-[9px]" data-link-option={row.key}>
                                                        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
                                                            <span className="flex min-w-0 flex-[1_1_240px] flex-col gap-px">
                                                                <Label htmlFor={row.open ? row.id : undefined} className="text-[14.5px] font-semibold leading-snug text-foreground">{t(`${row.texts}.label`)}</Label>
                                                                <span className="text-[13.5px] leading-snug text-muted-foreground">{t(`${row.texts}.short`)}</span>
                                                            </span>
                                                            <button
                                                                type="button"
                                                                aria-expanded={row.open}
                                                                aria-controls={`${row.id}-field`}
                                                                onClick={() => {
                                                                    if (row.open) {
                                                                        row.setValue("")
                                                                        row.setOpen(false)
                                                                    } else {
                                                                        focusLinkFieldRef.current = row.key
                                                                        row.setOpen(true)
                                                                    }
                                                                }}
                                                                className="inline-flex min-h-11 shrink-0 items-center rounded-[10px] border border-input bg-card px-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:min-h-9"
                                                            >
                                                                {row.open ? t("selected.removeLink") : t("selected.addLink")}
                                                                <span className="sr-only"> – {t(`${row.texts}.label`)}</span>
                                                            </button>
                                                        </div>
                                                        <div id={`${row.id}-field`} className={cn("flex-col gap-2", row.open ? "flex" : "hidden")}>
                                                            {row.open && (
                                                                <>
                                                                    <Input
                                                                        ref={row.inputRef}
                                                                        id={row.id}
                                                                        type="url"
                                                                        inputMode="url"
                                                                        maxLength={300}
                                                                        value={row.value}
                                                                        onChange={(event) => row.setValue(event.target.value)}
                                                                        placeholder={t(`${row.texts}.placeholder`)}
                                                                        aria-describedby={`${row.id}-hint`}
                                                                        className="h-[42px] rounded-[10px] bg-card px-3 text-[15px] shadow-none"
                                                                    />
                                                                    <p id={`${row.id}-hint`} className="text-[13.5px] leading-snug text-muted-foreground">{t(`${row.texts}.hint`)}</p>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </section>

                                        {/* v0.16.6: the credits of third-party stimulus material */}
                                        <MaterialCredits taskName={activeTaskDef.taskName} />

                                        <section className="overflow-hidden rounded-[14px] border border-border/80" data-teaching-notes="">
                                            <h3>
                                                <button
                                                    type="button"
                                                    onClick={() => setNotesOpen((open) => !open)}
                                                    aria-expanded={notesOpen}
                                                    aria-controls="teaching-notes-body"
                                                    className="flex min-h-[46px] w-full items-center gap-2.5 bg-card ps-3.5 pe-3 text-left rtl:text-right text-[14.5px] font-semibold text-foreground transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                                                >
                                                    <span className="min-w-0 flex-1">{t("selected.teachingNotes")}</span>
                                                    <ChevronDown className={cn("h-[17px] w-[17px] shrink-0 text-foreground/70 motion-safe:transition-transform", notesOpen && "rotate-180")} aria-hidden="true" />
                                                </button>
                                            </h3>
                                            <div id="teaching-notes-body" className={cn("flex-col gap-2 px-3.5 pb-3 pt-0.5", notesOpen ? "flex" : "hidden")}>
                                                <p className="text-[14.5px] leading-normal text-foreground/85">{activeTaskDef.lectureHallFit}</p>
                                                <p>
                                                    <TutorialInlineLink slug="aufgabe" className="text-[14.5px] font-semibold text-primary hover:text-primary/80" />
                                                </p>
                                            </div>
                                        </section>
                                    </div>

                                    <div
                                        className="order-first flex min-w-0 flex-[1_1_100%] flex-col gap-3.5 lg:order-none lg:flex-[0_1_var(--side-basis)]"
                                        style={{ "--side-basis": `${sideColumnBasis}px` } as CSSProperties}
                                        data-task-side=""
                                    >
                                        {previewConfig && (
                                            // v0.25: the preview shows the material of the chosen language
                                            <SessionMaterialLanguageProvider language={selectedMaterialLanguage}>
                                                <SetupPreviewCard
                                                    taskName={activeTaskDef.taskName}
                                                    config={previewConfig}
                                                    className="max-w-full"
                                                />
                                            </SessionMaterialLanguageProvider>
                                        )}
                                        <TaskFacts
                                            key={activeTaskDef.taskName}
                                            facts={[
                                                { title: t("preview.studentsDo"), text: activeTaskDef.studentAction },
                                                { title: t("preview.classSees"), text: activeTaskDef.projectorOutput }
                                            ]}
                                            expanded={factsExpanded[activeTaskDef.taskName] === true}
                                            onToggle={() => setFactsExpanded((previous) => ({ ...previous, [activeTaskDef.taskName]: previous[activeTaskDef.taskName] !== true }))}
                                            showAllLabel={t("selected.showAll")}
                                            showLessLabel={t("selected.showLess")}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* the start bar: the task view's foot from lg, the foot of
                                the window below it. A create error and the backup code of
                                a session whose key could not be stored show here, next to
                                the button and always in view */}
                            <div
                                ref={startBarRef}
                                data-start-bar=""
                                className={cn(
                                    "z-[3] flex shrink-0 flex-col gap-2.5 rounded-b-[18px] border-t border-border/80 bg-card px-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:static lg:px-[22px] lg:pb-3",
                                    // the tall backup-code block stays in the flow below lg
                                    unsavedKey ? "static" : "sticky bottom-0"
                                )}
                            >
                                {/* role=alert: announced when the create error mounts */}
                                {createError && (
                                    <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                                        {createError}
                                    </div>
                                )}

                                {unsavedKey ? (
                                    // the session exists, but this browser cannot keep its key:
                                    // shown as the backup code before the dashboard opens
                                    <div ref={unsavedKeyRef} className="space-y-2 rounded-xl border border-amber-300/70 bg-amber-50 px-3 py-3 text-sm leading-relaxed text-amber-900" data-unsaved-key="">
                                        {/* only the two sentences are announced: a screen reader must not read the key out */}
                                        <div role="alert" className="space-y-2">
                                            <p className="font-semibold">{t("unsavedKey.title", { code: unsavedKey.sessionCode })}</p>
                                            <p>{t("unsavedKey.description")}</p>
                                        </div>
                                        <code aria-label={t("unsavedKey.codeLabel")} className="block select-all break-all rounded-lg border border-amber-300/70 bg-card px-2 py-1.5 font-mono text-xs text-foreground">
                                            {unsavedKey.token}
                                        </code>
                                        <div className="flex flex-wrap gap-2">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={() => {
                                                    navigator.clipboard?.writeText(unsavedKey.token)
                                                        .then(() => setUnsavedKeyCopied(true))
                                                        .catch(() => {
                                                            // clipboard unavailable: the code stays selectable
                                                        })
                                                }}
                                            >
                                                {unsavedKeyCopied ? t("unsavedKey.copied") : t("unsavedKey.copyButton")}
                                            </Button>
                                            <Button type="button" size="sm" onClick={() => router.push(`/instructor/session/${unsavedKey.sessionCode}`)}>
                                                {t("unsavedKey.openButton")}
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    // below sm two rows (the texts, then the buttons at full
                                    // width), from sm one row that does not wrap
                                    <div className="flex flex-wrap items-center gap-x-[18px] gap-y-2.5 sm:flex-nowrap">
                                        <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-px">
                                            {/* follows the steppers. Only the value is a live region
                                                (polite): a changed estimate is announced, the
                                                explanation is not repeated */}
                                            {selectedDurationText && (
                                                <p title={tDuration("hint")} className="text-[14.5px] leading-snug text-foreground/85">
                                                    <Timer className="me-[7px] inline-block h-4 w-4 shrink-0 align-[-2.5px] text-primary" aria-hidden="true" />
                                                    {tDuration("labelColon")}{" "}
                                                    <strong aria-live="polite" className="font-semibold tabular-nums text-foreground">{selectedDurationText}</strong>
                                                    <span className="sr-only"> — {tDuration("hint")}</span>
                                                </p>
                                            )}
                                            {/* v0.25 (LEC-2): how long a created session waits for its
                                                start. Next to the button on every screen (v0.28.1) */}
                                            <p data-create-hint="" className="text-[13px] leading-snug text-muted-foreground">{t("selected.createHint", { hours: CREATED_MAX_AGE_HOURS })}</p>
                                        </div>
                                        <div className="flex flex-[1_1_100%] items-center gap-2.5 sm:flex-[0_0_auto]">
                                            <button
                                                type="button"
                                                onClick={() => void handleCopyLessonLink()}
                                                title={t("selected.lessonLink.hint")}
                                                data-copy-lesson-link=""
                                                className="inline-flex h-12 w-12 shrink-0 items-center justify-center gap-[7px] rounded-xl border border-input bg-card text-[15px] font-semibold text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:w-auto lg:px-3.5"
                                            >
                                                {lessonLinkCopied ? <Check className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" /> : <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />}
                                                <span className="sr-only lg:not-sr-only">
                                                    {lessonLinkCopied ? t("selected.lessonLink.copied") : t("selected.lessonLink.copyButton")}
                                                </span>
                                            </button>
                                            {/* announced once when the link is copied; the label's way back is not */}
                                            <span aria-live="polite" className="sr-only">{lessonLinkCopied ? t("selected.lessonLink.copied") : ""}</span>
                                            <Button
                                                className="h-12 min-w-0 flex-1 rounded-xl px-5 text-base font-semibold sm:flex-none"
                                                onClick={handleCreateSession}
                                                disabled={loading}
                                                data-create-session=""
                                            >
                                                <PlayCircle className="me-2 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                                                {loading ? t("selected.creatingButton") : t("selected.createButton")}
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </section>
            </div>
        </div>
    )
}

export default function InstructorPage() {
    const t = useTranslations("pages.instructor")

    return (
        <Suspense fallback={<div className="p-4 text-center">{t("loadingFallback")}</div>}>
            <InstructorPageContent />
        </Suspense>
    )
}
