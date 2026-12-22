import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { attachRuntimeLocalization, createRuntimeMissRecorder, LOCALIZED_ATTRIBUTES } from "../src/lib/tasks/runtimeCopy/dom"
import { BASE_LOCALES, LOCALE_REGISTRY } from "../src/lib/locale/registry"
import { getRuntimeReplacementTable, hasRuntimeCopy } from "../src/lib/tasks/runtimeCopy/index"
import { RUNTIME_COPY_LOADERS } from "../src/lib/tasks/runtimeCopy/locales"

// v0.22.0 (Batch 7, B1): the wrapper of the DOM rewrite. A locale without a
// dictionary renders the task bare (no wrapper div, no MutationObserver); for
// de the mount pass, the June re-seed rule (a value the app sets in place is
// the new source, never reverted to a stale original) and the record-targeted
// observer (v0.5.0) work as before. The test runner compiles no JSX, so the
// component's two branches are checked in its source and the DOM side
// (runtimeCopy/dom.ts) runs on a small stand-in DOM.

// ---- a stand-in DOM, just what dom.ts touches

class FakeText {
    nodeType = 3
    parent: FakeElement | null = null
    constructor(public nodeValue: string) {}
}

class FakeElement {
    nodeType = 1
    parent: FakeElement | null = null
    children: Array<FakeElement | FakeText> = []
    attributes = new Map<string, string>();
    [key: string]: unknown
    constructor(public tag: string) {}
    append(...nodes: Array<FakeElement | FakeText>) {
        for (const node of nodes) {
            node.parent = this
            this.children.push(node)
        }
        return this
    }
    hasAttribute(name: string) {
        return this.attributes.has(name)
    }
    getAttribute(name: string) {
        return this.attributes.has(name) ? (this.attributes.get(name) as string) : null
    }
    setAttribute(name: string, value: string) {
        writes.push(`${this.tag}@${name}`)
        this.attributes.set(name, value)
    }
    contains(node: FakeElement | FakeText): boolean {
        for (let current: FakeElement | FakeText | null = node; current; current = current.parent) if (current === this) return true
        return false
    }
    descendants(): Array<FakeElement | FakeText> {
        return this.children.flatMap((child) => [child, ...(child instanceof FakeElement ? child.descendants() : [])])
    }
    querySelectorAll() {
        return this.descendants().filter((node): node is FakeElement => node instanceof FakeElement)
    }
}

let writes: string[] = []
const observers: FakeObserver[] = []

class FakeObserver {
    options: unknown = null
    target: unknown = null
    disconnected = false
    constructor(public callback: (records: unknown[]) => void) {
        observers.push(this)
    }
    observe(target: unknown, options: unknown) {
        this.target = target
        this.options = options
    }
    disconnect() {
        this.disconnected = true
    }
}

const globals = globalThis as unknown as Record<string, unknown>
globals.Node = { TEXT_NODE: 3, ELEMENT_NODE: 1 }
globals.NodeFilter = { SHOW_TEXT: 4 }
globals.MutationObserver = FakeObserver
globals.document = {
    createTreeWalker(root: FakeElement) {
        const texts = root.descendants().filter((node) => node instanceof FakeText)
        let index = -1
        return {
            get currentNode() {
                return texts[index]
            },
            nextNode() {
                index += 1
                return index < texts.length ? texts[index] : null
            }
        }
    }
}

const asNode = <T>(node: unknown) => node as T

function germanRunner() {
    return getRuntimeReplacementTable("de", "flanker", "runner")
}

test("locales without a dictionary get no wrapper: the component branches on hasRuntimeCopy for both the render and the observer", () => {
    // the further locales (live or preview, not en or de) that have no dictionary files yet, read from the generated index
    const withoutFiles = Object.entries(LOCALE_REGISTRY).filter(([code, info]) => (info.status as string) !== "pseudo" && !(BASE_LOCALES as readonly string[]).includes(code) && !Object.prototype.hasOwnProperty.call(RUNTIME_COPY_LOADERS, code)).map(([code]) => code)
    for (const locale of ["en", ...withoutFiles, "zz", "en-GB"]) assert.equal(hasRuntimeCopy(locale), false, locale)
    for (const locale of Object.keys(RUNTIME_COPY_LOADERS)) assert.equal(hasRuntimeCopy(locale), true, locale)
    assert.equal(hasRuntimeCopy("de"), true)
    const source = fs.readFileSync(path.resolve(process.cwd(), "src", "lib", "tasks", "runtimeLocalization.tsx"), "utf8").replace(/\r\n/g, "\n")
    assert.match(source, /const wrapped = useMemo\(\(\) => hasRuntimeCopy\(locale\), \[locale\]\)/)
    const guard = source.indexOf("if (!wrapped || !containerRef.current) return")
    const attach = source.indexOf("return attachRuntimeLocalization(")
    assert.ok(guard > 0 && attach > guard, "the effect returns before the observer when there is no dictionary")
    assert.match(source, /if \(!wrapped\) \{\n\s+return <>\{children\}<\/>\n\s+\}/, "no wrapper div without a dictionary")
    assert.match(source, /<div ref=\{containerRef\} className="contents">/, "the wrapper of de is the div of v0.21")
    assert.doesNotMatch(source, /new MutationObserver|locale === "en"/, "the observer lives in runtimeCopy/dom.ts; no hard-coded locale")
})

test("de: the mount pass translates text and the three attributes, then one record-targeted observer watches the subtree", () => {
    observers.length = 0
    writes = []
    const root = new FakeElement("root")
    const left = new FakeText("← Left")
    const stimulus = new FakeText("<<<<<")
    const button = new FakeElement("button")
    button.attributes.set("aria-label", "← Left")
    button.attributes.set("data-x", "← Left")
    root.append(left, stimulus, button.append(new FakeText("Right →")))

    const detach = attachRuntimeLocalization(asNode<HTMLElement>(root), germanRunner())
    assert.equal(left.nodeValue, "← Links")
    assert.equal(stimulus.nodeValue, "<<<<<", "a stimulus is left alone")
    assert.equal((button.children[0] as FakeText).nodeValue, "Rechts →")
    assert.equal(button.getAttribute("aria-label"), "← Links")
    assert.equal(button.getAttribute("data-x"), "← Left", "only aria-label, title and placeholder")

    assert.equal(observers.length, 1)
    assert.equal(observers[0].target, root)
    assert.deepEqual(observers[0].options, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...LOCALIZED_ATTRIBUTES] })
    detach()
    assert.equal(observers[0].disconnected, true)
})

test("de: the June re-seed rule and the echo skip are unchanged", () => {
    observers.length = 0
    const root = new FakeElement("root")
    const label = new FakeText("← Left")
    root.append(label)
    attachRuntimeLocalization(asNode<HTMLElement>(root), germanRunner())
    const observer = observers[0]
    assert.equal(label.nodeValue, "← Links")

    // our own write echoes back: skipped, nothing changes
    observer.callback([{ type: "characterData", target: label }])
    assert.equal(label.nodeValue, "← Links")

    // the app updates the node in place with a new English text: it is the new source
    label.nodeValue = "Right →"
    observer.callback([{ type: "characterData", target: label }])
    assert.equal(label.nodeValue, "Rechts →")

    // ... and with a stimulus: it stays, never reverted to the stale cached original
    label.nodeValue = ">>>>>"
    observer.callback([{ type: "characterData", target: label }])
    assert.equal(label.nodeValue, ">>>>>")

    // an added subtree is localized; a node detached later in the batch is not touched
    const added = new FakeElement("span").append(new FakeText("← Left"))
    root.append(added)
    const detached = new FakeText("← Left")
    observer.callback([{ type: "childList", addedNodes: [added] }, { type: "characterData", target: detached }])
    assert.equal((added.children[0] as FakeText).nodeValue, "← Links")
    assert.equal(detached.nodeValue, "← Left")

    // attributes: only the localized ones, echoes skipped
    writes = []
    const field = new FakeElement("input")
    field.attributes.set("title", "← Left")
    root.append(field)
    observer.callback([{ type: "attributes", attributeName: "title", target: field }])
    assert.equal(field.getAttribute("title"), "← Links")
    observer.callback([{ type: "attributes", attributeName: "title", target: field }, { type: "attributes", attributeName: "data-x", target: field }])
    assert.deepEqual(writes, ["input@title"], "one write; the echo and other attributes cost nothing")
})

test("development miss log: once per task, section and text; letters only; locale-neutral texts and translated ones never", () => {
    const debug = console.debug
    const logged: string[] = []
    console.debug = (message: string) => {
        logged.push(message)
    }
    const windowStub: { __cpRuntimeMisses?: unknown[] } = {}
    globals.window = windowStub
    try {
        const record = createRuntimeMissRecorder("flanker", "runner")
        for (const text of ["Untranslated words", "Untranslated words", "ms", "123 / 456", "→"]) record(text)
        assert.deepEqual(windowStub.__cpRuntimeMisses, [{ task: "flanker", section: "runner", text: "Untranslated words" }])
        assert.equal(logged.length, 1)

        // through the DOM pass: a translated text is no miss, an untranslated one is
        const root = new FakeElement("root").append(new FakeText("← Left"), new FakeText("Something new"))
        attachRuntimeLocalization(asNode<HTMLElement>(root), germanRunner(), createRuntimeMissRecorder("flanker", "runner"))
        assert.deepEqual((windowStub.__cpRuntimeMisses as Array<{ text: string }>).map((miss) => miss.text), ["Untranslated words", "Something new"])
    } finally {
        console.debug = debug
        delete globals.window
    }
})

test("development miss log with the German reference (what the component passes): only English source texts the German table translates; text already in the page language and stimuli never", () => {
    const debug = console.debug
    console.debug = () => undefined
    const windowStub: { __cpRuntimeMisses?: Array<{ text: string }> } = {}
    globals.window = windowStub
    try {
        // a further locale without its own pair for "← Left": the page shows
        // next-intl's German "Antworttasten" and the task's own "Rot", a
        // stimulus "<<<<<" and the untranslated English "← Left"
        const record = createRuntimeMissRecorder("flanker", "runner", germanRunner())
        for (const text of ["Antworttasten", "Rot", "In der Mitte des Bildschirms erscheinen Wörter.", "<<<<<", "Something new", "← Left", "Right →"]) record(text)
        assert.deepEqual(windowStub.__cpRuntimeMisses?.map((miss) => miss.text), ["← Left", "Right →"])
    } finally {
        console.debug = debug
        delete globals.window
    }
})

test("the component: the runner alone keeps its mount-time table, previews follow late loads, the reference locale records no misses, the gate is inert for en and de", () => {
    const source = fs.readFileSync(path.resolve(process.cwd(), "src", "lib", "tasks", "runtimeLocalization.tsx"), "utf8").replace(/\r\n/g, "\n")
    assert.match(source, /Runner: withLocalizedSection\(task\.taskName, "runner", task\.Runner, false\),/)
    assert.match(source, /Preview: task\.Preview \? withLocalizedSection\(task\.taskName, "runner", task\.Preview\) : undefined,/)
    assert.equal((source.match(/, false\)/g) ?? []).length, 1, "only the Runner passes followsLoads = false")
    assert.match(source, /const followsLoads = useMemo\(\(\) => wrapped && followsLateLoads && !isBaseLocale\(locale\)/)
    assert.match(source, /runtimeCopyLocaleFor\(locale\) === REFERENCE_RUNTIME_COPY_LOCALE\) return undefined/)
    assert.match(source, /useSyncExternalStore\(live \? noSubscription : subscribeRuntimeCopy, readSnapshot, readSnapshot\)/)
    assert.match(source, /if \(live \|\| ready\) return/)
})

// v0.24.0 (LANG-1): the gate waits for the task's own files, and the page shows
// its loading spinner meanwhile instead of an empty screen
test("the task page, the instructions page and the try page gate on their task's files and show the loading spinner while they wait", () => {
    const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), "src", "app", "_screens", file), "utf8").replace(/\r\n/g, "\n")
    for (const [file, argument] of [["task-page.tsx", "activeConfig?.taskName"], ["instructions-page.tsx", "activeConfig?.taskName"], ["try-task-page.tsx", "taskName"]] as const) {
        const source = read(file)
        assert.ok(source.includes(`const runtimeCopyReady = useRuntimeCopyReady(${argument})`), `${file}: the gate names the task`)
        assert.ok(source.includes("if (!runtimeCopyReady) return <ScreenSuspenseFallback />"), `${file}: the loading spinner while the copy loads`)
    }
})
