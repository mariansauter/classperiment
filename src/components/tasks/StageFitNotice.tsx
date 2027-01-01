"use client"

// The device hint of a runner's own fit check (v0.16.1, useStageFit): the
// same words as the page's room gate (pages.task.space), shown in place of
// the start button while the stimulus box is too small for the task or a
// stimulus would not fit on one line. Nothing is shrunk; the task starts
// once the window has grown or the device has been turned.

import { useTranslations } from "next-intl"
import { Smartphone } from "lucide-react"

import { AppEyebrow } from "@/components/ui/experience"

export function StageFitNotice() {
    const t = useTranslations("pages.task.space")
    return (
        <div role="alert" className="flex w-full max-w-md flex-col items-start gap-2 rounded-2xl border border-border/80 bg-card px-4 py-4 text-left rtl:text-right shadow-sm" data-stage-fit-notice="">
            <AppEyebrow icon={Smartphone} label={t("badge")} />
            <p className="text-base font-semibold text-foreground">{t("title")}</p>
            <p className="text-sm text-muted-foreground">{t("description")}</p>
        </div>
    )
}
