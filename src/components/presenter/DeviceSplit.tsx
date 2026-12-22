"use client"

// Results combined or by device (v0.15.0): the two buttons above the class
// results, the reason next to the disabled one, and the view that shows the
// same results for laptop/desktop and smartphone side by side (under each
// other on narrow screens). The rule behind it lives in deviceSplit.ts.

import type { ReactNode } from "react"
import { useTranslations } from "next-intl"
import { Check } from "lucide-react"

import { translateMaybe } from "@/components/presenter/ConditionsPlot"
import { formatLabelValue } from "@/components/presenter/labelText"
import { COMPARED_DEVICE_CLASSES } from "@/lib/deviceClass"
import { DEVICE_MIN_PER_GROUP, type ComparedDevice, type DeviceSplitEvaluation } from "@/lib/deviceSplit"
import { cn } from "@/lib/utils"

export type ResultsView = "combined" | "device"

function ToggleButton({ active, disabled, onClick, children, testId }: { active: boolean; disabled?: boolean; onClick: () => void; children: ReactNode; testId: string }) {
    return (
        <button
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={onClick}
            data-results-view={testId}
            className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2",
                active
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border/80 bg-card text-foreground hover:bg-muted/40",
                disabled && "cursor-not-allowed opacity-50 hover:bg-card"
            )}
        >
            {active && <Check className="h-4 w-4" aria-hidden="true" />}
            {children}
        </button>
    )
}

// the reason the separate view is not available, readable without hovering;
// requirementKey (v0.16.8): a task's own sentence in place of the platform's
// requirement line (TaskDefinition.deviceSplitUnavailableKey), the counts
// stay under it
export function DeviceSplitReason({ evaluation, requirementKey }: { evaluation: DeviceSplitEvaluation; requirementKey?: string }) {
    const t = useTranslations("pages.instructorSession.devices")
    const translate = useTranslations()
    if (evaluation.reason === "no_device_info") {
        return <p className="text-sm text-muted-foreground" data-device-reason="no_device_info">{t("noDeviceInfo")}</p>
    }
    const between = evaluation.cells !== null && evaluation.cells.length > 0
    const short = between
        ? evaluation.cells!.filter((cell) => cell.count < DEVICE_MIN_PER_GROUP)
        : []
    return (
        <div className="space-y-1 text-sm text-muted-foreground" data-device-reason={evaluation.reason}>
            <p data-device-requirement={requirementKey ? "task" : "platform"}>{requirementKey ? translate(requirementKey) : t("requirement", { min: DEVICE_MIN_PER_GROUP })}{between ? ` ${t("betweenRequirement", { min: DEVICE_MIN_PER_GROUP })}` : ""}</p>
            <p className="tabular-nums">{formatLabelValue(translate, t("laptop"), String(evaluation.evaluableTotal.laptop))} · {formatLabelValue(translate, t("phone"), String(evaluation.evaluableTotal.phone))}</p>
            {between && short.length > 0 && (
                <p className="tabular-nums">
                    {short.map((cell) => t("cellCount", { device: t(cell.device), level: translateMaybe(translate, cell.level.labelKey, cell.level.label), count: cell.count, min: DEVICE_MIN_PER_GROUP })).join(" · ")}
                </p>
            )}
        </div>
    )
}

export function DeviceViewToggle({ view, evaluation, onChange, notice, requirementKey }: {
    view: ResultsView
    evaluation: DeviceSplitEvaluation
    onChange: (view: ResultsView) => void
    // the line after an automatic switch back to the combined view
    notice?: string | null
    // the task's own sentence while the separate view is not available
    requirementKey?: string
}) {
    const t = useTranslations("pages.instructorSession.devices")
    return (
        <div className="space-y-2" data-device-toggle={view}>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t("title")}>
                <ToggleButton active={view === "combined"} onClick={() => onChange("combined")} testId="combined">{t("combined")}</ToggleButton>
                <ToggleButton active={view === "device"} disabled={!evaluation.available} onClick={() => onChange("device")} testId="device">{t("byDevice")}</ToggleButton>
            </div>
            {!evaluation.available && <DeviceSplitReason evaluation={evaluation} requirementKey={requirementKey} />}
            {/* persistent live region: the switch back is announced, the text stays visible */}
            <p role="status" className={cn("text-sm font-medium text-amber-900", !notice && "sr-only")}>{notice ?? ""}</p>
        </div>
    )
}

export function DeviceSplitView({ evaluation, renderGroup, experimental, children }: {
    evaluation: DeviceSplitEvaluation
    // the results of one device group, in the compact form
    renderGroup: (device: ComparedDevice) => ReactNode
    // the task's "experimental" status stays visible in this view too
    experimental?: boolean
    // under the split: the task's own teaching note
    children?: ReactNode
}) {
    const t = useTranslations("pages.instructorSession.devices")
    const tExperimental = useTranslations("common.experimental")
    return (
        <div className="space-y-5" data-device-split="">
            {experimental && <p className="max-w-3xl text-sm font-medium text-amber-900">{tExperimental("resultNote")}</p>}
            {evaluation.smallGroups && (
                <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900" data-device-small-groups="">{t("smallGroups")}</p>
            )}
            <div className="grid gap-5 lg:grid-cols-2">
                {COMPARED_DEVICE_CLASSES.map((device) => (
                    <section
                        key={device}
                        aria-label={t("groupHeading", { label: t(device), count: evaluation.evaluableTotal[device] })}
                        className="min-w-0 space-y-4 rounded-[28px] border border-border/80 bg-card/60 p-4 sm:p-5"
                        data-device-group={device}
                    >
                        <h3 className="text-base font-semibold tracking-tight text-foreground">
                            {t("groupHeading", { label: t(device), count: evaluation.evaluableTotal[device] })}
                        </h3>
                        {renderGroup(device)}
                    </section>
                ))}
            </div>
            {evaluation.restCount > 0 && (
                <p className="text-sm text-muted-foreground" data-device-rest={evaluation.restCount}>{t("restNote", { count: evaluation.restCount })}</p>
            )}
            <p className="rounded-2xl border border-border/80 bg-muted/30 p-4 text-sm leading-relaxed text-foreground/80">{t("teaching")}</p>
            {children}
        </div>
    )
}
