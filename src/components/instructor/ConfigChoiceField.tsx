"use client"

// A choice setting on the create page (v0.21.0): a setting with named
// options (Field Format: tall or wide field; Filler Task: none, every
// student, half of the class; the 0/1 flags) is a drop-down select instead
// of a number stepper. The stored value stays the option's number, so a
// session, the CSV and the server clamp see the numbers they always saw.
// The page's Select (native <select>: Tab to it, the arrow keys change it,
// Space or Alt+Down open the list, the phone's own picker on touch), 40 px
// high (44 px below lg, for touch) and the cell's full width; the label and
// the description (tooltip and screen-reader text) as on the steppers.
// v0.28.0: no tile around the field; a value that is not the task's default
// gets the blue box, and the label says so for screen readers.
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { withEffectiveConfig } from "@/lib/tasks/effectiveConfig"
import { configOptionFor, type TaskConfigField } from "@/lib/tasks/taskMetadata"
import { cn } from "@/lib/utils"

// the number a select's value stands for: the option with that number, else
// the field's nearest option (as the server clamp snaps)
export function choiceValueFromSelect(field: Pick<TaskConfigField, "options">, raw: string): number | undefined {
    return configOptionFor(field, raw)?.value
}

// The options that would not stick with the rest of the form: with them the
// effective settings (withEffectiveConfig: the task's validateConfig and the
// clamp, as the create route runs them) give the field another value again
// (digit span: with the backward block left out, leaving out the forward
// block too turns both back to included, since a session needs one
// direction). The select offers them disabled, as the stepper disables "−"
// where a step would not stick (canStepDown).
export function unavailableChoiceValues(
    definition: Parameters<typeof withEffectiveConfig>[0],
    config: Record<string, number>,
    field: Pick<TaskConfigField, "key" | "options">
): number[] {
    return (field.options ?? [])
        .filter((option) => option.value !== config[field.key] && withEffectiveConfig(definition, { ...config, [field.key]: option.value })[field.key] !== option.value)
        .map((option) => option.value)
}

// A select shows one line; an option name longer than this many characters
// would be cut in a cell of the settings grid's narrowest column (158 px),
// so such a field takes two columns (one on a window under 360 px, where
// the grid has a single column)
export const CHOICE_WIDE_LABEL_CHARS = 13

export function choiceFieldIsWide(field: Pick<TaskConfigField, "options">): boolean {
    return (field.options ?? []).some((option) => option.label.length > CHOICE_WIDE_LABEL_CHARS)
}

export function ConfigChoiceField({
    field,
    value,
    fallbackValue,
    unavailableValues,
    changed = false,
    changedLabel,
    onCommit
}: {
    field: TaskConfigField
    value: number | undefined
    fallbackValue: number
    // options shown disabled (unavailableChoiceValues); the current one never
    unavailableValues?: readonly number[]
    // the value is not the task's default: the blue box
    changed?: boolean
    changedLabel?: string
    onCommit: (nextValue: number) => void
}) {
    const options = field.options ?? []
    const current = configOptionFor(field, typeof value === "number" && Number.isFinite(value) ? value : fallbackValue)
    const unavailable = new Set((unavailableValues ?? []).filter((optionValue) => optionValue !== current?.value))

    return (
        <div
            className={cn("group/setting flex min-w-0 flex-col gap-1", choiceFieldIsWide(field) && "col-span-2 max-[359px]:col-span-1")}
            title={field.description || undefined}
            data-config-choice={field.key}
            data-setting-changed={changed ? "" : undefined}
        >
            <Label htmlFor={field.key} className="block text-[13.5px] font-medium leading-snug text-foreground/70">
                {field.label}
                {changed && changedLabel && <span className="sr-only"> ({changedLabel})</span>}
                {field.description && <span className="sr-only"> — {field.description}</span>}
            </Label>
            <div>
                <Select
                    id={field.key}
                    value={current ? String(current.value) : undefined}
                    onChange={(event) => {
                        const next = choiceValueFromSelect(field, event.target.value)
                        if (next !== undefined) onCommit(next)
                    }}
                    className={cn("h-11 truncate rounded-[10px] pl-3 text-[14.5px] shadow-none lg:h-10", changed && "border-primary bg-primary/10")}
                >
                    {options.map((option) => (
                        <option key={option.value} value={String(option.value)} disabled={unavailable.has(option.value) || undefined}>{option.label}</option>
                    ))}
                </Select>
            </div>
            {/* shown while the setting has the focus (keyboard, touch); screen readers have it in the label */}
            {field.description && <p aria-hidden="true" data-setting-description="" className="hidden text-[12.5px] leading-snug text-muted-foreground group-focus-within/setting:block">{field.description}</p>}
        </div>
    )
}
