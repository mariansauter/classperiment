// Photo selection of the Affect Misattribution Procedure (affect_misattribution,
// material version 1): proposes the 24 OASIS photos from the published norms
// under the rules of the specification and, on request, writes the chosen
// files in the size the task loads.
//
//   node scripts/amp/selectOasis.cjs <OASIS.csv>
//   node scripts/amp/selectOasis.cjs <OASIS.csv> --images <OASIS images dir> --out public/tasks/affect_misattribution/v1
//
// <OASIS.csv> is the norms file of the OASIS package (Kurdi, Lozano & Banaji,
// 2017, https://doi.org/10.3758/s13428-016-0715-3; download from the authors'
// OSF project https://osf.io/6pnd7/). The package is NOT part of this
// repository; the script reads its CSV and images as data only.
//
// Rules (specification, section 3): 10 positive main photos (mean valence at
// least 5.0 on the 1-7 scale) and 10 negative main photos (at most 3.0), each
// group 4 animal, 3 object and 3 scene images, no person images; the mean
// arousal of the two main groups differs by at most 0.5; 2 positive and 2
// negative practice photos under the same valence and content rules (their
// arousal is documented, not matched). Excluded: recognisable people, text in
// the image, central brands, sexual content, blood, injuries, weapon threats,
// real disaster victims.
//
// Rights: only images whose original source in the OASIS norms is Pixabay
// (images released for reuse at the time of collection, 2015); Wikipedia and
// Flickr images would need a licence traced per file and are not used.
//
// The choice is deterministic: within each group and category the most
// extreme valence first (at most two photos of the same theme, e.g. two
// cockroaches), then single swaps that bring the arousal means closer while
// the difference exceeds the limit (none were needed for version 1), then the
// practice photos: the most extreme remaining photo of each group and the
// most extreme remaining photo of another category. Only photos that passed
// the visual screening (SCREENED_PASS) are eligible; the screening's
// exclusions and their reasons are listed below.

const fs = require("node:fs")
const path = require("node:path")
const crypto = require("node:crypto")

const RULES = {
    positiveMin: 5.0,
    negativeMax: 3.0,
    perGroup: { Animal: 4, Object: 3, Scene: 3 },
    practicePerGroup: 2,
    maxArousalDiff: 0.5,
    // photos of one theme (the name without its number) per group
    themeCap: 2,
    source: "Pixabay"
}

// Themes left out by the content rules before any screening
const THEME_EXCLUSIONS = {
    "Gun": "weapon",
    "Weapon": "weapon",
    "Bloody knife": "blood, weapon",
    "Shot": "needles: a person's arm in two photos; the syringe alone is close to the injury rule (editorial)",
    "Car accident": "accident scene: suggests injured people",
    "Car crash": "accident scene: suggests injured people",
    "Plane crash": "disaster scene",
    "Explosion": "disaster scene",
    "War": "war",
    "Soldiers": "people, war",
    "Destruction": "real disaster sites",
    "Tornado": "disaster scene",
    "Flood": "disaster scene",
    "Fire": "disaster scene",
    "Funeral": "death, people",
    "Memorial": "death",
    "Cemetery": "death, religious symbols",
    "Animal carcass": "dead animals, injuries",
    "Dog attack": "injury, threat",
    "Dummy": "human figure",
    "Feces": "Wikipedia source"
}

// Photos looked at one by one (2026-10-14) and found free of the excluded
// content; only these are eligible
const SCREENED_PASS = [
    // negative: animals, objects, scenes
    "I503", "I168", "I169", "I167", "I166", "I317", "I794",
    "I749", "I314", "I650", "I741",
    "I379", "I386", "I384", "I381", "I380", "I442", "I444", "I645", "I234",
    // positive: animals, objects, scenes
    "I256", "I134", "I616", "I254", "I268", "I76", "I255", "I269", "I434", "I74", "I252", "I270", "I291", "I133", "I900", "I472", "I253", "I615",
    "I345", "I349", "I351", "I352", "I877", "I346", "I344", "I886", "I219", "I347", "I350", "I359", "I220", "I348", "I223", "I222", "I178",
    "I456", "I59", "I60", "I335", "I661", "I455", "I334", "I812", "I516", "I813", "I810", "I377", "I811", "I457", "I459", "I96", "I814", "I809"
]

// Photos looked at and left out, with the reason
const SCREENED_FAIL = {
    I740: "a person's arm",
    I738: "a person's arm",
    I12: "people",
    I116: "people in the background",
    I847: "graffiti tag (text) on the wall",
    I891: "thread spools: no recognisable unpleasant content (editorial)",
    I385: "brand labels and text on jars",
    I383: "printed text on packaging",
    I382: "brand labels on cans",
    I445: "a person behind bars",
    I443: "writing on the walls",
    I132: "a person's finger",
    I271: "text on the dog's scarf",
    I65: "a person's legs",
    I66: "people",
    I881: "human figurines and text",
    I357: "beer bottle labels (brands)",
    I170: "printed text on a sugar packet"
}

function parseCsv(text) {
    const rows = []
    let row = []
    let field = ""
    let quoted = false
    for (let index = 0; index < text.length; index++) {
        const char = text[index]
        if (quoted) {
            if (char === "\"" && text[index + 1] === "\"") {
                field += "\""
                index++
            } else if (char === "\"") {
                quoted = false
            } else {
                field += char
            }
        } else if (char === "\"") {
            quoted = true
        } else if (char === ",") {
            row.push(field)
            field = ""
        } else if (char === "\n" || char === "\r") {
            if (char === "\r" && text[index + 1] === "\n") index++
            row.push(field)
            if (row.length > 1 || row[0] !== "") rows.push(row)
            row = []
            field = ""
        } else {
            field += char
        }
    }
    if (field !== "" || row.length > 0) {
        row.push(field)
        rows.push(row)
    }
    const [header, ...body] = rows
    return body.map((cells) => Object.fromEntries(header.map((name, index) => [name, cells[index]])))
}

function themeOf(row) {
    return row.Theme.trim()
}

function stemOf(row) {
    return themeOf(row).replace(/\s+\d+$/, "")
}

function loadNorms(csvPath) {
    const rows = parseCsv(fs.readFileSync(csvPath, "utf8").replace(/^﻿/, ""))
    return rows.map((row) => ({
        id: row[""],
        theme: themeOf(row),
        stem: stemOf(row),
        category: row.Category,
        source: row.Source,
        valence: Number(row.Valence_mean),
        valenceSd: Number(row.Valence_SD),
        valenceN: Number(row.Valence_N),
        arousal: Number(row.Arousal_mean),
        arousalSd: Number(row.Arousal_SD),
        arousalN: Number(row.Arousal_N)
    }))
}

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length

function select(norms) {
    const screened = new Set(SCREENED_PASS)
    const eligible = norms.filter((row) => (
        Object.prototype.hasOwnProperty.call(RULES.perGroup, row.category)
        && row.source === RULES.source
        && !Object.prototype.hasOwnProperty.call(THEME_EXCLUSIONS, row.stem)
        && screened.has(row.id)
        && (row.valence >= RULES.positiveMin || row.valence <= RULES.negativeMax)
    ))
    const groupOf = (row) => (row.valence >= RULES.positiveMin ? "positive" : "negative")
    // the most extreme valence first; ties by id
    const extremity = (row) => (groupOf(row) === "positive" ? row.valence : -row.valence)
    const byExtremity = (a, b) => (extremity(b) - extremity(a)) || a.id.localeCompare(b.id)
    const pick = { positive: [], negative: [] }
    const stemCount = { positive: new Map(), negative: new Map() }
    const take = (group, row) => {
        pick[group].push(row)
        stemCount[group].set(row.stem, (stemCount[group].get(row.stem) ?? 0) + 1)
    }
    const capOk = (group, row) => (stemCount[group].get(row.stem) ?? 0) < RULES.themeCap
    for (const group of ["positive", "negative"]) {
        for (const [category, count] of Object.entries(RULES.perGroup)) {
            const pool = eligible.filter((row) => groupOf(row) === group && row.category === category).sort(byExtremity)
            for (const row of pool) {
                if (pick[group].filter((entry) => entry.category === category).length >= count) break
                if (capOk(group, row)) take(group, row)
            }
            const got = pick[group].filter((entry) => entry.category === category).length
            if (got < count) throw new Error(`open: only ${got} of ${count} eligible ${group} ${category} photos`)
        }
    }
    // arousal matching by single swaps within group and category
    const gap = () => mean(pick.positive.map((row) => row.arousal)) - mean(pick.negative.map((row) => row.arousal))
    const swaps = []
    for (let round = 0; round < 50 && Math.abs(gap()) > RULES.maxArousalDiff; round++) {
        let best = null
        for (const group of ["positive", "negative"]) {
            for (const current of pick[group]) {
                const used = new Set(pick[group].map((row) => row.id))
                for (const candidate of eligible) {
                    if (used.has(candidate.id) || groupOf(candidate) !== group || candidate.category !== current.category) continue
                    const sameStem = candidate.stem === current.stem
                    if (!sameStem && !capOk(group, candidate)) continue
                    const delta = (candidate.arousal - current.arousal) / pick[group].length * (group === "positive" ? 1 : -1)
                    const improvement = Math.abs(gap()) - Math.abs(gap() + delta)
                    if (improvement <= 1e-9) continue
                    const cost = Math.max(0, extremity(current) - extremity(candidate))
                    const score = cost / improvement
                    if (!best || score < best.score || (score === best.score && candidate.id.localeCompare(best.candidate.id) < 0)) {
                        best = { group, current, candidate, score }
                    }
                }
            }
        }
        if (!best) break
        const list = pick[best.group]
        list[list.indexOf(best.current)] = best.candidate
        stemCount[best.group].set(best.current.stem, stemCount[best.group].get(best.current.stem) - 1)
        stemCount[best.group].set(best.candidate.stem, (stemCount[best.group].get(best.candidate.stem) ?? 0) + 1)
        swaps.push(`${best.group}: ${best.current.id} -> ${best.candidate.id}`)
    }
    if (Math.abs(gap()) > RULES.maxArousalDiff) throw new Error(`open: arousal difference ${gap().toFixed(3)} exceeds ${RULES.maxArousalDiff}`)
    // practice: the most extreme remaining photo, then the most extreme
    // remaining photo of another category (the theme cap counts the main photos)
    const practice = { positive: [], negative: [] }
    for (const group of ["positive", "negative"]) {
        const used = new Set(pick[group].map((row) => row.id))
        const pool = eligible.filter((row) => groupOf(row) === group && !used.has(row.id) && capOk(group, row)).sort(byExtremity)
        const first = pool[0]
        const second = pool.find((row) => row.category !== first.category && row.stem !== first.stem)
        if (!first || !second) throw new Error(`open: no practice photos for ${group}`)
        practice[group] = [first, second]
    }
    return { main: pick, practice, swaps, gap: gap(), eligibleCount: eligible.length }
}

const CATEGORY_IDS = { Animal: "animal", Object: "object", Scene: "scene" }

function manifestOf(selection) {
    const entry = (row, group, role) => ({
        id: row.id,
        theme: row.theme,
        file: `${row.id}.jpg`,
        group,
        role,
        category: CATEGORY_IDS[row.category],
        valence: Number(row.valence.toFixed(2)),
        arousal: Number(row.arousal.toFixed(2)),
        source: row.source
    })
    return [
        ...selection.main.positive.map((row) => entry(row, "positive", "main")),
        ...selection.main.negative.map((row) => entry(row, "negative", "main")),
        ...selection.practice.positive.map((row) => entry(row, "positive", "practice")),
        ...selection.practice.negative.map((row) => entry(row, "negative", "practice"))
    ]
}

// the largest JPEG quality from 85 down to 50 whose file stays at or under 50 KB
async function exportPhoto(sharp, source, target) {
    let chosen = null
    for (let quality = 85; quality >= 50; quality -= 1) {
        const buffer = await sharp(source).removeAlpha().jpeg({ quality, mozjpeg: true, chromaSubsampling: "4:2:0" }).toBuffer()
        chosen = { buffer, quality }
        if (buffer.length <= 50 * 1024) break
    }
    fs.writeFileSync(target, chosen.buffer)
    return chosen
}

async function main() {
    const args = process.argv.slice(2)
    const csvPath = args[0]
    if (!csvPath || !fs.existsSync(csvPath)) {
        console.error("usage: node scripts/amp/selectOasis.cjs <OASIS.csv> [--images <dir> --out <dir>]")
        process.exit(1)
    }
    const option = (name) => {
        const at = args.indexOf(name)
        return at >= 0 ? args[at + 1] : null
    }
    const norms = loadNorms(csvPath)
    const selection = select(norms)
    const manifest = manifestOf(selection)
    const groupMean = (group) => mean(selection.main[group].map((row) => row.arousal))
    console.log(`eligible after rules and screening: ${selection.eligibleCount}`)
    console.log(`swaps: ${selection.swaps.length ? selection.swaps.join("; ") : "none"}`)
    console.log(`main arousal mean: positive ${groupMean("positive").toFixed(3)}, negative ${groupMean("negative").toFixed(3)}, difference ${selection.gap.toFixed(3)}`)
    for (const row of manifest) {
        console.log(`${row.role.padEnd(8)} ${row.group.padEnd(8)} ${row.category.padEnd(6)} ${row.id.padEnd(5)} ${row.theme.padEnd(16)} v ${row.valence.toFixed(2)} a ${row.arousal.toFixed(2)} ${row.source}`)
    }
    const imagesDir = option("--images")
    const outDir = option("--out")
    if (imagesDir && outDir) {
        const sharp = require("sharp")
        fs.mkdirSync(outDir, { recursive: true })
        for (const row of manifest) {
            const source = path.join(imagesDir, `${row.theme}.jpg`)
            const target = path.join(outDir, row.file)
            const { quality, buffer } = await exportPhoto(sharp, source, target)
            const sha = crypto.createHash("sha256").update(fs.readFileSync(source)).digest("hex").slice(0, 16)
            console.log(`wrote ${row.file} (${Math.round(buffer.length / 1024)} KB, quality ${quality}, source sha256 ${sha}…)`)
        }
    }
    const jsonOut = option("--json")
    if (jsonOut) fs.writeFileSync(jsonOut, `${JSON.stringify(manifest, null, 2)}\n`)
}

main().catch((error) => {
    console.error(error.message)
    process.exit(1)
})
