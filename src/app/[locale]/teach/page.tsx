import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import {
    BarChart3,
    FileDown,
    FlaskConical,
    GraduationCap,
    Languages,
    MessageSquare,
    MonitorSmartphone,
    QrCode,
    Timer
} from "lucide-react"

import { CallToActionLinks } from "@/components/teach/CallToActionLinks"
import { VideoPlayer } from "@/components/teach/VideoPlayer"
import { Card } from "@/components/ui/card"
import { mediaLocale, resolveAppLocale } from "@/lib/locale"
import { mediaUrl, promoLocale } from "@/lib/media"
import { tutorialHref } from "@/lib/tutorials"
import { pageAlternates } from "@/lib/seo"

const BENEFITS = [
    { key: "join", Icon: QrCode },
    { key: "catalog", Icon: FlaskConical },
    { key: "results", Icon: BarChart3 }
] as const

const FACTS = [
    { key: "duration", Icon: Timer },
    { key: "languages", Icon: Languages },
    { key: "devices", Icon: MonitorSmartphone },
    { key: "csv", Icon: FileDown },
    { key: "feedback", Icon: MessageSquare }
] as const

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>
}): Promise<Metadata> {
    const segment = (await params).locale
    const locale = resolveAppLocale(segment)
    const t = await getTranslations({ locale, namespace: "pages.teach" })
    const title = t("metaTitle")
    const description = t("metaDescription")

    return {
        title,
        description,
        // the poster (the media locale's recording) resolves to a full URL in
        // link previews through the layout's metadataBase
        alternates: pageAlternates("/teach", segment),
        openGraph: {
            title,
            description,
            type: "website",
            images: [mediaUrl("promo", locale, "jpg")]
        }
    }
}

// Page for lecturers: what the platform is for and how a session runs, shown
// with two self-hosted videos. Server rendered so it can be linked from
// announcements and found by search engines.
export default async function TeachPage({
    params
}: {
    params: Promise<{ locale: string }>
}) {
    const locale = resolveAppLocale((await params).locale)
    setRequestLocale(locale)

    const t = await getTranslations({ locale, namespace: "pages.teach" })

    return (
        <div className="page-transition flex flex-1 justify-center py-4 sm:py-8">
            <div className="w-full min-w-0 max-w-5xl space-y-10 sm:space-y-12">
                <div className="space-y-5">
                    <div className="space-y-3">
                        {/* neutral eyebrow (AppEyebrow styling, inlined because a server page
                            cannot pass the icon component into the client component): the
                            blue pill was read as a clickable link */}
                        <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-muted/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t("eyebrow")}</span>
                        </div>
                        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                            {t("title")}
                        </h1>
                        <p className="max-w-3xl text-base leading-relaxed text-foreground/70 sm:text-lg">
                            {t("subtitle")}
                        </p>
                    </div>
                    <CallToActionLinks locale={locale} createLabel={t("ctaCreate")} tryLabel={t("ctaTry")} />
                </div>

                <section aria-labelledby="teach-promo-heading" className="space-y-4">
                    <h2 id="teach-promo-heading" className="text-2xl font-semibold tracking-tight text-foreground">
                        {t("promoHeading")}
                    </h2>
                    <VideoPlayer
                        videoId="promo"
                        lang={promoLocale(locale)}
                        src={mediaUrl("promo", locale, "mp4")}
                        poster={mediaUrl("promo", locale, "jpg")}
                        captionsSrc={mediaUrl("promo", locale, "vtt")}
                        title={t("promoVideoTitle")}
                    />
                </section>

                <div className="grid gap-4 md:grid-cols-3">
                    {BENEFITS.map(({ key, Icon }) => (
                        <Card key={key} className="p-5 sm:p-6">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <Icon className="h-5 w-5" aria-hidden="true" />
                            </div>
                            {/* h2, not the h3 of CardTitle: the cards are their own part of
                                the page and must not nest under the promo video heading */}
                            <h2 className="mt-4 text-lg font-semibold leading-snug tracking-tight text-foreground">
                                {t(`benefits.${key}.title`)}
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                {t(`benefits.${key}.body`)}
                            </p>
                        </Card>
                    ))}
                </div>

                <section aria-labelledby="teach-tutorial-heading" className="space-y-4">
                    <div>
                        <h2 id="teach-tutorial-heading" className="scroll-mt-28 text-2xl font-semibold tracking-tight text-foreground">
                            {t("tutorialHeading")}
                        </h2>
                        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                            {t("tutorialDescription")}
                        </p>
                    </div>
                    <VideoPlayer
                        videoId="tutorial"
                        lang={mediaLocale(locale)}
                        src={mediaUrl("tutorial", locale, "mp4")}
                        poster={mediaUrl("tutorial", locale, "jpg")}
                        captionsSrc={mediaUrl("tutorial", locale, "vtt")}
                        chaptersSrc={mediaUrl("tutorial", locale, "chapters.vtt")}
                        title={t("tutorialVideoTitle")}
                    />
                    <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
                        {t.rich("allTutorials", {
                            link: (chunks) => (
                                <a
                                    href={tutorialHref(locale)}
                                    className="font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80"
                                >
                                    {chunks}
                                </a>
                            )
                        })}
                    </p>
                </section>

                <section aria-labelledby="teach-facts-heading" className="space-y-4">
                    <h2 id="teach-facts-heading" className="text-2xl font-semibold tracking-tight text-foreground">
                        {t("facts.title")}
                    </h2>
                    <ul className="grid gap-3 sm:grid-cols-2">
                        {FACTS.map(({ key, Icon }) => (
                            <li
                                key={key}
                                className="flex items-start gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-sm"
                            >
                                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                                <span className="min-w-0 text-sm leading-relaxed text-foreground/80">
                                    {t(`facts.items.${key}`)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>

                <section
                    aria-labelledby="teach-closing-heading"
                    className="rounded-[24px] border border-primary/15 bg-primary/[0.04] p-5 sm:p-8"
                >
                    <h2 id="teach-closing-heading" className="text-2xl font-semibold tracking-tight text-foreground">
                        {t("closingTitle")}
                    </h2>
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-foreground/75 sm:text-base">
                        {t("closingBody")}
                    </p>
                    <CallToActionLinks
                        locale={locale}
                        createLabel={t("ctaCreate")}
                        tryLabel={t("ctaTry")}
                        className="mt-5"
                    />
                </section>
            </div>
        </div>
    )
}
