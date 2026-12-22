import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { ArrowRight, ArrowUp, Clapperboard, PlayCircle } from "lucide-react"

import { CallToActionLinks } from "@/components/teach/CallToActionLinks"
import { VideoPlayer } from "@/components/teach/VideoPlayer"
import type { AppLocale } from "@/lib/i18nRouting"
import { mediaLocale, resolveAppLocale } from "@/lib/locale"
import {
    TUTORIALS,
    formatTutorialDuration,
    nextTutorial,
    tutorialMediaUrl,
    tutorialVideoId,
    type TutorialEntry
} from "@/lib/tutorials"
import { pageAlternates } from "@/lib/seo"
import { cn } from "@/lib/utils"

type PageTranslator = Awaited<ReturnType<typeof getTranslations<"pages.tutorials">>>

const OVERVIEW_ID = "overview"
const linkClassName = "font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80"

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>
}): Promise<Metadata> {
    const segment = (await params).locale
    const locale = resolveAppLocale(segment)
    const t = await getTranslations({ locale, namespace: "pages.tutorials" })
    const title = t("metaTitle")
    const description = t("metaDescription")

    return {
        title,
        description,
        // the poster (the media locale's recording) resolves to a full URL in
        // link previews through the layout's metadataBase
        alternates: pageAlternates("/tutorials", segment),
        openGraph: {
            title,
            description,
            type: "website",
            images: [tutorialMediaUrl("ablauf", locale, "jpg")]
        }
    }
}

function durationLabel(entry: TutorialEntry, locale: AppLocale, t: PageTranslator): string | null {
    return entry.published && entry.durationSeconds
        ? t("duration", { duration: formatTutorialDuration(entry.durationSeconds[mediaLocale(locale)]) })
        : null
}

function TutorialBlock({
    entry,
    locale,
    t,
    headingLevel
}: {
    entry: TutorialEntry
    locale: AppLocale
    t: PageTranslator
    headingLevel: "h2" | "h3"
}) {
    const Heading = headingLevel
    const title = t(`videos.${entry.slug}.title`)
    const headingId = `${entry.slug}-heading`
    const next = nextTutorial(entry.slug)
    const duration = durationLabel(entry, locale, t)

    return (
        // scroll-mt keeps the sticky header off the heading after a jump from the overview
        <section id={entry.slug} aria-labelledby={headingId} className="scroll-mt-28 space-y-4">
            <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                    {t("videoLabel", { number: entry.number })}
                    {duration && <span className="font-medium normal-case tracking-normal text-muted-foreground"> · {duration}</span>}
                </p>
                <Heading id={headingId} className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
                    {title}
                </Heading>
                <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {t(`videos.${entry.slug}.question`)}
                </p>
            </div>

            {entry.published ? (
                <VideoPlayer
                    videoId={tutorialVideoId(entry.slug)}
                    lang={mediaLocale(locale)}
                    src={tutorialMediaUrl(entry.slug, locale, "mp4")}
                    poster={tutorialMediaUrl(entry.slug, locale, "jpg")}
                    captionsSrc={tutorialMediaUrl(entry.slug, locale, "vtt")}
                    chaptersSrc={entry.hasChapters ? tutorialMediaUrl(entry.slug, locale, "chapters.vtt") : undefined}
                    title={t("videoTitle", { number: entry.number, title })}
                />
            ) : (
                // compact on purpose: a 16:9 box per missing video would turn the
                // page into a column of empty frames
                <div className="flex items-center gap-3 rounded-[24px] border border-dashed border-border/80 bg-muted/30 px-5 py-6">
                    <Clapperboard className="h-6 w-6 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <p className="text-sm leading-relaxed text-muted-foreground">{t("placeholder")}</p>
                </div>
            )}

            <p className="max-w-3xl text-sm leading-relaxed text-foreground/80">
                {t(`videos.${entry.slug}.summary`)}
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                {next && (
                    <a href={`#${next.slug}`} className={cn(linkClassName, "inline-flex items-center gap-1.5")}>
                        {t("next", { number: next.number, title: t(`videos.${next.slug}.title`) })}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                )}
                <a
                    href={`#${OVERVIEW_ID}`}
                    className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    {t("backToOverview")}
                </a>
            </div>
        </section>
    )
}

// The tutorial series: one short video per question an instructor asks
// before, during or after a session (TUTORIALS in lib/tutorials.ts), plus a
// clip for students. Server rendered like /teach, which links here.
export default async function TutorialsPage({
    params
}: {
    params: Promise<{ locale: string }>
}) {
    const locale = resolveAppLocale((await params).locale)
    setRequestLocale(locale)

    const t = await getTranslations({ locale, namespace: "pages.tutorials" })
    const tTeach = await getTranslations({ locale, namespace: "pages.teach" })

    const instructorVideos = TUTORIALS.filter((entry) => entry.audience === "instructors")
    const studentVideos = TUTORIALS.filter((entry) => entry.audience === "students")

    return (
        <div className="page-transition flex flex-1 justify-center py-4 sm:py-8">
            <div className="w-full min-w-0 max-w-5xl space-y-10 sm:space-y-12">
                <div className="space-y-5">
                    <div className="space-y-3">
                        {/* neutral eyebrow, as on /teach */}
                        <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-muted/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                            <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t("eyebrow")}</span>
                        </div>
                        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                            {t("title")}
                        </h1>
                        <p className="max-w-3xl text-base leading-relaxed text-foreground/70 sm:text-lg">
                            {t("subtitle")}
                        </p>
                        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
                            {t.rich("privacyHint", {
                                link: (chunks) => <a href="#datenschutz" className={linkClassName}>{chunks}</a>
                            })}
                        </p>
                    </div>
                    <CallToActionLinks locale={locale} createLabel={tTeach("ctaCreate")} tryLabel={tTeach("ctaTry")} />
                </div>

                <nav id={OVERVIEW_ID} aria-labelledby="tutorials-overview-heading" className="scroll-mt-28 space-y-4">
                    <h2 id="tutorials-overview-heading" className="text-2xl font-semibold tracking-tight text-foreground">
                        {t("tocTitle")}
                    </h2>
                    <ol className="grid gap-2 md:grid-cols-2">
                        {TUTORIALS.map((entry) => {
                            const duration = durationLabel(entry, locale, t)
                            return (
                                <li key={entry.slug}>
                                    <a
                                        href={`#${entry.slug}`}
                                        className="flex h-full items-start gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-sm transition-colors hover:border-primary/40 hover:bg-primary/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    >
                                        <span
                                            aria-hidden="true"
                                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold tabular-nums text-primary"
                                        >
                                            {entry.number}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            {entry.audience === "students" && (
                                                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                                                    {t("studentsHeading")}
                                                </span>
                                            )}
                                            <span className="block text-sm font-semibold leading-snug text-foreground">
                                                <span className="sr-only">{t("videoLabel", { number: entry.number })}: </span>
                                                {t(`videos.${entry.slug}.title`)}
                                            </span>
                                            <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                                                {t(`videos.${entry.slug}.question`)}
                                            </span>
                                        </span>
                                        <span className="shrink-0 pt-0.5 text-xs tabular-nums text-muted-foreground">
                                            {duration ?? (
                                                <span className="rounded-full border border-border/80 px-2 py-0.5">{t("comingSoon")}</span>
                                            )}
                                        </span>
                                    </a>
                                </li>
                            )
                        })}
                    </ol>
                </nav>

                {instructorVideos.map((entry) => (
                    <TutorialBlock key={entry.slug} entry={entry} locale={locale} t={t} headingLevel="h2" />
                ))}

                {studentVideos.length > 0 && (
                    <section
                        aria-labelledby="tutorials-students-heading"
                        className="space-y-6 rounded-[24px] border border-primary/15 bg-primary/[0.04] p-5 sm:p-8"
                    >
                        <div>
                            <h2 id="tutorials-students-heading" className="text-2xl font-semibold tracking-tight text-foreground">
                                {t("studentsHeading")}
                            </h2>
                            <p className="mt-1 max-w-3xl text-sm leading-relaxed text-foreground/75">
                                {t("studentsIntro")}
                            </p>
                        </div>
                        {studentVideos.map((entry) => (
                            <TutorialBlock key={entry.slug} entry={entry} locale={locale} t={t} headingLevel="h3" />
                        ))}
                    </section>
                )}
            </div>
        </div>
    )
}
