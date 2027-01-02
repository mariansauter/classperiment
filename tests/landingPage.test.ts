import assert from "node:assert/strict"
import fs from "node:fs"
import Module from "node:module"
import path from "node:path"
import test from "node:test"

import { createTranslator } from "next-intl"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

import { normalizeSessionCode } from "../src/lib/client/studentSession"
import { hideLandingForwarding, LANDING_FORWARD_SCRIPT, LANDING_FORWARD_STYLE_ID, landingForwardCode, showLandingForwarding } from "../src/lib/landingForward"
import { isStartPagePath } from "../src/lib/locale"
import { mediaUrl, PROMO_DURATION_SECONDS, PROMO_LOCALES, promoDurationSeconds, promoLocale } from "../src/lib/media"
import { stroopWords } from "../src/lib/tasks/codeCopyWords"

// v0.27 (design handoff of 2026-11-15): the start page is a server page with
// the join band as its one client part. These tests render it (the server
// page with real messages in every language, the band, the video block and
// the unverified-translation notice) and pin the forward of /?code=… and the
// rule that nothing of the video is requested before play.
//
// The test compiler has no JSX setting and no path aliases, so the .tsx files
// are transpiled here (as tests/localeSwitcher.test.ts does).

const ROOT = process.cwd()
const SRC = path.resolve(ROOT, "src")
const LOCALES = ["en", "de", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"] as const
// the languages with a promo recording of their own
const RECORDED = ["en", "de", "fr", "es", "it", "pt-BR"] as const
type Messages = Record<string, unknown>
const readMessages = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(ROOT, "messages", `${locale}.json`), "utf8").replace(/^﻿/, "")) as Messages
const read = (file: string) => fs.readFileSync(path.resolve(ROOT, file), "utf8")
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

// a translator that fails on a missing text, so every key the page reads must exist in the language
function translator(locale: string, namespace?: string) {
    return createTranslator({
        locale,
        messages: readMessages(locale),
        namespace: namespace as never,
        onError: (error) => {
            throw error
        }
    }) as unknown as (key: string, values?: Record<string, unknown>) => string
}

type Loader = {
    _load: (request: string, parent: unknown, isMain: boolean) => unknown
    _resolveFilename: (request: string, parent: unknown, ...rest: unknown[]) => string
    _extensions: Record<string, (module: { _compile(code: string, filename: string): void }, filename: string) => void>
}

function clearSourceModules(): void {
    for (const key of Object.keys(require.cache)) if (key.startsWith(SRC)) delete require.cache[key]
}

function loadModule<T>(relativePath: string, stubs: Record<string, unknown>): T {
    const loader = Module as unknown as Loader
    const originalLoad = loader._load
    const originalResolve = loader._resolveFilename
    const transpile = (module: { _compile(code: string, filename: string): void }, filename: string) => {
        const output = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
            compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }
        }).outputText
        module._compile(output, filename)
    }
    loader._load = function (request: string, parent: unknown, isMain: boolean) {
        if (Object.prototype.hasOwnProperty.call(stubs, request)) return stubs[request]
        return originalLoad.call(this, request, parent, isMain)
    }
    loader._resolveFilename = function (request: string, parent: unknown, ...rest: unknown[]) {
        const mapped = request.startsWith("@/") ? path.join(SRC, request.slice(2)) : request
        return originalResolve.call(this, mapped, parent, ...rest)
    }
    const hadTs = Object.prototype.hasOwnProperty.call(loader._extensions, ".ts")
    const hadTsx = Object.prototype.hasOwnProperty.call(loader._extensions, ".tsx")
    loader._extensions[".ts"] = transpile
    loader._extensions[".tsx"] = transpile
    clearSourceModules()
    try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        return require(path.join(SRC, relativePath)) as T
    } finally {
        clearSourceModules()
        loader._load = originalLoad
        loader._resolveFilename = originalResolve
        if (!hadTs) delete loader._extensions[".ts"]
        if (!hadTsx) delete loader._extensions[".tsx"]
    }
}

// the server page, with the two client parts that need a browser replaced by markers
async function renderLandingPage(locale: string): Promise<string> {
    const module = loadModule<{ default: (props: { locale: string }) => Promise<React.ReactElement> }>(path.join("app", "_screens", "landing-page.tsx"), {
        "next-intl/server": {
            getTranslations: async ({ locale: requested, namespace }: { locale: string; namespace: string }) => translator(requested, namespace)
        },
        "@/components/landing/JoinBand": { JoinBand: () => React.createElement("div", { "data-stub": "join-band" }) },
        "@/components/brand/UnverifiedTranslationNotice": {
            UnverifiedTranslationNotice: ({ placement }: { placement: string }) => React.createElement("div", { "data-stub": `notice-${placement}` })
        }
    })
    return renderToStaticMarkup(await module.default({ locale }))
}

test("the forward rule: the inline script and the join band decide exactly as normalizeSessionCode on the code parameter", () => {
    const searches = ["", "?code=", "?code=%20%20", "?code=abc123", "?code=%20ab%20c12%20", "?utm_source=flyer", "?utm_source=flyer&code=XYZ789", "?code=&code=ABC123", "?CODE=ABC123", "?code=%C3%A9"]
    for (const search of searches) {
        const expected = normalizeSessionCode(new URLSearchParams(search).get("code"))
        assert.equal(landingForwardCode(search), expected, search)

        // the inline script with a stand-in document: it adds the style exactly when there is a code
        const appended: { id: string; textContent: string }[] = []
        const fakeDocument = {
            getElementById: (id: string) => appended.find((element) => element.id === id) ?? null,
            createElement: () => ({ id: "", textContent: "" }),
            head: { appendChild: (element: { id: string; textContent: string }) => appended.push(element) }
        }
        const run = new Function("location", "document", "URLSearchParams", LANDING_FORWARD_SCRIPT)
        run({ search }, fakeDocument, URLSearchParams)
        run({ search }, fakeDocument, URLSearchParams)
        assert.equal(appended.length, expected ? 1 : 0, `${search}: one style, only with a code`)
        if (expected) {
            assert.equal(appended[0].id, LANDING_FORWARD_STYLE_ID)
            assert.match(appended[0].textContent, /\[data-landing-content\]\{display:none!important\}/)
            assert.match(appended[0].textContent, /\[data-landing-forwarding\]\{display:flex!important\}/)
        }
    }
})

test("the join band's show and hide of the forwarding style: one element at most, removed again", () => {
    const elements = new Map<string, { id: string; textContent: string; remove: () => void }>()
    const fakeDocument = {
        getElementById: (id: string) => elements.get(id) ?? null,
        createElement: () => {
            const element = { id: "", textContent: "", remove: () => elements.delete(element.id) }
            return element
        },
        head: { appendChild: (element: { id: string; textContent: string; remove: () => void }) => elements.set(element.id, element) }
    } as unknown as Document
    showLandingForwarding(fakeDocument)
    showLandingForwarding(fakeDocument)
    assert.equal(elements.size, 1)
    hideLandingForwarding(fakeDocument)
    assert.equal(elements.size, 0)
    hideLandingForwarding(fakeDocument)
})

test("the start page renders the script, the hidden loading line and the content in this order: band, notice, claim, steps, cards", async () => {
    const markup = await renderLandingPage("de")
    const order = [
        `<script>${LANDING_FORWARD_SCRIPT.replace(/&/g, "&amp;")}`.slice(0, 30),
        'data-landing-forwarding=""',
        'data-landing-content=""',
        'data-stub="join-band"',
        'data-stub="notice-startPage"',
        "<h1",
        "<h2",
        "<ol",
        'href="/de/teach"',
        'href="/de/try"'
    ]
    let last = -1
    for (const part of order) {
        const index = markup.indexOf(part, last + 1)
        assert.ok(index > last, `${part} after the previous part`)
        last = index
    }
    // the loading line is hidden until the forwarding style shows it
    assert.match(markup, /<div data-landing-forwarding="" class="hidden [^"]*">Wird geladen\.\.\.<\/div>/)
    // one h1 (the claim), one h2, three h3 in an ordered list
    assert.equal((markup.match(/<h1\b/g) ?? []).length, 1)
    assert.match(markup, /<h1 id="landing-claim"[^>]*>Experimente erleben statt nur erklären<\/h1>/)
    assert.equal((markup.match(/<h2\b/g) ?? []).length, 1)
    assert.equal((markup.match(/<h3\b/g) ?? []).length, 3)
    assert.equal((markup.match(/<li class="flex min-w-0 flex-col gap-2.5">/g) ?? []).length, 3)
    // the three illustrations are hidden from screen readers and load no image
    assert.equal((markup.match(/<div aria-hidden="true" class="mb-2 h-\[200px\]/g) ?? []).length, 3)
    assert.equal((markup.match(/<img\b/g) ?? []).length, 1, "the poster is the page's only image")
    // the sample code is the placeholder's, never a live one
    assert.match(markup, />ABC123<\/span>/)
    // the two hero buttons share the /teach component and go where /teach's go
    assert.match(markup, /<a href="\/de\/instructor" class="[^"]*min-h-\[52px\][^"]*">Sitzung erstellen<\/a>/)
    assert.match(markup, /<a href="\/de\/try" class="[^"]*min-h-\[52px\][^"]*">Experimente ausprobieren<\/a>/)
    // each card is one link whose text is the title and the sentence
    assert.match(markup, /<a href="\/de\/teach"[^>]*>.*Du lehrst selbst\?.*So setzt du Classperiment in deiner Lehrveranstaltung ein\..*<\/a>/)
})

test("before play the page holds no video, no captions and no chapter file: only the lazy poster and the play button", async () => {
    for (const locale of ["en", "de", "fr"]) {
        const markup = await renderLandingPage(locale)
        assert.doesNotMatch(markup, /<video|<source|<track|\.mp4|\.vtt/, locale)
        const poster = /<img [^>]*>/.exec(markup)?.[0] ?? ""
        assert.match(poster, /loading="lazy"/, locale)
        assert.match(poster, /decoding="async"/, locale)
        assert.match(poster, new RegExp(`src="${escapeRegExp(mediaUrl("promo", locale, "jpg"))}"`), locale)
        assert.match(poster, /alt="[^"]{20,}"/, locale)
    }
    // the promo has its own recording in six languages (the file name carries
    // the code as the registry writes it); a locale without one shows the
    // English poster, and the tutorials stay in German and English
    assert.equal(mediaUrl("promo", "fr", "jpg"), "/media/classperiment-promo-fr.jpg")
    assert.equal(mediaUrl("promo", "pt-BR", "mp4"), "/media/classperiment-promo-pt-BR.mp4")
    assert.equal(mediaUrl("promo", "pt", "vtt"), "/media/classperiment-promo-pt-BR.vtt")
    assert.equal(mediaUrl("promo", "fr-XA", "jpg"), "/media/classperiment-promo-en.jpg")
    assert.equal(mediaUrl("promo", "de", "jpg"), "/media/classperiment-promo-de.jpg")
    assert.equal(mediaUrl("tutorial", "fr", "jpg"), "/media/classperiment-tutorial-en.jpg")
    for (const locale of RECORDED) assert.equal(promoLocale(locale), locale)
    // v1.1.0 to v1.3.0: Polish, Turkish, Japanese and Hungarian are live without one
    for (const locale of ["pl", "tr", "ja", "hu"]) assert.equal(promoLocale(locale), "en", locale)
    // the player's language (captions track, transcript, analytics) is the recording's
    assert.match(read("src/app/_screens/landing-page.tsx"), /lang=\{promoLocale\(locale\)\}\r?\n\s+src=\{mediaUrl\("promo", locale, "mp4"\)\}/)
    assert.match(read("src/app/[locale]/teach/page.tsx"), /lang=\{promoLocale\(locale\)\}\r?\n\s+src=\{mediaUrl\("promo", locale, "mp4"\)\}/)
    // each poster carries the line in its own language, so no text calls it English
    for (const locale of ["fr", "es", "it", "pt-BR"]) {
        const alt = (readMessages(locale) as { pages: { landing: { video: { posterAlt: string } } } }).pages.landing.video.posterAlt
        assert.doesNotMatch(alt, /Explain less|anglais|inglés|inglese|inglês/, locale)
    }
})

test("the play button's name starts with its visible label and carries the length where it is known", async () => {
    assert.equal(promoDurationSeconds("de"), PROMO_DURATION_SECONDS.de)
    assert.equal(promoDurationSeconds("it"), PROMO_DURATION_SECONDS.it)
    assert.equal(promoDurationSeconds("fr-XA"), PROMO_DURATION_SECONDS.en)
    assert.deepEqual(Object.keys(PROMO_DURATION_SECONDS).sort(), [...PROMO_LOCALES].sort())
    assert.deepEqual([PROMO_DURATION_SECONDS.fr, PROMO_DURATION_SECONDS.es, PROMO_DURATION_SECONDS.it, PROMO_DURATION_SECONDS["pt-BR"]], [113, 124, 127, 126])
    // a further language shows the length of its own recording
    assert.match(await renderLandingPage("fr"), /<span class="[^"]*font-mono[^"]*">1:53<\/span>/)
    assert.match(await renderLandingPage("pt-BR"), /<span class="[^"]*font-mono[^"]*">2:06<\/span>/)
    const de = await renderLandingPage("de")
    assert.match(de, /<button type="button" aria-label="Video ansehen: Classperiment im Überblick, 2 Minuten 1 Sekunde"/)
    assert.match(de, />Video ansehen<\/span><span class="[^"]*font-mono[^"]*">2:01<\/span>/)
    const en = await renderLandingPage("en")
    if (PROMO_DURATION_SECONDS.en === null) {
        assert.match(en, /<button type="button" aria-label="Watch the video: Classperiment at a glance"/)
        assert.doesNotMatch(en, /font-mono text-\[13px\] font-medium text-muted-foreground">\d/)
    } else {
        assert.match(en, /<button type="button" aria-label="Watch the video: Classperiment at a glance, 1 minute 57 seconds"/)
        assert.match(en, />Watch the video<\/span><span class="[^"]*font-mono[^"]*">1:57<\/span>/)
    }
    // the transcript is offered before play; it mounts the player only when asked for
    assert.match(de, /<button type="button" class="[^"]*">Transkript lesen<\/button>/)
})

test("the start page mounts the player on demand, and such a player does not read the video's network state at mount", () => {
    // v0.28.2: a <video> that was just created reports NETWORK_NO_SOURCE until the browser has looked at its
    // <source> (one task later). The catch-up for errors before hydration read that at once, so the start page
    // showed "not available" 18 ms after the click, in every browser (found by the live check of 2026-11-17).
    assert.match(read("src/components/landing/LandingVideo.tsx"), /<VideoPlayer videoId="promo" mountedOnDemand \{\.\.\.player\} \/>/)
    const player = read("src/components/teach/VideoPlayer.tsx")
    assert.match(player, /if \(!mountedOnDemand && videoRef\.current\?\.networkState === HTMLMediaElement\.NETWORK_NO_SOURCE\) setUnavailable\(true\)/)
    assert.equal(player.split("NETWORK_NO_SOURCE) setUnavailable(true)").length - 1, 1, "one place reads the network state")
    // the lecturer pages keep the catch-up: their players are in the server's HTML
    for (const file of ["src/app/[locale]/teach/page.tsx", "src/app/[locale]/tutorials/page.tsx"]) {
        assert.match(read(file), /<VideoPlayer/, file)
        assert.doesNotMatch(read(file), /mountedOnDemand/, file)
    }
})

test("every language renders the whole page from its own texts; the colour word is the language's Stroop word", async () => {
    for (const locale of LOCALES) {
        const markup = await renderLandingPage(locale)
        const t = translator(locale, "pages.landing")
        for (const key of ["about.title", "about.chips.free", "steps.title", "steps.run.text", "video.caption", "explore.teachPrompt"]) {
            const text = t(key).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;")
            assert.ok(markup.includes(text), `${locale}: ${key}`)
        }
        assert.ok(markup.includes(`>${stroopWords(locale).BLUE}</span>`), `${locale}: the colour word`)
        assert.equal(t("steps.illustration.colorWord"), stroopWords(locale).BLUE, locale)
    }
})

test("the number of experiments reads 'almost 100' on the start page and on /teach, in every language", () => {
    const almost: Record<string, RegExp> = { en: /^Almost 100 /, de: /^Fast 100 /, fr: /^Près de 100 /, es: /^Casi 100 /, it: /^Quasi 100 /, "pt-BR": /^Quase 100 /, pl: /^Prawie 100 /, ja: /、100 種類近くの実験$/, tr: / 100’e yakın deney$/, hu: /^Közel 100 / }
    for (const locale of LOCALES) {
        const messages = readMessages(locale) as { pages: { teach: { benefits: { catalog: { title: string } } }; landing: { steps: { run: { text: string } } } } }
        assert.match(messages.pages.teach.benefits.catalog.title, almost[locale], `${locale} /teach`)
        assert.match(messages.pages.landing.steps.run.text, locale === "ja" ? /、100 種類近くの実験/ : locale === "tr" ? / 100’e yakın deney / : locale === "hu" ? /^Közel 100 / : / 100 /, `${locale} start page`)
        assert.doesNotMatch(messages.pages.teach.benefits.catalog.title, /\b88\b/, locale)
    }
})

test("the join band: the field keeps its name and is described by the sub-line, the button is always enabled, no autofocus", () => {
    const messages = readMessages("de")
    const band = loadModule<{ JoinBand: () => React.ReactElement }>(path.join("components", "landing", "JoinBand.tsx"), {
        "next-intl": { useTranslations: (namespace: string) => createTranslator({ locale: "de", messages, namespace: namespace as never }) },
        "@/lib/i18nNavigation": { useRouter: () => ({ push: () => {}, replace: () => {} }) }
    })
    const markup = renderToStaticMarkup(React.createElement(band.JoinBand))
    const heading = /<p id="([^"]+)"[^>]*>Einer Unterrichtssitzung beitreten<\/p>/.exec(markup)
    assert.ok(heading, "the band heading is a paragraph")
    assert.match(markup, new RegExp(`<section aria-labelledby="${escapeRegExp(heading[1])}"`))
    const subtitle = /<p id="([^"]+)"[^>]*>Gib den Code deiner Lehrperson ein, um zu starten\.<\/p>/.exec(markup)
    assert.ok(subtitle)
    assert.match(markup, /<label class="[^"]*sr-only[^"]*" for="code">Sitzungscode<\/label>/)
    const input = /<input [^>]*>/.exec(markup)?.[0] ?? ""
    assert.match(input, /id="code"/)
    // a code typed before the scripts have loaded must survive: the field is uncontrolled (React leaves its
    // value alone on hydration), it has a name (a submit without scripts loads /?code=…, which forwards),
    // and the join reads the field itself, not a state that only onChange fills
    assert.match(input, /name="code"/)
    assert.doesNotMatch(input, /\svalue=/)
    const bandSource = read("src/components/landing/JoinBand.tsx")
    assert.doesNotMatch(bandSource, /value=\{/)
    assert.match(bandSource, /elements\.namedItem\("code"\)/)
    assert.match(input, new RegExp(`aria-describedby="${escapeRegExp(subtitle[1])}"`))
    assert.match(input, /placeholder="ABC123"/)
    assert.match(input, /maxlength="6"/i)
    assert.doesNotMatch(input, /autofocus/i)
    const button = /<button [^>]*type="submit"[^>]*>Sitzung beitreten<\/button>/.exec(markup)?.[0] ?? ""
    assert.ok(button, "the join button")
    // (an attribute, not the disabled: variants in the class list)
    assert.doesNotMatch(button, /\sdisabled(?:=""|>|\s)/)
    // the focus ring's offset takes the band colour on both controls
    assert.match(input, /focus-visible:ring-offset-foreground/)
    assert.match(button, /focus-visible:ring-offset-foreground/)
    // the saved session is read from this device only after mounting: no banner in the server HTML
    assert.doesNotMatch(markup, /Gespeicherter Fortschritt/)
    // the full-width band without a horizontal scrollbar, flush under the header
    assert.match(markup, /<section [^>]*class="[^"]*-mt-6 [^"]*\[clip-path:inset\(0_-100vmax\)\][^"]*lg:-mt-8/)
})

test("the unverified-translation notice: the layout's line leaves the start page out, the start page draws its own below the band", () => {
    let pathname = "/"
    const notice = loadModule<{ UnverifiedTranslationNotice: (props: { placement?: "header" | "startPage" }) => React.ReactElement | null }>(
        path.join("components", "brand", "UnverifiedTranslationNotice.tsx"),
        {
            "next-intl": {
                useLocale: () => "fr",
                useTranslations: () => (key: string) => ({ text: "Traduction non relue.", switch: "Passer à l’anglais" } as Record<string, string>)[key]
            },
            "next/navigation": { useSearchParams: () => new URLSearchParams("") },
            "@/lib/i18nNavigation": {
                usePathname: () => pathname,
                Link: ({ href, children }: { href: string; children?: React.ReactNode }) => React.createElement("a", { href }, children)
            }
        }
    )
    const render = (placement?: "header" | "startPage") =>
        renderToStaticMarkup(React.createElement(notice.UnverifiedTranslationNotice, placement ? { placement } : {}))
    pathname = "/"
    assert.equal(render(), "")
    assert.match(render("startPage"), /data-unverified-translation=""/)
    assert.match(render("startPage"), /\[clip-path:inset\(0_-100vmax\)\]/)
    pathname = "/teach"
    assert.match(render(), /data-unverified-translation=""/)
    assert.equal(render("startPage"), "")
    pathname = "/task"
    assert.equal(render(), "")
    for (const candidate of ["/", "", "/fr", "/fr/", "/pt-BR"]) assert.equal(isStartPagePath(candidate), true, candidate)
    for (const candidate of ["/teach", "/fr/teach", "/try", "/consent"]) assert.equal(isStartPagePath(candidate), false, candidate)
    assert.match(read("src/app/_screens/landing-page.tsx"), /<UnverifiedTranslationNotice placement="startPage" \/>/)
})

test("the start page is a server page: no 'use client', the route renders it with the locale and reads no query string", () => {
    const page = read("src/app/_screens/landing-page.tsx")
    assert.doesNotMatch(page, /^\s*["']use client["']/)
    const route = read("src/app/[locale]/page.tsx")
    assert.match(route, /<LandingPage locale=\{locale\} \/>/)
    assert.doesNotMatch(route, /searchParams/)
    assert.match(route, /title: `\$\{t\("metaTitle"\)\} \| \$\{tMeta\("appName"\)\}`/)
    assert.match(route, /description: t\("metaDescription"\)/)
    // /teach shares the media addresses and the button pair instead of copying them
    const teach = read("src/app/[locale]/teach/page.tsx")
    assert.match(teach, /import \{ mediaUrl, promoLocale \} from "@\/lib\/media"/)
    assert.doesNotMatch(teach, /function mediaUrl/)
})
