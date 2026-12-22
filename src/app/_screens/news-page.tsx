import { Fragment } from "react"
import { getTranslations } from "next-intl/server"
import { Newspaper } from "lucide-react"

import { ContentFallbackFrame } from "@/components/content/LegalFallbackNotice"
import { NewsActions } from "@/components/news/NewsActions"
import { CallToActionLinks } from "@/components/teach/CallToActionLinks"
import { getPageContent } from "@/content"
import type { NewsContent } from "@/content/news/types"
import type { AppLocale } from "@/lib/i18nRouting"
import { localeInfo, pickText } from "@/lib/locale"
import {
    NEWS_ENTRIES,
    builtWishesFor,
    formatNewsDate,
    newsFeedPath,
    semesterUpdateMailto,
    type NewsEntry
} from "@/lib/news"

// /news ("Neuigkeiten"): what each release brought, for the people who run
// sessions, newest first (data: src/lib/news.ts). The "Semester update" block
// at the top is the page's one ask; it is an ordinary mail, nothing is stored.
// The page's texts are in src/content/news/<locale>.ts (v0.22.0); the footer
// label, the dashboard card and the what's-new link are in messages/*.json,
// and so is the note of a further language that its entries are in English
// (pages.news.entriesInEnglish, v0.23).

const linkClassName = "font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80"

// The lang attribute of a text held per language (entries, wishes): none
// while it has its own wording in the page's locale (en and de always), else
// English's, which pickText shows instead. The page chrome (src/content/news)
// is marked separately, so a further locale can have French entries under an
// English chrome or the other way round.
function textLang(text: NewsEntry["title"], locale: AppLocale): string | undefined {
    return Object.prototype.hasOwnProperty.call(text, locale) ? undefined : localeInfo("en").bcp47
}

// the attribute itself only when there is a language to name: a lang={undefined}
// would still travel in the page's RSC payload and change /en and /de
function langAttr(lang: string | undefined): { lang?: string } {
    return lang ? { lang } : {}
}

function NewsEntryCard({ entry, locale, content, chromeLang }: { entry: NewsEntry; locale: AppLocale; content: NewsContent; chromeLang: string | undefined }) {
    // in the page language's collation, as the feed (en and de order pinned by tests/news.test.ts)
    const wishes = builtWishesFor(entry, undefined, locale)

    return (
        // scroll-mt keeps the sticky header off the heading after a jump from the feed
        <article id={entry.id} aria-labelledby={`${entry.id}-title`} className="scroll-mt-28 rounded-[28px] border border-border/80 bg-card p-6 shadow-sm sm:p-7">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                <time dateTime={entry.date}>{formatNewsDate(entry.date, locale)}</time>
                <span aria-hidden="true" className="text-border">·</span>
                <span className="font-mono tabular-nums">{entry.version}</span>
            </p>
            <h3 id={`${entry.id}-title`} {...langAttr(textLang(entry.title, locale))} className="mt-2 text-xl font-semibold tracking-tight text-foreground">{pickText(entry.title, locale)}</h3>
            <p {...langAttr(textLang(entry.summary, locale))} className="mt-3 text-sm leading-7 text-foreground/80 sm:text-[15px]">{pickText(entry.summary, locale)}</p>
            {entry.items && (
                <ul className="mt-4 space-y-3 text-sm leading-7 text-foreground/80 sm:text-[15px]">
                    {entry.items.map((item) => (
                        <li key={item.en} className="flex gap-3">
                            <span className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                            <span {...langAttr(textLang(item, locale))}>{pickText(item, locale)}</span>
                        </li>
                    ))}
                </ul>
            )}
            {wishes.length > 0 && (
                <p className="mt-4 text-sm leading-7 text-foreground/80 sm:text-[15px]">
                    <span {...langAttr(chromeLang)} className="font-semibold text-foreground">{content.fromWishlist}</span>{" "}
                    {wishes.map((wish, index) => (
                        <Fragment key={wish.id}>
                            {index > 0 && ", "}
                            {wish.taskName ? (
                                <a href={`/${locale}/try/${wish.taskName}`} {...langAttr(textLang(wish.title, locale))} className={linkClassName} title={content.tryLabel}>
                                    {pickText(wish.title, locale)}
                                </a>
                            ) : textLang(wish.title, locale) ? (
                                <span {...langAttr(textLang(wish.title, locale))}>{pickText(wish.title, locale)}</span>
                            ) : (
                                pickText(wish.title, locale)
                            )}
                        </Fragment>
                    ))}
                    .
                </p>
            )}
        </article>
    )
}

export default async function NewsPage({ locale }: { locale: AppLocale }) {
    const { content, contentLocale, fallback, legalNotice } = getPageContent("news", locale)
    // the chrome's language where it is not the page's (no attribute on /en and /de)
    const chromeLang = fallback ? localeInfo(contentLocale).bcp47 : undefined
    const tTeach = await getTranslations({ locale, namespace: "pages.teach" })
    // v0.23: the entries (release notes) stay English in a preview language;
    // the page says so once, in its own language, when one of them falls back
    // (never on /en and /de, where every entry has its text: the heading is
    // then the section's first child exactly as before)
    const entriesNote = NEWS_ENTRIES.some((entry) => textLang(entry.title, locale) || textLang(entry.summary, locale))
        ? (await getTranslations({ locale, namespace: "pages.news" }))("entriesInEnglish")
        : null
    const entriesHeading = (
        <h2 id="news-entries-title" {...langAttr(chromeLang)} className="text-2xl font-semibold tracking-tight text-foreground">{content.entriesTitle}</h2>
    )

    const body = (
        <div className="page-transition flex flex-1 justify-center py-4 sm:py-8">
            <div className="w-full min-w-0 max-w-4xl space-y-6">
                <div {...langAttr(chromeLang)} className="space-y-3">
                    <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-muted/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{content.eyebrow}</span>
                    </div>
                    <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                        {content.title}
                    </h1>
                    <p className="max-w-3xl text-base leading-relaxed text-foreground/70 sm:text-lg">
                        {content.subtitle}
                    </p>
                </div>

                <section aria-labelledby="semester-update-title" {...langAttr(chromeLang)} className="rounded-[28px] border border-primary/20 bg-primary/[0.04] p-6 shadow-sm sm:p-7">
                    <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/[0.06] px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary">
                        <span>{content.update.eyebrow}</span>
                    </div>
                    <h2 id="semester-update-title" className="mt-3 text-xl font-semibold tracking-tight text-foreground">{content.update.title}</h2>
                    <p className="mt-4 text-sm leading-7 text-foreground/80 sm:text-[15px]">{content.update.body}</p>
                    <NewsActions
                        mailHref={semesterUpdateMailto()}
                        mailLabel={content.update.mailLabel}
                        feedHref={newsFeedPath(locale)}
                        feedLabel={content.update.feedLabel}
                    />
                    <p className="mt-5 text-xs leading-6 text-muted-foreground">{content.update.howNote}</p>
                    <p className="mt-1 text-xs leading-6 text-muted-foreground">{content.update.privacyNote}</p>
                </section>

                <section aria-labelledby="news-entries-title" className="space-y-5">
                    {entriesNote ? (
                        <>
                            {entriesHeading}
                            <p className="text-sm leading-6 text-muted-foreground" data-news-entries-note="">{entriesNote}</p>
                        </>
                    ) : (
                        entriesHeading
                    )}
                    {NEWS_ENTRIES.map((entry) => (
                        <NewsEntryCard key={entry.id} entry={entry} locale={locale} content={content} chromeLang={chromeLang} />
                    ))}
                </section>

                <CallToActionLinks locale={locale} createLabel={tTeach("ctaCreate")} tryLabel={tTeach("ctaTry")} className="pt-2" />
            </div>
        </div>
    )

    return (
        <ContentFallbackFrame page="news" locale={locale} contentLocale={contentLocale} fallback={fallback} legalNotice={legalNotice} markContent={false}>
            {body}
        </ContentFallbackFrame>
    )
}
