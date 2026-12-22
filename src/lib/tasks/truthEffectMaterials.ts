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
export type TeLanguage = "de" | "en" | "fr" | "es" | "it" | "pt"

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
    pt: translatedMaterial(PT)
}

export const TE_LANGUAGES: readonly TeLanguage[] = ["de", "en", "fr", "es", "it", "pt"]

// the HTML lang of a material's sentences (the Portuguese set is Brazilian;
// the registry's shared helper)
export function teLangTag(language: TeLanguage): string {
    return materialLangTag(language)
}

// the material registry's spec (src/lib/tasks/material): a page in English,
// French, Spanish, Italian or Portuguese gets its own set; every other page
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
