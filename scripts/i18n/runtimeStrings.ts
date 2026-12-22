// The English runtime strings of the task modules, found by a TypeScript AST
// walk: what the smoke coverage gate (tests/smoke.ts) checks against every
// complete runtime-copy locale, and what the English template
// (scripts/i18n/runtimeCopyTemplate.ts) lists for translators. Moved out of
// tests/smoke.ts in v0.22.0 (Batch 7, B1) without a change in behaviour.
//
// Seen: JSX text (normalised as SWC does, entities decoded), string literals
// in JSX expressions, ternaries, the right side of &&, both sides of || and
// ??, + concatenations (as fragments), template heads and spans (dynamic,
// reported only), the localized attributes and the text props of shared
// components; a second pass collects the SummaryView and the top-level
// declarations it references. Not seen: strings held in variables, *Logic,
// *Presenter and *Materials modules, and keys assembled at runtime.

import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import ts from "typescript"
import type { RuntimeSection } from "../../src/lib/tasks/runtimeCopy"

export { RUNTIME_COPY_LOCALE_NEUTRAL, isLocaleNeutral } from "../../src/lib/tasks/runtimeCopy/neutral"

export const RUNTIME_SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]

// JSX attributes rewritten by runtimeLocalization (plus alt, which should never
// carry untranslated English either)
export const LOCALIZED_JSX_ATTRIBUTES = new Set(["aria-label", "title", "placeholder", "alt"])

// Props of the shared result tile (src/components/tasks/SummaryTiles.tsx) that
// the tile renders as text nodes (or, for title, as the tile's hover hint,
// which runtimeLocalization rewrites like text): string literals there need
// German runtime copy exactly like JSX text
const SUMMARY_TILE_COMPONENT = "SummaryTile"
const SUMMARY_TILE_TEXT_PROPS = new Set(["label", "value", "unit", "sub", "title"])
// Text props of shared task components (v0.16.1: FreeRecallPanel's addLabel,
// endText, ...; TimedRatingScale's groupLabel): a camel-case prop name that
// ends in Label or Text carries text the component renders, so its string
// literal needs a German entry like JSX text
const TEXT_PROP_PATTERN = /^[a-z][A-Za-z]*(Label|Text)$/

// Named entities that appear in task JSX; decoded the way React/SWC renders them
const JSX_TEXT_ENTITIES: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: "\"",
    apos: "'",
    nbsp: " ",
    larr: "←",
    rarr: "→",
    uarr: "↑",
    darr: "↓",
    ndash: "–",
    mdash: "—",
    hellip: "…",
    middot: "·",
    times: "×",
    deg: "°",
    plusmn: "±",
    ne: "≠",
    asymp: "≈"
}

function decodeJsxEntities(text: string): string {
    return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, body: string) => {
        if (/^#x/i.test(body)) return String.fromCodePoint(parseInt(body.slice(2), 16))
        if (body.startsWith("#")) return String.fromCodePoint(parseInt(body.slice(1), 10))
        return JSX_TEXT_ENTITIES[body.toLowerCase()] ?? match
    })
}

// JSX whitespace collapsing as implemented by babel/SWC: whitespace-only lines
// vanish, inner line breaks become a single space, same-line spacing survives
function normalizeJsxText(raw: string): string {
    const lines = raw.split(/\r\n|\n|\r/)
    let lastNonEmptyLine = 0

    for (let index = 0; index < lines.length; index++) {
        if (/[^ \t]/.test(lines[index])) lastNonEmptyLine = index
    }

    let result = ""

    for (let index = 0; index < lines.length; index++) {
        let line = lines[index].replace(/\t/g, " ")
        if (index !== 0) line = line.replace(/^ +/, "")
        if (index !== lines.length - 1) line = line.replace(/ +$/, "")
        if (line) {
            result += line
            if (index !== lastNonEmptyLine) result += " "
        }
    }

    return result
}

export interface ExtractedTaskStrings {
    taskName: string
    fileName: string
    staticStrings: Set<string>
    dynamicParts: Set<string>
    // static strings rendered by the task's SummaryView (see findSummaryViewDeclarations)
    summaryStrings: Set<string>
    // static strings of the localized attributes (aria-label, title, placeholder,
    // alt): the template marks them, the smoke gate treats them like text
    attributeStrings: Set<string>
}

function collectRenderedExpressionStrings(
    expression: ts.Expression,
    addStatic: (value: string) => void,
    addDynamic: (value: string) => void,
    forceDynamic: boolean
) {
    const add = forceDynamic ? addDynamic : addStatic

    if (ts.isParenthesizedExpression(expression)) {
        collectRenderedExpressionStrings(expression.expression, addStatic, addDynamic, forceDynamic)
    } else if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) {
        add(expression.text)
    } else if (ts.isTemplateExpression(expression)) {
        addDynamic(expression.head.text)
        for (const span of expression.templateSpans) {
            addDynamic(span.literal.text)
        }
    } else if (ts.isConditionalExpression(expression)) {
        collectRenderedExpressionStrings(expression.whenTrue, addStatic, addDynamic, forceDynamic)
        collectRenderedExpressionStrings(expression.whenFalse, addStatic, addDynamic, forceDynamic)
    } else if (ts.isBinaryExpression(expression)) {
        const operator = expression.operatorToken.kind
        if (operator === ts.SyntaxKind.AmpersandAmpersandToken) {
            // the left side is a condition, only the right side renders
            collectRenderedExpressionStrings(expression.right, addStatic, addDynamic, forceDynamic)
        } else if (operator === ts.SyntaxKind.BarBarToken || operator === ts.SyntaxKind.QuestionQuestionToken) {
            collectRenderedExpressionStrings(expression.left, addStatic, addDynamic, forceDynamic)
            collectRenderedExpressionStrings(expression.right, addStatic, addDynamic, forceDynamic)
        } else if (operator === ts.SyntaxKind.PlusToken) {
            // concatenation renders as one text node; treat literal pieces as fragments
            collectRenderedExpressionStrings(expression.left, addStatic, addDynamic, true)
            collectRenderedExpressionStrings(expression.right, addStatic, addDynamic, true)
        }
    }
}

// tag name of the element a JSX attribute belongs to ("SummaryTile", "div")
function getJsxAttributeOwnerTag(attribute: ts.JsxAttribute, sourceFile: ts.SourceFile): string | null {
    const owner = attribute.parent?.parent
    if (owner && (ts.isJsxOpeningElement(owner) || ts.isJsxSelfClosingElement(owner))) {
        return owner.tagName.getText(sourceFile)
    }
    return null
}

export function collectRenderedStrings(sourceText: string, fileName: string) {
    const sourceFile = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    const staticStrings = new Set<string>()
    const dynamicParts = new Set<string>()
    const taskNameCandidates = new Set<string>()
    const attributeStrings = new Set<string>()

    const addStatic = (value: string) => {
        if (value.trim()) staticStrings.add(value)
    }
    const addDynamic = (value: string) => {
        if (value.trim().length >= 3) dynamicParts.add(value)
    }

    const collect = (root: ts.Node, addStatic: (value: string) => void, addDynamic: (value: string) => void) => {
        const visit = (node: ts.Node) => {
            visitRenderedNode(node, addStatic, addDynamic)
            ts.forEachChild(node, visit)
        }
        visit(root)
    }

    const visitRenderedNode = (node: ts.Node, addStatic: (value: string) => void, addDynamic: (value: string) => void) => {
        if (ts.isJsxText(node)) {
            addStatic(decodeJsxEntities(normalizeJsxText(node.text)))
        } else if (ts.isJsxExpression(node) && node.expression && (ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent))) {
            collectRenderedExpressionStrings(node.expression, addStatic, addDynamic, false)
        } else if (ts.isJsxAttribute(node) && node.initializer) {
            const attributeName = ts.isIdentifier(node.name) ? node.name.text : node.name.getText(sourceFile)
            const isTileTextProp = SUMMARY_TILE_TEXT_PROPS.has(attributeName) &&
                getJsxAttributeOwnerTag(node, sourceFile) === SUMMARY_TILE_COMPONENT
            if (LOCALIZED_JSX_ATTRIBUTES.has(attributeName) || isTileTextProp || TEXT_PROP_PATTERN.test(attributeName)) {
                const addAttributeStatic = LOCALIZED_JSX_ATTRIBUTES.has(attributeName)
                    ? (value: string) => {
                        addStatic(value)
                        if (value.trim()) attributeStrings.add(value)
                    }
                    : addStatic
                if (ts.isStringLiteral(node.initializer)) {
                    addAttributeStatic(node.initializer.text)
                } else if (ts.isJsxExpression(node.initializer) && node.initializer.expression) {
                    collectRenderedExpressionStrings(node.initializer.expression, addAttributeStatic, addDynamic, false)
                }
            }
        } else if (
            ts.isPropertyAssignment(node) &&
            ts.isIdentifier(node.name) &&
            node.name.text === "taskName" &&
            ts.isStringLiteral(node.initializer)
        ) {
            taskNameCandidates.add(node.initializer.text)
        }
    }

    collect(sourceFile, addStatic, addDynamic)

    // second pass over the SummaryView alone: its text is localized with the
    // "summary" section only (dynamic fragments are left to the warning above)
    const summaryStrings = new Set<string>()
    for (const declaration of findSummaryViewDeclarations(sourceFile)) {
        collect(declaration, (value) => {
            if (value.trim()) summaryStrings.add(value)
        }, () => undefined)
    }

    return { staticStrings, dynamicParts, taskNameCandidates, summaryStrings, attributeStrings }
}

// The task's SummaryView (the identifier after `SummaryView:` in the task
// object) and every top-level declaration it references, transitively
// (helper components, label tables): runtimeLocalization renders all of it
// with the "summary" runtime-copy section, never with runner or instructions
// entries (QA round 3: Donders "Cost: " stayed English in German).
function findSummaryViewDeclarations(sourceFile: ts.SourceFile): ts.Node[] {
    const topLevel = new Map<string, ts.Node>()
    for (const statement of sourceFile.statements) {
        if (ts.isVariableStatement(statement)) {
            for (const declaration of statement.declarationList.declarations) {
                if (ts.isIdentifier(declaration.name)) topLevel.set(declaration.name.text, declaration)
            }
        } else if (ts.isFunctionDeclaration(statement) && statement.name) {
            topLevel.set(statement.name.text, statement)
        }
    }

    const roots: string[] = []
    const findRoot = (node: ts.Node) => {
        if (
            ts.isPropertyAssignment(node) &&
            ts.isIdentifier(node.name) &&
            node.name.text === "SummaryView" &&
            ts.isIdentifier(node.initializer)
        ) {
            roots.push(node.initializer.text)
        }
        ts.forEachChild(node, findRoot)
    }
    findRoot(sourceFile)

    const seen = new Set<string>()
    const declarations: ts.Node[] = []
    const queue = [...roots]
    while (queue.length > 0) {
        const name = queue.shift() as string
        const declaration = topLevel.get(name)
        if (seen.has(name) || !declaration) continue
        seen.add(name)
        declarations.push(declaration)
        const findReferences = (node: ts.Node) => {
            if (ts.isIdentifier(node) && topLevel.has(node.text) && !seen.has(node.text)) queue.push(node.text)
            ts.forEachChild(node, findReferences)
        }
        findReferences(declaration)
    }

    return declarations
}

export function extractRenderedTaskStrings(filePath: string, fileName: string, sharedModule = false): ExtractedTaskStrings {
    const sourceText = fs.readFileSync(filePath, "utf8").replace(/^﻿/, "")
    const { staticStrings, dynamicParts, taskNameCandidates, summaryStrings, attributeStrings } = collectRenderedStrings(sourceText, fileName)

    if (sharedModule) {
        return { taskName: "__shared__", fileName, staticStrings, dynamicParts, summaryStrings, attributeStrings }
    }

    assert.equal(taskNameCandidates.size, 1, `${fileName} should declare exactly one taskName literal`)

    return {
        taskName: [...taskNameCandidates][0],
        fileName,
        staticStrings,
        dynamicParts,
        summaryStrings,
        attributeStrings
    }
}

// Shared task-rendered modules (no taskName of their own): their strings are
// covered by the shared runtime-copy table alone.
export const SHARED_RUNTIME_STRING_FILES = ["src/lib/tasks/practice.tsx", "src/components/tasks/SummaryTiles.tsx"]

// The task modules registry.ts imports (one .tsx per task, by module name).
export function registryTaskModuleNames(root: string = process.cwd()): string[] {
    const registryContents = fs.readFileSync(path.resolve(root, "src/lib/tasks/registry.ts"), "utf8")
    return [...new Set([...registryContents.matchAll(/from "@\/lib\/tasks\/([\w-]+)"/g)].map((match) => match[1]))]
}

// Every scanned module: the registry's task modules in import order, then the
// two shared modules (taskName "__shared__").
export function extractAllRuntimeStrings(root: string = process.cwd()): ExtractedTaskStrings[] {
    const extracted = registryTaskModuleNames(root).map((moduleName) => {
        const fileName = `${moduleName}.tsx`
        return extractRenderedTaskStrings(path.resolve(root, "src/lib/tasks", fileName), fileName)
    })
    for (const sharedFile of SHARED_RUNTIME_STRING_FILES) {
        extracted.push(extractRenderedTaskStrings(path.resolve(root, sharedFile), path.basename(sharedFile), true))
    }
    return extracted
}
