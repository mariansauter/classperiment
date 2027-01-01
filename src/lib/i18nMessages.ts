import { DEFAULT_LOCALE, applyBidiMessages, applyPseudoMessages, isKnownLocale, localeInfo, type AppLocale } from "./locale"

// Message loading with English underneath: English is the source and is used
// as loaded; every other locale is its own file merged over English, so a key
// a locale lacks (or a whole missing file, as for a further locale before its
// first translation) shows the English text instead of a raw key. en and de
// are leaf-complete (the smoke test checks parity), so for them the merge
// changes nothing. Side effect, named in the briefs: t.has() is true for keys
// that fall back to English. The pseudo locale has no file; it is English
// passed through applyPseudoMessages.

export type MessageTree = { [key: string]: string | MessageTree }
export type Messages = MessageTree

type Warn = (message: string) => void

const devWarn: Warn = (message) => {
    if (process.env.NODE_ENV !== "production") console.warn(message)
}

function isTree(value: unknown): value is MessageTree {
    return value !== null && typeof value === "object" && !Array.isArray(value)
}

// Deep merge of `overlay` over `base`, in base's key order: the overlay wins
// on string leaves, an empty overlay string counts as missing, overlay keys
// that English does not have are dropped (with a warning in development), and
// a leaf whose shape differs from English keeps the English value.
export function mergeMessages<T extends MessageTree>(base: T, overlay: unknown, warn: Warn = devWarn, path = ""): T {
    const own = isTree(overlay) ? overlay : {}
    const merged: MessageTree = {}
    for (const [key, baseValue] of Object.entries(base)) {
        const keyPath = path ? `${path}.${key}` : key
        const overlayValue = Object.prototype.hasOwnProperty.call(own, key) ? own[key] : undefined
        if (isTree(baseValue)) {
            if (overlayValue !== undefined && !isTree(overlayValue)) warn(`messages: ${keyPath} is not a group in English; kept English`)
            merged[key] = mergeMessages(baseValue, isTree(overlayValue) ? overlayValue : undefined, warn, keyPath)
        } else if (typeof overlayValue === "string" && overlayValue !== "") {
            merged[key] = overlayValue
        } else {
            if (overlayValue !== undefined && typeof overlayValue !== "string") warn(`messages: ${keyPath} is not a text in English; kept English`)
            merged[key] = baseValue
        }
    }
    for (const key of Object.keys(own)) {
        if (!Object.prototype.hasOwnProperty.call(base, key)) warn(`messages: ${path ? `${path}.${key}` : key} does not exist in English; dropped`)
    }
    return merged as T
}

// One locale file, or null when it does not exist. The template import is the
// one in use since v0.1: the bundler includes every JSON file in messages/,
// which is why only locale files may live there.
export type MessagesImporter = (locale: string) => Promise<MessageTree | null>

type ModuleImport = (locale: string) => Promise<unknown>

// The import as the bundler sees it (the template literal must stay inline
// here). Tests pass their own import of the same files to check the
// unwrapping and the null on a missing file.
export function createMessagesFileImporter(load: ModuleImport = (locale) => import(`../../messages/${locale}.json`)): MessagesImporter {
    return async (locale) => {
        try {
            const loaded = (await load(locale)) as { default?: unknown }
            const tree = isTree(loaded) && isTree(loaded.default) ? loaded.default : loaded
            return isTree(tree) ? tree : null
        } catch {
            return null
        }
    }
}

export const importMessagesFile: MessagesImporter = createMessagesFileImporter()

// The one merge step, synchronous once both files are at hand: English as
// loaded (an unknown code counts as English); any other locale its own file
// (null when it has none) over English, in English key order; the pseudo
// locale additionally through its transform. Memoised per locale for as long
// as the files stay the same objects (once per process in production; a
// changed file in development is merged again). The request config
// (i18nRequest.ts) and the loader below both go through it.
export type LocaleMessagesMerger = (locale: string, own: MessageTree | null, english: MessageTree) => Messages

export function createLocaleMessagesMerger(): LocaleMessagesMerger {
    const cache = new Map<AppLocale, { en: MessageTree; own: MessageTree | null; merged: Messages }>()

    return function mergeLocaleMessages(locale, own, english) {
        const code: AppLocale = isKnownLocale(locale) ? locale : DEFAULT_LOCALE
        if (code === "en") return own ?? english

        const cached = cache.get(code)
        if (cached && cached.en === english && cached.own === own) return cached.merged

        const info = localeInfo(code)
        let merged: Messages = mergeMessages(english, own ?? {})
        if (info.status === "pseudo") merged = applyPseudoMessages(merged, info)
        // Arabic, Persian, Hebrew: invisible direction marks; every other language as it is
        merged = applyBidiMessages(merged, info)
        cache.set(code, { en: english, own, merged })
        return merged
    }
}

export const mergeLocaleMessages: LocaleMessagesMerger = createLocaleMessagesMerger()

// The loader: both files through the importer, then the merge above.
export function createMessagesLoader(importer: MessagesImporter = importMessagesFile): (locale: string) => Promise<Messages> {
    const merge = createLocaleMessagesMerger()

    return async function loadMessages(locale: string): Promise<Messages> {
        const code: AppLocale = isKnownLocale(locale) ? locale : DEFAULT_LOCALE
        const en = await importer("en")
        if (!en) throw new Error("messages/en.json could not be loaded")
        if (code === "en") return en

        return merge(code, await importer(code), en)
    }
}

export const loadMessages = createMessagesLoader()

function lookup(messages: MessageTree, keyPath: string): string | undefined {
    let node: string | MessageTree | undefined = messages
    for (const segment of keyPath.split(".")) {
        if (!isTree(node) || !Object.prototype.hasOwnProperty.call(node, segment)) return undefined
        node = node[segment]
    }
    return typeof node === "string" ? node : undefined
}

// next-intl's getMessageFallback: for a missing message the English text if
// English has the key, else the key's last segment. Every other error (a
// formatting error from a missing argument, an invalid message, a group used
// as a text) gets the last segment too, so the raw unformatted English source
// never shows on a page. Never the full namespace.key path.
export function createMessageFallback(english: MessageTree): (info: { error?: { code: string }; key: string; namespace?: string }) => string {
    return ({ error, key, namespace }) => {
        const fullKey = namespace ? `${namespace}.${key}` : key
        const lastSegment = fullKey.split(".").pop() || fullKey
        if (error && error.code !== "MISSING_MESSAGE") return lastSegment
        return lookup(english, fullKey) ?? lastSegment
    }
}

// next-intl's onError: a missing message is reported once per key in
// development and stays silent in production; every other error is logged
// as next-intl's default does.
export function createMessagesOnError(options: { production?: boolean; warn?: Warn; log?: (error: unknown) => void } = {}): (error: { code: string; message: string }) => void {
    const production = options.production ?? process.env.NODE_ENV === "production"
    const warn = options.warn ?? ((message: string) => console.warn(message))
    const log = options.log ?? ((error: unknown) => console.error(error))
    const reported = new Set<string>()
    return (error) => {
        if (error.code === "MISSING_MESSAGE") {
            if (!production && !reported.has(error.message)) {
                reported.add(error.message)
                warn(error.message)
            }
            return
        }
        log(error)
    }
}
