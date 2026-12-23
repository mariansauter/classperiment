import { Archive, ArrowRight, ExternalLink, FlaskConical, Landmark, Mail, Megaphone, MessageSquarePlus, MonitorSmartphone, Server, ShieldCheck, type LucideIcon } from "lucide-react"

import { KofiLogo } from "@/components/brand/KofiLogo"
import { PayPalLogo } from "@/components/brand/PayPalLogo"
import { CopyLinkButton } from "@/components/content/CopyLinkButton"
import { ContentFallbackFrame } from "@/components/content/LegalFallbackNotice"
import { getPageContent } from "@/content"
import { splitEmphasis } from "@/content/support/emphasis"
import type { AppLocale } from "@/lib/i18nRouting"
import { absoluteUrl, localizedPath } from "@/lib/seo"
import { PAYPAL_URL, SUPPORT_CONTACT_EMAIL, SUPPORT_SIGNATURE, SUPPORT_URL } from "@/lib/supportLink"

// /support: the one page that asks for voluntary support. The footer links
// here; the outgoing links (Ko-fi, PayPal once its address is set) live only
// on this page. Support is voluntary and unlocks nothing, so the texts never
// call it a donation in the tax sense and never promise anything in return.
//
// v0.27 layout (design handoff of 2026-11-15): the hero with the support card,
// then "why" and "what for" as full-width bands, then three cards with other
// ways to help. Server-rendered; only the copy button is a client component.
// No analytics event on this page, least of all on the two support buttons:
// the card promises that Classperiment stores nothing about a contribution.

// The Ko-fi button: Ko-fi's orange with dark text (5.5:1; white text on this
// orange would be 2.95:1, so never white). Brand colours, not theme tokens.
const KOFI_BUTTON = "border-[#FF6433] bg-[#FF6433] text-[#202020] hover:border-[#F25F30] hover:bg-[#F25F30] hover:text-[#202020]"
// A full-width band out of the 1180-px container: the colour is painted as a
// spread shadow (added per band) and clipped back to the band's own height. A
// shadow is not part of the scrollable area, so the page never gets a
// horizontal scrollbar from it, at any width.
const BAND = "relative [clip-path:inset(0_-100vmax)]"
// the hairlines at the band's top and bottom edge, as wide as the band
const BAND_HAIRLINES =
    "before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-border/40 before:[box-shadow:0_0_0_100vmax_hsl(var(--border)/0.4)] before:[clip-path:inset(0_-100vmax)] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-border/40 after:[box-shadow:0_0_0_100vmax_hsl(var(--border)/0.4)] after:[clip-path:inset(0_-100vmax)]"

// a support button: min-height, not a fixed height, so a long label wraps
const SUPPORT_BUTTON =
    "btn-press flex min-h-14 w-full items-center gap-3 rounded-[14px] border px-[18px] py-2 text-[16.5px] font-semibold leading-[1.3] no-underline ring-offset-background transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
const H2 = "break-words font-display text-[clamp(1.625rem,2.6vw,2.125rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-foreground [text-wrap:balance]"
const H3 = "mt-1 break-words font-display text-xl font-semibold leading-[1.25] tracking-[-0.01em] text-foreground"
const PROSE_SIZE = "text-[clamp(1.0625rem,1.4vw,1.1875rem)]"
const CARD = "flex min-w-0 flex-col gap-3 rounded-[20px] border border-border/60 bg-card p-[26px]"
const TEXT_LINK =
    "group mt-1 inline-flex min-h-11 max-w-full items-center gap-2 self-start rounded-md text-[15.5px] font-semibold leading-snug text-primary underline-offset-4 transition-colors duration-150 ease-out hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"

const ITEM_ICONS: [LucideIcon, LucideIcon, LucideIcon, LucideIcon] = [Server, Archive, MonitorSmartphone, FlaskConical]

function IconTile({ icon: Icon, size }: { icon: LucideIcon; size: "row" | "card" }) {
    return (
        <span
            aria-hidden="true"
            className={
                size === "row"
                    ? "inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl bg-muted text-primary"
                    : "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[13px] bg-muted text-primary"
            }
        >
            <Icon className={size === "row" ? "h-[22px] w-[22px]" : "h-[23px] w-[23px]"} />
        </span>
    )
}

// a paragraph of "why" with its emphasis in bold, or plain when it lacks it
function WhyParagraph({ text, emphasis }: { text: string; emphasis: string }) {
    const parts = splitEmphasis(text, emphasis)
    if (!parts) return <p>{text}</p>
    return (
        <p>
            {parts.before}
            <strong className="font-semibold text-foreground">{parts.emphasis}</strong>
            {parts.after}
        </p>
    )
}

export default function SupportPage({ locale }: { locale: AppLocale }) {
    const { content, contentLocale, fallback, legalNotice } = getPageContent("support", locale)
    // what the copy button copies: the lecturers' page in the page's language
    const teachUrl = absoluteUrl(localizedPath("/teach", locale))
    const { tell, wishes, institutions } = content.otherWays

    const body = (
        <div className="page-transition flex flex-1 flex-col">
            {/* Hero: the text, then the support card; side by side from lg */}
            <div className="grid items-center gap-8 pb-10 pt-4 sm:pb-14 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-14 lg:pb-[72px] lg:pt-10">
                <div className="flex min-w-0 flex-col gap-5">
                    <h1 className="break-words font-display text-[clamp(2.375rem,5.4vw,4rem)] font-semibold leading-[1.04] tracking-[-0.025em] text-foreground [text-wrap:balance]">
                        {content.title}
                    </h1>
                    <p className="max-w-[34em] text-[clamp(1.125rem,1.6vw,1.3125rem)] leading-[1.55] text-foreground/70">{content.subtitle}</p>
                </div>

                <section
                    aria-labelledby="support-how-title"
                    className="flex w-full min-w-0 max-w-[460px] flex-col gap-5 rounded-3xl border border-border/60 bg-card p-6 [box-shadow:0_1px_2px_rgb(8_13_33/0.04),0_18px_44px_-18px_rgb(8_13_33/0.18)] sm:p-8"
                >
                    <div className="flex flex-col gap-1.5">
                        <h2 id="support-how-title" className="break-words font-display text-2xl font-semibold leading-[1.2] tracking-[-0.015em] text-foreground">
                            {content.howTitle}
                        </h2>
                        <p className="text-base leading-[1.55] text-muted-foreground">{content.howIntro}</p>
                    </div>
                    <div className="flex flex-col gap-2.5">
                        <a
                            href={SUPPORT_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-describedby="support-new-tab-note"
                            className={`${SUPPORT_BUTTON} ${KOFI_BUTTON}`}
                            data-support-link="kofi"
                        >
                            <KofiLogo className="h-[27px] w-[34px] shrink-0" />
                            <span className="min-w-0 flex-1">{content.kofiLabel}</span>
                            <ExternalLink aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
                        </a>
                        {PAYPAL_URL && (
                            <a
                                href={PAYPAL_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-describedby="support-new-tab-note"
                                className={`${SUPPORT_BUTTON} border-input bg-card text-foreground hover:bg-accent hover:text-foreground`}
                                data-support-link="paypal"
                            >
                                <PayPalLogo className="h-[26px] w-[26px] shrink-0" />
                                <span className="min-w-0 flex-1">{content.paypalLabel}</span>
                                <ExternalLink aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
                            </a>
                        )}
                        <p id="support-new-tab-note" className="mt-0.5 text-sm leading-normal text-muted-foreground">
                            {content.newTabNote}
                        </p>
                    </div>
                    <div aria-hidden="true" className="h-px bg-border/40" />
                    <div className="flex items-start gap-3.5">
                        <span aria-hidden="true" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success">
                            <ShieldCheck className="h-[21px] w-[21px]" />
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                            <p className="text-[15.5px] font-semibold leading-normal text-foreground">{content.privacyLead}</p>
                            <p className="text-[15px] leading-[1.55] text-foreground/80">{content.privacyNote}</p>
                            <p className="text-[13px] leading-normal text-muted-foreground">{content.externalNote}</p>
                        </div>
                    </div>
                </section>
            </div>

            {/* Why it should stay free: a white band with hairlines */}
            <section aria-labelledby="support-why-title" className={`${BAND} ${BAND_HAIRLINES} bg-card py-12 [box-shadow:0_0_0_100vmax_hsl(var(--card))] sm:py-16 lg:py-[72px]`}>
                <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-14">
                    <h2 id="support-why-title" className={H2}>
                        {content.why.title}
                    </h2>
                    <div className={`flex max-w-[680px] flex-col gap-[18px] leading-[1.7] text-foreground/80 ${PROSE_SIZE}`}>
                        {content.why.paragraphs.map((paragraph) => (
                            <WhyParagraph key={paragraph} text={paragraph} emphasis={content.why.emphasis} />
                        ))}
                    </div>
                </div>
            </section>

            {/* What support pays for: a tinted band */}
            <section aria-labelledby="support-what-title" className={`${BAND} bg-muted py-12 [box-shadow:0_0_0_100vmax_hsl(var(--muted))] sm:py-16 lg:py-[72px]`}>
                <div className="flex flex-col gap-6 sm:gap-8">
                    <div className="flex flex-col gap-2.5">
                        <h2 id="support-what-title" className={H2}>
                            {content.what.title}
                        </h2>
                        <p className={`leading-[1.65] text-foreground/70 ${PROSE_SIZE}`}>{content.what.intro}</p>
                        {/* v1.0.1: the paragraph is in the first person; the name says whose */}
                        <p className="text-sm text-foreground/60" data-support-signature="">{SUPPORT_SIGNATURE}</p>
                    </div>
                    <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-3.5">
                        {content.what.items.map((item, index) => (
                            <li key={item} className="flex min-h-20 min-w-0 items-center gap-4 rounded-2xl border border-border/50 bg-card px-5 py-4">
                                <IconTile icon={ITEM_ICONS[index]} size="row" />
                                <span className="min-w-0 break-words text-[16.5px] font-medium leading-[1.45] text-foreground">{item}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="mt-2 border-t border-border/60 pt-6 sm:mt-4 sm:pt-8">
                        <p className={`leading-[1.65] text-foreground/80 ${PROSE_SIZE}`}>{content.what.closing}</p>
                    </div>
                </div>
            </section>

            {/* Other ways to help: three cards, each with one action */}
            <section aria-labelledby="support-other-title" className="flex flex-col gap-6 pb-6 pt-12 sm:gap-8 sm:pt-16 lg:pb-10 lg:pt-[72px]">
                <h2 id="support-other-title" className={H2}>
                    {content.otherWays.title}
                </h2>
                <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-4">
                    <li className={CARD}>
                        <IconTile icon={Megaphone} size="card" />
                        <h3 className={H3}>{tell.title}</h3>
                        <p className="flex-1 text-base leading-[1.6] text-foreground/80">{tell.text}</p>
                        <CopyLinkButton url={teachUrl} labels={{ action: tell.action, done: tell.done, failed: tell.failed }} />
                    </li>
                    <li className={CARD}>
                        <IconTile icon={MessageSquarePlus} size="card" />
                        <h3 className={H3}>{wishes.title}</h3>
                        <p className="flex-1 text-base leading-[1.6] text-foreground/80">{wishes.text}</p>
                        <a href={`/${locale}/requests`} className={TEXT_LINK}>
                            <span className="min-w-0">{wishes.action}</span>
                            <ArrowRight aria-hidden="true" className="h-[18px] w-[18px] shrink-0 transition-transform duration-150 ease-out motion-safe:group-hover:translate-x-0.5" />
                        </a>
                    </li>
                    <li className={CARD}>
                        <IconTile icon={Landmark} size="card" />
                        <h3 className={H3}>{institutions.title}</h3>
                        <p className="flex-1 text-base leading-[1.6] text-foreground/80">{institutions.text}</p>
                        <a href={`mailto:${SUPPORT_CONTACT_EMAIL}`} className={TEXT_LINK}>
                            <Mail aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
                            <span className="min-w-0 [overflow-wrap:anywhere]">{SUPPORT_CONTACT_EMAIL}</span>
                        </a>
                    </li>
                </ul>
            </section>
        </div>
    )

    return (
        <ContentFallbackFrame page="support" locale={locale} contentLocale={contentLocale} fallback={fallback} legalNotice={legalNotice}>
            {body}
        </ContentFallbackFrame>
    )
}
