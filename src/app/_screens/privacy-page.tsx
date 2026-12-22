import { ContentFallbackFrame } from "@/components/content/LegalFallbackNotice"
import { getPageContent } from "@/content"
import type { PrivacySection } from "@/content/privacy/types"
import type { AppLocale } from "@/lib/i18nRouting"

function InfoCard({
    label,
    value,
    multiline = false
}: {
    label: string
    value: string | string[]
    multiline?: boolean
}) {
    const lines = Array.isArray(value) ? value : [value]

    return (
        <div className="rounded-2xl border border-border/80 bg-card px-4 py-4 shadow-sm">
            <div className="text-xs font-medium text-muted-foreground">{label}</div>
            <div className="mt-2 text-sm font-medium text-foreground">
                {multiline ? (
                    <div className="space-y-1">
                        {lines.map((line) => (
                            <div key={line}>{line}</div>
                        ))}
                    </div>
                ) : (
                    lines[0]
                )}
            </div>
        </div>
    )
}

function PrivacySectionBlock({ section }: { section: PrivacySection }) {
    return (
        <section className="rounded-[28px] border border-border/80 bg-card p-6 shadow-sm sm:p-7">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">{section.title}</h2>
            {section.paragraphs && (
                <div className="mt-4 space-y-4 text-sm leading-7 text-foreground/80 sm:text-[15px]">
                    {section.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                    ))}
                </div>
            )}
            {section.bullets && (
                <ul className="mt-4 space-y-3 text-sm leading-7 text-foreground/80 sm:text-[15px]">
                    {section.bullets.map((bullet) => (
                        <li key={bullet} className="flex gap-3">
                            <span className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                            <span>{bullet}</span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}

export default function PrivacyPage({ locale }: { locale: AppLocale }) {
    const { content, contentLocale, fallback, legalNotice } = getPageContent("privacy", locale)

    const body = (
        <div className="page-transition flex flex-1 justify-center py-4 sm:py-8">
            <div className="w-full max-w-4xl space-y-6">
                <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/[0.06] px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary">
                        <span>{content.eyebrow}</span>
                    </div>
                    <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                        {content.title}
                    </h1>
                    <p className="max-w-3xl text-base leading-relaxed text-foreground/70 sm:text-lg">
                        {content.subtitle}
                    </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <InfoCard label={content.updatedLabel} value={content.updatedValue} />
                    <InfoCard label={content.controllerLabel} value={content.controllerLines} multiline />
                    <InfoCard label={content.hostingLabel} value={content.hostingValue} />
                    <InfoCard label={content.rightsContactLabel} value={content.rightsContactValue} />
                </div>

                <div className="space-y-5">
                    {content.sections.map((section) => (
                        <PrivacySectionBlock key={section.title} section={section} />
                    ))}
                </div>
            </div>
        </div>
    )

    return (
        <ContentFallbackFrame page="privacy" locale={locale} contentLocale={contentLocale} fallback={fallback} legalNotice={legalNotice}>
            {body}
        </ContentFallbackFrame>
    )
}
