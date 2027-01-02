import { applyBidiPageContent } from "../lib/locale/bidi"
import { isKnownLocale, localeInfo } from "../lib/locale/info"
import { applyPseudoPageContent } from "../lib/locale/pseudo"
import type { AppLocale, BaseLocale } from "../lib/locale/registry"
import type { AccessibilityContent } from "./accessibility/types"
import type { ImpressumContent } from "./impressum/types"
import type { NewsContent } from "./news/types"
import type { PrivacyContent } from "./privacy/types"
import type { SupportContent } from "./support/types"
import { isLegalPage, type PageId, type PageModule } from "./types"

import * as accessibilityDe from "./accessibility/de"
import * as accessibilityEn from "./accessibility/en"
import * as impressumDe from "./impressum/de"
import * as impressumEn from "./impressum/en"
import * as newsDe from "./news/de"
import * as newsEn from "./news/en"
import * as newsHu from "./news/hu"
import * as newsHe from "./news/he"
import * as newsFa from "./news/fa"
import * as newsAr from "./news/ar"
import * as newsTr from "./news/tr"
import * as newsPl from "./news/pl"
import * as newsJa from "./news/ja"
import * as newsZhCn from "./news/zh-CN"
import * as newsEl from "./news/el"
import * as newsPtBr from "./news/pt-BR"
import * as newsIt from "./news/it"
import * as newsEs from "./news/es"
import * as newsFr from "./news/fr"
import * as privacyDe from "./privacy/de"
import * as privacyEn from "./privacy/en"
import * as supportDe from "./support/de"
import * as supportEn from "./support/en"
import * as supportHu from "./support/hu"
import * as supportHe from "./support/he"
import * as supportFa from "./support/fa"
import * as supportAr from "./support/ar"
import * as supportTr from "./support/tr"
import * as supportPl from "./support/pl"
import * as supportJa from "./support/ja"
import * as supportZhCn from "./support/zh-CN"
import * as supportEl from "./support/el"
import * as supportPtBr from "./support/pt-BR"
import * as supportIt from "./support/it"
import * as supportEs from "./support/es"
import * as supportFr from "./support/fr"

export { LEGAL_PAGES, PAGE_IDS, isLegalPage, type ContentReview, type LegalPageId, type PageId, type PageModule } from "./types"

// v0.22.0 (Batch 7, module C): the texts of the pages that keep them in code.
// A further language adds its module here (import * as privacyFr from
// "./privacy/fr", then `fr: privacyFr`); a legal page's module needs `review`.
export interface PageContentMap {
    privacy: PrivacyContent
    impressum: ImpressumContent
    accessibility: AccessibilityContent
    support: SupportContent
    news: NewsContent
}

type PageModules = { [P in PageId]: Record<BaseLocale, PageModule<PageContentMap[P]>> & Partial<Record<AppLocale, PageModule<PageContentMap[P]>>> }

export const PAGE_MODULES: PageModules = {
    privacy: { en: privacyEn, de: privacyDe },
    impressum: { en: impressumEn, de: impressumDe },
    accessibility: { en: accessibilityEn, de: accessibilityDe },
    support: { en: supportEn, de: supportDe, fr: supportFr, es: supportEs, it: supportIt, "pt-BR": supportPtBr, el: supportEl, "zh-CN": supportZhCn, ja: supportJa, pl: supportPl, tr: supportTr, ar: supportAr, fa: supportFa, he: supportHe, hu: supportHu },
    news: { en: newsEn, de: newsDe, fr: newsFr, es: newsEs, it: newsIt, "pt-BR": newsPtBr, el: newsEl, "zh-CN": newsZhCn, ja: newsJa, pl: newsPl, tr: newsTr, ar: newsAr, fa: newsFa, he: newsHe, hu: newsHu }
}

// Where a page goes when the requested language has no (usable) module:
// English for every page; German itself always has its module, so /de
// keeps the German (binding) text.
export const LEGAL_FALLBACK: Record<PageId, BaseLocale> = {
    privacy: "en",
    impressum: "en",
    accessibility: "en",
    support: "en",
    news: "en"
}

export interface PageContentResult<T> {
    content: T
    // the language the text is in (lang attribute of the content block)
    contentLocale: AppLocale
    // true when the text is not in the requested language
    fallback: boolean
    // true when the page shows the legal notice: a legal page in fallback
    legalNotice: boolean
}

// a module counts for a legal page only in en and de or with a review
function usable(page: PageId, code: string, entry: PageModule<unknown> | undefined): boolean {
    if (!entry) return false
    if (!isLegalPage(page) || code === "en" || code === "de") return true
    return typeof entry.review?.reviewedBy === "string" && entry.review.reviewedBy.trim() !== ""
}

// The text of a page for a locale: the requested language (its registry
// code, then the base language: fr-CA -> fr), then LEGAL_FALLBACK[page],
// then English. Never throws; an unknown code gets English with
// fallback: true.
export function getPageContent<P extends PageId>(page: P, locale: string, modules: PageModules = PAGE_MODULES): PageContentResult<PageContentMap[P]> {
    const byLocale = modules[page] as Partial<Record<string, PageModule<PageContentMap[P]>>>
    // the pseudo locale (fr-XA, preview builds only): a non-legal page shows
    // the English text through the pseudo transform, in the page's language;
    // a legal page falls back below like every other locale (English text,
    // untransformed, with the notice; decision 10)
    const info = localeInfo(locale)
    if (info.status === "pseudo" && info.code === locale && !isLegalPage(page)) {
        return { content: applyPseudoPageContent(modules[page].en.content as PageContentMap[P], info), contentLocale: info.code as AppLocale, fallback: false, legalNotice: false }
    }
    const requested = isKnownLocale(locale) ? locale : localeInfo(locale).code
    for (const code of [requested, requested.split("-")[0], LEGAL_FALLBACK[page], "en"]) {
        const entry = byLocale[code]
        if (usable(page, code, entry)) {
            const contentLocale = code as AppLocale
            const fallback = contentLocale !== locale
            return { content: applyBidiPageContent((entry as PageModule<PageContentMap[P]>).content, localeInfo(code)), contentLocale, fallback, legalNotice: fallback && isLegalPage(page) }
        }
    }
    // unreachable: en is required by the type and always usable
    const fallback = locale !== "en"
    return { content: modules[page].en.content as PageContentMap[P], contentLocale: "en", fallback, legalNotice: fallback && isLegalPage(page) }
}
