// The material of the Affect Misattribution Procedure (affect_misattribution),
// material version 1 ("amp-1"): 24 OASIS photos, 68 symbols of our own and
// one mask. Frozen: a changed photo, symbol or mask is a new material
// version and a new task version, never pooled with this one.
//
// Photos: Open Affective Standardized Image Set (OASIS; Kurdi, Lozano &
// Banaji, 2017, Behavior Research Methods 49, 457-470,
// https://doi.org/10.3758/s13428-016-0715-3), downloaded on 2026-10-14 from
// the authors' OSF project (https://osf.io/6pnd7/, OASIS.zip). The 24 were
// chosen by scripts/amp/selectOasis.cjs from the OASIS norms under the rules
// of the specification (10 positive main photos with mean valence >= 5.0, 10
// negative ones with <= 3.0, 4 animal + 3 object + 3 scene each, no people,
// main arousal means 4.086 and 3.697, difference 0.39 <= 0.5; 2 + 2 practice
// photos) and screened image by image. Only photos whose original source in
// the OASIS norms is Pixabay were used. The files in
// public/tasks/affect_misattribution/v1/ are the OASIS files (500 x 400 px)
// re-encoded as JPEG (30-50 KB), not otherwise changed; they are shown in a
// 250 x 200 CSS px frame, so a screen with a pixel ratio of 2 gets every
// pixel. Rights: the OASIS article states that the images were collected
// only among images labelled for reuse with modification, so that they
// "could be edited and redistributed without any restrictions and free of
// charge", and that OASIS allows free use in online and offline research.
// The article's own licence does not cover the files; the per-file source
// is the one the OASIS norms name. NOTICE carries the credit.
//
// Symbols: drawn by scripts/amp/generateSymbols.cjs (seed 20261014, 10645
// draws, editorial rejects listed there) and checked by
// affectMisattributionGeometry.ts; six strokes each, [kind, x1, y1, x2, y2]
// in CSS px of the 160 x 160 field, stroke width 6 px with flat ends.
// Z01-Z60 the main part, U01-U06 the practice, D01-D02 the instructions
// page. Mask: 16 x 16 cells of 10 px, "1" black, row by row.

import type { AmpStroke, AmpStrokeKind } from "./affectMisattributionGeometry"
import type { TaskMaterialSpec } from "./material/types"

export type AmpPhotoGroup = "positive" | "negative"
export type AmpPhotoRole = "main" | "practice"
export type AmpPhotoCategory = "animal" | "object" | "scene"

export interface AmpPhoto {
    // the OASIS image id (I1 to I900)
    id: string
    // the OASIS theme name (the file name in the OASIS package)
    theme: string
    file: string
    group: AmpPhotoGroup
    role: AmpPhotoRole
    category: AmpPhotoCategory
    // OASIS norms: means on the 1-7 scales
    valence: number
    arousal: number
    // the original source the OASIS norms name
    source: string
}

export const AMP_MATERIAL_INFO = {
    version: "amp-1",
    // the photos' folder under public/ (versioned: long cache headers)
    photoBase: "/tasks/affect_misattribution/v1",
    retrieved: "2026-10-14",
    oasis: {
        citation: "Kurdi, B., Lozano, S., & Banaji, M. R. (2017). Introducing the Open Affective Standardized Image Set (OASIS). Behavior Research Methods, 49, 457-470.",
        doi: "https://doi.org/10.3758/s13428-016-0715-3",
        download: "https://osf.io/6pnd7/"
    },
    // per photo: the usage terms and the attribution the credits print
    usage: "OASIS: images collected among those labelled for reuse with modification; free use in online and offline research (Kurdi, Lozano & Banaji, 2017). Original source per the OASIS norms: Pixabay.",
    attribution: "OASIS (Kurdi, Lozano & Banaji, 2017), original source Pixabay",
    // the symbols' stroke width (CSS px) and the generator seed
    strokeWidth: 6,
    symbolSeed: 20261014
} as const

export const AMP_PHOTOS: readonly AmpPhoto[] = [
    { id: "I256", theme: "Dog 6", file: "I256.jpg", group: "positive", role: "main", category: "animal", valence: 6.49, arousal: 5.03, source: "Pixabay" },
    { id: "I134", theme: "Cat 5", file: "I134.jpg", group: "positive", role: "main", category: "animal", valence: 6.22, arousal: 4.86, source: "Pixabay" },
    { id: "I616", theme: "Penguins 2", file: "I616.jpg", group: "positive", role: "main", category: "animal", valence: 6.21, arousal: 4.65, source: "Pixabay" },
    { id: "I254", theme: "Dog 4", file: "I254.jpg", group: "positive", role: "main", category: "animal", valence: 6.20, arousal: 3.96, source: "Pixabay" },
    { id: "I345", theme: "Flowers 2", file: "I345.jpg", group: "positive", role: "main", category: "object", valence: 5.95, arousal: 3.46, source: "Pixabay" },
    { id: "I349", theme: "Flowers 6", file: "I349.jpg", group: "positive", role: "main", category: "object", valence: 5.94, arousal: 3.01, source: "Pixabay" },
    { id: "I877", theme: "Wedding 4", file: "I877.jpg", group: "positive", role: "main", category: "object", valence: 5.81, arousal: 3.12, source: "Pixabay" },
    { id: "I456", theme: "Lake 2", file: "I456.jpg", group: "positive", role: "main", category: "scene", valence: 6.39, arousal: 3.89, source: "Pixabay" },
    { id: "I59", theme: "Beach 1", file: "I59.jpg", group: "positive", role: "main", category: "scene", valence: 6.37, arousal: 4.74, source: "Pixabay" },
    { id: "I60", theme: "Beach 2", file: "I60.jpg", group: "positive", role: "main", category: "scene", valence: 6.32, arousal: 4.14, source: "Pixabay" },
    { id: "I166", theme: "Cockroach 1", file: "I166.jpg", group: "negative", role: "main", category: "animal", valence: 2.06, arousal: 4.35, source: "Pixabay" },
    { id: "I167", theme: "Cockroach 2", file: "I167.jpg", group: "negative", role: "main", category: "animal", valence: 2.26, arousal: 4.11, source: "Pixabay" },
    { id: "I317", theme: "Ferret 1", file: "I317.jpg", group: "negative", role: "main", category: "animal", valence: 2.80, arousal: 4.49, source: "Pixabay" },
    { id: "I503", theme: "Monkey 4", file: "I503.jpg", group: "negative", role: "main", category: "animal", valence: 2.86, arousal: 3.68, source: "Pixabay" },
    { id: "I650", theme: "Prison 2", file: "I650.jpg", group: "negative", role: "main", category: "object", valence: 2.62, arousal: 3.18, source: "Pixabay" },
    { id: "I749", theme: "Sidewalk 6", file: "I749.jpg", group: "negative", role: "main", category: "object", valence: 2.83, arousal: 1.92, source: "Pixabay" },
    { id: "I314", theme: "Fence 4", file: "I314.jpg", group: "negative", role: "main", category: "object", valence: 2.88, arousal: 3.16, source: "Pixabay" },
    { id: "I380", theme: "Garbage dump 2", file: "I380.jpg", group: "negative", role: "main", category: "scene", valence: 1.60, arousal: 3.78, source: "Pixabay" },
    { id: "I234", theme: "Dirt 1", file: "I234.jpg", group: "negative", role: "main", category: "scene", valence: 1.61, arousal: 4.98, source: "Pixabay" },
    { id: "I384", theme: "Garbage dump 6", file: "I384.jpg", group: "negative", role: "main", category: "scene", valence: 1.96, arousal: 3.32, source: "Pixabay" },
    { id: "I335", theme: "Fireworks 2", file: "I335.jpg", group: "positive", role: "practice", category: "scene", valence: 6.27, arousal: 4.98, source: "Pixabay" },
    { id: "I76", theme: "Bird 3", file: "I76.jpg", group: "positive", role: "practice", category: "animal", valence: 6.04, arousal: 3.43, source: "Pixabay" },
    { id: "I442", theme: "Jail 1", file: "I442.jpg", group: "negative", role: "practice", category: "scene", valence: 2.23, arousal: 3.73, source: "Pixabay" },
    { id: "I794", theme: "Spider 2", file: "I794.jpg", group: "negative", role: "practice", category: "animal", valence: 2.90, arousal: 4.70, source: "Pixabay" }
]

type StrokeRow = readonly [AmpStrokeKind, number, number, number, number]

const STROKE_ROWS: Record<string, readonly StrokeRow[]> = {
    Z01: [["H", 47, 45, 116, 45], ["H", 21, 19, 71, 19], ["V", 109, 81, 109, 140], ["V", 141, 18, 141, 80], ["D", 43, 141, 113, 20], ["D", 96, 80, 140, 136]],
    Z02: [["H", 62, 43, 128, 43], ["H", 81, 110, 139, 110], ["V", 24, 60, 24, 144], ["V", 38, 16, 38, 70], ["D", 50, 103, 108, 26], ["D", 67, 131, 141, 74]],
    Z03: [["H", 28, 123, 106, 123], ["H", 83, 24, 141, 24], ["V", 114, 50, 114, 109], ["V", 21, 25, 21, 90], ["D", 47, 22, 140, 111], ["D", 50, 73, 99, 140]],
    Z04: [["H", 52, 141, 127, 141], ["H", 90, 22, 144, 22], ["V", 28, 72, 28, 141], ["V", 67, 21, 67, 98], ["D", 38, 29, 134, 109], ["D", 100, 125, 139, 67]],
    Z05: [["H", 71, 70, 142, 70], ["H", 71, 23, 131, 23], ["V", 45, 16, 45, 135], ["V", 19, 79, 19, 138], ["D", 86, 45, 130, 123], ["D", 32, 61, 95, 118]],
    Z06: [["H", 57, 104, 133, 104], ["H", 21, 139, 105, 139], ["V", 109, 17, 109, 89], ["V", 62, 20, 62, 75], ["D", 22, 76, 112, 124], ["D", 88, 78, 142, 48]],
    Z07: [["H", 36, 19, 128, 19], ["H", 35, 45, 142, 45], ["V", 94, 73, 94, 136], ["V", 136, 78, 136, 134], ["D", 23, 133, 60, 65], ["D", 68, 115, 140, 36]],
    Z08: [["H", 45, 115, 120, 115], ["H", 87, 78, 141, 78], ["V", 23, 18, 23, 76], ["V", 49, 18, 49, 98], ["D", 51, 142, 135, 29], ["D", 39, 89, 94, 29]],
    Z09: [["H", 72, 136, 133, 136], ["H", 59, 20, 138, 20], ["V", 41, 32, 41, 144], ["V", 109, 53, 109, 110], ["D", 59, 123, 136, 74], ["D", 31, 116, 78, 46]],
    Z10: [["H", 33, 132, 141, 132], ["H", 79, 19, 135, 19], ["V", 54, 32, 54, 101], ["V", 26, 50, 26, 101], ["D", 88, 47, 142, 75], ["D", 30, 19, 128, 142]],
    Z11: [["H", 20, 22, 139, 22], ["H", 17, 52, 96, 52], ["V", 128, 48, 128, 113], ["V", 40, 88, 40, 142], ["D", 36, 40, 85, 97], ["D", 25, 88, 78, 133]],
    Z12: [["H", 21, 110, 103, 110], ["H", 41, 140, 135, 140], ["V", 31, 63, 31, 121], ["V", 131, 38, 131, 111], ["D", 83, 31, 139, 87], ["D", 39, 21, 77, 90]],
    Z13: [["H", 22, 49, 143, 49], ["H", 70, 19, 129, 19], ["V", 106, 92, 106, 142], ["V", 60, 78, 60, 135], ["D", 27, 130, 121, 42], ["D", 89, 118, 142, 89]],
    Z14: [["H", 22, 42, 82, 42], ["H", 16, 111, 111, 111], ["V", 110, 26, 110, 83], ["V", 137, 44, 137, 127], ["D", 19, 74, 85, 129], ["D", 31, 29, 80, 83]],
    Z15: [["H", 35, 27, 142, 27], ["H", 53, 99, 122, 99], ["V", 141, 83, 141, 136], ["V", 24, 51, 24, 137], ["D", 83, 71, 122, 19], ["D", 60, 133, 109, 84]],
    Z16: [["H", 26, 47, 143, 47], ["H", 47, 21, 139, 21], ["V", 81, 81, 81, 143], ["V", 24, 64, 24, 132], ["D", 65, 78, 107, 127], ["D", 94, 35, 128, 94]],
    Z17: [["H", 33, 123, 135, 123], ["H", 93, 87, 143, 87], ["V", 36, 22, 36, 96], ["V", 63, 16, 63, 74], ["D", 78, 132, 138, 38], ["D", 19, 101, 90, 27]],
    Z18: [["H", 24, 48, 82, 48], ["H", 20, 19, 141, 19], ["V", 113, 39, 113, 142], ["V", 86, 84, 86, 141], ["D", 19, 130, 70, 37], ["D", 60, 127, 138, 46]],
    Z19: [["H", 25, 23, 75, 23], ["H", 87, 96, 142, 96], ["V", 71, 48, 71, 137], ["V", 20, 58, 20, 136], ["D", 35, 99, 109, 26], ["D", 97, 120, 130, 60]],
    Z20: [["H", 37, 60, 136, 60], ["H", 69, 30, 126, 30], ["V", 118, 84, 118, 143], ["V", 23, 26, 23, 91], ["D", 79, 140, 125, 90], ["D", 44, 132, 98, 47]],
    Z21: [["H", 75, 29, 144, 29], ["H", 84, 93, 134, 93], ["V", 55, 25, 55, 129], ["V", 24, 82, 24, 132], ["D", 28, 19, 72, 64], ["D", 20, 57, 102, 138]],
    Z22: [["H", 68, 26, 139, 26], ["H", 90, 133, 140, 133], ["V", 33, 30, 33, 138], ["V", 59, 56, 59, 123], ["D", 24, 32, 86, 104], ["D", 86, 60, 139, 98]],
    Z23: [["H", 82, 104, 136, 104], ["H", 87, 134, 144, 134], ["V", 53, 30, 53, 142], ["V", 23, 25, 23, 126], ["D", 38, 90, 92, 50], ["D", 86, 112, 139, 65]],
    Z24: [["H", 22, 132, 123, 132], ["H", 78, 106, 132, 106], ["V", 76, 16, 76, 90], ["V", 21, 20, 21, 110], ["D", 73, 140, 138, 55], ["D", 69, 79, 114, 25]],
    Z25: [["H", 20, 26, 91, 26], ["H", 19, 52, 79, 52], ["V", 103, 57, 103, 123], ["V", 138, 70, 138, 136], ["D", 51, 91, 82, 142], ["D", 34, 114, 134, 51]],
    Z26: [["H", 54, 140, 111, 140], ["H", 23, 126, 81, 126], ["V", 45, 18, 45, 89], ["V", 129, 22, 129, 100], ["D", 35, 59, 140, 127], ["D", 91, 36, 141, 89]],
    Z27: [["H", 49, 140, 119, 140], ["H", 29, 110, 144, 110], ["V", 133, 33, 133, 91], ["V", 101, 20, 101, 83], ["D", 31, 23, 112, 78], ["D", 38, 73, 117, 126]],
    Z28: [["H", 21, 137, 82, 137], ["H", 18, 29, 91, 29], ["V", 110, 29, 110, 112], ["V", 139, 69, 139, 129], ["D", 56, 118, 140, 19], ["D", 22, 93, 60, 19]],
    Z29: [["H", 26, 36, 77, 36], ["H", 20, 77, 78, 77], ["V", 132, 21, 132, 111], ["V", 104, 76, 104, 144], ["D", 26, 120, 93, 45], ["D", 49, 137, 116, 100]],
    Z30: [["H", 78, 19, 140, 19], ["H", 85, 48, 139, 48], ["V", 108, 83, 108, 138], ["V", 51, 20, 51, 140], ["D", 25, 29, 137, 129], ["D", 22, 66, 77, 127]],
    Z31: [["H", 22, 110, 129, 110], ["H", 75, 141, 139, 141], ["V", 141, 37, 141, 102], ["V", 96, 28, 96, 83], ["D", 25, 64, 125, 127], ["D", 36, 32, 110, 75]],
    Z32: [["H", 46, 64, 123, 64], ["H", 27, 129, 104, 129], ["V", 19, 24, 19, 101], ["V", 140, 70, 140, 122], ["D", 44, 24, 109, 91], ["D", 47, 90, 106, 140]],
    Z33: [["H", 26, 21, 103, 21], ["H", 18, 122, 94, 122], ["V", 105, 36, 105, 98], ["V", 141, 55, 141, 141], ["D", 31, 136, 136, 27], ["D", 37, 81, 78, 37]],
    Z34: [["H", 17, 81, 82, 81], ["H", 24, 137, 95, 137], ["V", 114, 17, 114, 96], ["V", 140, 20, 140, 131], ["D", 39, 55, 90, 19], ["D", 35, 108, 124, 23]],
    Z35: [["H", 41, 118, 140, 118], ["H", 89, 79, 139, 79], ["V", 22, 24, 22, 77], ["V", 48, 22, 48, 98], ["D", 77, 135, 141, 23], ["D", 22, 98, 76, 41]],
    Z36: [["H", 32, 106, 88, 106], ["H", 30, 134, 82, 134], ["V", 108, 16, 108, 125], ["V", 141, 42, 141, 131], ["D", 40, 25, 117, 83], ["D", 36, 60, 78, 115]],
    Z37: [["H", 77, 95, 141, 95], ["H", 64, 141, 136, 141], ["V", 50, 31, 50, 141], ["V", 23, 17, 23, 112], ["D", 99, 105, 133, 47], ["D", 21, 136, 119, 22]],
    Z38: [["H", 85, 114, 143, 114], ["H", 19, 19, 114, 19], ["V", 63, 64, 63, 142], ["V", 37, 50, 37, 141], ["D", 91, 126, 137, 35], ["D", 27, 138, 96, 49]],
    Z39: [["H", 39, 137, 114, 137], ["H", 27, 85, 82, 85], ["V", 109, 16, 109, 99], ["V", 135, 19, 135, 87], ["D", 74, 36, 138, 128], ["D", 31, 52, 80, 93]],
    Z40: [["H", 48, 114, 141, 114], ["H", 46, 40, 140, 40], ["V", 129, 75, 129, 140], ["V", 22, 69, 22, 128], ["D", 20, 36, 70, 93], ["D", 55, 20, 101, 85]],
    Z41: [["H", 66, 111, 136, 111], ["H", 69, 141, 135, 141], ["V", 31, 59, 31, 142], ["V", 77, 21, 77, 83], ["D", 19, 91, 141, 28], ["D", 58, 132, 129, 64]],
    Z42: [["H", 29, 47, 125, 47], ["H", 29, 21, 90, 21], ["V", 56, 73, 56, 133], ["V", 19, 74, 19, 124], ["D", 49, 132, 133, 20], ["D", 79, 136, 138, 70]],
    Z43: [["H", 44, 50, 102, 50], ["H", 27, 20, 82, 20], ["V", 139, 52, 139, 124], ["V", 106, 71, 106, 139], ["D", 63, 127, 115, 73], ["D", 20, 123, 110, 25]],
    Z44: [["H", 25, 119, 82, 119], ["H", 16, 32, 93, 32], ["V", 140, 66, 140, 128], ["V", 108, 26, 108, 144], ["D", 26, 134, 134, 36], ["D", 38, 65, 80, 20]],
    Z45: [["H", 77, 68, 135, 68], ["H", 75, 20, 140, 20], ["V", 21, 22, 21, 95], ["V", 47, 32, 47, 144], ["D", 73, 43, 123, 107], ["D", 40, 80, 77, 130]],
    Z46: [["H", 83, 90, 133, 90], ["H", 17, 126, 127, 126], ["V", 55, 18, 55, 140], ["V", 29, 20, 29, 99], ["D", 19, 90, 132, 24], ["D", 105, 107, 136, 53]],
    Z47: [["H", 16, 128, 124, 128], ["H", 28, 19, 133, 19], ["V", 86, 51, 86, 102], ["V", 116, 49, 116, 114], ["D", 26, 90, 71, 141], ["D", 53, 57, 99, 100]],
    Z48: [["H", 20, 62, 95, 62], ["H", 22, 20, 80, 20], ["V", 129, 49, 129, 131], ["V", 103, 75, 103, 142], ["D", 71, 140, 137, 58], ["D", 36, 87, 106, 32]],
    Z49: [["H", 81, 61, 142, 61], ["H", 29, 31, 108, 31], ["V", 31, 64, 31, 130], ["V", 62, 61, 62, 137], ["D", 18, 70, 102, 126], ["D", 96, 79, 133, 22]],
    Z50: [["H", 73, 140, 144, 140], ["H", 75, 114, 137, 114], ["V", 90, 21, 90, 74], ["V", 35, 42, 35, 114], ["D", 71, 100, 129, 70], ["D", 22, 95, 142, 25]],
    Z51: [["H", 43, 113, 108, 113], ["H", 16, 140, 103, 140], ["V", 29, 19, 29, 95], ["V", 138, 22, 138, 130], ["D", 44, 124, 110, 45], ["D", 20, 84, 86, 23]],
    Z52: [["H", 81, 127, 139, 127], ["H", 83, 47, 140, 47], ["V", 55, 70, 55, 141], ["V", 26, 51, 26, 103], ["D", 31, 18, 130, 140], ["D", 82, 19, 141, 90]],
    Z53: [["H", 18, 132, 96, 132], ["H", 18, 96, 82, 96], ["V", 108, 22, 108, 124], ["V", 141, 17, 141, 90], ["D", 74, 25, 131, 133], ["D", 35, 35, 76, 113]],
    Z54: [["H", 27, 51, 123, 51], ["H", 20, 19, 93, 19], ["V", 73, 84, 73, 140], ["V", 35, 80, 35, 140], ["D", 65, 45, 129, 82], ["D", 19, 80, 106, 137]],
    Z55: [["H", 46, 57, 114, 57], ["H", 41, 19, 92, 19], ["V", 130, 80, 130, 135], ["V", 101, 87, 101, 143], ["D", 48, 141, 124, 20], ["D", 19, 71, 62, 136]],
    Z56: [["H", 21, 92, 82, 92], ["H", 81, 32, 137, 32], ["V", 134, 69, 134, 120], ["V", 108, 70, 108, 144], ["D", 23, 138, 129, 21], ["D", 62, 139, 118, 102]],
    Z57: [["H", 18, 35, 82, 35], ["H", 66, 141, 121, 141], ["V", 96, 21, 96, 114], ["V", 134, 82, 134, 132], ["D", 25, 127, 130, 35], ["D", 19, 74, 67, 25]],
    Z58: [["H", 35, 138, 130, 138], ["H", 84, 103, 143, 103], ["V", 100, 24, 100, 117], ["V", 21, 46, 21, 102], ["D", 58, 36, 120, 69], ["D", 19, 135, 62, 76]],
    Z59: [["H", 71, 39, 135, 39], ["H", 32, 111, 137, 111], ["V", 38, 21, 38, 71], ["V", 122, 29, 122, 80], ["D", 18, 43, 129, 141], ["D", 33, 101, 86, 138]],
    Z60: [["H", 62, 25, 130, 25], ["H", 87, 57, 140, 57], ["V", 48, 16, 48, 135], ["V", 21, 36, 21, 129], ["D", 35, 39, 92, 121], ["D", 88, 43, 132, 90]],
    U01: [["H", 47, 133, 132, 133], ["H", 67, 107, 132, 107], ["V", 68, 23, 68, 80], ["V", 21, 18, 21, 133], ["D", 35, 86, 126, 20], ["D", 49, 141, 141, 58]],
    U02: [["H", 57, 22, 112, 22], ["H", 76, 74, 142, 74], ["V", 46, 47, 46, 124], ["V", 20, 58, 20, 133], ["D", 37, 64, 125, 134], ["D", 72, 43, 139, 110]],
    U03: [["H", 32, 139, 142, 139], ["H", 50, 106, 139, 106], ["V", 105, 16, 105, 70], ["V", 33, 22, 33, 86], ["D", 69, 27, 139, 89], ["D", 66, 74, 134, 124]],
    U04: [["H", 18, 134, 75, 134], ["H", 18, 69, 71, 69], ["V", 133, 59, 133, 137], ["V", 100, 27, 100, 114], ["D", 22, 26, 142, 91], ["D", 42, 100, 96, 129]],
    U05: [["H", 16, 57, 135, 57], ["H", 43, 23, 120, 23], ["V", 109, 86, 109, 141], ["V", 141, 71, 141, 138], ["D", 30, 109, 132, 35], ["D", 63, 138, 122, 89]],
    U06: [["H", 87, 134, 143, 134], ["H", 25, 51, 80, 51], ["V", 138, 53, 138, 105], ["V", 29, 83, 29, 140], ["D", 43, 18, 88, 104], ["D", 55, 136, 127, 31]],
    D01: [["H", 53, 133, 111, 133], ["H", 80, 101, 134, 101], ["V", 44, 16, 44, 101], ["V", 75, 17, 75, 82], ["D", 22, 100, 134, 26], ["D", 80, 119, 141, 53]],
    D02: [["H", 29, 114, 138, 114], ["H", 59, 140, 130, 140], ["V", 32, 21, 32, 88], ["V", 134, 33, 134, 88], ["D", 44, 134, 93, 62], ["D", 18, 82, 65, 42]]
}

export const AMP_SYMBOLS: Readonly<Record<string, readonly AmpStroke[]>> = Object.fromEntries(
    Object.entries(STROKE_ROWS).map(([id, rows]) => [id, rows.map(([kind, x1, y1, x2, y2]) => ({ kind, x1, y1, x2, y2 }))])
)

export const AMP_MAIN_SYMBOL_IDS: readonly string[] = Array.from({ length: 60 }, (_, index) => `Z${String(index + 1).padStart(2, "0")}`)
export const AMP_PRACTICE_SYMBOL_IDS: readonly string[] = Array.from({ length: 6 }, (_, index) => `U${String(index + 1).padStart(2, "0")}`)
export const AMP_DEMO_SYMBOL_IDS: readonly string[] = ["D01", "D02"]

export const AMP_MASK = "0110000000011001110101101011001111001100100111101111101001011000000000111000011100111011001110100110110001000000100011111000011000110100100110111110101110101010001010001001011110011101101001000101110011001100010101110011101100111110111000111100010000011010"

// the material registry's spec (src/lib/tasks/material): photos and symbols without language
export const AMP_MATERIAL_SPEC: TaskMaterialSpec<null> = {
    taskName: "affect_misattribution",
    kinds: ["pictures"],
    variants: [
        { language: "zxx", version: AMP_MATERIAL_INFO.version, material: null }
    ],
    fallback: "zxx",
    whenMissing: "fallback-badge",
    pooling: "pooled"
}

export function photosOf(group: AmpPhotoGroup, role: AmpPhotoRole): AmpPhoto[] {
    return AMP_PHOTOS.filter((photo) => photo.group === group && photo.role === role)
}

export function photoById(id: string | null | undefined): AmpPhoto | null {
    return id ? AMP_PHOTOS.find((photo) => photo.id === id) ?? null : null
}

// the URL of a photo file (versioned folder under public/)
export function photoUrl(photo: Pick<AmpPhoto, "file">): string {
    return `${AMP_MATERIAL_INFO.photoBase}/${photo.file}`
}
