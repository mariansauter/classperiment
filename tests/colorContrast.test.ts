import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

// v0.24.0 (A11Y-2, A11Y-3): the text and form-field contrast of the colour
// tokens, computed from the values in src/app/globals.css (the app has no
// dark theme: tailwind.config.ts names darkMode "class", but no .dark tokens
// exist). WCAG 2.2: 4.5:1 for text (1.4.3), 3:1 for large text and for the
// boundary of a form field (1.4.11). A translucent class (bg-success/15) is
// composited over the surface it sits on: white (cards) or --background.

const ROOT = process.cwd()
const css = fs.readFileSync(path.join(ROOT, "src", "app", "globals.css"), "utf8")

type Rgb = [number, number, number]

function token(name: string): Rgb {
    const match = new RegExp(`--${name}:\\s*([\\d.]+)\\s+([\\d.]+)%\\s+([\\d.]+)%;`).exec(css)
    assert.ok(match, `--${name} in globals.css`)
    return hsl(Number(match[1]), Number(match[2]), Number(match[3]))
}

function hsl(h: number, s: number, l: number): Rgb {
    const sat = s / 100
    const light = l / 100
    const k = (n: number) => (n + h / 30) % 12
    const a = sat * Math.min(light, 1 - light)
    const f = (n: number) => light - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
    return [f(0) * 255, f(8) * 255, f(4) * 255]
}

// a colour at alpha over a surface
function over(color: Rgb, alpha: number, surface: Rgb): Rgb {
    return color.map((channel, index) => channel * alpha + surface[index] * (1 - alpha)) as Rgb
}

function luminance(rgb: Rgb): number {
    const [r, g, b] = rgb.map((value) => {
        const channel = value / 255
        return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4)
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(left: Rgb, right: Rgb): number {
    const [light, dark] = [luminance(left), luminance(right)].sort((a, b) => b - a)
    return (light + 0.05) / (dark + 0.05)
}

const WHITE: Rgb = [255, 255, 255]
const SURFACES: Array<[string, Rgb]> = [["white", WHITE], ["--background", token("background")]]
const TEXT = 4.5
const NON_TEXT = 3

function atLeast(ratio: number, minimum: number, label: string) {
    assert.ok(ratio >= minimum, `${label}: ${ratio.toFixed(2)}:1, needs ${minimum}:1`)
}

test("success text: on white, on --background and on its own /10 and /15 tints (badges, chips, notes); white text on the success fill", () => {
    const success = token("success")
    for (const [name, surface] of SURFACES) {
        atLeast(contrast(success, surface), TEXT, `text-success on ${name}`)
        for (const alpha of [0.1, 0.15]) atLeast(contrast(success, over(success, alpha, surface)), TEXT, `text-success on bg-success/${alpha * 100} over ${name}`)
    }
    atLeast(contrast(token("success-foreground"), success), TEXT, "text-success-foreground on bg-success")
})

test("error text: text-destructive on white, on --background and on its /5 and /10 tints (role=alert boxes); the destructive button's text", () => {
    const destructive = token("destructive")
    for (const [name, surface] of SURFACES) {
        atLeast(contrast(destructive, surface), TEXT, `text-destructive on ${name}`)
        for (const alpha of [0.05, 0.1]) atLeast(contrast(destructive, over(destructive, alpha, surface)), TEXT, `text-destructive on bg-destructive/${alpha * 100} over ${name}`)
    }
    atLeast(contrast(token("destructive-foreground"), destructive), TEXT, "text-destructive-foreground on bg-destructive")
    atLeast(contrast(token("destructive-foreground"), over(destructive, 0.9, WHITE)), TEXT, "the destructive button's hover (bg-destructive/90)")
})

test("small labels: full-opacity text-primary on the primary/5 panels, muted text on white, --background and bg-muted", () => {
    const primary = token("primary")
    // text-primary is the ink since v0.30.1 (tailwind.config.ts, textColor)
    const ink = token("primary-ink")
    const muted = token("muted-foreground")
    for (const [name, surface] of SURFACES) {
        atLeast(contrast(ink, over(primary, 0.05, surface)), TEXT, `text-primary on bg-primary/5 over ${name}`)
        atLeast(contrast(muted, surface), TEXT, `text-muted-foreground on ${name}`)
    }
    atLeast(contrast(muted, token("muted")), TEXT, "text-muted-foreground on bg-muted (the rankings' pending badge)")
    atLeast(contrast(token("primary-foreground"), primary), TEXT, "text-primary-foreground on bg-primary")
})

test("form fields: the --input boundary reaches 3:1; the placeholder alpha of the shared input and the feedback text field reaches 4.5:1, the join code's large placeholder 3:1", () => {
    const input = token("input")
    for (const [name, surface] of SURFACES) atLeast(contrast(input, surface), NON_TEXT, `border-input on ${name}`)
    const muted = token("muted-foreground")
    const placeholderAlpha = (file: string) => {
        const source = fs.readFileSync(path.join(ROOT, file), "utf8")
        const alphas = [...source.matchAll(/placeholder:text-muted-foreground(?:\/(\d+))?/g)].map((match) => (match[1] ? Number(match[1]) / 100 : 1))
        assert.ok(alphas.length > 0, `${file}: a placeholder colour`)
        return Math.min(...alphas)
    }
    // the fields' fill is bg-white/90 on a white card: white
    for (const file of ["src/components/ui/input.tsx", "src/components/feedback/FeedbackDialog.tsx"]) {
        const alpha = placeholderAlpha(file)
        atLeast(contrast(over(muted, alpha, WHITE), WHITE), TEXT, `${file}: placeholder at ${alpha}`)
    }
    // the join field's "ABC123" is 30 px and larger: large text, 3:1 (since v0.27 the
    // field sits in the start page's join band, the page's one client component)
    const joinAlpha = placeholderAlpha("src/components/landing/JoinBand.tsx")
    atLeast(contrast(over(muted, joinAlpha, WHITE), WHITE), NON_TEXT, `landing join placeholder at ${joinAlpha}`)
})

test("the hand-styled fields and labels fixed in v0.24.0 keep their full-contrast classes", () => {
    const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8")
    const rankings = read("src/app/[locale]/rankings/page.tsx")
    assert.doesNotMatch(rankings, /<(select|input)[^>]*border-border/, "the rankings filters use border-input")
    assert.doesNotMatch(rankings, /text-muted-foreground\/\d+/)
    assert.doesNotMatch(read("src/app/_screens/try-task-page.tsx"), /<select[^>]*border-border|text-primary\/80/)
    assert.doesNotMatch(read("src/app/_screens/consent-page.tsx"), /text-destructive\/\d+/)
    assert.doesNotMatch(read("src/app/[locale]/layout.tsx"), /(?<!hover:)text-muted-foreground\/\d+|(?<!hover:)text-primary\/\d+/)
    assert.doesNotMatch(read("src/components/tasks/SetupPreviewCard.tsx"), /text-primary\/80/)
    assert.doesNotMatch(read("src/components/presenter/ClassComparisonCard.tsx"), /text-primary\/80/)
})

// v0.30.1 (accessibility scan of 2026-11-27): the brand blue as text. With
// the fill colour, small blue text reached 4.33:1 on the practice badge
// (bg-primary/10, measured by axe), 4.49:1 on the result page's "Your result"
// and, by this file's model, 4.20:1 on the eyebrow chips (bg-primary/6) and
// 3.98:1 on a /10 tint over the page gradient's darkest colour. text-primary now uses
// --primary-ink; the fill, the borders and the rings keep --primary.
test("the brand blue as text: the ink on white, on --background, on the page gradient and on its tints; a button under the pointer", () => {
    const primary = token("primary")
    const ink = token("primary-ink")
    // the darkest colour of the page gradient: the blue radial tint (hsl 221 80% 94% at 0.7) over --background
    const gradient = over(hsl(221, 80, 94), 0.7, token("background"))
    const surfaces: Array<[string, Rgb]> = [...SURFACES, ["the page gradient's darkest colour", gradient]]
    for (const [name, surface] of surfaces) {
        atLeast(contrast(ink, surface), TEXT, `text-primary on ${name}`)
        for (const alpha of [0.05, 0.06, 0.1]) atLeast(contrast(ink, over(primary, alpha, surface)), TEXT, `text-primary on bg-primary/${alpha * 100} over ${name}`)
    }
    // the fill colour itself would fail there (3.98:1): the reason for the ink
    const worstWithFill = contrast(primary, over(primary, 0.1, gradient))
    assert.ok(worstWithFill < TEXT && worstWithFill > 3.9 && worstWithFill < 4.05, worstWithFill.toFixed(2))
    atLeast(contrast(token("primary-foreground"), token("primary-hover")), TEXT, "the primary button's hover (bg --primary-hover)")
    atLeast(contrast(token("primary-foreground"), ink), TEXT, "white text on the ink")

    const config = fs.readFileSync(path.join(ROOT, "tailwind.config.ts"), "utf8")
    assert.match(config, /textColor: \{\r?\n\s+primary: \{\r?\n\s+DEFAULT: "hsl\(var\(--primary-ink\)\)"/)
    // the fill keeps the brand colour
    assert.match(config, /colors: \{[\s\S]*?primary: \{\r?\n\s+DEFAULT: "hsl\(var\(--primary\)\)"/)
    const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8")
    assert.match(read("src/components/ui/button.tsx"), /default: "bg-primary text-primary-foreground hover:bg-\[hsl\(var\(--primary-hover\)\)\] shadow-sm"/)
    for (const file of ["src/components/ui/button.tsx", "src/app/[locale]/rankings/page.tsx"]) assert.doesNotMatch(read(file), /hover:bg-primary\/90/, file)
})

test("a running task keeps the fill colour for text drawn with text-primary: the stage resets the ink", () => {
    const stage = /\.task-stimulus-colors \{([^}]*)\}/.exec(css)
    assert.ok(stage, ".task-stimulus-colors in globals.css")
    const primary = /--primary:\s*([\d.]+\s+[\d.]+%\s+[\d.]+%);/.exec(css)
    const kept = /--primary-ink:\s*([\d.]+\s+[\d.]+%\s+[\d.]+%);/.exec(stage[1])
    assert.ok(primary && kept)
    assert.equal(kept[1], primary[1], "the stage's --primary-ink is the value of --primary")
    // the practice label is platform text above the stage, not a stimulus: it sits outside the scope
    for (const file of ["src/app/_screens/task-page.tsx", "src/app/_screens/try-task-page.tsx"]) {
        const source = fs.readFileSync(path.join(ROOT, file), "utf8")
        assert.ok(source.indexOf("<PracticeFrameLabel") < source.indexOf('"task-stimulus-colors'), `${file}: the practice label comes before the stimulus stage`)
    }
})

test("the labels the scan found below 4.5:1 outside the blue: the consent page's error label and the projector's exit hint", () => {
    const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8")
    const gradient = over(hsl(221, 80, 94), 0.7, token("background"))
    // text-red-800 (#991B1B) on bg-destructive/10 over the page gradient
    const red800: Rgb = [153, 27, 27]
    atLeast(contrast(red800, over(token("destructive"), 0.1, gradient)), TEXT, "the error label on its tint over the page gradient")
    assert.match(read("src/app/_screens/consent-page.tsx"), /label=\{t\("error\.badge"\)\} className="border-destructive\/20 bg-destructive\/10 text-red-800"/)
    // text-indigo-200/70 (#C7D2FE) on the projector's dark blue (#10173A)
    const dark: Rgb = [16, 23, 58]
    atLeast(contrast(over([199, 210, 254], 0.7, dark), dark), TEXT, "the projector's exit hint")
    assert.match(read("src/app/_screens/instructor/session/projector-view.tsx"), /<div className="text-indigo-200\/70">\{t\("projector\.exitHint"\)\}<\/div>/)
})

test("structure: a card title is an h2, a running task has an h1, the translation note is a landmark", () => {
    const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8")
    const card = read("src/components/ui/card.tsx")
    assert.match(card, /\(\{ className, as: Heading = "h2", \.\.\.props \}, ref\) => \(\r?\n\s+<Heading\r?\n\s+ref=\{ref\}/)
    // a page that shows only a card names it as the page's heading
    assert.match(read("src/app/_screens/consent-page.tsx"), /<CardTitle as="h1" className="text-destructive">\{t\("error\.title"\)\}<\/CardTitle>/)
    assert.match(read("src/app/_screens/instructions-page.tsx"), /<CardTitle as="h1" className="text-destructive">\{t\("sessionGone\.title"\)\}<\/CardTitle>/)
    for (const file of ["src/app/_screens/task-page.tsx", "src/app/_screens/try-task-page.tsx"]) {
        const source = read(file)
        assert.match(source, /<h1 className="sr-only">\{taskEntry\.displayName\}<\/h1>/, file)
        // the visible name is not read a second time
        assert.match(source, /<div aria-hidden="true" className="break-words text-2xl font-semibold tracking-tight text-foreground hyphens-auto">\{taskEntry\.displayName\}<\/div>/, file)
    }
    const notice = read("src/components/brand/UnverifiedTranslationNotice.tsx")
    assert.match(notice, /<aside\r?\n\s+data-unverified-translation=""/)
    assert.doesNotMatch(notice, /role="note"/)
})

test("inside tasks: named answer boxes, no empty header cell, values over the bars always shown; a setting's description shows on focus", () => {
    const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8")
    assert.match(read("src/lib/tasks/serial_reaction_time.tsx"), /aria-label=\{RESPONSE_KEYS\[position\]\.label\}/)
    assert.doesNotMatch(read("src/lib/tasks/allais_choices.tsx"), /<th scope="col" className="[^"]*" \/>/)
    for (const task of ["mental_rotation_letters", "mental_rotation_objects", "spatial_working_memory"]) {
        assert.doesNotMatch(read(`src/lib/tasks/${task}.tsx`), /opacity-0 group-hover:opacity-100/, task)
    }
    for (const file of ["src/app/_screens/instructor-page.tsx", "src/components/instructor/ConfigChoiceField.tsx", "src/components/instructor/MaterialLanguageField.tsx"]) {
        const source = read(file)
        assert.match(source, /group\/setting /, file)
        assert.match(source, /<p aria-hidden="true" data-setting-description="" className="hidden [^"]*group-focus-within\/setting:block">/, file)
    }
})

test("task switching's instructions: the bracketed examples and the OR between the rules use the muted text colour, not half opacity", () => {
    const source = fs.readFileSync(path.join(ROOT, "src", "lib", "tasks", "task_switching.tsx"), "utf8")
    assert.doesNotMatch(source, /opacity-50/)
    assert.equal(source.match(/<span className="text-muted-foreground font-normal text-\[10px\]">/g)?.length, 4)
    assert.equal(source.match(/<span className="text-muted-foreground">OR<\/span>/g)?.length, 2)
    // the hints sit on the bg-primary/5 panel of the instructions
    const panel = over(token("primary"), 0.05, WHITE)
    atLeast(contrast(token("muted-foreground"), panel), TEXT, "muted text on the instructions' bg-primary/5 panel")
    // half opacity of the text colour was below 4.5:1 there: the reason
    assert.ok(contrast(over(token("foreground"), 0.5, panel), panel) < TEXT)
})
