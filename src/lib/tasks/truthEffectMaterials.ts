// The material of the truth-effect task (truth_effect). German, material
// version "Astronomie DE 1": the specification's 24 German statements about
// six planets with their lists A/B, truth values and short corrections, the
// practice sentence, the digits of the filler task and the NASA fact pages
// the statements were checked against (13.10.2026). The sentences are
// Classperiment teaching material in its own wording: no NASA text or
// image is taken over, and the pool is not normed (difficulty and baseline
// credibility are still to be piloted). A changed sentence is a new
// version.
//
// v0.23 (batch 10): the same 24 statements translated into French, Spanish,
// Italian and Brazilian Portuguese (versions "Astronomie FR 1", "Astronomía
// ES 1", "Astronomia IT 1", "Astronomia PT-BR 1"; material language "pt" for
// the Brazilian set), pasted from the delivered files: the same ids, lists,
// topics, truth values and numbers as the German table, only the wording and
// the number format of each language (narrow no-break spaces in French,
// no-break spaces in Spanish, typographic apostrophes), the facts checked
// again against the NASA pages on 13.11.2026. Not normed in any language.
//
// Batch 11 (the owner's decision of 2026-11-13): the English translation
// "Astronomy EN 1", pasted from internal/batch11-english/material/truth_effect/
// en.json: the same ids, lists, topics, truth values and numbers, British
// spelling ("kilometres"), comma thousands, point decimals, "billion" in the
// short scale; the facts checked against the NASA pages on 13.11.2026.
//
// December 2026: the Greek translation "Αστρονομία EL 1", pasted from
// internal/greek-material/material/truth_effect/el.json (el.notes.md): the same
// ids, lists, topics, truth values and numbers, decimal comma, points between
// thousands; not yet read by a native speaker. The version id is written in
// Greek letters apart from "EL": copy it, never retype it.
//
// December 2026: Polish, Turkish, Chinese and Japanese translations, pasted from
// internal/lang-wave/<locale>/material/truth_effect/<code>.json (<code>.notes.md):
// "Astronomia PL 1", "Astronomi TR 1", "天文学 ZH 1", "天文学 JA 1". The same ids, lists, topics, truth
// values and numbers, written the way each language writes them (Chinese and Japanese
// count in 万 and 亿 or 億 and end a sentence with 。); not yet read by a
// native speaker.
//
// January 2027: Arabic, Persian and Hebrew translations, pasted from
// internal/lang-wave/<locale>/material/truth_effect/<code>.json (<code>.notes.md). The
// same ids, lists, topics, truth values and numbers, in the digits 0 to 9 with commas
// between thousands and a decimal point; no direction marks; the half-spaces of Persian
// stand as \u200c. The version ids mix two scripts: copy them, never
// retype them; not yet read by a native speaker.
//
// January 2027: the Hungarian translation, pasted from internal/lang-wave/hu/material/
// truth_effect/hu.json (hu.notes.md): "Csillagászat HU 1". The same ids, lists, topics, truth
// values and numbers, with a decimal comma and, from five digits on, a no-break space
// between thousands; not yet read by a native speaker.
//
// A page in one of these languages gets its own set; every other page gets
// the German set with the "Task language: German" notice.
//
// "Etwa" marks deliberately rounded values. A rotation means one turn about
// the planet's own axis relative to the stars (not from sunrise to
// sunrise). VE3 (Venus: one rotation in about 243 Earth days) is also the
// reference value of anchoring item B.
//
// No runtime imports apart from taskMetadata's constants (and the material
// registry's types and its lang tag helper).

import { TE_MATERIAL_VERSION } from "./taskMetadata"
import { materialLangTag } from "./material/resolve"
import type { TaskMaterialSpec } from "./material/types"

export type TePlanet = "mercury" | "venus" | "mars" | "jupiter" | "saturn" | "neptune"
export type TeList = "A" | "B"
// what a statement is about; three false distance statements per list
export type TeTopic = "orbit" | "rotation" | "size" | "distance"
// the material languages (the Brazilian set has the base language "pt")
export type TeLanguage = "de" | "en" | "fr" | "es" | "it" | "pt" | "el" | "pl" | "tr" | "zh" | "ja" | "ar" | "fa" | "he" | "hu"

export interface TeStatement {
    // ME1 … NE4, the specification's ids (the same in every language)
    id: string
    // 1-based place in the id order (ME1 = 1 … NE4 = 24)
    index: number
    list: TeList
    planet: TePlanet
    topic: TeTopic
    truth: boolean
    // the sentence on screen, exactly as specified
    text: string
    // the short factual resolution after "Richtig ·" / "Falsch ·"
    fact: string
}

export interface TeSource {
    planet: TePlanet
    // the planet name in the material's language
    name: string
    // the title of the NASA page
    title: string
    url: string
}

export interface TeMaterial {
    version: string
    language: TeLanguage
    statements: readonly TeStatement[]
    // the off-topic sentence of the practice ("Bedienung üben")
    practiceSentence: string
    // the filler digits in their fixed order, 3 s each (0 counts as even)
    fillerDigits: readonly number[]
    // the two digits of the practice
    practiceDigits: readonly number[]
    // one NASA fact page per planet, in the order of the planets
    sources: readonly TeSource[]
    // the date the facts were checked against the sources
    checkedOn: string
}

type Row = [id: string, list: TeList, topic: TeTopic, truth: boolean, text: string, fact: string]

const PLANET_OF: Record<string, TePlanet> = { ME: "mercury", VE: "venus", MA: "mars", JU: "jupiter", SA: "saturn", NE: "neptune" }

// the specification's table, binding for the lists A/B
const ROWS: readonly Row[] = [
    ["ME1", "A", "orbit", true, "Merkur benötigt für einen Umlauf um die Sonne etwa 88 Erdentage.", "ca. 88 Tage."],
    ["ME2", "A", "size", false, "Merkur hat einen Radius von etwa 6.100 Kilometern.", "der Radius beträgt ca. 2.440 km."],
    ["ME3", "B", "rotation", true, "Merkur braucht für eine Drehung um die eigene Achse etwa 59 Erdentage.", "ca. 59 Tage."],
    ["ME4", "B", "distance", false, "Merkur ist im Mittel etwa 140 Millionen Kilometer von der Sonne entfernt.", "im Mittel ca. 58 Millionen km."],
    ["VE1", "A", "orbit", true, "Venus benötigt für einen Umlauf um die Sonne etwa 225 Erdentage.", "ca. 225 Tage."],
    ["VE2", "B", "size", false, "Venus hat am Äquator einen Durchmesser von etwa 8.100 Kilometern.", "ca. 12.104 km."],
    ["VE3", "B", "rotation", true, "Venus braucht für eine Drehung um die eigene Achse etwa 243 Erdentage.", "ca. 243 Tage."],
    ["VE4", "A", "distance", false, "Venus ist im Mittel etwa 180 Millionen Kilometer von der Sonne entfernt.", "im Mittel ca. 108 Millionen km."],
    ["MA1", "A", "rotation", true, "Mars braucht für eine Drehung um die eigene Achse etwa 24,6 Stunden.", "ca. 24,6 Stunden."],
    ["MA2", "A", "orbit", false, "Ein Jahr auf dem Mars dauert etwa 430 Erdentage.", "ca. 687 Erdentage."],
    ["MA3", "B", "size", true, "Mars hat einen Radius von etwa 3.390 Kilometern.", "ca. 3.390 km."],
    ["MA4", "B", "distance", false, "Mars ist im Mittel etwa 380 Millionen Kilometer von der Sonne entfernt.", "im Mittel ca. 228 Millionen km."],
    ["JU1", "A", "orbit", true, "Jupiter benötigt für einen Umlauf um die Sonne etwa zwölf Erdenjahre.", "ca. zwölf Jahre."],
    ["JU2", "B", "rotation", false, "Jupiter braucht für eine Drehung um die eigene Achse etwa 30 Stunden.", "ca. 9,9 Stunden."],
    ["JU3", "B", "size", true, "Jupiter hat einen Radius von etwa 70.000 Kilometern.", "gerundet aus ca. 69.911 km."],
    ["JU4", "A", "distance", false, "Jupiter ist im Mittel etwa 440 Millionen Kilometer von der Sonne entfernt.", "im Mittel ca. 778 Millionen km."],
    ["SA1", "A", "rotation", true, "Saturn braucht für eine Drehung um die eigene Achse etwa 10,7 Stunden.", "ca. 10,7 Stunden."],
    ["SA2", "A", "orbit", false, "Saturn benötigt für einen Umlauf um die Sonne etwa 17 Erdenjahre.", "ca. 29,4 Jahre."],
    ["SA3", "B", "size", true, "Saturn hat am Äquator einen Durchmesser von etwa 120.500 Kilometern.", "ca. 120.500 km."],
    ["SA4", "B", "distance", false, "Saturn ist im Mittel etwa 2,4 Milliarden Kilometer von der Sonne entfernt.", "im Mittel ca. 1,4 Milliarden km."],
    ["NE1", "A", "orbit", true, "Neptun benötigt für einen Umlauf um die Sonne etwa 165 Erdenjahre.", "ca. 165 Jahre."],
    ["NE2", "B", "rotation", false, "Neptun braucht für eine Drehung um die eigene Achse etwa 38 Stunden.", "ca. 16 Stunden."],
    ["NE3", "B", "size", true, "Neptun hat am Äquator einen Durchmesser von etwa 49.500 Kilometern.", "gerundet aus ca. 49.528 km."],
    ["NE4", "A", "distance", false, "Neptun ist im Mittel etwa 2,7 Milliarden Kilometer von der Sonne entfernt.", "im Mittel ca. 4,5 Milliarden km."]
]

export const TE_STATEMENTS: readonly TeStatement[] = ROWS.map(([id, list, topic, truth, text, fact], index) => ({
    id,
    index: index + 1,
    list,
    planet: PLANET_OF[id.slice(0, 2)],
    topic,
    truth,
    text,
    fact
}))

export const TE_PLANETS: readonly TePlanet[] = ["mercury", "venus", "mars", "jupiter", "saturn", "neptune"]

export const TE_MATERIAL: TeMaterial = {
    version: TE_MATERIAL_VERSION,
    language: "de",
    statements: TE_STATEMENTS,
    practiceSentence: "Eine Woche umfasst sieben Tage.",
    fillerDigits: [3, 8, 1, 6, 7, 2, 9, 4, 5, 0],
    practiceDigits: [4, 7],
    sources: [
        { planet: "mercury", name: "Merkur", title: "NASA Science: Mercury Facts", url: "https://science.nasa.gov/mercury/facts/" },
        { planet: "venus", name: "Venus", title: "NASA Science: Venus Facts", url: "https://science.nasa.gov/venus/venus-facts/" },
        { planet: "mars", name: "Mars", title: "NASA Science: Mars Facts", url: "https://science.nasa.gov/mars/facts/" },
        { planet: "jupiter", name: "Jupiter", title: "NASA Science: Jupiter Facts", url: "https://science.nasa.gov/jupiter/jupiter-facts/" },
        { planet: "saturn", name: "Saturn", title: "NASA Science: Saturn Facts", url: "https://science.nasa.gov/saturn/facts/" },
        { planet: "neptune", name: "Neptun", title: "NASA Science: Neptune Facts", url: "https://science.nasa.gov/neptune/neptune-facts/" }
    ],
    checkedOn: "2026-10-13"
}

const BY_ID: ReadonlyMap<string, TeStatement> = new Map(TE_STATEMENTS.map((statement) => [statement.id, statement]))

// --- the translated sets (v0.23, batch 10; English: batch 11) ----------------------

// a translated set as delivered: the rows in the German id order (same ids,
// lists, topics and truth values), the practice sentence, the planet names
// for the sources and the date of the fact check; the filler and practice
// digits and the NASA pages are the German ones
interface TeTranslation {
    version: string
    language: Exclude<TeLanguage, "de">
    rows: readonly Row[]
    practiceSentence: string
    names: Readonly<Record<TePlanet, string>>
    checkedOn: string
}

// en: delivered as en.json (batch 11), version "Astronomy EN 1"
const EN: TeTranslation = {
    version: "Astronomy EN 1",
    language: "en",
    rows: [
        ["ME1", "A", "orbit", true, "Mercury takes about 88 Earth days to orbit the Sun.", "about 88 days."],
        ["ME2", "A", "size", false, "Mercury has a radius of about 6,100 kilometres.", "the radius is about 2,440 km."],
        ["ME3", "B", "rotation", true, "Mercury takes about 59 Earth days to rotate once on its axis.", "about 59 days."],
        ["ME4", "B", "distance", false, "Mercury is on average about 140 million kilometres from the Sun.", "on average about 58 million km."],
        ["VE1", "A", "orbit", true, "Venus takes about 225 Earth days to orbit the Sun.", "about 225 days."],
        ["VE2", "B", "size", false, "Venus has a diameter of about 8,100 kilometres at the equator.", "about 12,104 km."],
        ["VE3", "B", "rotation", true, "Venus takes about 243 Earth days to rotate once on its axis.", "about 243 days."],
        ["VE4", "A", "distance", false, "Venus is on average about 180 million kilometres from the Sun.", "on average about 108 million km."],
        ["MA1", "A", "rotation", true, "Mars takes about 24.6 hours to rotate once on its axis.", "about 24.6 hours."],
        ["MA2", "A", "orbit", false, "A year on Mars lasts about 430 Earth days.", "about 687 Earth days."],
        ["MA3", "B", "size", true, "Mars has a radius of about 3,390 kilometres.", "about 3,390 km."],
        ["MA4", "B", "distance", false, "Mars is on average about 380 million kilometres from the Sun.", "on average about 228 million km."],
        ["JU1", "A", "orbit", true, "Jupiter takes about twelve Earth years to orbit the Sun.", "about twelve years."],
        ["JU2", "B", "rotation", false, "Jupiter takes about 30 hours to rotate once on its axis.", "about 9.9 hours."],
        ["JU3", "B", "size", true, "Jupiter has a radius of about 70,000 kilometres.", "rounded from 69,911 km."],
        ["JU4", "A", "distance", false, "Jupiter is on average about 440 million kilometres from the Sun.", "on average about 778 million km."],
        ["SA1", "A", "rotation", true, "Saturn takes about 10.7 hours to rotate once on its axis.", "about 10.7 hours."],
        ["SA2", "A", "orbit", false, "Saturn takes about 17 Earth years to orbit the Sun.", "about 29.4 years."],
        ["SA3", "B", "size", true, "Saturn has a diameter of about 120,500 kilometres at the equator.", "about 120,500 km."],
        ["SA4", "B", "distance", false, "Saturn is on average about 2.4 billion kilometres from the Sun.", "on average about 1.4 billion km."],
        ["NE1", "A", "orbit", true, "Neptune takes about 165 Earth years to orbit the Sun.", "about 165 years."],
        ["NE2", "B", "rotation", false, "Neptune takes about 38 hours to rotate once on its axis.", "about 16 hours."],
        ["NE3", "B", "size", true, "Neptune has a diameter of about 49,500 kilometres at the equator.", "rounded from 49,528 km."],
        ["NE4", "A", "distance", false, "Neptune is on average about 2.7 billion kilometres from the Sun.", "on average about 4.5 billion km."]
    ],
    practiceSentence: "A week has seven days.",
    names: { mercury: "Mercury", venus: "Venus", mars: "Mars", jupiter: "Jupiter", saturn: "Saturn", neptune: "Neptune" },
    checkedOn: "2026-11-13"
}

// fr: delivered as fr.json (batch 10), version "Astronomie FR 1"
const FR: TeTranslation = {
    version: "Astronomie FR 1",
    language: "fr",
    rows: [
        ["ME1", "A", "orbit", true, "Mercure met environ 88 jours terrestres pour faire le tour du Soleil.", "environ 88 jours."],
        ["ME2", "A", "size", false, "Mercure a un rayon d’environ 6\u202f100 kilomètres.", "son rayon est d’environ 2\u202f440 km."],
        ["ME3", "B", "rotation", true, "Une rotation de Mercure sur son axe dure environ 59 jours terrestres.", "environ 59 jours."],
        ["ME4", "B", "distance", false, "Mercure se trouve en moyenne à environ 140 millions de kilomètres du Soleil.", "en moyenne environ 58 millions de km."],
        ["VE1", "A", "orbit", true, "Vénus met environ 225 jours terrestres pour faire le tour du Soleil.", "environ 225 jours."],
        ["VE2", "B", "size", false, "Vénus a un diamètre d’environ 8\u202f100 kilomètres à l’équateur.", "environ 12\u202f104 km."],
        ["VE3", "B", "rotation", true, "Une rotation de Vénus sur son axe dure environ 243 jours terrestres.", "environ 243 jours."],
        ["VE4", "A", "distance", false, "Vénus se trouve en moyenne à environ 180 millions de kilomètres du Soleil.", "en moyenne environ 108 millions de km."],
        ["MA1", "A", "rotation", true, "Une rotation de Mars sur son axe dure environ 24,6 heures.", "environ 24,6 heures."],
        ["MA2", "A", "orbit", false, "Une année sur Mars dure environ 430 jours terrestres.", "environ 687 jours terrestres."],
        ["MA3", "B", "size", true, "Mars a un rayon d’environ 3\u202f390 kilomètres.", "environ 3\u202f390 km."],
        ["MA4", "B", "distance", false, "Mars se trouve en moyenne à environ 380 millions de kilomètres du Soleil.", "en moyenne environ 228 millions de km."],
        ["JU1", "A", "orbit", true, "Jupiter met environ 12 années terrestres pour faire le tour du Soleil.", "environ 12 ans."],
        ["JU2", "B", "rotation", false, "Une rotation de Jupiter sur son axe dure environ 30 heures.", "environ 9,9 heures."],
        ["JU3", "B", "size", true, "Jupiter a un rayon d’environ 70\u202f000 kilomètres.", "valeur arrondie, environ 69\u202f911 km."],
        ["JU4", "A", "distance", false, "Jupiter se trouve en moyenne à environ 440 millions de kilomètres du Soleil.", "en moyenne environ 778 millions de km."],
        ["SA1", "A", "rotation", true, "Une rotation de Saturne sur son axe dure environ 10,7 heures.", "environ 10,7 heures."],
        ["SA2", "A", "orbit", false, "Saturne met environ 17 années terrestres pour faire le tour du Soleil.", "environ 29,4 ans."],
        ["SA3", "B", "size", true, "Saturne a un diamètre d’environ 120\u202f500 kilomètres à l’équateur.", "environ 120\u202f500 km."],
        ["SA4", "B", "distance", false, "Saturne se trouve en moyenne à environ 2,4 milliards de kilomètres du Soleil.", "en moyenne environ 1,4 milliard de km."],
        ["NE1", "A", "orbit", true, "Neptune met environ 165 années terrestres pour faire le tour du Soleil.", "environ 165 ans."],
        ["NE2", "B", "rotation", false, "Une rotation de Neptune sur son axe dure environ 38 heures.", "environ 16 heures."],
        ["NE3", "B", "size", true, "Neptune a un diamètre d’environ 49\u202f500 kilomètres à l’équateur.", "valeur arrondie, environ 49\u202f528 km."],
        ["NE4", "A", "distance", false, "Neptune se trouve en moyenne à environ 2,7 milliards de kilomètres du Soleil.", "en moyenne environ 4,5 milliards de km."]
    ],
    practiceSentence: "Une semaine compte sept jours.",
    names: { mercury: "Mercure", venus: "Vénus", mars: "Mars", jupiter: "Jupiter", saturn: "Saturne", neptune: "Neptune" },
    checkedOn: "2026-11-13"
}

// es: delivered as es.json (batch 10), version "Astronomía ES 1"
const ES: TeTranslation = {
    version: "Astronomía ES 1",
    language: "es",
    rows: [
        ["ME1", "A", "orbit", true, "Mercurio tarda unos 88 días terrestres en dar una vuelta alrededor del Sol.", "aprox. 88 días."],
        ["ME2", "A", "size", false, "Mercurio tiene un radio de unos 6100 kilómetros.", "el radio es de aprox. 2440 km."],
        ["ME3", "B", "rotation", true, "Mercurio tarda unos 59 días terrestres en girar una vez sobre su propio eje.", "aprox. 59 días."],
        ["ME4", "B", "distance", false, "Mercurio está a una distancia media de unos 140 millones de kilómetros del Sol.", "distancia media: aprox. 58 millones de km."],
        ["VE1", "A", "orbit", true, "Venus tarda unos 225 días terrestres en dar una vuelta alrededor del Sol.", "aprox. 225 días."],
        ["VE2", "B", "size", false, "Venus tiene un diámetro ecuatorial de unos 8100 kilómetros.", "aprox. 12\u00a0104 km."],
        ["VE3", "B", "rotation", true, "Venus tarda unos 243 días terrestres en girar una vez sobre su propio eje.", "aprox. 243 días."],
        ["VE4", "A", "distance", false, "Venus está a una distancia media de unos 180 millones de kilómetros del Sol.", "distancia media: aprox. 108 millones de km."],
        ["MA1", "A", "rotation", true, "Marte tarda unas 24,6 horas en girar una vez sobre su propio eje.", "aprox. 24,6 horas."],
        ["MA2", "A", "orbit", false, "Un año en Marte dura unos 430 días terrestres.", "aprox. 687 días terrestres."],
        ["MA3", "B", "size", true, "Marte tiene un radio de unos 3390 kilómetros.", "aprox. 3390 km."],
        ["MA4", "B", "distance", false, "Marte está a una distancia media de unos 380 millones de kilómetros del Sol.", "distancia media: aprox. 228 millones de km."],
        ["JU1", "A", "orbit", true, "Júpiter tarda unos doce años terrestres en dar una vuelta alrededor del Sol.", "aprox. doce años."],
        ["JU2", "B", "rotation", false, "Júpiter tarda unas 30 horas en girar una vez sobre su propio eje.", "aprox. 9,9 horas."],
        ["JU3", "B", "size", true, "Júpiter tiene un radio de unos 70\u00a0000 kilómetros.", "valor redondeado; aprox. 69\u00a0911 km."],
        ["JU4", "A", "distance", false, "Júpiter está a una distancia media de unos 440 millones de kilómetros del Sol.", "distancia media: aprox. 778 millones de km."],
        ["SA1", "A", "rotation", true, "Saturno tarda unas 10,7 horas en girar una vez sobre su propio eje.", "aprox. 10,7 horas."],
        ["SA2", "A", "orbit", false, "Saturno tarda unos 17 años terrestres en dar una vuelta alrededor del Sol.", "aprox. 29,4 años."],
        ["SA3", "B", "size", true, "Saturno tiene un diámetro ecuatorial de unos 120\u00a0500 kilómetros.", "aprox. 120\u00a0500 km."],
        ["SA4", "B", "distance", false, "Saturno está a una distancia media de unos 2400 millones de kilómetros del Sol.", "distancia media: aprox. 1400 millones de km."],
        ["NE1", "A", "orbit", true, "Neptuno tarda unos 165 años terrestres en dar una vuelta alrededor del Sol.", "aprox. 165 años."],
        ["NE2", "B", "rotation", false, "Neptuno tarda unas 38 horas en girar una vez sobre su propio eje.", "aprox. 16 horas."],
        ["NE3", "B", "size", true, "Neptuno tiene un diámetro ecuatorial de unos 49\u00a0500 kilómetros.", "valor redondeado; aprox. 49\u00a0528 km."],
        ["NE4", "A", "distance", false, "Neptuno está a una distancia media de unos 2700 millones de kilómetros del Sol.", "distancia media: aprox. 4500 millones de km."]
    ],
    practiceSentence: "Una semana tiene siete días.",
    names: { mercury: "Mercurio", venus: "Venus", mars: "Marte", jupiter: "Júpiter", saturn: "Saturno", neptune: "Neptuno" },
    checkedOn: "2026-11-13"
}

// it: delivered as it.json (batch 10), version "Astronomia IT 1"
const IT: TeTranslation = {
    version: "Astronomia IT 1",
    language: "it",
    rows: [
        ["ME1", "A", "orbit", true, "Mercurio compie un giro completo intorno al Sole in circa 88 giorni terrestri.", "circa 88 giorni."],
        ["ME2", "A", "size", false, "Mercurio ha un raggio di circa 6.100 chilometri.", "il raggio è di circa 2.440 km."],
        ["ME3", "B", "rotation", true, "Mercurio compie una rotazione attorno al proprio asse in circa 59 giorni terrestri.", "circa 59 giorni."],
        ["ME4", "B", "distance", false, "Mercurio si trova in media a circa 140 milioni di chilometri dal Sole.", "in media circa 58 milioni di km."],
        ["VE1", "A", "orbit", true, "Venere compie un giro completo intorno al Sole in circa 225 giorni terrestri.", "circa 225 giorni."],
        ["VE2", "B", "size", false, "Venere ha un diametro di circa 8.100 chilometri all'equatore.", "circa 12.104 km."],
        ["VE3", "B", "rotation", true, "Venere compie una rotazione attorno al proprio asse in circa 243 giorni terrestri.", "circa 243 giorni."],
        ["VE4", "A", "distance", false, "Venere si trova in media a circa 180 milioni di chilometri dal Sole.", "in media circa 108 milioni di km."],
        ["MA1", "A", "rotation", true, "Marte compie una rotazione attorno al proprio asse in circa 24,6 ore.", "circa 24,6 ore."],
        ["MA2", "A", "orbit", false, "Un anno su Marte dura circa 430 giorni terrestri.", "circa 687 giorni terrestri."],
        ["MA3", "B", "size", true, "Marte ha un raggio di circa 3.390 chilometri.", "circa 3.390 km."],
        ["MA4", "B", "distance", false, "Marte si trova in media a circa 380 milioni di chilometri dal Sole.", "in media circa 228 milioni di km."],
        ["JU1", "A", "orbit", true, "Giove compie un giro completo intorno al Sole in circa dodici anni terrestri.", "circa dodici anni."],
        ["JU2", "B", "rotation", false, "Giove compie una rotazione attorno al proprio asse in circa 30 ore.", "circa 9,9 ore."],
        ["JU3", "B", "size", true, "Giove ha un raggio di circa 70.000 chilometri.", "arrotondato da circa 69.911 km."],
        ["JU4", "A", "distance", false, "Giove si trova in media a circa 440 milioni di chilometri dal Sole.", "in media circa 778 milioni di km."],
        ["SA1", "A", "rotation", true, "Saturno compie una rotazione attorno al proprio asse in circa 10,7 ore.", "circa 10,7 ore."],
        ["SA2", "A", "orbit", false, "Saturno compie un giro completo intorno al Sole in circa 17 anni terrestri.", "circa 29,4 anni."],
        ["SA3", "B", "size", true, "Saturno ha un diametro di circa 120.500 chilometri all'equatore.", "circa 120.500 km."],
        ["SA4", "B", "distance", false, "Saturno si trova in media a circa 2,4 miliardi di chilometri dal Sole.", "in media circa 1,4 miliardi di km."],
        ["NE1", "A", "orbit", true, "Nettuno compie un giro completo intorno al Sole in circa 165 anni terrestri.", "circa 165 anni."],
        ["NE2", "B", "rotation", false, "Nettuno compie una rotazione attorno al proprio asse in circa 38 ore.", "circa 16 ore."],
        ["NE3", "B", "size", true, "Nettuno ha un diametro di circa 49.500 chilometri all'equatore.", "arrotondato da circa 49.528 km."],
        ["NE4", "A", "distance", false, "Nettuno si trova in media a circa 2,7 miliardi di chilometri dal Sole.", "in media circa 4,5 miliardi di km."]
    ],
    practiceSentence: "Una settimana ha sette giorni.",
    names: { mercury: "Mercurio", venus: "Venere", mars: "Marte", jupiter: "Giove", saturn: "Saturno", neptune: "Nettuno" },
    checkedOn: "2026-11-13"
}

// pt-BR: delivered as pt-BR.json (batch 10), version "Astronomia PT-BR 1"
const PT: TeTranslation = {
    version: "Astronomia PT-BR 1",
    language: "pt",
    rows: [
        ["ME1", "A", "orbit", true, "Mercúrio leva cerca de 88 dias terrestres para dar uma volta ao redor do Sol.", "cerca de 88 dias."],
        ["ME2", "A", "size", false, "Mercúrio tem um raio de cerca de 6.100 quilômetros.", "o raio é de cerca de 2.440 km."],
        ["ME3", "B", "rotation", true, "Mercúrio leva cerca de 59 dias terrestres para girar uma vez sobre o próprio eixo.", "cerca de 59 dias."],
        ["ME4", "B", "distance", false, "Mercúrio fica, em média, a cerca de 140 milhões de quilômetros do Sol.", "em média, cerca de 58 milhões de km."],
        ["VE1", "A", "orbit", true, "Vênus leva cerca de 225 dias terrestres para dar uma volta ao redor do Sol.", "cerca de 225 dias."],
        ["VE2", "B", "size", false, "Vênus tem um diâmetro de cerca de 8.100 quilômetros no equador.", "cerca de 12.104 km."],
        ["VE3", "B", "rotation", true, "Vênus leva cerca de 243 dias terrestres para girar uma vez sobre o próprio eixo.", "cerca de 243 dias."],
        ["VE4", "A", "distance", false, "Vênus fica, em média, a cerca de 180 milhões de quilômetros do Sol.", "em média, cerca de 108 milhões de km."],
        ["MA1", "A", "rotation", true, "Marte leva cerca de 24,6 horas para girar uma vez sobre o próprio eixo.", "cerca de 24,6 horas."],
        ["MA2", "A", "orbit", false, "Um ano em Marte dura cerca de 430 dias terrestres.", "cerca de 687 dias terrestres."],
        ["MA3", "B", "size", true, "Marte tem um raio de cerca de 3.390 quilômetros.", "cerca de 3.390 km."],
        ["MA4", "B", "distance", false, "Marte fica, em média, a cerca de 380 milhões de quilômetros do Sol.", "em média, cerca de 228 milhões de km."],
        ["JU1", "A", "orbit", true, "Júpiter leva cerca de doze anos terrestres para dar uma volta ao redor do Sol.", "cerca de doze anos."],
        ["JU2", "B", "rotation", false, "Júpiter leva cerca de 30 horas para girar uma vez sobre o próprio eixo.", "cerca de 9,9 horas."],
        ["JU3", "B", "size", true, "Júpiter tem um raio de cerca de 70.000 quilômetros.", "valor arredondado de cerca de 69.911 km."],
        ["JU4", "A", "distance", false, "Júpiter fica, em média, a cerca de 440 milhões de quilômetros do Sol.", "em média, cerca de 778 milhões de km."],
        ["SA1", "A", "rotation", true, "Saturno leva cerca de 10,7 horas para girar uma vez sobre o próprio eixo.", "cerca de 10,7 horas."],
        ["SA2", "A", "orbit", false, "Saturno leva cerca de 17 anos terrestres para dar uma volta ao redor do Sol.", "cerca de 29,4 anos."],
        ["SA3", "B", "size", true, "Saturno tem um diâmetro de cerca de 120.500 quilômetros no equador.", "cerca de 120.500 km."],
        ["SA4", "B", "distance", false, "Saturno fica, em média, a cerca de 2,4 bilhões de quilômetros do Sol.", "em média, cerca de 1,4 bilhão de km."],
        ["NE1", "A", "orbit", true, "Netuno leva cerca de 165 anos terrestres para dar uma volta ao redor do Sol.", "cerca de 165 anos."],
        ["NE2", "B", "rotation", false, "Netuno leva cerca de 38 horas para girar uma vez sobre o próprio eixo.", "cerca de 16 horas."],
        ["NE3", "B", "size", true, "Netuno tem um diâmetro de cerca de 49.500 quilômetros no equador.", "valor arredondado de cerca de 49.528 km."],
        ["NE4", "A", "distance", false, "Netuno fica, em média, a cerca de 2,7 bilhões de quilômetros do Sol.", "em média, cerca de 4,5 bilhões de km."]
    ],
    practiceSentence: "Uma semana tem sete dias.",
    names: { mercury: "Mercúrio", venus: "Vênus", mars: "Marte", jupiter: "Júpiter", saturn: "Saturno", neptune: "Netuno" },
    checkedOn: "2026-11-13"
}

// el: delivered as el.json (December 2026)
const EL: TeTranslation = {
    version: "Αστρονομία EL 1",
    language: "el",
    rows: [
        ["ME1", "A", "orbit", true, "Ο Ερμής ολοκληρώνει μία περιφορά γύρω από τον Ήλιο σε περίπου 88 γήινες ημέρες.", "περίπου 88 ημέρες."],
        ["ME2", "A", "size", false, "Η ακτίνα του Ερμή είναι περίπου 6.100 χιλιόμετρα.", "η ακτίνα είναι περίπου 2.440 km."],
        ["ME3", "B", "rotation", true, "Ο Ερμής κάνει μία περιστροφή γύρω από τον άξονά του σε περίπου 59 γήινες ημέρες.", "περίπου 59 ημέρες."],
        ["ME4", "B", "distance", false, "Ο Ερμής απέχει κατά μέσο όρο περίπου 140 εκατομμύρια χιλιόμετρα από τον Ήλιο.", "κατά μέσο όρο περίπου 58 εκατομμύρια km."],
        ["VE1", "A", "orbit", true, "Η Αφροδίτη ολοκληρώνει μία περιφορά γύρω από τον Ήλιο σε περίπου 225 γήινες ημέρες.", "περίπου 225 ημέρες."],
        ["VE2", "B", "size", false, "Η διάμετρος της Αφροδίτης στον ισημερινό είναι περίπου 8.100 χιλιόμετρα.", "περίπου 12.104 km."],
        ["VE3", "B", "rotation", true, "Η Αφροδίτη κάνει μία περιστροφή γύρω από τον άξονά της σε περίπου 243 γήινες ημέρες.", "περίπου 243 ημέρες."],
        ["VE4", "A", "distance", false, "Η Αφροδίτη απέχει κατά μέσο όρο περίπου 180 εκατομμύρια χιλιόμετρα από τον Ήλιο.", "κατά μέσο όρο περίπου 108 εκατομμύρια km."],
        ["MA1", "A", "rotation", true, "Ο Άρης κάνει μία περιστροφή γύρω από τον άξονά του σε περίπου 24,6 ώρες.", "περίπου 24,6 ώρες."],
        ["MA2", "A", "orbit", false, "Ένα έτος στον Άρη διαρκεί περίπου 430 γήινες ημέρες.", "περίπου 687 γήινες ημέρες."],
        ["MA3", "B", "size", true, "Η ακτίνα του Άρη είναι περίπου 3.390 χιλιόμετρα.", "περίπου 3.390 km."],
        ["MA4", "B", "distance", false, "Ο Άρης απέχει κατά μέσο όρο περίπου 380 εκατομμύρια χιλιόμετρα από τον Ήλιο.", "κατά μέσο όρο περίπου 228 εκατομμύρια km."],
        ["JU1", "A", "orbit", true, "Ο Δίας ολοκληρώνει μία περιφορά γύρω από τον Ήλιο σε περίπου δώδεκα γήινα έτη.", "περίπου δώδεκα έτη."],
        ["JU2", "B", "rotation", false, "Ο Δίας κάνει μία περιστροφή γύρω από τον άξονά του σε περίπου 30 ώρες.", "περίπου 9,9 ώρες."],
        ["JU3", "B", "size", true, "Η ακτίνα του Δία είναι περίπου 70.000 χιλιόμετρα.", "στρογγυλοποιημένη τιμή (ακριβέστερα 69.911 km)."],
        ["JU4", "A", "distance", false, "Ο Δίας απέχει κατά μέσο όρο περίπου 440 εκατομμύρια χιλιόμετρα από τον Ήλιο.", "κατά μέσο όρο περίπου 778 εκατομμύρια km."],
        ["SA1", "A", "rotation", true, "Ο Κρόνος κάνει μία περιστροφή γύρω από τον άξονά του σε περίπου 10,7 ώρες.", "περίπου 10,7 ώρες."],
        ["SA2", "A", "orbit", false, "Ο Κρόνος ολοκληρώνει μία περιφορά γύρω από τον Ήλιο σε περίπου 17 γήινα έτη.", "περίπου 29,4 έτη."],
        ["SA3", "B", "size", true, "Η διάμετρος του Κρόνου στον ισημερινό είναι περίπου 120.500 χιλιόμετρα.", "περίπου 120.500 km."],
        ["SA4", "B", "distance", false, "Ο Κρόνος απέχει κατά μέσο όρο περίπου 2,4 δισεκατομμύρια χιλιόμετρα από τον Ήλιο.", "κατά μέσο όρο περίπου 1,4 δισεκατομμύρια km."],
        ["NE1", "A", "orbit", true, "Ο Ποσειδώνας ολοκληρώνει μία περιφορά γύρω από τον Ήλιο σε περίπου 165 γήινα έτη.", "περίπου 165 έτη."],
        ["NE2", "B", "rotation", false, "Ο Ποσειδώνας κάνει μία περιστροφή γύρω από τον άξονά του σε περίπου 38 ώρες.", "περίπου 16 ώρες."],
        ["NE3", "B", "size", true, "Η διάμετρος του Ποσειδώνα στον ισημερινό είναι περίπου 49.500 χιλιόμετρα.", "στρογγυλοποιημένη τιμή (ακριβέστερα 49.528 km)."],
        ["NE4", "A", "distance", false, "Ο Ποσειδώνας απέχει κατά μέσο όρο περίπου 2,7 δισεκατομμύρια χιλιόμετρα από τον Ήλιο.", "κατά μέσο όρο περίπου 4,5 δισεκατομμύρια km."]
    ],
    practiceSentence: "Η εβδομάδα έχει επτά ημέρες.",
    names: { mercury: "Ερμής", venus: "Αφροδίτη", mars: "Άρης", jupiter: "Δίας", saturn: "Κρόνος", neptune: "Ποσειδώνας" },
    checkedOn: "2026-11-13"
}

// pl: delivered as pl.json (December 2026)
const PL: TeTranslation = {
    version: "Astronomia PL 1",
    language: "pl",
    rows: [
        ["ME1", "A", "orbit", true, "Merkury okrąża Słońce w ciągu około 88 dni ziemskich.", "około 88 dni."],
        ["ME2", "A", "size", false, "Promień Merkurego wynosi około 6100 kilometrów.", "promień wynosi około 2440 km."],
        ["ME3", "B", "rotation", true, "Merkury wykonuje pełny obrót wokół własnej osi w ciągu około 59 dni ziemskich.", "około 59 dni."],
        ["ME4", "B", "distance", false, "Średnia odległość Merkurego od Słońca wynosi około 140 milionów kilometrów.", "średnio około 58 milionów km."],
        ["VE1", "A", "orbit", true, "Wenus okrąża Słońce w ciągu około 225 dni ziemskich.", "około 225 dni."],
        ["VE2", "B", "size", false, "Średnica równikowa Wenus wynosi około 8100 kilometrów.", "około 12\u00a0104 km."],
        ["VE3", "B", "rotation", true, "Wenus wykonuje pełny obrót wokół własnej osi w ciągu około 243 dni ziemskich.", "około 243 dni."],
        ["VE4", "A", "distance", false, "Średnia odległość Wenus od Słońca wynosi około 180 milionów kilometrów.", "średnio około 108 milionów km."],
        ["MA1", "A", "rotation", true, "Mars wykonuje pełny obrót wokół własnej osi w ciągu około 24,6 godziny.", "około 24,6 godziny."],
        ["MA2", "A", "orbit", false, "Rok na Marsie trwa około 430 dni ziemskich.", "około 687 dni ziemskich."],
        ["MA3", "B", "size", true, "Promień Marsa wynosi około 3390 kilometrów.", "około 3390 km."],
        ["MA4", "B", "distance", false, "Średnia odległość Marsa od Słońca wynosi około 380 milionów kilometrów.", "średnio około 228 milionów km."],
        ["JU1", "A", "orbit", true, "Jowisz okrąża Słońce w ciągu około dwunastu lat ziemskich.", "około dwunastu lat."],
        ["JU2", "B", "rotation", false, "Jowisz wykonuje pełny obrót wokół własnej osi w ciągu około 30 godzin.", "około 9,9 godziny."],
        ["JU3", "B", "size", true, "Promień Jowisza wynosi około 70\u00a0000 kilometrów.", "wartość zaokrąglona (dokładniej 69\u00a0911 km)."],
        ["JU4", "A", "distance", false, "Średnia odległość Jowisza od Słońca wynosi około 440 milionów kilometrów.", "średnio około 778 milionów km."],
        ["SA1", "A", "rotation", true, "Saturn wykonuje pełny obrót wokół własnej osi w ciągu około 10,7 godziny.", "około 10,7 godziny."],
        ["SA2", "A", "orbit", false, "Saturn okrąża Słońce w ciągu około 17 lat ziemskich.", "około 29,4 roku."],
        ["SA3", "B", "size", true, "Średnica równikowa Saturna wynosi około 120\u00a0500 kilometrów.", "około 120\u00a0500 km."],
        ["SA4", "B", "distance", false, "Średnia odległość Saturna od Słońca wynosi około 2,4 miliarda kilometrów.", "średnio około 1,4 miliarda km."],
        ["NE1", "A", "orbit", true, "Neptun okrąża Słońce w ciągu około 165 lat ziemskich.", "około 165 lat."],
        ["NE2", "B", "rotation", false, "Neptun wykonuje pełny obrót wokół własnej osi w ciągu około 38 godzin.", "około 16 godzin."],
        ["NE3", "B", "size", true, "Średnica równikowa Neptuna wynosi około 49\u00a0500 kilometrów.", "wartość zaokrąglona (dokładniej 49\u00a0528 km)."],
        ["NE4", "A", "distance", false, "Średnia odległość Neptuna od Słońca wynosi około 2,7 miliarda kilometrów.", "średnio około 4,5 miliarda km."]
    ],
    practiceSentence: "Tydzień ma siedem dni.",
    names: { mercury: "Merkury", venus: "Wenus", mars: "Mars", jupiter: "Jowisz", saturn: "Saturn", neptune: "Neptun" },
    checkedOn: "2026-11-13"
}

// tr: delivered as tr.json (December 2026)
const TR: TeTranslation = {
    version: "Astronomi TR 1",
    language: "tr",
    rows: [
        ["ME1", "A", "orbit", true, "Merkür, Güneş etrafındaki bir turunu yaklaşık 88 Dünya gününde tamamlar.", "yaklaşık 88 gün."],
        ["ME2", "A", "size", false, "Merkür’ün yarıçapı yaklaşık 6.100 kilometredir.", "yarıçapı yaklaşık 2.440 km."],
        ["ME3", "B", "rotation", true, "Merkür, kendi ekseni etrafındaki bir dönüşünü yaklaşık 59 Dünya gününde tamamlar.", "yaklaşık 59 gün."],
        ["ME4", "B", "distance", false, "Merkür’ün Güneş’e ortalama uzaklığı yaklaşık 140 milyon kilometredir.", "ortalama uzaklık yaklaşık 58 milyon km."],
        ["VE1", "A", "orbit", true, "Venüs, Güneş etrafındaki bir turunu yaklaşık 225 Dünya gününde tamamlar.", "yaklaşık 225 gün."],
        ["VE2", "B", "size", false, "Venüs’ün ekvator çapı yaklaşık 8.100 kilometredir.", "yaklaşık 12.104 km."],
        ["VE3", "B", "rotation", true, "Venüs, kendi ekseni etrafındaki bir dönüşünü yaklaşık 243 Dünya gününde tamamlar.", "yaklaşık 243 gün."],
        ["VE4", "A", "distance", false, "Venüs’ün Güneş’e ortalama uzaklığı yaklaşık 180 milyon kilometredir.", "ortalama uzaklık yaklaşık 108 milyon km."],
        ["MA1", "A", "rotation", true, "Mars, kendi ekseni etrafındaki bir dönüşünü yaklaşık 24,6 saatte tamamlar.", "yaklaşık 24,6 saat."],
        ["MA2", "A", "orbit", false, "Mars’ta bir yıl yaklaşık 430 Dünya günü sürer.", "yaklaşık 687 Dünya günü."],
        ["MA3", "B", "size", true, "Mars’ın yarıçapı yaklaşık 3.390 kilometredir.", "yaklaşık 3.390 km."],
        ["MA4", "B", "distance", false, "Mars’ın Güneş’e ortalama uzaklığı yaklaşık 380 milyon kilometredir.", "ortalama uzaklık yaklaşık 228 milyon km."],
        ["JU1", "A", "orbit", true, "Jüpiter, Güneş etrafındaki bir turunu yaklaşık 12 Dünya yılında tamamlar.", "yaklaşık 12 yıl."],
        ["JU2", "B", "rotation", false, "Jüpiter, kendi ekseni etrafındaki bir dönüşünü yaklaşık 30 saatte tamamlar.", "yaklaşık 9,9 saat."],
        ["JU3", "B", "size", true, "Jüpiter’in yarıçapı yaklaşık 70.000 kilometredir.", "yuvarlanmış değer; daha kesin olarak 69.911 km."],
        ["JU4", "A", "distance", false, "Jüpiter’in Güneş’e ortalama uzaklığı yaklaşık 440 milyon kilometredir.", "ortalama uzaklık yaklaşık 778 milyon km."],
        ["SA1", "A", "rotation", true, "Satürn, kendi ekseni etrafındaki bir dönüşünü yaklaşık 10,7 saatte tamamlar.", "yaklaşık 10,7 saat."],
        ["SA2", "A", "orbit", false, "Satürn, Güneş etrafındaki bir turunu yaklaşık 17 Dünya yılında tamamlar.", "yaklaşık 29,4 yıl."],
        ["SA3", "B", "size", true, "Satürn’ün ekvator çapı yaklaşık 120.500 kilometredir.", "yaklaşık 120.500 km."],
        ["SA4", "B", "distance", false, "Satürn’ün Güneş’e ortalama uzaklığı yaklaşık 2,4 milyar kilometredir.", "ortalama uzaklık yaklaşık 1,4 milyar km."],
        ["NE1", "A", "orbit", true, "Neptün, Güneş etrafındaki bir turunu yaklaşık 165 Dünya yılında tamamlar.", "yaklaşık 165 yıl."],
        ["NE2", "B", "rotation", false, "Neptün, kendi ekseni etrafındaki bir dönüşünü yaklaşık 38 saatte tamamlar.", "yaklaşık 16 saat."],
        ["NE3", "B", "size", true, "Neptün’ün ekvator çapı yaklaşık 49.500 kilometredir.", "yuvarlanmış değer; daha kesin olarak 49.528 km."],
        ["NE4", "A", "distance", false, "Neptün’ün Güneş’e ortalama uzaklığı yaklaşık 2,7 milyar kilometredir.", "ortalama uzaklık yaklaşık 4,5 milyar km."]
    ],
    practiceSentence: "Bir haftada yedi gün vardır.",
    names: { mercury: "Merkür", venus: "Venüs", mars: "Mars", jupiter: "Jüpiter", saturn: "Satürn", neptune: "Neptün" },
    checkedOn: "2026-11-13"
}

// zh: delivered as zh.json (December 2026)
const ZH: TeTranslation = {
    version: "天文学 ZH 1",
    language: "zh",
    rows: [
        ["ME1", "A", "orbit", true, "水星绕太阳公转一周约需88个地球日。", "约88天。"],
        ["ME2", "A", "size", false, "水星的半径约为6,100千米。", "半径约为2,440千米。"],
        ["ME3", "B", "rotation", true, "水星自转一周约需59个地球日。", "约59天。"],
        ["ME4", "B", "distance", false, "水星与太阳的平均距离约为1.4亿千米。", "平均约5800万千米。"],
        ["VE1", "A", "orbit", true, "金星绕太阳公转一周约需225个地球日。", "约225天。"],
        ["VE2", "B", "size", false, "金星的赤道直径约为8,100千米。", "约12,104千米。"],
        ["VE3", "B", "rotation", true, "金星自转一周约需243个地球日。", "约243天。"],
        ["VE4", "A", "distance", false, "金星与太阳的平均距离约为1.8亿千米。", "平均约1.08亿千米。"],
        ["MA1", "A", "rotation", true, "火星自转一周约需24.6小时。", "约24.6小时。"],
        ["MA2", "A", "orbit", false, "火星上的一年约为430个地球日。", "约687个地球日。"],
        ["MA3", "B", "size", true, "火星的半径约为3,390千米。", "约3,390千米。"],
        ["MA4", "B", "distance", false, "火星与太阳的平均距离约为3.8亿千米。", "平均约2.28亿千米。"],
        ["JU1", "A", "orbit", true, "木星绕太阳公转一周约需12个地球年。", "约12年。"],
        ["JU2", "B", "rotation", false, "木星自转一周约需30小时。", "约9.9小时。"],
        ["JU3", "B", "size", true, "木星的半径约为7万千米。", "近似值，更精确的数值为69,911千米。"],
        ["JU4", "A", "distance", false, "木星与太阳的平均距离约为4.4亿千米。", "平均约7.78亿千米。"],
        ["SA1", "A", "rotation", true, "土星自转一周约需10.7小时。", "约10.7小时。"],
        ["SA2", "A", "orbit", false, "土星绕太阳公转一周约需17个地球年。", "约29.4年。"],
        ["SA3", "B", "size", true, "土星的赤道直径约为120,500千米。", "约120,500千米。"],
        ["SA4", "B", "distance", false, "土星与太阳的平均距离约为24亿千米。", "平均约14亿千米。"],
        ["NE1", "A", "orbit", true, "海王星绕太阳公转一周约需165个地球年。", "约165年。"],
        ["NE2", "B", "rotation", false, "海王星自转一周约需38小时。", "约16小时。"],
        ["NE3", "B", "size", true, "海王星的赤道直径约为49,500千米。", "近似值，更精确的数值为49,528千米。"],
        ["NE4", "A", "distance", false, "海王星与太阳的平均距离约为27亿千米。", "平均约45亿千米。"]
    ],
    practiceSentence: "一个星期有七天。",
    names: { mercury: "水星", venus: "金星", mars: "火星", jupiter: "木星", saturn: "土星", neptune: "海王星" },
    checkedOn: "2026-11-13"
}

// ja: delivered as ja.json (December 2026)
const JA: TeTranslation = {
    version: "天文学 JA 1",
    language: "ja",
    rows: [
        ["ME1", "A", "orbit", true, "水星は、太陽のまわりを一周するのに地球の日数で約 88 日かかる。", "約 88 日。"],
        ["ME2", "A", "size", false, "水星の半径は約 6,100 km である。", "半径は約 2,440 km。"],
        ["ME3", "B", "rotation", true, "水星は、一回自転するのに地球の日数で約 59 日かかる。", "約 59 日。"],
        ["ME4", "B", "distance", false, "水星は太陽から平均で約 1億4000万 km 離れている。", "平均で約 5800万 km。"],
        ["VE1", "A", "orbit", true, "金星は、太陽のまわりを一周するのに地球の日数で約 225 日かかる。", "約 225 日。"],
        ["VE2", "B", "size", false, "金星の赤道直径は約 8,100 km である。", "約 12,104 km。"],
        ["VE3", "B", "rotation", true, "金星は、一回自転するのに地球の日数で約 243 日かかる。", "約 243 日。"],
        ["VE4", "A", "distance", false, "金星は太陽から平均で約 1億8000万 km 離れている。", "平均で約 1億800万 km。"],
        ["MA1", "A", "rotation", true, "火星は、一回自転するのに約 24.6 時間かかる。", "約 24.6 時間。"],
        ["MA2", "A", "orbit", false, "火星の一年は、地球の日数で約 430 日である。", "地球の日数で約 687 日。"],
        ["MA3", "B", "size", true, "火星の半径は約 3,390 km である。", "約 3,390 km。"],
        ["MA4", "B", "distance", false, "火星は太陽から平均で約 3億8000万 km 離れている。", "平均で約 2億2800万 km。"],
        ["JU1", "A", "orbit", true, "木星は、太陽のまわりを一周するのに約 12 年かかる。", "約 12 年。"],
        ["JU2", "B", "rotation", false, "木星は、一回自転するのに約 30 時間かかる。", "約 9.9 時間。"],
        ["JU3", "B", "size", true, "木星の半径は約 70,000 km である。", "約 69,911 km を四捨五入した値。"],
        ["JU4", "A", "distance", false, "木星は太陽から平均で約 4億4000万 km 離れている。", "平均で約 7億7800万 km。"],
        ["SA1", "A", "rotation", true, "土星は、一回自転するのに約 10.7 時間かかる。", "約 10.7 時間。"],
        ["SA2", "A", "orbit", false, "土星は、太陽のまわりを一周するのに約 17 年かかる。", "約 29.4 年。"],
        ["SA3", "B", "size", true, "土星の赤道直径は約 120,500 km である。", "約 120,500 km。"],
        ["SA4", "B", "distance", false, "土星は太陽から平均で約 24億 km 離れている。", "平均で約 14億 km。"],
        ["NE1", "A", "orbit", true, "海王星は、太陽のまわりを一周するのに約 165 年かかる。", "約 165 年。"],
        ["NE2", "B", "rotation", false, "海王星は、一回自転するのに約 38 時間かかる。", "約 16 時間。"],
        ["NE3", "B", "size", true, "海王星の赤道直径は約 49,500 km である。", "約 49,528 km を四捨五入した値。"],
        ["NE4", "A", "distance", false, "海王星は太陽から平均で約 27億 km 離れている。", "平均で約 45億 km。"]
    ],
    practiceSentence: "一週間は 7 日である。",
    names: { mercury: "水星", venus: "金星", mars: "火星", jupiter: "木星", saturn: "土星", neptune: "海王星" },
    checkedOn: "2026-11-13"
}

// ar: delivered as ar.json (January 2027)
const AR: TeTranslation = {
    version: "علم الفلك AR 1",
    language: "ar",
    rows: [
        ["ME1", "A", "orbit", true, "يكمل كوكب عطارد دورة حول الشمس في نحو 88 يومًا أرضيًا.", "نحو 88 يومًا."],
        ["ME2", "A", "size", false, "يبلغ نصف قطر كوكب عطارد نحو 6,100 كيلومتر.", "نصف القطر نحو 2,440 كم."],
        ["ME3", "B", "rotation", true, "يدور كوكب عطارد حول محوره دورة كاملة في نحو 59 يومًا أرضيًا.", "نحو 59 يومًا."],
        ["ME4", "B", "distance", false, "يبعد كوكب عطارد عن الشمس في المتوسط نحو 140 مليون كيلومتر.", "في المتوسط نحو 58 مليون كم."],
        ["VE1", "A", "orbit", true, "يكمل كوكب الزهرة دورة حول الشمس في نحو 225 يومًا أرضيًا.", "نحو 225 يومًا."],
        ["VE2", "B", "size", false, "يبلغ قطر كوكب الزهرة عند خط الاستواء نحو 8,100 كيلومتر.", "نحو 12,104 كم."],
        ["VE3", "B", "rotation", true, "يدور كوكب الزهرة حول محوره دورة كاملة في نحو 243 يومًا أرضيًا.", "نحو 243 يومًا."],
        ["VE4", "A", "distance", false, "يبعد كوكب الزهرة عن الشمس في المتوسط نحو 180 مليون كيلومتر.", "في المتوسط نحو 108 ملايين كم."],
        ["MA1", "A", "rotation", true, "يدور كوكب المريخ حول محوره دورة كاملة في نحو 24.6 ساعة.", "نحو 24.6 ساعة."],
        ["MA2", "A", "orbit", false, "يبلغ طول السنة على كوكب المريخ نحو 430 يومًا أرضيًا.", "نحو 687 يومًا أرضيًا."],
        ["MA3", "B", "size", true, "يبلغ نصف قطر كوكب المريخ نحو 3,390 كيلومترًا.", "نحو 3,390 كم."],
        ["MA4", "B", "distance", false, "يبعد كوكب المريخ عن الشمس في المتوسط نحو 380 مليون كيلومتر.", "في المتوسط نحو 228 مليون كم."],
        ["JU1", "A", "orbit", true, "يكمل كوكب المشتري دورة حول الشمس في نحو 12 سنة أرضية.", "نحو 12 سنة."],
        ["JU2", "B", "rotation", false, "يدور كوكب المشتري حول محوره دورة كاملة في نحو 30 ساعة.", "نحو 9.9 ساعة."],
        ["JU3", "B", "size", true, "يبلغ نصف قطر كوكب المشتري نحو 70,000 كيلومتر.", "تقريب للقيمة 69,911 كم."],
        ["JU4", "A", "distance", false, "يبعد كوكب المشتري عن الشمس في المتوسط نحو 440 مليون كيلومتر.", "في المتوسط نحو 778 مليون كم."],
        ["SA1", "A", "rotation", true, "يدور كوكب زحل حول محوره دورة كاملة في نحو 10.7 ساعة.", "نحو 10.7 ساعة."],
        ["SA2", "A", "orbit", false, "يكمل كوكب زحل دورة حول الشمس في نحو 17 سنة أرضية.", "نحو 29.4 سنة."],
        ["SA3", "B", "size", true, "يبلغ قطر كوكب زحل عند خط الاستواء نحو 120,500 كيلومتر.", "نحو 120,500 كم."],
        ["SA4", "B", "distance", false, "يبعد كوكب زحل عن الشمس في المتوسط نحو 2.4 مليار كيلومتر.", "في المتوسط نحو 1.4 مليار كم."],
        ["NE1", "A", "orbit", true, "يكمل كوكب نبتون دورة حول الشمس في نحو 165 سنة أرضية.", "نحو 165 سنة."],
        ["NE2", "B", "rotation", false, "يدور كوكب نبتون حول محوره دورة كاملة في نحو 38 ساعة.", "نحو 16 ساعة."],
        ["NE3", "B", "size", true, "يبلغ قطر كوكب نبتون عند خط الاستواء نحو 49,500 كيلومتر.", "تقريب للقيمة 49,528 كم."],
        ["NE4", "A", "distance", false, "يبعد كوكب نبتون عن الشمس في المتوسط نحو 2.7 مليار كيلومتر.", "في المتوسط نحو 4.5 مليار كم."]
    ],
    practiceSentence: "يتكون الأسبوع من سبعة أيام.",
    names: { mercury: "عطارد", venus: "الزهرة", mars: "المريخ", jupiter: "المشتري", saturn: "زحل", neptune: "نبتون" },
    checkedOn: "2026-11-13"
}

// fa: delivered as fa.json (January 2027)
const FA: TeTranslation = {
    version: "نجوم FA 1",
    language: "fa",
    rows: [
        ["ME1", "A", "orbit", true, "عطارد تقریباً هر 88 روز زمینی یک بار به دور خورشید می\u200cگردد.", "حدود 88 روز."],
        ["ME2", "A", "size", false, "شعاع عطارد حدود 6,100 کیلومتر است.", "شعاع آن حدود 2,440 کیلومتر است."],
        ["ME3", "B", "rotation", true, "عطارد تقریباً هر 59 روز زمینی یک بار به دور محور خود می\u200cچرخد.", "حدود 59 روز."],
        ["ME4", "B", "distance", false, "عطارد به\u200cطور متوسط حدود 140 میلیون کیلومتر از خورشید فاصله دارد.", "به\u200cطور متوسط حدود 58 میلیون کیلومتر."],
        ["VE1", "A", "orbit", true, "زهره تقریباً هر 225 روز زمینی یک بار به دور خورشید می\u200cگردد.", "حدود 225 روز."],
        ["VE2", "B", "size", false, "قطر زهره در استوا حدود 8,100 کیلومتر است.", "حدود 12,104 کیلومتر."],
        ["VE3", "B", "rotation", true, "زهره تقریباً هر 243 روز زمینی یک بار به دور محور خود می\u200cچرخد.", "حدود 243 روز."],
        ["VE4", "A", "distance", false, "زهره به\u200cطور متوسط حدود 180 میلیون کیلومتر از خورشید فاصله دارد.", "به\u200cطور متوسط حدود 108 میلیون کیلومتر."],
        ["MA1", "A", "rotation", true, "مریخ تقریباً هر 24.6 ساعت یک بار به دور محور خود می\u200cچرخد.", "حدود 24.6 ساعت."],
        ["MA2", "A", "orbit", false, "یک سال در مریخ حدود 430 روز زمینی طول می\u200cکشد.", "حدود 687 روز زمینی."],
        ["MA3", "B", "size", true, "شعاع مریخ حدود 3,390 کیلومتر است.", "حدود 3,390 کیلومتر."],
        ["MA4", "B", "distance", false, "مریخ به\u200cطور متوسط حدود 380 میلیون کیلومتر از خورشید فاصله دارد.", "به\u200cطور متوسط حدود 228 میلیون کیلومتر."],
        ["JU1", "A", "orbit", true, "مشتری تقریباً هر 12 سال زمینی یک بار به دور خورشید می\u200cگردد.", "حدود 12 سال."],
        ["JU2", "B", "rotation", false, "مشتری تقریباً هر 30 ساعت یک بار به دور محور خود می\u200cچرخد.", "حدود 9.9 ساعت."],
        ["JU3", "B", "size", true, "شعاع مشتری حدود 70,000 کیلومتر است.", "از 69,911 کیلومتر گرد شده است."],
        ["JU4", "A", "distance", false, "مشتری به\u200cطور متوسط حدود 440 میلیون کیلومتر از خورشید فاصله دارد.", "به\u200cطور متوسط حدود 778 میلیون کیلومتر."],
        ["SA1", "A", "rotation", true, "زحل تقریباً هر 10.7 ساعت یک بار به دور محور خود می\u200cچرخد.", "حدود 10.7 ساعت."],
        ["SA2", "A", "orbit", false, "زحل تقریباً هر 17 سال زمینی یک بار به دور خورشید می\u200cگردد.", "حدود 29.4 سال."],
        ["SA3", "B", "size", true, "قطر زحل در استوا حدود 120,500 کیلومتر است.", "حدود 120,500 کیلومتر."],
        ["SA4", "B", "distance", false, "زحل به\u200cطور متوسط حدود 2.4 میلیارد کیلومتر از خورشید فاصله دارد.", "به\u200cطور متوسط حدود 1.4 میلیارد کیلومتر."],
        ["NE1", "A", "orbit", true, "نپتون تقریباً هر 165 سال زمینی یک بار به دور خورشید می\u200cگردد.", "حدود 165 سال."],
        ["NE2", "B", "rotation", false, "نپتون تقریباً هر 38 ساعت یک بار به دور محور خود می\u200cچرخد.", "حدود 16 ساعت."],
        ["NE3", "B", "size", true, "قطر نپتون در استوا حدود 49,500 کیلومتر است.", "از 49,528 کیلومتر گرد شده است."],
        ["NE4", "A", "distance", false, "نپتون به\u200cطور متوسط حدود 2.7 میلیارد کیلومتر از خورشید فاصله دارد.", "به\u200cطور متوسط حدود 4.5 میلیارد کیلومتر."]
    ],
    practiceSentence: "هر هفته هفت روز دارد.",
    names: { mercury: "عطارد", venus: "زهره", mars: "مریخ", jupiter: "مشتری", saturn: "زحل", neptune: "نپتون" },
    checkedOn: "2026-11-13"
}

// he: delivered as he.json (January 2027)
const HE: TeTranslation = {
    version: "אסטרונומיה HE 1",
    language: "he",
    rows: [
        ["ME1", "A", "orbit", true, "זמן ההקפה של כוכב חמה סביב השמש הוא כ־88 ימים ארציים.", "כ־88 ימים."],
        ["ME2", "A", "size", false, "הרדיוס של כוכב חמה הוא כ־6,100 קילומטרים.", "הרדיוס הוא כ־2,440 ק״מ."],
        ["ME3", "B", "rotation", true, "סיבוב אחד של כוכב חמה סביב צירו נמשך כ־59 ימים ארציים.", "כ־59 ימים."],
        ["ME4", "B", "distance", false, "המרחק הממוצע של כוכב חמה מהשמש הוא כ־140 מיליון קילומטרים.", "בממוצע כ־58 מיליון ק״מ."],
        ["VE1", "A", "orbit", true, "זמן ההקפה של נוגה סביב השמש הוא כ־225 ימים ארציים.", "כ־225 ימים."],
        ["VE2", "B", "size", false, "הקוטר של נוגה בקו המשווה הוא כ־8,100 קילומטרים.", "כ־12,104 ק״מ."],
        ["VE3", "B", "rotation", true, "סיבוב אחד של נוגה סביב צירו נמשך כ־243 ימים ארציים.", "כ־243 ימים."],
        ["VE4", "A", "distance", false, "המרחק הממוצע של נוגה מהשמש הוא כ־180 מיליון קילומטרים.", "בממוצע כ־108 מיליון ק״מ."],
        ["MA1", "A", "rotation", true, "סיבוב אחד של מאדים סביב צירו נמשך כ־24.6 שעות.", "כ־24.6 שעות."],
        ["MA2", "A", "orbit", false, "שנה אחת על מאדים נמשכת כ־430 ימים ארציים.", "כ־687 ימים ארציים."],
        ["MA3", "B", "size", true, "הרדיוס של מאדים הוא כ־3,390 קילומטרים.", "כ־3,390 ק״מ."],
        ["MA4", "B", "distance", false, "המרחק הממוצע של מאדים מהשמש הוא כ־380 מיליון קילומטרים.", "בממוצע כ־228 מיליון ק״מ."],
        ["JU1", "A", "orbit", true, "זמן ההקפה של צדק סביב השמש הוא כ־12 שנים ארציות.", "כ־12 שנים."],
        ["JU2", "B", "rotation", false, "סיבוב אחד של צדק סביב צירו נמשך כ־30 שעות.", "כ־9.9 שעות."],
        ["JU3", "B", "size", true, "הרדיוס של צדק הוא כ־70,000 קילומטרים.", "ערך מעוגל (ליתר דיוק 69,911 ק״מ)."],
        ["JU4", "A", "distance", false, "המרחק הממוצע של צדק מהשמש הוא כ־440 מיליון קילומטרים.", "בממוצע כ־778 מיליון ק״מ."],
        ["SA1", "A", "rotation", true, "סיבוב אחד של שבתאי סביב צירו נמשך כ־10.7 שעות.", "כ־10.7 שעות."],
        ["SA2", "A", "orbit", false, "זמן ההקפה של שבתאי סביב השמש הוא כ־17 שנים ארציות.", "כ־29.4 שנים."],
        ["SA3", "B", "size", true, "הקוטר של שבתאי בקו המשווה הוא כ־120,500 קילומטרים.", "כ־120,500 ק״מ."],
        ["SA4", "B", "distance", false, "המרחק הממוצע של שבתאי מהשמש הוא כ־2.4 מיליארד קילומטרים.", "בממוצע כ־1.4 מיליארד ק״מ."],
        ["NE1", "A", "orbit", true, "זמן ההקפה של נפטון סביב השמש הוא כ־165 שנים ארציות.", "כ־165 שנים."],
        ["NE2", "B", "rotation", false, "סיבוב אחד של נפטון סביב צירו נמשך כ־38 שעות.", "כ־16 שעות."],
        ["NE3", "B", "size", true, "הקוטר של נפטון בקו המשווה הוא כ־49,500 קילומטרים.", "ערך מעוגל (ליתר דיוק 49,528 ק״מ)."],
        ["NE4", "A", "distance", false, "המרחק הממוצע של נפטון מהשמש הוא כ־2.7 מיליארד קילומטרים.", "בממוצע כ־4.5 מיליארד ק״מ."]
    ],
    practiceSentence: "בשבוע יש שבעה ימים.",
    names: { mercury: "כוכב חמה", venus: "נוגה", mars: "מאדים", jupiter: "צדק", saturn: "שבתאי", neptune: "נפטון" },
    checkedOn: "2026-11-13"
}

// hu: delivered as hu.json (January 2027)
const HU: TeTranslation = {
    version: "Csillagászat HU 1",
    language: "hu",
    rows: [
        ["ME1", "A", "orbit", true, "A Merkúr körülbelül 88 földi nap alatt kerüli meg a Napot.", "kb. 88 nap."],
        ["ME2", "A", "size", false, "A Merkúr sugara körülbelül 6100 kilométer.", "a sugara kb. 2440 km."],
        ["ME3", "B", "rotation", true, "A Merkúr körülbelül 59 földi nap alatt fordul meg egyszer a saját tengelye körül.", "kb. 59 nap."],
        ["ME4", "B", "distance", false, "A Merkúr átlagos távolsága a Naptól körülbelül 140 millió kilométer.", "átlagosan kb. 58 millió km."],
        ["VE1", "A", "orbit", true, "A Vénusz körülbelül 225 földi nap alatt kerüli meg a Napot.", "kb. 225 nap."],
        ["VE2", "B", "size", false, "A Vénusz egyenlítői átmérője körülbelül 8100 kilométer.", "kb. 12\u00a0104 km."],
        ["VE3", "B", "rotation", true, "A Vénusz körülbelül 243 földi nap alatt fordul meg egyszer a saját tengelye körül.", "kb. 243 nap."],
        ["VE4", "A", "distance", false, "A Vénusz átlagos távolsága a Naptól körülbelül 180 millió kilométer.", "átlagosan kb. 108 millió km."],
        ["MA1", "A", "rotation", true, "A Mars körülbelül 24,6 óra alatt fordul meg egyszer a saját tengelye körül.", "kb. 24,6 óra."],
        ["MA2", "A", "orbit", false, "Egy év a Marson körülbelül 430 földi napig tart.", "kb. 687 földi nap."],
        ["MA3", "B", "size", true, "A Mars sugara körülbelül 3390 kilométer.", "kb. 3390 km."],
        ["MA4", "B", "distance", false, "A Mars átlagos távolsága a Naptól körülbelül 380 millió kilométer.", "átlagosan kb. 228 millió km."],
        ["JU1", "A", "orbit", true, "A Jupiter körülbelül 12 földi év alatt kerüli meg a Napot.", "kb. 12 év."],
        ["JU2", "B", "rotation", false, "A Jupiter körülbelül 30 óra alatt fordul meg egyszer a saját tengelye körül.", "kb. 9,9 óra."],
        ["JU3", "B", "size", true, "A Jupiter sugara körülbelül 70\u00a0000 kilométer.", "kerekített érték (pontosabban 69\u00a0911 km)."],
        ["JU4", "A", "distance", false, "A Jupiter átlagos távolsága a Naptól körülbelül 440 millió kilométer.", "átlagosan kb. 778 millió km."],
        ["SA1", "A", "rotation", true, "A Szaturnusz körülbelül 10,7 óra alatt fordul meg egyszer a saját tengelye körül.", "kb. 10,7 óra."],
        ["SA2", "A", "orbit", false, "A Szaturnusz körülbelül 17 földi év alatt kerüli meg a Napot.", "kb. 29,4 év."],
        ["SA3", "B", "size", true, "A Szaturnusz egyenlítői átmérője körülbelül 120\u00a0500 kilométer.", "kb. 120\u00a0500 km."],
        ["SA4", "B", "distance", false, "A Szaturnusz átlagos távolsága a Naptól körülbelül 2,4 milliárd kilométer.", "átlagosan kb. 1,4 milliárd km."],
        ["NE1", "A", "orbit", true, "A Neptunusz körülbelül 165 földi év alatt kerüli meg a Napot.", "kb. 165 év."],
        ["NE2", "B", "rotation", false, "A Neptunusz körülbelül 38 óra alatt fordul meg egyszer a saját tengelye körül.", "kb. 16 óra."],
        ["NE3", "B", "size", true, "A Neptunusz egyenlítői átmérője körülbelül 49\u00a0500 kilométer.", "kerekített érték (pontosabban 49\u00a0528 km)."],
        ["NE4", "A", "distance", false, "A Neptunusz átlagos távolsága a Naptól körülbelül 2,7 milliárd kilométer.", "átlagosan kb. 4,5 milliárd km."]
    ],
    practiceSentence: "Egy hét 7 napból áll.",
    names: { mercury: "Merkúr", venus: "Vénusz", mars: "Mars", jupiter: "Jupiter", saturn: "Szaturnusz", neptune: "Neptunusz" },
    checkedOn: "2026-11-13"
}

function translatedMaterial(translation: TeTranslation): TeMaterial {
    return {
        version: translation.version,
        language: translation.language,
        statements: translation.rows.map(([id, list, topic, truth, text, fact], index) => ({
            id,
            index: index + 1,
            list,
            planet: PLANET_OF[id.slice(0, 2)],
            topic,
            truth,
            text,
            fact
        })),
        practiceSentence: translation.practiceSentence,
        fillerDigits: TE_MATERIAL.fillerDigits,
        practiceDigits: TE_MATERIAL.practiceDigits,
        sources: TE_MATERIAL.sources.map((source) => ({ ...source, name: translation.names[source.planet] })),
        checkedOn: translation.checkedOn
    }
}

// every material by its language, German first
export const TE_MATERIALS: Readonly<Record<TeLanguage, TeMaterial>> = {
    de: TE_MATERIAL,
    en: translatedMaterial(EN),
    fr: translatedMaterial(FR),
    es: translatedMaterial(ES),
    it: translatedMaterial(IT),
    pt: translatedMaterial(PT),
    el: translatedMaterial(EL),
    pl: translatedMaterial(PL),
    tr: translatedMaterial(TR),
    zh: translatedMaterial(ZH),
    ja: translatedMaterial(JA),
    ar: translatedMaterial(AR),
    fa: translatedMaterial(FA),
    he: translatedMaterial(HE),
    hu: translatedMaterial(HU)
}

export const TE_LANGUAGES: readonly TeLanguage[] = ["de", "en", "fr", "es", "it", "pt", "el", "pl", "tr", "zh", "ja", "ar", "fa", "he", "hu"]

// the HTML lang of a material's sentences (the Portuguese set is Brazilian;
// the registry's shared helper)
export function teLangTag(language: TeLanguage): string {
    return materialLangTag(language)
}

// the material registry's spec (src/lib/tasks/material): a page in English,
// French, Spanish, Italian, Portuguese, Greek, Polish, Turkish, Chinese, Japanese, Arabic, Persian, Hebrew or Hungarian gets its own set; every other page
// gets the German one with the "Task language" notice. "by-version":
// the item overview keeps the languages apart (truthEffectLogic.ts teItemValues)
export const TE_MATERIAL_SPEC: TaskMaterialSpec<TeMaterial> = {
    taskName: "truth_effect",
    kinds: ["words"],
    variants: TE_LANGUAGES.map((language) => ({ language, version: TE_MATERIALS[language].version, material: TE_MATERIALS[language] })),
    fallback: "de",
    whenMissing: "fallback-badge",
    pooling: "by-version"
}

// the material of a recorded version, undefined for a version this build does not know
// the version ids of all sets: the statements are the same facts in every
// language, so a device that has rated one set is not naive for another
// (the runner asks for the repeat markers of all of them)
export function teMaterialVersions(): string[] {
    return TE_LANGUAGES.map((language) => TE_MATERIALS[language].version)
}

export function teMaterialForVersion(version: unknown): TeMaterial | undefined {
    return typeof version === "string" ? TE_LANGUAGES.map((language) => TE_MATERIALS[language]).find((material) => material.version === version) : undefined
}

// the statement's metadata (id, list, planet, topic, truth: the same in every
// language) with the German text
export function teStatementById(id: string): TeStatement | undefined {
    return BY_ID.get(id)
}

// the statement of an id in a given material (its text and fact in that language)
export function teStatementIn(material: TeMaterial, id: string): TeStatement | undefined {
    return material.statements.find((statement) => statement.id === id)
}

export function teSourceOf(planet: TePlanet, material: TeMaterial = TE_MATERIAL): TeSource {
    return material.sources.find((source) => source.planet === planet) ?? material.sources[0]
}
