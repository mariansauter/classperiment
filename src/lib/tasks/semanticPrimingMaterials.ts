// Semantic priming (semantic_priming): the word material of the lecture
// version, one set per language, selected from the matched stimuli of the
// Semantic Priming Across Many Languages project (SPAML; Buchanan et al.,
// 2025; github.com/SemanticPriming/SPAML, 03_Materials/matched_stimuli;
// MIT License, Copyright (c) 2019 Dr. Erin M. Buchanan). Every related pair
// is a cue-target pair of the archive, every other word occurs in it, and
// every nonword is one of its pseudowords.
//
// The selection for the lecture version (v0.13.5, not yet checked by a
// language pilot): 48 related pairs of concrete, familiar words with targets
// of 3 to 8 letters, in two halves alike in target length; 48 nonword targets
// matched to the word targets letter count by letter count, with word primes
// from the same mix of categories as the related primes (animals, body,
// people, food, household, nature, time, places), so neither the length of
// the target nor the kind of the first word gives the answer; 24 practice
// pairs (12 per practice round) with their own words. The unrelated pairs
// re-pair the primes within each half (unrelatedPrime): never a prime with
// its own target, never two words of the same category, no shared string of
// three letters, no near spelling, and no compound or association found on
// review. The example of the result explanation (bread-butter) is not part
// of the material.

import type { TaskMaterialSpec } from "./material/types"

export interface SpmPair {
    prime: string
    target: string
}

// a related pair with its place in one of the two halves and the prime it
// takes in the unrelated condition: a prime of the same half, assigned so
// that no accidental relation arises
export interface SpmRelatedPair extends SpmPair {
    unrelatedPrime: string
    half: "A" | "B"
}

export interface SpmMaterial {
    // 48 related pairs: a familiar target of 3 to 8 letters with a related
    // prime, in two halves of 24 alike in target length, each with the prime
    // it takes in the unrelated condition
    related: readonly SpmRelatedPair[]
    // 48 nonword targets, matched to the word targets in length, each with its own word prime
    nonwords: readonly SpmPair[]
    // 12 practice pairs per round: 3 related, 3 unrelated, 6 nonwords
    practice: readonly { related: readonly SpmPair[]; unrelated: readonly SpmPair[]; nonwords: readonly SpmPair[] }[]
}

export const SPM_MATERIALS: Record<"de" | "en", SpmMaterial> = {
    de: {
        related: [
            { prime: "Hand", target: "Arm", unrelatedPrime: "Brücke", half: "A" }, { prime: "Fluss", target: "See", unrelatedPrime: "Nacht", half: "A" }, { prime: "Bär", target: "Wolf", unrelatedPrime: "Fluss", half: "A" },
            { prime: "Tochter", target: "Sohn", unrelatedPrime: "Hand", half: "A" }, { prime: "Sofa", target: "Bett", unrelatedPrime: "Tempel", half: "A" }, { prime: "Hügel", target: "Berg", unrelatedPrime: "Hai", half: "A" },
            { prime: "Baby", target: "Kind", unrelatedPrime: "Esel", half: "A" }, { prime: "Hai", target: "Fisch", unrelatedPrime: "Lampe", half: "A" }, { prime: "Esel", target: "Pferd", unrelatedPrime: "Mond", half: "A" },
            { prime: "Hunger", target: "Durst", unrelatedPrime: "Bär", half: "A" }, { prime: "Rock", target: "Kleid", unrelatedPrime: "Biene", half: "A" }, { prime: "Lampe", target: "Kerze", unrelatedPrime: "Schwester", half: "A" },
            { prime: "Mond", target: "Sonne", unrelatedPrime: "Kino", half: "A" }, { prime: "Nacht", target: "Abend", unrelatedPrime: "Haus", half: "A" }, { prime: "Finger", target: "Daumen", unrelatedPrime: "Roboter", half: "A" },
            { prime: "Schwester", target: "Bruder", unrelatedPrime: "Hügel", half: "A" }, { prime: "Biene", target: "Ameise", unrelatedPrime: "Tochter", half: "A" }, { prime: "Schüler", target: "Lehrer", unrelatedPrime: "Finger", half: "A" },
            { prime: "Golf", target: "Tennis", unrelatedPrime: "Hunger", half: "A" }, { prime: "Brücke", target: "Tunnel", unrelatedPrime: "Rock", half: "A" }, { prime: "Kino", target: "Theater", unrelatedPrime: "Sofa", half: "A" },
            { prime: "Haus", target: "Wohnung", unrelatedPrime: "Golf", half: "A" }, { prime: "Tempel", target: "Kloster", unrelatedPrime: "Schüler", half: "A" }, { prime: "Roboter", target: "Maschine", unrelatedPrime: "Baby", half: "A" },
            { prime: "Fenster", target: "Tür", unrelatedPrime: "Busch", half: "B" }, { prime: "Zug", target: "Bus", unrelatedPrime: "Blitz", half: "B" }, { prime: "Milch", target: "Saft", unrelatedPrime: "Monat", half: "B" },
            { prime: "Getreide", target: "Mehl", unrelatedPrime: "Eisen", half: "B" }, { prime: "Ofen", target: "Herd", unrelatedPrime: "Sommer", half: "B" }, { prime: "Kasse", target: "Geld", unrelatedPrime: "Getreide", half: "B" },
            { prime: "Busch", target: "Baum", unrelatedPrime: "Schüssel", half: "B" }, { prime: "Hund", target: "Katze", unrelatedPrime: "Ofen", half: "B" }, { prime: "Maus", target: "Ratte", unrelatedPrime: "Becher", half: "B" },
            { prime: "Hemd", target: "Jacke", unrelatedPrime: "Suppe", half: "B" }, { prime: "Suppe", target: "Salat", unrelatedPrime: "Zug", half: "B" }, { prime: "Pflanze", target: "Blume", unrelatedPrime: "Maus", half: "B" },
            { prime: "Löffel", target: "Gabel", unrelatedPrime: "Husten", half: "B" }, { prime: "Monat", target: "Woche", unrelatedPrime: "Milch", half: "B" }, { prime: "Becher", target: "Kaffee", unrelatedPrime: "Fenster", half: "B" },
            { prime: "Husten", target: "Fieber", unrelatedPrime: "Boden", half: "B" }, { prime: "Eisen", target: "Metall", unrelatedPrime: "Artikel", half: "B" }, { prime: "Sommer", target: "Winter", unrelatedPrime: "Ankunft", half: "B" },
            { prime: "Schüssel", target: "Teller", unrelatedPrime: "Hemd", half: "B" }, { prime: "Blitz", target: "Donner", unrelatedPrime: "Kasse", half: "B" }, { prime: "Boden", target: "Teppich", unrelatedPrime: "Löffel", half: "B" },
            { prime: "Artikel", target: "Zeitung", unrelatedPrime: "Decke", half: "B" }, { prime: "Ankunft", target: "Abfahrt", unrelatedPrime: "Pflanze", half: "B" }, { prime: "Decke", target: "Handtuch", unrelatedPrime: "Hund", half: "B" }
        ],
        nonwords: [
            { prime: "Affe", target: "Wob" }, { prime: "Spinne", target: "Lif" }, { prime: "Kuh", target: "Kum" }, { prime: "Wurm", target: "Ker" },
            { prime: "Gorilla", target: "Holb" }, { prime: "Hummer", target: "Hork" }, { prime: "Magen", target: "Kanf" }, { prime: "Niere", target: "Polm" },
            { prime: "Enkel", target: "Rikt" }, { prime: "Pirat", target: "Seig" }, { prime: "Held", target: "Sirp" }, { prime: "Mann", target: "Teld" },
            { prime: "Toast", target: "Terk" }, { prime: "Kuchen", target: "Wotz" }, { prime: "Limonade", target: "Gejut" }, { prime: "Nachtisch", target: "Gelem" },
            { prime: "Schrank", target: "Grinn" }, { prime: "Kasten", target: "Halge" }, { prime: "Tasche", target: "Klinn" }, { prime: "Kette", target: "Klold" },
            { prime: "Nadel", target: "Krine" }, { prime: "Pumpe", target: "Lerie" }, { prime: "Umschlag", target: "Pfuld" }, { prime: "Kalender", target: "Piwer" },
            { prime: "Tablette", target: "Strib" }, { prime: "Uniform", target: "Tepse" }, { prime: "Abzeichen", target: "Wirge" }, { prime: "Wolke", target: "Pilge" },
            { prime: "Meer", target: "Akbels" }, { prime: "Strand", target: "Belenk" }, { prime: "Asche", target: "Bolber" }, { prime: "Nebel", target: "Butmer" },
            { prime: "Dschungel", target: "Feukel" }, { prime: "Jugend", target: "Flakel" }, { prime: "Ende", target: "Grofel" }, { prime: "Viertel", target: "Kloder" },
            { prime: "Palast", target: "Knoter" }, { prime: "Bücherei", target: "Lekrer" }, { prime: "Museum", target: "Sormen" }, { prime: "Denkmal", target: "Wolzen" },
            { prime: "Allee", target: "Blubter" }, { prime: "Kompass", target: "Breifel" }, { prime: "Trophäe", target: "Fliedel" }, { prime: "Album", target: "Kletfer" },
            { prime: "Marathon", target: "Klinzen" }, { prime: "Zement", target: "Prockel" }, { prime: "Beton", target: "Lesatzer" }, { prime: "Plastik", target: "Schinbel" }
        ],
        practice: [
            {
                related: [{ prime: "Helm", target: "Hut" }, { prime: "Chirurg", target: "Arzt" }, { prime: "Anker", target: "Segel" }],
                unrelated: [{ prime: "Tank", target: "Neffe" }, { prime: "Portal", target: "Auto" }, { prime: "Name", target: "Wald" }],
                nonwords: [{ prime: "Größe", target: "Mog" }, { prime: "Wert", target: "Bloz" }, { prime: "Idee", target: "Burf" }, { prime: "Zoo", target: "Drark" }, { prime: "Rente", target: "Drote" }, { prime: "Text", target: "Flabe" }]
            },
            {
                related: [{ prime: "Auge", target: "Ohr" }, { prime: "Wand", target: "Zaun" }, { prime: "Lippe", target: "Wange" }],
                unrelated: [{ prime: "Riss", target: "Pilot" }, { prime: "Route", target: "Lied" }, { prime: "Biest", target: "Gramm" }],
                nonwords: [{ prime: "Seele", target: "Rof" }, { prime: "Stock", target: "Gerk" }, { prime: "Tausend", target: "Hesk" }, { prime: "Jazz", target: "Frich" }, { prime: "Tour", target: "Früle" }, { prime: "Nerv", target: "Ganie" }]
            }
        ]
    },
    en: {
        related: [
            { prime: "dog", target: "cat", unrelatedPrime: "cinema", half: "A" }, { prime: "eye", target: "ear", unrelatedPrime: "bowl", half: "A" }, { prime: "train", target: "bus", unrelatedPrime: "throat", half: "A" },
            { prime: "bear", target: "wolf", unrelatedPrime: "cough", half: "A" }, { prime: "throat", target: "neck", unrelatedPrime: "dog", half: "A" }, { prime: "key", target: "lock", unrelatedPrime: "bush", half: "A" },
            { prime: "ash", target: "dust", unrelatedPrime: "eye", half: "A" }, { prime: "bush", target: "tree", unrelatedPrime: "coach", half: "A" }, { prime: "crew", target: "ship", unrelatedPrime: "key", half: "A" },
            { prime: "donkey", target: "horse", unrelatedPrime: "jazz", half: "A" }, { prime: "hair", target: "beard", unrelatedPrime: "train", half: "A" }, { prime: "grain", target: "flour", unrelatedPrime: "ash", half: "A" },
            { prime: "soup", target: "salad", unrelatedPrime: "night", half: "A" }, { prime: "cough", target: "fever", unrelatedPrime: "bear", half: "A" }, { prime: "jazz", target: "music", unrelatedPrime: "fox", half: "A" },
            { prime: "baby", target: "child", unrelatedPrime: "plant", half: "A" }, { prime: "bowl", target: "plate", unrelatedPrime: "crew", half: "A" }, { prime: "fox", target: "rabbit", unrelatedPrime: "avenue", half: "A" },
            { prime: "lamp", target: "candle", unrelatedPrime: "grain", half: "A" }, { prime: "plant", target: "flower", unrelatedPrime: "lamp", half: "A" }, { prime: "coach", target: "player", unrelatedPrime: "donkey", half: "A" },
            { prime: "avenue", target: "street", unrelatedPrime: "soup", half: "A" }, { prime: "cinema", target: "theater", unrelatedPrime: "hair", half: "A" }, { prime: "night", target: "evening", unrelatedPrime: "baby", half: "A" },
            { prime: "hand", target: "arm", unrelatedPrime: "mouth", half: "B" }, { prime: "girl", target: "boy", unrelatedPrime: "bridge", half: "B" }, { prime: "paper", target: "pen", unrelatedPrime: "groom", half: "B" },
            { prime: "goose", target: "duck", unrelatedPrime: "toast", half: "B" }, { prime: "boot", target: "shoe", unrelatedPrime: "kidney", half: "B" }, { prime: "mouth", target: "nose", unrelatedPrime: "beach", half: "B" },
            { prime: "album", target: "song", unrelatedPrime: "stick", half: "B" }, { prime: "anchor", target: "sail", unrelatedPrime: "goose", half: "B" }, { prime: "month", target: "week", unrelatedPrime: "ring", half: "B" },
            { prime: "worm", target: "snake", unrelatedPrime: "paper", half: "B" }, { prime: "toast", target: "bacon", unrelatedPrime: "boot", half: "B" }, { prime: "apple", target: "fruit", unrelatedPrime: "sea", half: "B" },
            { prime: "table", target: "chair", unrelatedPrime: "hand", half: "B" }, { prime: "beach", target: "coast", unrelatedPrime: "apple", half: "B" }, { prime: "kidney", target: "liver", unrelatedPrime: "crown", half: "B" },
            { prime: "sea", target: "ocean", unrelatedPrime: "girl", half: "B" }, { prime: "groom", target: "bride", unrelatedPrime: "pocket", half: "B" }, { prime: "desert", target: "valley", unrelatedPrime: "worm", half: "B" },
            { prime: "pocket", target: "wallet", unrelatedPrime: "desert", half: "B" }, { prime: "crown", target: "throne", unrelatedPrime: "sister", half: "B" }, { prime: "stick", target: "hammer", unrelatedPrime: "table", half: "B" },
            { prime: "bridge", target: "tunnel", unrelatedPrime: "album", half: "B" }, { prime: "sister", target: "brother", unrelatedPrime: "month", half: "B" }, { prime: "ring", target: "necklace", unrelatedPrime: "anchor", half: "B" }
        ],
        nonwords: [
            { prime: "shark", target: "hib" }, { prime: "spider", target: "kag" }, { prime: "frog", target: "lut" }, { prime: "tuna", target: "nax" },
            { prime: "squirrel", target: "pib" }, { prime: "chicken", target: "vut" }, { prime: "stomach", target: "dosk" }, { prime: "lip", target: "drem" },
            { prime: "pirate", target: "flup" }, { prime: "lawyer", target: "furd" }, { prime: "farmer", target: "girk" }, { prime: "sheriff", target: "grem" },
            { prime: "garlic", target: "griv" }, { prime: "honey", target: "knup" }, { prime: "cream", target: "lenk" }, { prime: "pork", target: "slup" },
            { prime: "blanket", target: "swip" }, { prime: "mirror", target: "zolt" }, { prime: "bottle", target: "bruld" }, { prime: "button", target: "cheam" },
            { prime: "cable", target: "choid" }, { prime: "needle", target: "cloid" }, { prime: "envelope", target: "droik" }, { prime: "sofa", target: "flamt" },
            { prime: "towel", target: "floce" }, { prime: "skirt", target: "frowt" }, { prime: "jacket", target: "gream" }, { prime: "river", target: "groip" },
            { prime: "cloud", target: "moust" }, { prime: "hill", target: "plice" }, { prime: "rain", target: "proke" }, { prime: "wind", target: "scong" },
            { prime: "lake", target: "spurd" }, { prime: "summer", target: "strul" }, { prime: "midnight", target: "bonket" }, { prime: "autumn", target: "brange" },
            { prime: "airport", target: "canway" }, { prime: "village", target: "centle" }, { prime: "castle", target: "crempy" }, { prime: "church", target: "duflet" },
            { prime: "harbor", target: "flucet" }, { prime: "trophy", target: "gormic" }, { prime: "compass", target: "hontle" }, { prime: "guitar", target: "spunel" },
            { prime: "piano", target: "chertle" }, { prime: "magazine", target: "froster" }, { prime: "camera", target: "marmond" }, { prime: "box", target: "flurtive" }
        ],
        practice: [
            {
                related: [{ prime: "helmet", target: "hat" }, { prime: "rock", target: "stone" }, { prime: "spoon", target: "fork" }],
                unrelated: [{ prime: "tower", target: "egg" }, { prime: "toilet", target: "medal" }, { prime: "jeep", target: "cake" }],
                nonwords: [{ prime: "planet", target: "bup" }, { prime: "rocket", target: "dok" }, { prime: "cotton", target: "calb" }, { prime: "fence", target: "chib" }, { prime: "garage", target: "clim" }, { prime: "doll", target: "brork" }]
            },
            {
                related: [{ prime: "moon", target: "sun" }, { prime: "iron", target: "metal" }, { prime: "mud", target: "sand" }],
                unrelated: [{ prime: "cabinet", target: "dawn" }, { prime: "glasses", target: "rope" }, { prime: "shower", target: "map" }],
                nonwords: [{ prime: "tablet", target: "feg" }, { prime: "ticket", target: "fip" }, { prime: "pump", target: "clun" }, { prime: "camp", target: "culk" }, { prime: "sugar", target: "dask" }, { prime: "cash", target: "brost" }]
            }
        ]
    }
}

// the material registry's spec (src/lib/tasks/material): SPAML-derived word
// sets per language, no version string of their own
export const SEMANTIC_PRIMING_MATERIAL_SPEC: TaskMaterialSpec<SpmMaterial> = {
    taskName: "semantic_priming",
    kinds: ["words"],
    variants: [
        { language: "de", version: "", material: SPM_MATERIALS.de },
        { language: "en", version: "", material: SPM_MATERIALS.en }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
}
