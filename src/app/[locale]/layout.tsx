import type { Metadata } from "next"
import { Suspense } from "react"
import { NextIntlClientProvider } from "next-intl"
import { notFound } from "next/navigation"
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server"

import { BrandLockup } from "@/components/brand/BrandLockup"
import { FocusClearOfHeader } from "@/components/brand/FocusClearOfHeader"
import { HeaderMenu } from "@/components/brand/HeaderMenu"
import { HeaderNav } from "@/components/brand/HeaderNav"
import { LangSync } from "@/components/brand/LangSync"
import { LocaleSwitcher } from "@/components/brand/LocaleSwitcher"
import { LocaleSwitcherFallback } from "@/components/brand/LocaleSwitcherFallback"
import { LocaleSuggestion } from "@/components/brand/LocaleSuggestion"
import { UnverifiedTranslationNotice } from "@/components/brand/UnverifiedTranslationNotice"
import { FooterFeedbackTrigger } from "@/components/feedback/FooterFeedbackTrigger"
import { routing } from "@/lib/i18nRouting"
import { dataScriptSyncSnippet } from "@/fonts/scripts"
import { dirSyncSnippet, enabledLocales, isEnabledLocale, isLiveLocale, localeInfo, resolveAppLocale } from "@/lib/locale"
import { NEWS_PAGE_PATH } from "@/lib/news"
import { SITE_ORIGIN } from "@/lib/seo"
import { SUPPORT_PAGE_PATH } from "@/lib/supportLink"

import packageJson from "../../../package.json"

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }))
}

type LocaleLayoutProps = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

export async function generateMetadata({
    params
}: Pick<LocaleLayoutProps, "params">): Promise<Metadata> {
    const { locale: requestedLocale } = await params
    const locale = resolveAppLocale(requestedLocale)
    // through the messages loader, so a locale without its own meta texts gets English
    const t = await getTranslations({ locale, namespace: "meta" })
    const appName = t("appName")

    return {
        // one origin for every relative URL in the pages' metadata (hreflang,
        // canonical, feed link, OpenGraph images)
        metadataBase: new URL(SITE_ORIGIN),
        title: {
            template: `%s | ${appName}`,
            default: appName
        },
        description: t("description"),
        applicationName: appName,
        // a preview or pseudo locale exists only in a preview build: never indexed
        // (every live locale is indexed, verified or not)
        ...(isLiveLocale(locale) ? {} : { robots: { index: false, follow: false } })
    }
}

export default async function LocaleLayout({
    children,
    params
}: LocaleLayoutProps) {
    const { locale } = await params

    if (!isEnabledLocale(locale)) {
        notFound()
    }

    setRequestLocale(locale)
    const messages = await getMessages()
    const t = await getTranslations("common")

    return (
        <NextIntlClientProvider locale={locale} messages={messages}>
            <LangSync />
            {/* v0.26 (A11Y-5): a control Shift+Tab reaches under the sticky header is scrolled out from under it */}
            <FocusClearOfHeader />
            {/* The root layout resolves <html lang> from cookie/Accept-Language
                (it cannot see this URL segment); when someone opens a link in
                the other locale that guess is wrong, so correct the attribute
                synchronously before anything below is parsed — LangSync only
                runs after hydration and covers client-side switches. */}
            <script
                dangerouslySetInnerHTML={{
                    __html: `document.documentElement.lang=${JSON.stringify(locale)}${dataScriptSyncSnippet(localeInfo(locale).script, enabledLocales().map((code) => localeInfo(code).script))}${dirSyncSnippet(locale, enabledLocales())}`
                }}
            />
            {/* First focusable element on every page (WCAG 2.4.1): visually
                hidden until keyboard focus reaches it, then shown above the
                sticky header. Targets the <main> landmark below. */}
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lg"
            >
                {t("skipToContent")}
            </a>
            <header className="app-header sticky top-0 z-[55] w-full border-b border-border/70 bg-background/[0.92] backdrop-blur-xl">
                <div className="mx-auto flex min-h-14 max-w-[1180px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2 min-[360px]:gap-y-3 min-[360px]:py-3 sm:px-6 lg:px-8">
                    {/* Menu button: on phones and tablets in front of the logo (the
                        logo row has room left, the row with Join/Try/Create and the
                        language switch has none at 360 px); on desktops right after
                        Join/Try/Create, read as "more pages". Two instances, one
                        hidden per breakpoint, so the tab order follows what is seen.
                        z-[55] on the header: above the task pages' z-50 overlays
                        (waiting room, rotate device), below dialogs (z-[60]).
                        Below 360 px the rows sit closer: a longer Join/Try/Create
                        (German) pushes the language switch onto a third row, and
                        the sticky header's height is taken from every task's room
                        (the cancellation field needs 536 px of a 700-px phone). */}
                    <div className="flex items-center gap-2">
                        <div className="lg:hidden">
                            <HeaderMenu />
                        </div>
                        <BrandLockup />
                    </div>
                    {/* lg:contents dissolves this group on desktops: the nav then sits
                        right of the logo (its lg:me-auto takes the free space) and
                        only the language switch stays at the right edge. Phones and
                        tablets keep nav and language switch together on the right. */}
                    <div className="flex flex-wrap items-center justify-end gap-x-1.5 gap-y-1 min-[360px]:gap-y-1.5 sm:gap-2 lg:contents">
                        <HeaderNav className="lg:ms-3" />
                        <div className="hidden lg:me-auto lg:block">
                            <HeaderMenu />
                        </div>
                        <Suspense fallback={<LocaleSwitcherFallback />}>
                            <LocaleSwitcher />
                        </Suspense>
                    </div>
                </div>
            </header>
            {/* the page in the device's language, when the site has it and the page is in another
                (not on the student's way through a task; rendered in the browser only) */}
            <Suspense fallback={null}>
                <LocaleSuggestion />
            </Suspense>
            {/* a language nobody has proof-read yet says so under the header (not on the
                student's way through a task); English and German render nothing here */}
            {localeInfo(locale).verified ? null : (
                <Suspense fallback={null}>
                    <UnverifiedTranslationNotice />
                </Suspense>
            )}

            {/* tabIndex -1: skip-link target; programmatic focus only, no tab stop */}
            <main id="main-content" tabIndex={-1} className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                {children}
            </main>

            <footer className="app-footer mt-auto w-full border-t border-border/70 py-6 text-center text-sm text-muted-foreground">
                <div className="flex flex-col items-center justify-center gap-1">
                    <span className="font-medium tracking-tight text-foreground/80">{t("brandName")}</span>
                    <span className="text-xs">{t("footerPrivacy")}</span>
                    {/* flex-wrap: with the feedback trigger the row no longer fits a
                        390px phone in German; each link is at least 24 px high
                        (min-h-6), so the wrapped rows meet the target size of
                        WCAG 2.5.8 on phones (v0.24.0) */}
                    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                        {/* the pages for lecturers are linked here and not in the header
                            nav, which has no room left on a 360 px phone */}
                        <a
                            href={`/${locale}/teach`}
                            className="inline-flex min-h-6 items-center text-xs font-medium text-primary transition-colors hover:text-primary/80"
                        >
                            {t("footerTeachLink")}
                        </a>
                        <span aria-hidden="true" className="text-xs text-border">·</span>
                        <a
                            href={`/${locale}/tutorials`}
                            className="inline-flex min-h-6 items-center text-xs font-medium text-primary transition-colors hover:text-primary/80"
                        >
                            {t("footerTutorialsLink")}
                        </a>
                        <span aria-hidden="true" className="text-xs text-border">·</span>
                        <a
                            href={`/${locale}/requests`}
                            className="inline-flex min-h-6 items-center text-xs font-medium text-primary transition-colors hover:text-primary/80"
                        >
                            {t("footerRequestsLink")}
                        </a>
                        <span aria-hidden="true" className="text-xs text-border">·</span>
                        <a
                            href={`/${locale}/try`}
                            className="inline-flex min-h-6 items-center text-xs font-medium text-primary transition-colors hover:text-primary/80"
                        >
                            {t("footerTryLink")}
                        </a>
                        <span aria-hidden="true" className="text-xs text-border">·</span>
                        <a
                            href={`/${locale}/rankings`}
                            className="inline-flex min-h-6 items-center text-xs font-medium text-primary transition-colors hover:text-primary/80"
                        >
                            {t("footerRankingsLink")}
                        </a>
                        <span aria-hidden="true" className="text-xs text-border">·</span>
                        <a
                            href={`/${locale}/privacy`}
                            className="inline-flex min-h-6 items-center text-xs font-medium text-primary transition-colors hover:text-primary/80"
                        >
                            {t("footerPrivacyLink")}
                        </a>
                        <span aria-hidden="true" className="text-xs text-border">·</span>
                        <a
                            href={`/${locale}/impressum`}
                            className="inline-flex min-h-6 items-center text-xs font-medium text-primary transition-colors hover:text-primary/80"
                        >
                            {t("footerImpressumLink")}
                        </a>
                        <span aria-hidden="true" className="text-xs text-border">·</span>
                        <a
                            href={`/${locale}/accessibility`}
                            className="inline-flex min-h-6 items-center text-xs font-medium text-primary transition-colors hover:text-primary/80"
                        >
                            {t("footerAccessibilityLink")}
                        </a>
                        <span aria-hidden="true" className="text-xs text-border">·</span>
                        {/* v0.21.1: what each release brought, and the semester update by mail */}
                        <a
                            href={`/${locale}/${NEWS_PAGE_PATH}`}
                            className="inline-flex min-h-6 items-center text-xs font-medium text-primary transition-colors hover:text-primary/80"
                        >
                            {t("footerNewsLink")}
                        </a>
                        <span aria-hidden="true" className="text-xs text-border">·</span>
                        {/* voluntary support for the project: one quiet link to the /support page,
                            which explains why the platform stays free and holds the outgoing links */}
                        <a
                            href={`/${locale}/${SUPPORT_PAGE_PATH}`}
                            className="inline-flex min-h-6 items-center text-xs font-medium text-primary transition-colors hover:text-primary/80"
                        >
                            {t("footerSupportLink")}
                        </a>
                        {/* hidden on task/consent/instructions/try-task routes; renders its own separator */}
                        <FooterFeedbackTrigger />
                        <span aria-hidden="true" className="text-xs text-border">·</span>
                        {/* language-neutral, so bug reports and SUS screenshots identify the build */}
                        <span className="text-xs text-muted-foreground">v{packageJson.version}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                        {/* opacity only on the logo image: the text at 0.7 alpha fell to
                            3.31:1 — full-opacity muted-foreground is 6.63:1 (WCAG AA) */}
                        <span className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">{t("funding.fundedByPrefix")}</span>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src="/logos/stiftung-hochschullehre.svg"
                                alt={t("funding.stiftungAlt")}
                                className="h-[72px] w-auto opacity-70 transition-opacity hover:opacity-100"
                            />
                        </span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src="/logos/ugo-teaching-lab.svg"
                            alt={t("funding.projectAlt")}
                            className="h-16 w-auto opacity-70 transition-opacity hover:opacity-100"
                        />
                    </div>
                </div>
            </footer>
        </NextIntlClientProvider>
    )
}
