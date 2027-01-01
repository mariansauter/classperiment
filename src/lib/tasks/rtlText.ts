// Arabic, Persian and Hebrew pages: paragraphs inside a task that begin with a
// Latin letter. In a task the first letter of a paragraph decides its direction
// (unicode-bidi: plaintext in globals.css), which is right for a stimulus and
// for a text in one language. A sentence such as "Go / No-Go: press J when ..."
// begins with Latin letters and would run from left to right, its label far
// from its bullet and its words in two pieces. The label and the sentence are
// often two texts joined in the page, so no mark in either of them helps.
//
// This looks at the paragraph as it stands on the page. When its first strong
// character is not from right to left, but some letter in it is, the element
// gets data-rtl-text, and globals.css puts an invisible mark (U+200F) in front.
// Nothing else changes: no box moves, and "ABC123", "p < .05", "12 / 24" and a
// Latin stimulus stay as they are.
//
// Only on a right-to-left page (withLocalizedSection in
// runtimeLocalization.tsx). As the runtime copy does, it runs before the first
// paint and then only on what a change of the page points at.

// What belongs to the sentence around it: the same list as in globals.css
// ("A span or a bold word in a sentence", tests/rtlPages.test.ts compares them).
export const PART_OF_SENTENCE = ":is(span, strong, b, em, i, u, a, small, sub, sup, mark, abbr, tspan:not([x])):not(.block, .inline-block, .flex, .inline-flex, .grid, .inline-grid, .absolute, .font-mono, .tabular-nums, [lang], :is(.flex, .inline-flex, .grid, .inline-grid) > *)"

// a box that lays out its children: a mark in front would be one more child
const LAYS_OUT = ".flex, .inline-flex, .grid, .inline-grid"
const MARK = "data-rtl-text"

// constructed: the project targets ES2017, whose regex literals know no \p{...}.
// The marks that texts bring along count like a letter of their direction.
const STRONG = new RegExp("[\\p{L}\\u200e\\u200f]", "u")
const RTL_STRONG = new RegExp("[\\p{Script=Arabic}\\p{Script=Hebrew}\\u200f]", "u")
const RTL_LETTER = new RegExp("(?=\\p{L})[\\p{Script=Arabic}\\p{Script=Hebrew}]", "u")

// a paragraph with Arabic or Hebrew letters whose beginning says left to right
export function beginsInOtherDirection(text: string): boolean {
    const first = STRONG.exec(text)
    return first !== null && !RTL_STRONG.test(first[0]) && RTL_LETTER.test(text)
}

function paragraphOf(node: Node): Element | null {
    let element = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement
    while (element && element.matches(PART_OF_SENTENCE)) element = element.parentElement
    return element
}

// the text of the paragraph itself, without the boxes inside it
function ownText(element: Element): string {
    let text = ""
    element.childNodes.forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) text += child.nodeValue ?? ""
        else if (child.nodeType === Node.ELEMENT_NODE && (child as Element).matches(PART_OF_SENTENCE)) text += ownText(child as Element)
    })
    return text
}

function collect(node: Node, paragraphs: Set<Element>) {
    const add = (of: Node) => {
        const paragraph = paragraphOf(of)
        if (paragraph) paragraphs.add(paragraph)
    }
    add(node)
    if (node.nodeType !== Node.ELEMENT_NODE) return
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) add(walker.currentNode)
}

function markParagraphs(root: Element, paragraphs: Set<Element>) {
    paragraphs.forEach((paragraph) => {
        if (paragraph === root || !root.contains(paragraph) || !(paragraph instanceof HTMLElement)) return
        const needed = !paragraph.matches(LAYS_OUT) && beginsInOtherDirection(ownText(paragraph))
        if (needed !== paragraph.hasAttribute(MARK)) paragraph.toggleAttribute(MARK, needed)
    })
}

// the pass before paint, then an observer; returns the cleanup
export function attachRtlText(root: HTMLElement): () => void {
    const all = new Set<Element>()
    collect(root, all)
    markParagraphs(root, all)

    const observer = new MutationObserver((records) => {
        const touched = new Set<Element>()
        for (const record of records) {
            if (record.type === "characterData") collect(record.target, touched)
            else {
                const paragraph = paragraphOf(record.target)
                if (paragraph) touched.add(paragraph)
                record.addedNodes.forEach((added) => collect(added, touched))
            }
        }
        markParagraphs(root, touched)
    })
    observer.observe(root, { subtree: true, childList: true, characterData: true })
    return () => observer.disconnect()
}
