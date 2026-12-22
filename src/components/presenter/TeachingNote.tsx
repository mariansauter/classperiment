"use client"

// The task's teaching note and discussion questions under the class figure:
// instructors only, never on the projector (v0.13.6). One component for the
// generic results, the group comparison and the view by device.

import { useTranslations } from "next-intl"

// afterRevealNote (v0.16.6): the task's note once the results are revealed,
// as the note's second paragraph (the AMP's note on the grey square)
export function TeachingNote({ teachingNote, discussionQuestions, afterRevealNote }: { teachingNote?: string; discussionQuestions?: string[]; afterRevealNote?: string }) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    if (!teachingNote && !afterRevealNote && !(discussionQuestions && discussionQuestions.length > 0)) return null
    return (
        <div className="rounded-2xl border border-border/80 bg-muted/30 p-5" data-teaching-note="">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-sm font-semibold text-foreground">{t("teaching.title")}</h3>
                <span className="text-xs text-muted-foreground">{t("teaching.instructorOnly")}</span>
            </div>
            {teachingNote && <p className="mt-2 max-w-3xl text-sm leading-relaxed text-foreground/80">{teachingNote}</p>}
            {afterRevealNote && <p className="mt-2 max-w-3xl text-sm leading-relaxed text-foreground/80" data-after-reveal-note="">{afterRevealNote}</p>}
            {discussionQuestions && discussionQuestions.length > 0 && (
                <>
                    <h4 className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("teaching.questions")}</h4>
                    <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-foreground/80">
                        {discussionQuestions.map((question) => <li key={question}>{question}</li>)}
                    </ul>
                </>
            )}
        </div>
    )
}
