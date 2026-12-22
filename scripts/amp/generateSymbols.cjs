// The AMP's own symbols and its mask (affect_misattribution, material version 1),
// drawn by a seeded generator and checked by the geometry rules of
// src/lib/tasks/affectMisattributionGeometry.ts (loaded from the TypeScript
// source, so the generator and the unit tests apply the same rules).
//
//   node scripts/amp/generateSymbols.cjs            prints the frozen material as TypeScript
//   node scripts/amp/generateSymbols.cjs --sheet <file.html>   also writes a contact sheet
//
// 68 symbols are drawn in this order: Z01-Z60 (main part), U01-U06 (practice),
// D01-D02 (demonstration on the instructions page). Every symbol has two
// horizontal, two vertical and two diagonal strokes, placed one by one in a
// random order of the six: a stroke is drawn again (up to 80 times) until it
// keeps every rule with the strokes placed before it, else the candidate
// starts afresh. A finished candidate is kept when it passes every rule and
// shares at most half of its ink with every symbol kept before it. EDITORIAL_REJECTS lists the candidates (by their draw
// number) that passed the rules but were left out after looking at the
// contact sheet (a letter, a digit, a face or a known sign seen in them).
// The output of this script is frozen in affectMisattributionMaterials.ts;
// a changed seed, rule or reject list is a new material version.

const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")
const ts = require("typescript")

const projectRoot = path.resolve(__dirname, "..", "..")

function loadTsModule(relativePath) {
    const filePath = path.join(projectRoot, relativePath)
    const source = fs.readFileSync(filePath, "utf8")
    const transpiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
    const module = { exports: {} }
    vm.runInNewContext(transpiled, { module, exports: module.exports, require, console, Math, Array, Uint8Array, Set, Number, Object, String }, { filename: filePath })
    return module.exports
}

const geometry = loadTsModule("src/lib/tasks/affectMisattributionGeometry.ts")
const { AMP_SYMBOL_GEOMETRY: G, AMP_MASK_GEOMETRY: M, checkSymbol, partialFaults, rasterInk, rasterOverlap } = geometry

const SYMBOL_SEED = 20261014
const MASK_SEED = 1610
// draw numbers of candidates left out after the editorial screening
const EDITORIAL_REJECTS = new Set([
    366, // like the character 示
    1940, // like the letter N
    2692, // like the character 凶
    3966, // like the character 区
    4588, // like the character 凶
    6181, // like the character 示
    7469, // like the character 木
    7824, // like the character 区
    8218, // like the character 凶
    8640, // like the character 区
    9106, // like the character 示
    9467, // like the character 凶
    9713 // like the character 止
])

// mulberry32, as taskSequence.ts seededRandom
function seededRandom(seed) {
    let state = (Math.floor(seed) >>> 0) || 0x9e3779b9
    return () => {
        state = (state + 0x6d2b79f5) >>> 0
        let t = state
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

const randomInt = (random, low, high) => low + Math.floor(random() * (high - low + 1))

// a stroke of a kind with its rectangle inside the central 80 %
function drawStroke(random, kind) {
    const low = G.INNER_MIN_PX
    const high = G.INNER_MAX_PX
    const half = G.STROKE_WIDTH_PX / 2
    if (kind === "H" || kind === "V") {
        const length = randomInt(random, 50, 122)
        const along = randomInt(random, low, high - length)
        const across = randomInt(random, low + half, high - half)
        return kind === "H"
            ? { kind, x1: along, y1: across, x2: along + length, y2: across }
            : { kind, x1: across, y1: along, x2: across, y2: along + length }
    }
    // a diagonal: whole-pixel steps at 27 to 63 degrees, rising or falling
    for (let attempt = 0; attempt < 100; attempt++) {
        const length = randomInt(random, 60, 160)
        const angle = ((27 + random() * 36) * Math.PI) / 180
        const dx = Math.round(length * Math.cos(angle))
        const dy = Math.round(length * Math.sin(angle)) * (random() < 0.5 ? 1 : -1)
        const padX = (half * Math.abs(dy)) / Math.hypot(dx, dy)
        const padY = (half * Math.abs(dx)) / Math.hypot(dx, dy)
        const minX = Math.ceil(low + padX)
        const maxX = Math.floor(high - padX - dx)
        const minY = Math.ceil(low + padY - Math.min(0, dy))
        const maxY = Math.floor(high - padY - Math.max(0, dy))
        if (maxX < minX || maxY < minY) continue
        const x1 = randomInt(random, minX, maxX)
        const y1 = randomInt(random, minY, maxY)
        return { kind, x1, y1, x2: x1 + dx, y2: y1 + dy }
    }
    return null
}

function drawCandidate(random) {
    const kinds = ["H", "H", "V", "V", "D", "D"]
    for (let index = kinds.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[kinds[index], kinds[swap]] = [kinds[swap], kinds[index]]
    }
    const strokes = []
    for (const kind of kinds) {
        let placed = false
        for (let attempt = 0; attempt < 80 && !placed; attempt++) {
            const stroke = drawStroke(random, kind)
            if (!stroke) continue
            if (partialFaults([...strokes, stroke]).length === 0) {
                strokes.push(stroke)
                placed = true
            }
        }
        if (!placed) return null
    }
    // the fixed order of the material: H, H, V, V, D, D
    return ["H", "V", "D"].flatMap((kind) => strokes.filter((stroke) => stroke.kind === kind))
}

function generateSymbols() {
    const random = seededRandom(SYMBOL_SEED)
    const ids = [
        ...Array.from({ length: 60 }, (_, index) => `Z${String(index + 1).padStart(2, "0")}`),
        ...Array.from({ length: 6 }, (_, index) => `U${String(index + 1).padStart(2, "0")}`),
        ...Array.from({ length: 2 }, (_, index) => `D${String(index + 1).padStart(2, "0")}`)
    ]
    const kept = []
    const rasters = []
    let draws = 0
    let passed = 0
    while (kept.length < ids.length) {
        draws += 1
        if (draws > 2000000) throw new Error(`only ${kept.length} symbols after ${draws} draws`)
        const strokes = drawCandidate(random)
        if (!strokes) continue
        const check = checkSymbol(strokes)
        if (!check.valid) continue
        passed += 1
        const raster = rasterInk(strokes, 1)
        if (rasters.some((other) => rasterOverlap(raster, other) > G.MAX_OVERLAP)) continue
        if (EDITORIAL_REJECTS.has(draws)) continue
        kept.push({ id: ids[kept.length], draw: draws, strokes, crossings: check.crossings, ink: check.ink })
        rasters.push(raster)
    }
    return { symbols: kept, draws, passed }
}

function generateMask() {
    const random = seededRandom(MASK_SEED)
    const cells = Array.from({ length: M.CELLS * M.CELLS }, (_, index) => (index < M.BLACK ? "1" : "0"))
    for (let index = cells.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[cells[index], cells[swap]] = [cells[swap], cells[index]]
    }
    return cells.join("")
}

function symbolSvg(strokes, size) {
    const lines = strokes.map((s) => `<line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" />`).join("")
    return `<svg viewBox="0 0 160 160" width="${size}" height="${size}"><rect width="160" height="160" fill="#fff"/><g stroke="#000" stroke-width="${G.STROKE_WIDTH_PX}" stroke-linecap="butt">${lines}</g></svg>`
}

function maskSvg(mask, size) {
    const cell = M.CELL_PX
    let rects = ""
    for (let index = 0; index < mask.length; index++) {
        if (mask[index] === "1") rects += `<rect x="${(index % M.CELLS) * cell}" y="${Math.floor(index / M.CELLS) * cell}" width="${cell}" height="${cell}"/>`
    }
    return `<svg viewBox="0 0 160 160" width="${size}" height="${size}" shape-rendering="crispEdges"><rect width="160" height="160" fill="#fff"/><g fill="#000">${rects}</g></svg>`
}

function contactSheet(result, mask) {
    const card = (symbol) => `<figure><div class="field">${symbolSvg(symbol.strokes, 160)}</div><figcaption><b>${symbol.id}</b> · draw ${symbol.draw} · ${symbol.crossings} crossings · ink ${(symbol.ink * 100).toFixed(1)} %</figcaption></figure>`
    const group = (title, prefix) => `<h2>${title}</h2><div class="grid">${result.symbols.filter((symbol) => symbol.id.startsWith(prefix)).map(card).join("")}</div>`
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>AMP symbols v1</title><style>
body { font: 13px/1.4 system-ui, sans-serif; margin: 20px; background: #fff; color: #111; }
h1 { font-size: 20px; margin: 0 0 4px; } h2 { font-size: 15px; margin: 18px 0 6px; }
.grid { display: grid; grid-template-columns: repeat(8, 172px); gap: 8px; }
figure { margin: 0; padding: 5px; border: 1px solid #ccc; border-radius: 6px; }
.field { width: 160px; height: 160px; outline: 1px dashed #bbb; }
figcaption { margin-top: 4px; font-size: 11px; }
p { max-width: 1400px; margin: 4px 0; }
</style></head><body>
<h1>Affect Misattribution Procedure · symbols and mask, material version 1 (proposal for approval)</h1>
<p>68 symbols drawn by scripts/amp/generateSymbols.cjs (seed ${SYMBOL_SEED}; ${result.draws} draws, ${result.passed} passed the geometry rules) and checked by src/lib/tasks/affectMisattributionGeometry.ts: six black open strokes of ${G.STROKE_WIDTH_PX} CSS px with flat ends on white (2 horizontal, 2 vertical, 2 diagonal at 27–63°), 2–4 crossings at least 10 px from every end, no closed outline, no plus or x near both middles, gaps of at least 8 px between strokes that do not cross, ink 10–20 % of the 160 × 160 field, everything inside the central 80 % (dashed outline = the field; shown at 1:1). Mask: 16 × 16 cells of 10 px, 128 black and 128 white (seed ${MASK_SEED}).</p>
${group("Main part Z01–Z60", "Z")}
${group("Practice U01–U06", "U")}
${group("Demonstration D01–D02 (instructions page only)", "D")}
<h2>Mask (every trial)</h2><div class="grid"><figure><div class="field">${maskSvg(mask, 160)}</div><figcaption><b>mask</b> · 128 / 128</figcaption></figure></div>
</body></html>`
}

function main() {
    const args = process.argv.slice(2)
    const result = generateSymbols()
    const mask = generateMask()
    const sheetAt = args.indexOf("--sheet")
    if (sheetAt >= 0) fs.writeFileSync(args[sheetAt + 1], contactSheet(result, mask))
    const lines = result.symbols.map((symbol) => `    ${symbol.id}: [${symbol.strokes.map((s) => `["${s.kind}", ${s.x1}, ${s.y1}, ${s.x2}, ${s.y2}]`).join(", ")}],`)
    process.stdout.write(`// generated by scripts/amp/generateSymbols.cjs (seed ${SYMBOL_SEED}, ${result.draws} draws)\n`)
    process.stdout.write(`export const AMP_SYMBOL_STROKES = {\n${lines.join("\n")}\n}\n`)
    process.stdout.write(`export const AMP_MASK = "${mask}"\n`)
    console.error(`draws ${result.draws}, passed rules ${result.passed}, kept ${result.symbols.length}`)
}

main()
