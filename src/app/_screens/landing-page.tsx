import { Suspense, type ReactNode } from "react"
import { getTranslations } from "next-intl/server"
import { ArrowRight, Check, FlaskConical, GraduationCap, QrCode, type LucideIcon } from "lucide-react"

import { UnverifiedTranslationNotice } from "@/components/brand/UnverifiedTranslationNotice"
import { JoinBand } from "@/components/landing/JoinBand"
import { LandingVideo } from "@/components/landing/LandingVideo"
import { CallToActionLinks } from "@/components/teach/CallToActionLinks"
import type { AppLocale } from "@/lib/i18nRouting"
import { LANDING_FORWARD_SCRIPT } from "@/lib/landingForward"
import { mediaUrl, promoDurationSeconds, promoLocale } from "@/lib/media"
import { formatTutorialDuration } from "@/lib/tutorials"

// The start page (v0.27, design handoff of 2026-11-15): the join band first
// (on a phone the first thing on screen), then what Classperiment is with the
// promo video, how a session runs in three steps, and two cards for lecturers
// and the curious. Server rendered: the hero, the steps and the cards are in
// the HTML; only the join band and the video's play button are client
// components. /?code=… still forwards to the consent page (the join band
// does it); the inline script keeps the sections hidden until then.

// a full-width band out of the 1180-px container (the support page's pattern):
// the colour is a spread shadow clipped back to the band's height, so the page
// never gets a horizontal scrollbar
const BAND = "relative [clip-path:inset(0_-100vmax)]"
// the hairlines at the band's top and bottom edge, as wide as the band
const BAND_HAIRLINES =
    "before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-border/40 before:[box-shadow:0_0_0_100vmax_hsl(var(--border)/0.4)] before:[clip-path:inset(0_-100vmax)] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-border/40 after:[box-shadow:0_0_0_100vmax_hsl(var(--border)/0.4)] after:[clip-path:inset(0_-100vmax)]"
// the start page's two buttons: equal halves side by side, labels may wrap
const HERO_BUTTON = "h-auto min-h-[52px] whitespace-normal rounded-[14px] px-[22px] py-1.5 text-center text-[16.5px] font-semibold leading-[1.3] sm:flex-1"
const STEP_PANEL = "mb-2 h-[200px] rounded-2xl border border-[#DDE2EC] bg-muted"

type Translate = Awaited<ReturnType<typeof getTranslations<"pages.landing">>>

// "1:43" and the spoken form for the play button; null when the length of the
// recording is not known
function promoDuration(locale: AppLocale, t: Translate): { shown: string | null; name: string } {
    const seconds = promoDurationSeconds(locale)
    if (seconds === null) return { shown: null, name: t("video.playName") }
    return {
        shown: formatTutorialDuration(seconds),
        name: t("video.playNameWithDuration", { minutes: Math.floor(seconds / 60), seconds: seconds % 60 })
    }
}

// Step 1: the address and a sample code. ABC123, like the field's
// placeholder, never a code that could be live. The canvas sizes (76-px icon)
// only from 1280 px: below, a column is too narrow for them (two columns on a
// tablet, three at 1024 px, the phone at 320 px).
function JoinIllustration() {
    return (
        <div aria-hidden="true" className={`${STEP_PANEL} flex items-center justify-center p-4 xl:p-5`}>
            <div className="flex items-center gap-3.5 rounded-[14px] border border-border/60 bg-white px-4 py-[18px] shadow-[0_12px_24px_-14px_rgba(8,13,33,0.3)] xl:gap-[18px] xl:px-[22px]">
                <QrCode className="h-16 w-16 shrink-0 text-foreground xl:h-[76px] xl:w-[76px]" strokeWidth={1.6} />
                <div className="flex flex-col gap-0.5">
                    <span className="text-[12.5px] text-muted-foreground">classperiment.com</span>
                    <span className="font-mono text-[26px] font-semibold tracking-[0.16em] text-foreground">ABC123</span>
                </div>
            </div>
        </div>
    )
}

// Step 2: a phone with a Stroop trial, the colour word printed in red
function TrialIllustration({ t }: { t: Translate }) {
    return (
        <div aria-hidden="true" className={`${STEP_PANEL} flex items-end justify-center overflow-hidden keep-ltr`}>
            <div className="flex h-[176px] w-fit min-w-[156px] flex-col items-center rounded-t-3xl border-2 border-b-0 border-foreground bg-white px-3.5 pt-3.5">
                <span className="h-[5px] w-11 rounded-full bg-[#C9CFDD]" />
                <span className="mt-[30px] font-mono text-[32px] font-semibold leading-none tracking-[0.04em] text-[#DC2626]">
                    {t("steps.illustration.colorWord")}
                </span>
                <div className="mt-auto flex gap-2 pb-4">
                    {[t("steps.illustration.red"), t("steps.illustration.blue")].map((label) => (
                        <span key={label} className="whitespace-nowrap rounded-[9px] border border-input px-[13px] py-[5px] text-[12.5px] font-semibold leading-[1.4] text-foreground">
                            {label}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    )
}

// an error bar on top of a bar: the whisker and its two caps
function ErrorBar() {
    return (
        <>
            <span className="absolute left-1/2 top-[-12px] -ml-px h-6 w-0.5 bg-foreground" />
            <span className="absolute left-1/2 top-[-12px] -ml-[7px] h-0.5 w-3.5 bg-foreground" />
            <span className="absolute left-1/2 top-2.5 -ml-[7px] h-0.5 w-3.5 bg-foreground" />
        </>
    )
}

// Step 3: two class means with error bars, no numbers; the bars differ in
// lightness, not only in hue
function ResultIllustration({ t }: { t: Translate }) {
    return (
        <div aria-hidden="true" className={`${STEP_PANEL} flex flex-col items-center justify-end gap-2 px-6 pb-4 pt-[22px] keep-ltr`}>
            <div className="flex h-[132px] items-end gap-9 border-b-2 border-input px-[22px]">
                <div className="relative h-[74px] w-16 rounded-t-lg bg-[#9DB8F5]">
                    <ErrorBar />
                </div>
                <div className="relative h-[112px] w-16 rounded-t-lg bg-primary">
                    <ErrorBar />
                </div>
            </div>
            <div className="flex gap-4 text-[12.5px] leading-[1.3] text-foreground/70">
                <span className="min-w-[84px] text-center">{t("steps.illustration.congruent")}</span>
                <span className="min-w-[84px] text-center">{t("steps.illustration.incongruent")}</span>
            </div>
        </div>
    )
}

function AudienceCard({ href, icon: Icon, title, text }: { href: string; icon: LucideIcon; title: string; text: string }) {
    return (
        <li className="min-w-0">
            {/* one link per card; its name is the title and the sentence */}
            <a
                href={href}
                className="group flex h-full items-center gap-[18px] rounded-[20px] border border-border/60 bg-card px-[26px] py-6 text-foreground/80 ring-offset-background transition-colors duration-150 ease-out hover:border-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
                <span aria-hidden="true" className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[13px] bg-muted text-primary">
                    <Icon className="h-[23px] w-[23px]" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="break-words font-display text-[1.1875rem] font-semibold leading-[1.3] text-foreground">{title}</span>
                    <span className="text-[15.5px] leading-normal">{text}</span>
                </span>
                <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-primary transition-transform duration-150 ease-out motion-safe:group-hover:translate-x-0.5" />
            </a>
        </li>
    )
}

export default async function LandingPage({ locale }: { locale: AppLocale }) {
    const t = await getTranslations({ locale, namespace: "pages.landing" })
    const duration = promoDuration(locale, t)

    const steps: { key: "join" | "run" | "discuss"; illustration: ReactNode }[] = [
        { key: "join", illustration: <JoinIllustration /> },
        { key: "run", illustration: <TrialIllustration t={t} /> },
        { key: "discuss", illustration: <ResultIllustration t={t} /> }
    ]

    return (
        <div className="flex flex-1 flex-col">
            {/* before the content is parsed: with /?code=… the content stays hidden
                until the join band has forwarded (src/lib/landingForward.ts) */}
            <script dangerouslySetInnerHTML={{ __html: LANDING_FORWARD_SCRIPT }} />
            <div data-landing-forwarding="" className="hidden flex-1 items-center justify-center p-4">
                {t("loading")}
            </div>

            <div data-landing-content="" className="page-transition flex flex-1 flex-col">
                <JoinBand />

                {/* a language nobody has proof-read yet says so here, below the band */}
                <Suspense fallback={null}>
                    <UnverifiedTranslationNotice placement="startPage" />
                </Suspense>

                {/* What it is: the claim, the intro, two buttons and the promo video */}
                <section
                    aria-labelledby="landing-claim"
                    className="flex flex-col gap-8 py-[clamp(2.5rem,5.5vw,4.5rem)] lg:flex-row lg:items-center lg:gap-14"
                >
                    <div className="flex min-w-0 flex-col gap-5 lg:flex-[1_1_480px]">
                        <h1
                            id="landing-claim"
                            className="break-words font-display text-[clamp(2.25rem,4.6vw,3.25rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-foreground [text-wrap:balance]"
                        >
                            {t("about.title")}
                        </h1>
                        <p className="max-w-[34em] text-[clamp(1.0625rem,1.5vw,1.1875rem)] leading-[1.6] text-foreground/70">{t("about.intro")}</p>
                        <CallToActionLinks
                            locale={locale}
                            createLabel={t("about.ctaCreate")}
                            tryLabel={t("about.ctaTry")}
                            className="mt-1 gap-2.5"
                            linkClassName={HERO_BUTTON}
                        />
                        <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[14.5px] leading-normal text-foreground/70">
                            {(["free", "noAccount", "browser"] as const).map((chip) => (
                                <li key={chip} className="inline-flex items-center gap-[7px]">
                                    <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-success" strokeWidth={2.5} />
                                    {t(`about.chips.${chip}`)}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="w-full min-w-0 max-w-[600px] lg:flex-[1_1_440px]">
                        <LandingVideo
                            lang={promoLocale(locale)}
                            src={mediaUrl("promo", locale, "mp4")}
                            poster={mediaUrl("promo", locale, "jpg")}
                            captionsSrc={mediaUrl("promo", locale, "vtt")}
                            title={t("video.title")}
                            caption={t("video.caption")}
                            playLabel={t("video.play")}
                            playName={duration.name}
                            duration={duration.shown}
                            posterAlt={t("video.posterAlt")}
                            transcriptLabel={t("video.transcript")}
                        />
                    </div>
                </section>

                {/* How it works: a white band with hairlines, three numbered steps */}
                <section
                    aria-labelledby="landing-steps-title"
                    className={`${BAND} ${BAND_HAIRLINES} flex flex-col gap-[clamp(1.5rem,2.6vw,2rem)] bg-card py-[clamp(3rem,5.5vw,4.5rem)] [box-shadow:0_0_0_100vmax_hsl(var(--card))]`}
                >
                    <h2
                        id="landing-steps-title"
                        className="break-words font-display text-[clamp(1.625rem,2.6vw,2.125rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-foreground [text-wrap:balance]"
                    >
                        {t("steps.title")}
                    </h2>
                    <ol className="grid gap-[clamp(1.5rem,2.6vw,2rem)] sm:grid-cols-2 lg:grid-cols-3">
                        {steps.map(({ key, illustration }, index) => (
                            <li key={key} className="flex min-w-0 flex-col gap-2.5">
                                {illustration}
                                <p className="font-mono text-[13px] font-medium uppercase tracking-[0.07em] text-foreground/70">
                                    {t("steps.label", { n: index + 1 })}
                                </p>
                                <h3 className="break-words font-display text-xl font-semibold leading-[1.25] tracking-[-0.01em] text-foreground">
                                    {t(`steps.${key}.title`)}
                                </h3>
                                <p className="text-base leading-[1.6] text-foreground/80">{t(`steps.${key}.text`)}</p>
                            </li>
                        ))}
                    </ol>
                </section>

                {/* For lecturers and for the curious */}
                <ul className="grid gap-4 pb-4 pt-[clamp(2.5rem,5vw,4rem)] min-[700px]:grid-cols-2 lg:pb-8">
                    <AudienceCard href={`/${locale}/teach`} icon={GraduationCap} title={t("explore.teachPrompt")} text={t("explore.teachLink")} />
                    <AudienceCard href={`/${locale}/try`} icon={FlaskConical} title={t("explore.prompt")} text={t("explore.link")} />
                </ul>
            </div>
        </div>
    )
}
